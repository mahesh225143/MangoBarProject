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

test('registers with First/Last Name + OTP, logs in via OTP, rejects bad OTP, and syncs Excel .xlsx ledger', async () => {
  const srv = await startTestServer();
  try {
    // Unauthenticated /api/auth/me -> 401
    const unauthRes = await fetch(`${srv.baseUrl}/api/auth/me`);
    assert.equal(unauthRes.status, 401);

    // Login OTP for unregistered user -> 404
    const missingLoginOtp = await fetch(`${srv.baseUrl}/api/auth/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'login', identifier: 'riya@example.com' }),
    });
    assert.equal(missingLoginOtp.status, 404);

    // Request Sign Up OTP with First Name, Last Name, Mobile Number & Email
    const reqRegOtp = await fetch(`${srv.baseUrl}/api/auth/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'register',
        firstName: 'Riya',
        lastName: 'Verma',
        phoneNumber: '+91 9876501234',
        email: 'Riya@Example.com',
      }),
    });
    assert.equal(reqRegOtp.status, 200);
    const otpPayload = await reqRegOtp.json();
    assert.match(otpPayload.demoOtp, /^\d{6}$/);

    // Wrong OTP -> 401
    const badVerify = await fetch(`${srv.baseUrl}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: '9876501234',
        code: otpPayload.demoOtp === '000000' ? '111111' : '000000',
      }),
    });
    assert.equal(badVerify.status, 401);

    // Correct OTP verifies and creates account
    const regVerifyRes = await fetch(`${srv.baseUrl}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: '9876501234',
        code: otpPayload.demoOtp,
      }),
    });
    assert.equal(regVerifyRes.status, 200);
    const regData = await regVerifyRes.json();
    assert.equal(regData.user.firstName, 'Riya');
    assert.equal(regData.user.lastName, 'Verma');
    assert.equal(regData.user.fullName, 'Riya Verma');
    assert.equal(regData.user.phoneNumber, '9876501234');
    assert.equal(regData.user.email, 'riya@example.com');
    assert.ok(regData.token);

    // Duplicate email / phone registration OTP -> 409
    const dupRegOtp = await fetch(`${srv.baseUrl}/api/auth/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'register',
        firstName: 'Riya',
        lastName: 'Duplicate',
        phoneNumber: '9999900000',
        email: 'riya@example.com',
      }),
    });
    assert.equal(dupRegOtp.status, 409);

    // Returning customer OTP login using Email Address
    const reqLoginOtp = await fetch(`${srv.baseUrl}/api/auth/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'login', identifier: 'riya@example.com' }),
    });
    assert.equal(reqLoginOtp.status, 200);
    const loginOtpData = await reqLoginOtp.json();

    const loginRes = await fetch(`${srv.baseUrl}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'riya@example.com', code: loginOtpData.demoOtp }),
    });
    assert.equal(loginRes.status, 200);
    const loginData = await loginRes.json();

    // Authenticated /api/auth/me -> 200
    const meRes = await fetch(`${srv.baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${loginData.token}` },
    });
    assert.equal(meRes.status, 200);
    const meData = await meRes.json();
    assert.equal(meData.user.fullName, 'Riya Verma');

    // Create WhatsApp order logged to backend & Excel
    const waRes = await fetch(`${srv.baseUrl}/api/orders/whatsapp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${loginData.token}`,
      },
      body: JSON.stringify({
        items: [{ id: 'mania', name: 'Mango Mania', price: 69, quantity: 1 }],
        deliveryDetails: {
          customerName: 'Riya Verma',
          phoneNumber: '9876501234',
          address: 'Banjara Hills Road 12, Hyderabad',
        },
      }),
    });
    assert.equal(waRes.status, 201);

    // Verify orders API & live .xlsx export
    const ordersRes = await fetch(`${srv.baseUrl}/api/orders`);
    assert.equal(ordersRes.status, 200);
    const ordersData = await ordersRes.json();
    assert.equal(ordersData.count, 1);
    assert.equal(ordersData.orders[0].deliveryDetails.customerName, 'Riya Verma');
    assert.equal(ordersData.orders[0].paymentMethod, 'WHATSAPP');

    const exportRes = await fetch(`${srv.baseUrl}/api/orders/export`);
    assert.equal(exportRes.status, 200);
    assert.equal(
      exportRes.headers.get('content-type'),
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    const xlsxBytes = Buffer.from(await exportRes.arrayBuffer());
    assert.equal(xlsxBytes[0], 0x50);
    assert.equal(xlsxBytes[1], 0x4b);
    assert.equal(xlsxBytes[2], 0x03);
    assert.equal(xlsxBytes[3], 0x04);
    assert.ok(xlsxBytes.includes(Buffer.from('xl/worksheets/sheet1.xml')));
    assert.ok(xlsxBytes.includes(Buffer.from('xl/worksheets/sheet2.xml')));

    // Logout invalidates token
    const logoutRes = await fetch(`${srv.baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${loginData.token}` },
    });
    assert.equal(logoutRes.status, 200);
    const afterLogoutMe = await fetch(`${srv.baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${loginData.token}` },
    });
    assert.equal(afterLogoutMe.status, 401);
  } finally {
    await srv.close();
  }
});
