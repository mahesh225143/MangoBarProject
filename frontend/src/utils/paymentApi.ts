import type { CartItem, DeliveryDetails } from '../context/CartContext';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:4000'
).replace(/\/$/, '');

export interface BackendOrderRecord {
  orderId: string;
  paymentId: string;
  amountPaise: number;
  amountRupees: number;
  currency: string;
  status: string;
  settlementState: string;
  utr: string | null;
  verificationTag: string | null;
  items: Array<{ id: string; name: string; price: number; quantity: number }>;
  deliveryDetails: Partial<DeliveryDetails>;
  checkoutUrl: string;
  mode: 'youpi_live' | 'local_sandbox';
  createdAt: string;
  updatedAt: string;
}

export async function createBackendPayment(
  items: CartItem[],
  deliveryDetails: DeliveryDetails
): Promise<BackendOrderRecord> {
  const res = await fetch(`${API_BASE_URL}/api/payments/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: items.map((i) => ({
        id: i.product.id,
        name: i.product.name,
        price: i.product.price,
        quantity: i.quantity,
      })),
      deliveryDetails,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error || `Backend error (${res.status})`);
  }

  return res.json();
}

export async function fetchPaymentStatus(orderId: string): Promise<BackendOrderRecord> {
  const res = await fetch(`${API_BASE_URL}/api/payments/${encodeURIComponent(orderId)}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error || `Order lookup failed (${res.status})`);
  }
  const data = await res.json();
  return data.order;
}

export async function triggerSandboxWebhook(
  orderId: string,
  options: { event?: 'OBSERVED_SUCCESS' | 'RECONCILED'; utr?: string } = {}
): Promise<{ order: BackendOrderRecord; redirectUrl: string }> {
  const res = await fetch(
    `${API_BASE_URL}/api/payments/${encodeURIComponent(orderId)}/simulate-webhook`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(options),
    }
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error || `Webhook trigger failed (${res.status})`);
  }
  return res.json();
}
