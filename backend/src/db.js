import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

function hashOtp(phoneNumber, code) {
  return crypto
    .createHash('sha256')
    .update(`${phoneNumber}:${String(code).trim()}`)
    .digest('hex');
}

export function normalizePhone(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) {
    return digits.slice(-10);
  }
  return digits;
}

export function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase();
}

function mapOrderRow(row) {
  if (!row) return null;
  return {
    orderId: row.order_id,
    paymentId: row.payment_id,
    userId: row.user_id ?? null,
    amountPaise: row.amount_paise,
    amountRupees: Number((row.amount_paise / 100).toFixed(2)),
    currency: row.currency,
    paymentMethod: row.payment_method || 'UPI',
    status: row.status,
    settlementState: row.settlement_state,
    utr: row.utr,
    verificationTag: row.verification_tag,
    items: JSON.parse(row.items_json),
    deliveryDetails: JSON.parse(row.delivery_json),
    checkoutUrl: row.checkout_url,
    mode: row.mode,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapUserRow(row) {
  if (!row) return null;
  const fullName = row.full_name || `${row.first_name || ''} ${row.last_name || ''}`.trim();
  const [fallbackFirst = '', ...rest] = fullName.split(/\s+/);
  return {
    id: row.id,
    firstName: row.first_name || fallbackFirst,
    lastName: row.last_name || rest.join(' '),
    fullName,
    phoneNumber: row.phone_number,
    email: row.email || '',
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at,
  };
}

export function createDatabase(dbPath) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA busy_timeout = 5000;
    PRAGMA cache_size = -32000;
    PRAGMA temp_store = MEMORY;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      first_name TEXT NOT NULL DEFAULT '',
      last_name TEXT NOT NULL DEFAULT '',
      full_name TEXT NOT NULL,
      phone_number TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      last_login_at TEXT
    );

    CREATE TABLE IF NOT EXISTS otp_codes (
      id TEXT PRIMARY KEY,
      phone_number TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      purpose TEXT NOT NULL,
      first_name TEXT NOT NULL DEFAULT '',
      last_name TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      attempts INTEGER NOT NULL DEFAULT 0,
      expires_at TEXT NOT NULL,
      consumed_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      order_id TEXT PRIMARY KEY,
      payment_id TEXT,
      user_id TEXT,
      amount_paise INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'INR',
      payment_method TEXT NOT NULL DEFAULT 'UPI',
      status TEXT NOT NULL DEFAULT 'PENDING',
      settlement_state TEXT NOT NULL DEFAULT 'UNPAID',
      utr TEXT,
      verification_tag TEXT,
      items_json TEXT NOT NULL,
      delivery_json TEXT NOT NULL,
      checkout_url TEXT,
      mode TEXT NOT NULL DEFAULT 'local_sandbox',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS webhook_deliveries (
      delivery_id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      event TEXT NOT NULL,
      received_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_otp_phone_active ON otp_codes(phone_number, consumed_at, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);
  `);

  const userCols = db.prepare(`PRAGMA table_info(users)`).all().map((c) => c.name);
  if (!userCols.includes('first_name')) {
    db.exec(`ALTER TABLE users ADD COLUMN first_name TEXT NOT NULL DEFAULT ''`);
  }
  if (!userCols.includes('last_name')) {
    db.exec(`ALTER TABLE users ADD COLUMN last_name TEXT NOT NULL DEFAULT ''`);
  }
  if (!userCols.includes('email')) {
    db.exec(`ALTER TABLE users ADD COLUMN email TEXT NOT NULL DEFAULT ''`);
  }

  const otpCols = db.prepare(`PRAGMA table_info(otp_codes)`).all().map((c) => c.name);
  if (!otpCols.includes('email')) {
    db.exec(`ALTER TABLE otp_codes ADD COLUMN email TEXT NOT NULL DEFAULT ''`);
  }

  const orderCols = db.prepare(`PRAGMA table_info(orders)`).all().map((c) => c.name);
  if (!orderCols.includes('user_id')) {
    db.exec(`ALTER TABLE orders ADD COLUMN user_id TEXT`);
  }
  if (!orderCols.includes('payment_method')) {
    db.exec(`ALTER TABLE orders ADD COLUMN payment_method TEXT NOT NULL DEFAULT 'UPI'`);
  }

  const insertOrderStmt = db.prepare(`
    INSERT INTO orders (
      order_id, payment_id, user_id, amount_paise, currency, payment_method, status, settlement_state,
      utr, verification_tag, items_json, delivery_json, checkout_url, mode, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const getOrderStmt = db.prepare(`SELECT * FROM orders WHERE order_id = ?`);
  const listOrdersStmt = db.prepare(`SELECT * FROM orders ORDER BY created_at DESC LIMIT ? OFFSET ?`);
  const listAllOrdersStmt = db.prepare(`SELECT * FROM orders ORDER BY created_at DESC`);
  const countOrdersStmt = db.prepare(`SELECT COUNT(*) AS count FROM orders`);

  const updateOrderStatusStmt = db.prepare(`
    UPDATE orders
    SET status = ?, settlement_state = ?, utr = COALESCE(?, utr),
        verification_tag = COALESCE(?, verification_tag),
        payment_id = COALESCE(?, payment_id),
        updated_at = ?
    WHERE order_id = ?
  `);

  const getDeliveryStmt = db.prepare(
    `SELECT delivery_id FROM webhook_deliveries WHERE delivery_id = ?`
  );
  const insertDeliveryStmt = db.prepare(`
    INSERT INTO webhook_deliveries (delivery_id, order_id, event, received_at)
    VALUES (?, ?, ?, ?)
  `);

  const insertUserStmt = db.prepare(`
    INSERT INTO users (id, first_name, last_name, full_name, phone_number, email, password_hash, created_at, last_login_at)
    VALUES (?, ?, ?, ?, ?, ?, '', ?, ?)
  `);
  const getUserByPhoneStmt = db.prepare(`SELECT * FROM users WHERE phone_number = ?`);
  const getUserByEmailStmt = db.prepare(`SELECT * FROM users WHERE LOWER(email) = LOWER(?) AND email != ''`);
  const getUserByIdStmt = db.prepare(`SELECT * FROM users WHERE id = ?`);
  const listUsersStmt = db.prepare(`SELECT * FROM users ORDER BY created_at DESC`);
  const updateUserLoginStmt = db.prepare(`UPDATE users SET last_login_at = ? WHERE id = ?`);

  const invalidatePendingOtpsStmt = db.prepare(`
    UPDATE otp_codes SET consumed_at = ?
    WHERE phone_number = ? AND consumed_at IS NULL
  `);
  const insertOtpStmt = db.prepare(`
    INSERT INTO otp_codes (id, phone_number, code_hash, purpose, first_name, last_name, email, attempts, expires_at, consumed_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, NULL, ?)
  `);
  const getLatestOtpStmt = db.prepare(`
    SELECT * FROM otp_codes
    WHERE phone_number = ? AND consumed_at IS NULL
    ORDER BY created_at DESC
    LIMIT 1
  `);
  const incrementOtpAttemptStmt = db.prepare(`
    UPDATE otp_codes SET attempts = attempts + 1 WHERE id = ?
  `);
  const consumeOtpStmt = db.prepare(`
    UPDATE otp_codes SET consumed_at = ? WHERE id = ?
  `);

  const insertSessionStmt = db.prepare(`
    INSERT INTO sessions (token, user_id, created_at, expires_at)
    VALUES (?, ?, ?, ?)
  `);
  const getSessionStmt = db.prepare(`
    SELECT s.token, s.expires_at, u.*
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token = ?
  `);
  const deleteSessionStmt = db.prepare(`DELETE FROM sessions WHERE token = ?`);

  return {
    getUserByPhone(phoneNumber) {
      return mapUserRow(getUserByPhoneStmt.get(normalizePhone(phoneNumber)));
    },

    getUserByEmail(email) {
      const normalized = normalizeEmail(email);
      if (!normalized) return null;
      return mapUserRow(getUserByEmailStmt.get(normalized));
    },

    getUserByIdentifier(identifier) {
      const raw = String(identifier ?? '').trim();
      if (!raw) return null;
      if (raw.includes('@')) {
        return this.getUserByEmail(raw);
      }
      return this.getUserByPhone(raw);
    },

    createOtpChallenge({ phoneNumber, purpose, firstName = '', lastName = '', email = '' }) {
      const normalized = normalizePhone(phoneNumber);
      const normalizedEmail = normalizeEmail(email);
      const code = String(crypto.randomInt(100000, 1000000));
      const now = new Date();
      const expires = new Date(now.getTime() + 5 * 60 * 1000);
      const id = `OTP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

      db.exec('BEGIN');
      try {
        invalidatePendingOtpsStmt.run(now.toISOString(), normalized);
        insertOtpStmt.run(
          id,
          normalized,
          hashOtp(normalized, code),
          purpose,
          String(firstName).trim(),
          String(lastName).trim(),
          normalizedEmail,
          expires.toISOString(),
          now.toISOString()
        );
        db.exec('COMMIT');
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }

      return { code, expiresAt: expires.toISOString(), phoneNumber: normalized };
    },

    verifyOtpChallenge({ identifier, phoneNumber, code }) {
      const raw = String(identifier ?? phoneNumber ?? '').trim();
      const matchedUser = raw.includes('@') ? this.getUserByEmail(raw) : null;
      const normalized = matchedUser ? matchedUser.phoneNumber : normalizePhone(raw);
      const challenge = getLatestOtpStmt.get(normalized);
      if (!challenge) {
        return { error: 'No active OTP found. Please request a new OTP.', statusCode: 400 };
      }

      if (new Date(challenge.expires_at).getTime() <= Date.now()) {
        consumeOtpStmt.run(new Date().toISOString(), challenge.id);
        return { error: 'OTP has expired. Please request a new OTP.', statusCode: 400 };
      }

      if (challenge.attempts >= 5) {
        consumeOtpStmt.run(new Date().toISOString(), challenge.id);
        return { error: 'Too many wrong OTP attempts. Please request a new OTP.', statusCode: 429 };
      }

      const providedHash = Buffer.from(hashOtp(normalized, code), 'hex');
      const expectedHash = Buffer.from(challenge.code_hash, 'hex');
      if (
        providedHash.length !== expectedHash.length ||
        !crypto.timingSafeEqual(providedHash, expectedHash)
      ) {
        incrementOtpAttemptStmt.run(challenge.id);
        return { error: 'Invalid OTP code. Please check and try again.', statusCode: 401 };
      }

      const now = new Date().toISOString();
      consumeOtpStmt.run(now, challenge.id);

      let existing = getUserByPhoneStmt.get(normalized);
      if (!existing) {
        const firstName = challenge.first_name || 'Customer';
        const lastName = challenge.last_name || '';
        const email = challenge.email || '';
        const fullName = `${firstName} ${lastName}`.trim();
        const id = `USR-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
        insertUserStmt.run(id, firstName, lastName, fullName, normalized, email, now, now);
        existing = getUserByIdStmt.get(id);
      } else {
        updateUserLoginStmt.run(now, existing.id);
        existing = getUserByIdStmt.get(existing.id);
      }

      return { error: null, user: mapUserRow(existing) };
    },

    createSession(userId, ttlDays = 7) {
      const token = crypto.randomBytes(32).toString('hex');
      const now = new Date();
      const expires = new Date(now.getTime() + ttlDays * 24 * 60 * 60 * 1000);
      insertSessionStmt.run(token, userId, now.toISOString(), expires.toISOString());
      return token;
    },

    getSessionUser(token) {
      if (!token) return null;
      const row = getSessionStmt.get(token);
      if (!row) return null;
      if (new Date(row.expires_at).getTime() <= Date.now()) {
        deleteSessionStmt.run(token);
        return null;
      }
      return mapUserRow(row);
    },

    deleteSession(token) {
      if (!token) return;
      deleteSessionStmt.run(token);
    },

    listUsers() {
      return listUsersStmt.all().map(mapUserRow);
    },

    createOrder(order) {
      const now = new Date().toISOString();
      insertOrderStmt.run(
        order.orderId,
        order.paymentId ?? null,
        order.userId ?? null,
        order.amountPaise,
        order.currency ?? 'INR',
        order.paymentMethod ?? 'UPI',
        order.status ?? 'PENDING',
        order.settlementState ?? 'UNPAID',
        order.utr ?? null,
        order.verificationTag ?? null,
        JSON.stringify(order.items),
        JSON.stringify(order.deliveryDetails),
        order.checkoutUrl ?? null,
        order.mode ?? 'local_sandbox',
        now,
        now
      );
      return this.getOrder(order.orderId);
    },

    getOrder(orderId) {
      return mapOrderRow(getOrderStmt.get(orderId));
    },

    listOrders(options = {}) {
      if (options.limit !== undefined) {
        const limit = Math.max(1, Math.min(Number(options.limit) || 100, 5000));
        const offset = Math.max(0, Number(options.offset) || 0);
        return listOrdersStmt.all(limit, offset).map(mapOrderRow);
      }
      return listAllOrdersStmt.all().map(mapOrderRow);
    },

    countOrders() {
      return Number(countOrdersStmt.get()?.count || 0);
    },

    applyWebhookOutcome({
      deliveryId,
      orderId,
      event,
      settlementState,
      utr,
      verificationTag,
      paymentId,
    }) {
      if (deliveryId && getDeliveryStmt.get(deliveryId)) {
        return { duplicate: true, order: this.getOrder(orderId) };
      }

      const now = new Date().toISOString();
      db.exec('BEGIN');
      try {
        updateOrderStatusStmt.run(
          event,
          settlementState,
          utr ?? null,
          verificationTag ?? null,
          paymentId ?? null,
          now,
          orderId
        );
        if (deliveryId) {
          insertDeliveryStmt.run(deliveryId, orderId, event, now);
        }
        db.exec('COMMIT');
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }

      return { duplicate: false, order: this.getOrder(orderId) };
    },

    close() {
      db.close();
    },
  };
}
