import { SITE_CONFIG } from '../data/siteConfig';

export interface UpiLinkOptions {
  amount: number;
  orderRef: string;
  note?: string;
}

export function generateOrderReference(): string {
  const stamp = Date.now().toString().slice(-6);
  const rand = Math.floor(100 + Math.random() * 900);
  return `MB${stamp}-${rand}`;
}

export function buildUpiDeepLink({ amount, orderRef, note }: UpiLinkOptions): string {
  const params = new URLSearchParams({
    pa: SITE_CONFIG.upiId,
    pn: SITE_CONFIG.upiPayeeName,
    tr: orderRef,
    tn: note ?? `Mango Bar Order ${orderRef}`,
    am: amount.toFixed(2),
    cu: 'INR',
  });
  return `upi://pay?${params.toString()}`;
}
