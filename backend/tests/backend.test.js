import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import test from 'node:test';
import { createAppServer } from '../src/server.js';
import { computeSignature } from '../src/webhook.js';

function startTestServer(overrides = {}) {
  const { server, db, config } = createAppServer({
    port: 0,
    dbPath: ':memory:',
    youpiWebhookSecret: 'test_secret_123',
    ...overrides,
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}`,
        db,
        config,
        close: () =>
          new Promise((res) => {
            server.close(() => {
              db.close();
              res();
            });
          }),
      });
    });
  });
}

test('creates order, rejects invalid webhook signature, accepts valid signed webhook, and deduplicates retries', async () => {
  const srv = await startTestServer();
  try {
    const createRes = await fetch(`${srv.baseUrl}/api/payments/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: [{ id: 'mania', name: 'Mango Mania', price: 69, quantity: 2 }],
        deliveryDetails: {
          customerName: 'Aarav',
          phoneNumber: '9876543210',
          address: 'Flat 4B, Jubilee Hills',
        },
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.amountPaise, 13800);
    assert.equal(created.status, 'ACTIVE');

    const payload = {
      event: 'OBSERVED_SUCCESS',
      method: 'UPI',
      settlementState: 'NOT_RECONCILED',
      orderId: created.orderId,
      amount: '138.00',
      amountPaise: 13800,
      utr: '412345678901',
      paymentId: created.paymentId,
      deliveryId: crypto.randomUUID(),
    };
    const rawBody = Buffer.from(JSON.stringify(payload), 'utf8');

    // Invalid signature -> 401
    const badRes = await fetch(`${srv.baseUrl}/api/youpi-webhook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Gateway-Signature': 'sha256=' + '0'.repeat(64),
      },
      body: rawBody,
    });
    assert.equal(badRes.status, 401);

    // Valid signature -> 200
    const sig = computeSignature('test_secret_123', rawBody);
    const goodRes = await fetch(`${srv.baseUrl}/api/youpi-webhook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Gateway-Signature': sig,
        'X-Gateway-Delivery-Id': payload.deliveryId,
      },
      body: rawBody,
    });
    assert.equal(goodRes.status, 200);
    const goodBody = await goodRes.json();
    assert.equal(goodBody.duplicate, false);
    assert.equal(goodBody.order.status, 'OBSERVED_SUCCESS');
    assert.equal(goodBody.order.utr, '412345678901');

    // Duplicate deliveryId -> idempotent 200 with duplicate: true
    const dupRes = await fetch(`${srv.baseUrl}/api/youpi-webhook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Gateway-Signature': sig,
        'X-Gateway-Delivery-Id': payload.deliveryId,
      },
      body: rawBody,
    });
    assert.equal(dupRes.status, 200);
    const dupBody = await dupRes.json();
    assert.equal(dupBody.duplicate, true);
  } finally {
    await srv.close();
  }
});

test('rejects webhook with mismatched amountPaise (409 ORDER_AMOUNT_MISMATCH)', async () => {
  const srv = await startTestServer();
  try {
    const createRes = await fetch(`${srv.baseUrl}/api/payments/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: [{ id: 'cloud', name: 'Mango Cloud Shake', price: 139, quantity: 1 }],
        deliveryDetails: { customerName: 'Test', phoneNumber: '9876543210', address: 'Road 1' },
      }),
    });
    const created = await createRes.json();

    const payload = {
      event: 'OBSERVED_SUCCESS',
      orderId: created.orderId,
      amountPaise: 100,
      deliveryId: crypto.randomUUID(),
    };
    const rawBody = Buffer.from(JSON.stringify(payload), 'utf8');
    const sig = computeSignature('test_secret_123', rawBody);

    const res = await fetch(`${srv.baseUrl}/api/youpi-webhook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Gateway-Signature': sig,
      },
      body: rawBody,
    });
    assert.equal(res.status, 409);
  } finally {
    await srv.close();
  }
});
