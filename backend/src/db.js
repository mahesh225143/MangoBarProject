import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export function createDatabase(dbPath) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS orders (
      order_id TEXT PRIMARY KEY,
      payment_id TEXT,
      amount_paise INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'INR',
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
  `);

  const insertOrderStmt = db.prepare(`
    INSERT INTO orders (
      order_id, payment_id, amount_paise, currency, status, settlement_state,
      utr, verification_tag, items_json, delivery_json, checkout_url, mode, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const getOrderStmt = db.prepare(`SELECT * FROM orders WHERE order_id = ?`);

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

  return {
    createOrder(order) {
      const now = new Date().toISOString();
      insertOrderStmt.run(
        order.orderId,
        order.paymentId ?? null,
        order.amountPaise,
        order.currency ?? 'INR',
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
      const row = getOrderStmt.get(orderId);
      if (!row) return null;
      return {
        orderId: row.order_id,
        paymentId: row.payment_id,
        amountPaise: row.amount_paise,
        amountRupees: Number((row.amount_paise / 100).toFixed(2)),
        currency: row.currency,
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
