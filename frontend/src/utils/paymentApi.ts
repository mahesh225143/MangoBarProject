import type { CartItem, DeliveryDetails } from '../context/CartContext';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:4000'
).replace(/\/$/, '');

export const AUTH_TOKEN_KEY = 'mango_bar_auth_token_v1';

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phoneNumber: string;
  email: string;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface RequestOtpResponse {
  sent: boolean;
  mode: 'local_sandbox' | 'live_sms';
  phoneNumber: string;
  expiresInSec: number;
  demoOtp?: string;
}

export interface BackendOrderRecord {
  orderId: string;
  paymentId: string;
  userId?: string | null;
  amountPaise: number;
  amountRupees: number;
  currency: string;
  paymentMethod?: string;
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

export interface ReverseGeocodeResult {
  address: string;
  landmark: string;
  displayName: string;
  coords: { lat: number; lon: number };
}

function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function requestCustomerOtp(payload: {
  mode: 'login' | 'register';
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  email?: string;
  identifier?: string;
}): Promise<RequestOtpResponse> {
  return apiRequest('/api/auth/request-otp', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function verifyCustomerOtp(payload: {
  identifier: string;
  code: string;
}): Promise<{ token: string; user: AuthUser }> {
  return apiRequest('/api/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchCurrentCustomer(): Promise<AuthUser> {
  const data = await apiRequest<{ user: AuthUser }>('/api/auth/me');
  return data.user;
}

export async function logoutCustomer(): Promise<void> {
  await apiRequest('/api/auth/logout', { method: 'POST' });
}

export async function reverseGeocodeCoords(
  lat: number,
  lon: number
): Promise<ReverseGeocodeResult> {
  return apiRequest(
    `/api/location/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`
  );
}

function serializeItems(items: CartItem[]) {
  return items.map((i) => ({
    id: i.product.id,
    name: i.product.name,
    price: i.product.price,
    quantity: i.quantity,
  }));
}

export async function logWhatsAppOrder(
  items: CartItem[],
  deliveryDetails: DeliveryDetails,
  upiMeta?: { orderRef?: string; upiPaid?: boolean; utr?: string }
): Promise<BackendOrderRecord> {
  const data = await apiRequest<{ order: BackendOrderRecord }>('/api/orders/whatsapp', {
    method: 'POST',
    body: JSON.stringify({
      items: serializeItems(items),
      deliveryDetails,
      ...upiMeta,
    }),
  });
  return data.order;
}

export async function createBackendPayment(
  items: CartItem[],
  deliveryDetails: DeliveryDetails
): Promise<BackendOrderRecord> {
  return apiRequest('/api/payments/create', {
    method: 'POST',
    body: JSON.stringify({
      items: serializeItems(items),
      deliveryDetails,
    }),
  });
}

export async function fetchPaymentStatus(orderId: string): Promise<BackendOrderRecord> {
  const data = await apiRequest<{ order: BackendOrderRecord }>(
    `/api/payments/${encodeURIComponent(orderId)}`
  );
  return data.order;
}

export async function triggerSandboxWebhook(
  orderId: string,
  options: { event?: 'OBSERVED_SUCCESS' | 'RECONCILED'; utr?: string } = {}
): Promise<{ order: BackendOrderRecord; redirectUrl: string }> {
  return apiRequest(
    `/api/payments/${encodeURIComponent(orderId)}/simulate-webhook`,
    {
      method: 'POST',
      body: JSON.stringify(options),
    }
  );
}

export function getExcelExportUrl(): string {
  return `${API_BASE_URL}/api/orders/export`;
}
