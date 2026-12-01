import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';
import { createDatabase, normalizeEmail, normalizePhone } from './db.js';
import { buildOrderWorkbookFromDb, syncExcelLedger } from './excel.js';
import { computeSignature, processYoupiWebhook } from './webhook.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!(key in process.env)) process.env[key] = val;
  }
}

loadEnvFile(path.join(ROOT_DIR, '.env'));

export function createConfig(overrides = {}) {
  const dbPath = overrides.dbPath ?? path.join(ROOT_DIR, 'data', 'orders.sqlite');
  const excelPath =
    overrides.excelPath !== undefined
      ? overrides.excelPath
      : dbPath === ':memory:'
        ? null
        : path.join(path.dirname(dbPath), 'orders.xlsx');

  return {
    port: Number(overrides.port ?? process.env.PORT ?? 4000),
    frontendUrl: (overrides.frontendUrl ?? process.env.FRONTEND_URL ?? 'http://127.0.0.1:5173').replace(/\/$/, ''),
    upiId: overrides.upiId ?? process.env.UPI_ID ?? '7032016215-2@ybl',
    youpiApiUrl: (overrides.youpiApiUrl ?? process.env.YOUPI_API_URL ?? 'http://127.0.0.1:6100').replace(/\/$/, ''),
    youpiMerchantId: overrides.youpiMerchantId ?? process.env.YOUPI_MERCHANT_ID ?? '',
    youpiWebhookSecret:
      overrides.youpiWebhookSecret ??
      process.env.YOUPI_WEBHOOK_SECRET ??
      'dev_youpi_webhook_secret_change_me',
    dbPath,
    excelPath,
  };
}

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 1_000_000) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function readJsonBody(req) {
  const raw = await readRawBody(req);
  if (raw.length === 0) return {};
  return JSON.parse(raw.toString('utf8'));
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Merchant-Id, X-Gateway-Signature',
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    ...CORS_HEADERS,
  });
  res.end(body);
}

function extractBearerToken(req) {
  const auth = req.headers.authorization || '';
  if (!auth.toLowerCase().startsWith('bearer ')) return null;
  return auth.slice(7).trim() || null;
}

function generateOrderId() {
  const stamp = Date.now().toString().slice(-6);
  const rand = crypto.randomBytes(6).toString('hex').toUpperCase();
  return `MB${stamp}-${rand}`;
}

function normalizeOrderInput(body) {
  const items = Array.isArray(body?.items) ? body.items : [];
  const deliveryDetails = body?.deliveryDetails ?? {};
  if (items.length === 0) {
    return { error: 'Cart must contain at least one item' };
  }

  let amountPaise = 0;
  const normalizedItems = [];
  for (const item of items) {
    const price = Number(item?.price);
    const qty = Number(item?.quantity);
    if (!item?.id || !item?.name || !Number.isFinite(price) || price <= 0 || !Number.isInteger(qty) || qty <= 0) {
      return { error: 'Invalid item payload' };
    }
    amountPaise += Math.round(price * 100) * qty;
    normalizedItems.push({
      id: String(item.id),
      name: String(item.name),
      price,
      quantity: qty,
    });
  }

  return { normalizedItems, deliveryDetails, amountPaise };
}

function formatReverseAddress(data, lat, lon) {
  const a = data?.address || {};
  const streetParts = [a.house_number, a.building, a.road || a.pedestrian].filter(Boolean);
  const areaParts = [
    a.neighbourhood || a.suburb || a.residential || a.quarter,
    a.city || a.town || a.village || a.county,
    a.state,
    a.postcode,
  ].filter(Boolean);

  const address =
    [...streetParts, ...areaParts].join(', ') ||
    data?.display_name ||
    `GPS Location (${lat.toFixed(5)}, ${lon.toFixed(5)})`;

  const landmark =
    a.amenity || a.neighbourhood || a.suburb || a.road || '';

  return {
    address,
    landmark,
    displayName: data?.display_name || address,
    coords: { lat, lon },
  };
}

