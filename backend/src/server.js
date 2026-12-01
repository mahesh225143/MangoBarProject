import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDatabase } from './db.js';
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
    dbPath: overrides.dbPath ?? path.join(ROOT_DIR, 'data', 'orders.sqlite'),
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

function sendJson(res, statusCode, payload, corsOrigin) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': corsOrigin || '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Merchant-Id, X-Gateway-Signature',
  });
  res.end(body);
}

function generateOrderId() {
  const stamp = Date.now().toString().slice(-6);
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `MB${stamp}-${rand}`;
}

export function createAppServer(overrides = {}) {
  const config = createConfig(overrides);
  const db = createDatabase(config.dbPath);
  const isLiveGateway = Boolean(config.youpiMerchantId.trim());

  const server = http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);
    const pathname = reqUrl.pathname;

    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, X-Merchant-Id, X-Gateway-Signature',
      });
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
        });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/payments/create') {
        const raw = await readRawBody(req);
        let body;
        try {
          body = JSON.parse(raw.toString('utf8'));
        } catch {
          sendJson(res, 400, { error: 'Invalid JSON request body' });
          return;
        }

        const items = Array.isArray(body?.items) ? body.items : [];
        const deliveryDetails = body?.deliveryDetails ?? {};
        if (items.length === 0) {
          sendJson(res, 400, { error: 'Cart must contain at least one item' });
          return;
        }

        let amountPaise = 0;
        const normalizedItems = [];
        for (const item of items) {
          const price = Number(item?.price);
          const qty = Number(item?.quantity);
          if (!item?.id || !item?.name || !Number.isFinite(price) || price <= 0 || !Number.isInteger(qty) || qty <= 0) {
            sendJson(res, 400, { error: 'Invalid item payload' });
            return;
          }
          amountPaise += Math.round(price * 100) * qty;
          normalizedItems.push({
            id: String(item.id),
            name: String(item.name),
            price,
            quantity: qty,
          });
        }

        const orderId = generateOrderId();
        const amountRupees = (amountPaise / 100).toFixed(2);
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
                customerName: deliveryDetails.customerName || '',
                phoneNumber: deliveryDetails.phoneNumber || '',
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
            amountPaise,
            status: gatewayData.status ?? 'ACTIVE',
            settlementState: 'UNPAID',
            items: normalizedItems,
            deliveryDetails,
            checkoutUrl: gatewayData.checkoutUrl,
            mode: 'youpi_live',
          });
          sendJson(res, 201, saved);
          return;
        }

        // Local sandbox mode: hosts /youpi-checkout/:orderId on the frontend and verifies via signed webhook
        const paymentId = crypto.randomUUID();
        const checkoutUrl = `${config.frontendUrl}/youpi-checkout/${encodeURIComponent(orderId)}`;
        const saved = db.createOrder({
          orderId,
          paymentId,
          amountPaise,
          status: 'ACTIVE',
          settlementState: 'UNPAID',
          items: normalizedItems,
          deliveryDetails,
          checkoutUrl,
          mode: 'local_sandbox',
        });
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

        const raw = await readRawBody(req);
        let body = {};
        if (raw.length > 0) {
          try {
            body = JSON.parse(raw.toString('utf8'));
          } catch {
            sendJson(res, 400, { error: 'Invalid JSON body' });
            return;
          }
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

  return { server, db, config };
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  const { server, config } = createAppServer();
  server.listen(config.port, '127.0.0.1', () => {
    console.log(
      `Mango Bar backend listening on http://127.0.0.1:${config.port} (mode=${
        config.youpiMerchantId ? 'youpi_live' : 'local_sandbox'
      })`
    );
  });
}
