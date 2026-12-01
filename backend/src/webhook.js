import crypto from 'node:crypto';

export function computeSignature(secret, rawBodyBuffer) {
  return (
    'sha256=' +
    crypto.createHmac('sha256', secret).update(rawBodyBuffer).digest('hex')
  );
}

export function verifyWebhookSignature({ secret, rawBodyBuffer, signatureHeader }) {
  if (!secret || !signatureHeader || typeof signatureHeader !== 'string') {
    return false;
  }
  const expected = computeSignature(secret, rawBodyBuffer);
  const sigBuf = Buffer.from(signatureHeader, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

const VALID_OUTCOMES = new Set([
  'OBSERVED_SUCCESS',
  'RECONCILED',
  'MANUAL_REVIEW',
  'SUCCESS',
  'FAILED',
  'EXPIRED',
  'CANCELLED',
]);

export function processYoupiWebhook({ db, secret, rawBodyBuffer, headers }) {
  const signature =
    headers['x-gateway-signature'] || headers['X-Gateway-Signature'] || '';

  if (!verifyWebhookSignature({ secret, rawBodyBuffer, signatureHeader: signature })) {
    return { statusCode: 401, body: { error: 'Invalid webhook signature' } };
  }

  let payload;
  try {
    payload = JSON.parse(rawBodyBuffer.toString('utf8'));
  } catch {
    return { statusCode: 400, body: { error: 'Invalid JSON payload' } };
  }

  const orderId = payload?.orderId;
  const event = payload?.event;
  if (!orderId || !event || !VALID_OUTCOMES.has(event)) {
    return { statusCode: 400, body: { error: 'Missing or unsupported webhook event/orderId' } };
  }

  const existing = db.getOrder(orderId);
  if (!existing) {
    return { statusCode: 404, body: { error: `Unknown orderId: ${orderId}` } };
  }

  if (
    typeof payload.amountPaise === 'number' &&
    payload.amountPaise !== existing.amountPaise
  ) {
    return { statusCode: 409, body: { error: 'ORDER_AMOUNT_MISMATCH' } };
  }

  const deliveryId =
    payload.deliveryId ||
    headers['x-gateway-delivery-id'] ||
    headers['X-Gateway-Delivery-Id'] ||
    null;

  const settlementState =
    payload.settlementState ||
    (event === 'RECONCILED'
      ? 'RECONCILED'
      : event === 'OBSERVED_SUCCESS'
        ? 'NOT_RECONCILED'
        : event === 'SUCCESS'
          ? 'NOT_BANK_SETTLEMENT'
          : existing.settlementState);

  const result = db.applyWebhookOutcome({
    deliveryId,
    orderId,
    event,
    settlementState,
    utr: payload.utr,
    verificationTag: payload.verificationTag,
    paymentId: payload.paymentId,
  });

  return {
    statusCode: 200,
    body: {
      received: true,
      duplicate: result.duplicate,
      order: result.order,
    },
  };
}