export function createAppServer(overrides = {}) {
  const config = createConfig(overrides);
  const db = createDatabase(config.dbPath);
  const isLiveGateway = Boolean(config.youpiMerchantId.trim());

  let excelSyncTimer = null;
  let excelSyncPending = false;
  let activeExcelWorker = null;
  let isServerClosed = false;

  const runWorkerSync = () => {
    if (isServerClosed || !config.excelPath || config.dbPath === ':memory:') return;
    if (activeExcelWorker) {
      excelSyncPending = true;
      return;
    }
    excelSyncPending = false;
    const worker = new Worker(new URL('./excelWorker.js', import.meta.url), {
      workerData: { dbPath: config.dbPath, excelPath: config.excelPath },
    });
    activeExcelWorker = worker;
    const onDone = () => {
      if (activeExcelWorker === worker) activeExcelWorker = null;
      if (excelSyncPending && !isServerClosed) {
        refreshExcel();
      }
    };
    worker.on('error', (err) => {
      console.error('Excel worker sync failed:', err?.message || err);
      onDone();
    });
    worker.on('exit', onDone);
  };

  // Coalesce and offload live Excel (.xlsx) rewrites to a worker thread so the HTTP loop never stalls
  const refreshExcel = () => {
    if (isServerClosed || !config.excelPath || config.dbPath === ':memory:') return;
    excelSyncPending = true;
    if (excelSyncTimer || activeExcelWorker) return;
    excelSyncTimer = setTimeout(() => {
      excelSyncTimer = null;
      if (!excelSyncPending || isServerClosed) return;
      runWorkerSync();
    }, 500);
    if (typeof excelSyncTimer.unref === 'function') {
      excelSyncTimer.unref();
    }
  };

  if (config.excelPath && !fs.existsSync(config.excelPath)) {
    syncExcelLedger(db, config.excelPath);
  }

  const server = http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);
    const pathname = reqUrl.pathname;

    if (req.method === 'OPTIONS') {
      res.writeHead(204, CORS_HEADERS);
      res.end();
      return;
    }

    try {
      if (req.method === 'GET' && pathname === '/health') {
        sendJson(res, 200, {
          ok: true,
          mode: isLiveGateway ? 'youpi_live' : 'local_sandbox',
          upiId: config.upiId,
          youpiApiUrl: isLiveGateway ? config.youpiApiUrl : null,
          excelPath: config.excelPath,
        });
        return;
      }

      // ---- Passwordless OTP Authentication ----
      if (req.method === 'POST' && pathname === '/api/auth/request-otp') {
        let body;
        try {
          body = await readJsonBody(req);
        } catch {
          sendJson(res, 400, { error: 'Invalid JSON request body' });
          return;
        }

        const mode = body?.mode === 'register' ? 'register' : 'login';
        const firstName = String(body?.firstName ?? '').trim();
        const lastName = String(body?.lastName ?? '').trim();
        const email = normalizeEmail(body?.email);
        const identifier = String(body?.identifier ?? body?.phoneNumber ?? '').trim();

        let targetPhone = '';
        if (mode === 'register') {
          const normalizedPhone = normalizePhone(body?.phoneNumber);
          if (!firstName || !lastName) {
            sendJson(res, 400, { error: 'Please enter both your First Name and Last Name.' });
            return;
          }
          if (normalizedPhone.length < 10 || normalizedPhone.length > 15) {
            sendJson(res, 400, { error: 'Please enter a valid 10-digit Mobile Number.' });
            return;
          }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            sendJson(res, 400, { error: 'Please enter a valid Email Address.' });
            return;
          }
          if (db.getUserByPhone(normalizedPhone)) {
            sendJson(res, 409, {
              error: 'This mobile number is already registered. Please log in with OTP.',
            });
            return;
          }
          if (db.getUserByEmail(email)) {
            sendJson(res, 409, {
              error: 'This email address is already registered. Please log in with OTP.',
            });
            return;
          }
          targetPhone = normalizedPhone;
        } else {
          if (!identifier) {
            sendJson(res, 400, {
              error: 'Please enter your Mobile Number or Email Address.',
            });
            return;
          }
          const existingUser = db.getUserByIdentifier(identifier);
          if (!existingUser) {
            sendJson(res, 404, {
              error: 'No account found with that mobile number or email. Please Sign Up first.',
            });
            return;
          }
          targetPhone = existingUser.phoneNumber;
        }

        const challenge = db.createOtpChallenge({
          phoneNumber: targetPhone,
          purpose: mode,
          firstName,
          lastName,
          email,
        });
        console.log(`[Mango Bar OTP Sandbox] ${targetPhone} (${mode}) -> OTP: ${challenge.code}`);
        sendJson(res, 200, {
          sent: true,
          mode: 'local_sandbox',
          phoneNumber: challenge.phoneNumber,
          expiresInSec: 300,
          demoOtp: challenge.code,
        });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/auth/verify-otp') {
        let body;
        try {
          body = await readJsonBody(req);
        } catch {
          sendJson(res, 400, { error: 'Invalid JSON request body' });
          return;
        }

        const identifier = String(body?.identifier ?? body?.phoneNumber ?? '').trim();
        const code = String(body?.code ?? '').trim();
        if (!identifier || !/^\d{6}$/.test(code)) {
          sendJson(res, 400, {
            error: 'Please enter your Mobile Number or Email and the 6-digit OTP code.',
          });
          return;
        }

        const verified = db.verifyOtpChallenge({ identifier, code });
        if (verified.error) {
          sendJson(res, verified.statusCode, { error: verified.error });
          return;
        }

        const token = db.createSession(verified.user.id);
        refreshExcel();
        sendJson(res, 200, { token, user: verified.user });
        return;
      }

      if (req.method === 'GET' && pathname === '/api/auth/me') {
        const token = extractBearerToken(req);
        const user = db.getSessionUser(token);
        if (!user) {
          sendJson(res, 401, { error: 'Not authenticated' });
          return;
        }
        sendJson(res, 200, { user });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/auth/logout') {
        const token = extractBearerToken(req);
        db.deleteSession(token);
        sendJson(res, 200, { ok: true });
        return;
      }

      // ---- Location Reverse Geocode ----
      if (req.method === 'GET' && pathname === '/api/location/reverse') {
        const lat = Number(reqUrl.searchParams.get('lat'));
        const lon = Number(reqUrl.searchParams.get('lon'));
        if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
          sendJson(res, 400, { error: 'Valid lat and lon coordinates are required.' });
          return;
        }

        try {
          const nominatimUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&zoom=18&addressdetails=1`;
          const geoRes = await fetch(nominatimUrl, {
            headers: {
              'User-Agent': 'MangoBarFullStackApp/1.0',
              Accept: 'application/json',
            },
          });
          if (geoRes.ok) {
            const data = await geoRes.json();
            sendJson(res, 200, formatReverseAddress(data, lat, lon));
            return;
          }
        } catch {
          // Offline / DNS fallback below
        }

        sendJson(res, 200, formatReverseAddress(null, lat, lon));
        return;
      }

      // ---- Orders & Live Excel Ledger ----
      if (req.method === 'GET' && pathname === '/api/orders') {
        const limitParam = reqUrl.searchParams.get('limit');
        const offsetParam = reqUrl.searchParams.get('offset');
        const limit = limitParam !== null ? Number(limitParam) : 100;
        const offset = offsetParam !== null ? Number(offsetParam) : 0;
        const orders = db.listOrders({ limit, offset });
        const totalCount = db.countOrders();
        sendJson(res, 200, {
          totalCount,
          count: orders.length,
          limit,
          offset,
          excelFile: config.excelPath ? path.basename(config.excelPath) : 'orders.xlsx',
          orders,
        });
        return;
      }

      if (req.method === 'GET' && pathname === '/api/orders/export') {
        const buffer = config.excelPath
          ? syncExcelLedger(db, config.excelPath)
          : buildOrderWorkbookFromDb(db);
        res.writeHead(200, {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': 'attachment; filename="mango-bar-orders.xlsx"',
          'Content-Length': buffer.length,
          ...CORS_HEADERS,
        });
        res.end(buffer);
        return;
      }

      if (req.method === 'POST' && pathname === '/api/orders/whatsapp') {
        let body;
        try {
          body = await readJsonBody(req);
        } catch {
          sendJson(res, 400, { error: 'Invalid JSON request body' });
          return;
        }

        const parsed = normalizeOrderInput(body);
        if (parsed.error) {
          sendJson(res, 400, { error: parsed.error });
          return;
        }

        const sessionUser = db.getSessionUser(extractBearerToken(req));
        const orderId = body?.orderRef ? String(body.orderRef) : generateOrderId();
        const upiDone = Boolean(body?.upiPaid && body?.utr);

        const saved = db.createOrder({
          orderId,
          paymentId: null,
          userId: sessionUser?.id ?? null,
          amountPaise: parsed.amountPaise,
          paymentMethod: upiDone ? 'UPI + WHATSAPP' : 'WHATSAPP',
          status: upiDone ? 'WHATSAPP_WITH_UTR' : 'WHATSAPP_INITIATED',
          settlementState: upiDone ? 'NOT_RECONCILED' : 'PAY_ON_WHATSAPP',
          utr: body?.utr ? String(body.utr) : null,
          verificationTag: 'WHATSAPP_CHECKOUT',
          items: parsed.normalizedItems,
          deliveryDetails: parsed.deliveryDetails,
          checkoutUrl: null,
          mode: isLiveGateway ? 'youpi_live' : 'local_sandbox',
        });
        refreshExcel();
        sendJson(res, 201, { order: saved });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/payments/create') {
        let body;
        try {
          body = await readJsonBody(req);
        } catch {
          sendJson(res, 400, { error: 'Invalid JSON request body' });
          return;
        }

        const parsed = normalizeOrderInput(body);
        if (parsed.error) {
          sendJson(res, 400, { error: parsed.error });
          return;
        }

        const sessionUser = db.getSessionUser(extractBearerToken(req));
        const orderId = generateOrderId();
        const amountRupees = (parsed.amountPaise / 100).toFixed(2);
        const returnUrl = `${config.frontendUrl}/order-success?order_id=${encodeURIComponent(orderId)}`;

        if (isLiveGateway) {
          const gatewayRes = await fetch(`${config.youpiApiUrl}/api/v1/payments`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Merchant-Id': config.youpiMerchantId,
            },
            body: JSON.stringify({
              orderId,
              amount: amountRupees,
              currency: 'INR',
              returnUrl,
              metadata: {
                customerName: parsed.deliveryDetails.customerName || '',
                phoneNumber: parsed.deliveryDetails.phoneNumber || '',
              },
            }),
          });

          if (!gatewayRes.ok) {
            const errText = await gatewayRes.text();
            sendJson(res, 502, {
              error: `YouPI-PG rejected payment creation (${gatewayRes.status})`,
              details: errText,
            });
            return;
          }

          const gatewayData = await gatewayRes.json();
          const saved = db.createOrder({
            orderId,
            paymentId: gatewayData.paymentId ?? crypto.randomUUID(),
            userId: sessionUser?.id ?? null,
            amountPaise: parsed.amountPaise,
            paymentMethod: 'UPI',
            status: gatewayData.status ?? 'ACTIVE',
            settlementState: 'UNPAID',
            items: parsed.normalizedItems,
            deliveryDetails: parsed.deliveryDetails,
            checkoutUrl: gatewayData.checkoutUrl,
            mode: 'youpi_live',
          });
          refreshExcel();
          sendJson(res, 201, saved);
          return;
        }

        const paymentId = crypto.randomUUID();
        const checkoutUrl = `${config.frontendUrl}/youpi-checkout/${encodeURIComponent(orderId)}`;
        const saved = db.createOrder({
          orderId,
          paymentId,
          userId: sessionUser?.id ?? null,
          amountPaise: parsed.amountPaise,
          paymentMethod: 'UPI',
          status: 'ACTIVE',
          settlementState: 'UNPAID',
          items: parsed.normalizedItems,
          deliveryDetails: parsed.deliveryDetails,
          checkoutUrl,
          mode: 'local_sandbox',
        });
        refreshExcel();
        sendJson(res, 201, saved);
        return;
      }

      if (req.method === 'GET' && pathname.startsWith('/api/payments/')) {
        const orderId = decodeURIComponent(pathname.replace('/api/payments/', ''));
        if (!orderId || orderId.includes('/')) {
          sendJson(res, 404, { error: 'Not found' });
          return;
        }
        const order = db.getOrder(orderId);
        if (!order) {
          sendJson(res, 404, { error: 'Order not found' });
          return;
        }
        sendJson(res, 200, { order });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/youpi-webhook') {
        const rawBodyBuffer = await readRawBody(req);
        const result = processYoupiWebhook({
          db,
          secret: config.youpiWebhookSecret,
          rawBodyBuffer,
          headers: req.headers,
        });
        if (result.statusCode === 200) {
          refreshExcel();
        }
        sendJson(res, result.statusCode, result.body);
        return;
      }

      if (
        req.method === 'POST' &&
        pathname.startsWith('/api/payments/') &&
        pathname.endsWith('/simulate-webhook')
      ) {
        if (isLiveGateway) {
          sendJson(res, 403, { error: 'Simulation disabled in live YouPI-PG mode' });
          return;
        }

        const orderId = decodeURIComponent(
          pathname.slice('/api/payments/'.length, -'/simulate-webhook'.length)
        );
        const order = db.getOrder(orderId);
        if (!order) {
          sendJson(res, 404, { error: 'Order not found' });
          return;
        }

        let body = {};
        try {
          body = await readJsonBody(req);
        } catch {
          sendJson(res, 400, { error: 'Invalid JSON body' });
          return;
        }

        const event = body.event || 'OBSERVED_SUCCESS';
        const utr =
          (typeof body.utr === 'string' && body.utr.trim()) ||
          String(Math.floor(100000000000 + Math.random() * 899999999999));

        const webhookPayload = {
          event,
          method: 'UPI',
          settlementState:
            event === 'RECONCILED' ? 'RECONCILED' : 'NOT_RECONCILED',
          orderId: order.orderId,
          amount: order.amountRupees.toFixed(2),
          amountPaise: order.amountPaise,
          utr,
          paymentId: order.paymentId,
          deliveryId: crypto.randomUUID(),
          timestamp: Date.now(),
          verificationTag: 'SANDBOX_OBSERVER_SIMULATION',
        };

        const rawWebhookBuffer = Buffer.from(JSON.stringify(webhookPayload), 'utf8');
        const signature = computeSignature(config.youpiWebhookSecret, rawWebhookBuffer);
        const result = processYoupiWebhook({
          db,
          secret: config.youpiWebhookSecret,
          rawBodyBuffer: rawWebhookBuffer,
          headers: {
            'x-gateway-signature': signature,
            'x-gateway-delivery-id': webhookPayload.deliveryId,
            'x-gateway-event': event,
          },
        });

        if (result.statusCode === 200) {
          refreshExcel();
        }
        sendJson(res, result.statusCode, {
          ...result.body,
          redirectUrl: `/order-success?order_id=${encodeURIComponent(order.orderId)}&utr=${encodeURIComponent(utr)}`,
        });
        return;
      }

      sendJson(res, 404, { error: 'Route not found' });
    } catch (err) {
      sendJson(res, 500, { error: err?.message || 'Internal server error' });
    }
  });

  server.keepAliveTimeout = 10_000;
  server.headersTimeout = 15_000;
  server.requestTimeout = 30_000;
  server.on('close', () => {
    isServerClosed = true;
    if (excelSyncTimer) {
      clearTimeout(excelSyncTimer);
      excelSyncTimer = null;
    }
    if (activeExcelWorker) {
      activeExcelWorker.terminate().catch(() => {});
      activeExcelWorker = null;
    }
  });

  return { server, db, config };
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  const { server, config } = createAppServer();
  server.listen({ port: config.port, host: '127.0.0.1', backlog: 4096 }, () => {
    console.log(
      `Mango Bar backend listening on http://127.0.0.1:${config.port} (mode=${
        config.youpiMerchantId ? 'youpi_live' : 'local_sandbox'
      })`
    );
  });
}
