import { SITE_CONFIG } from '../data/siteConfig';

export interface UpiLinkOptions {
  amount?: number;
  orderRef?: string;
  note?: string;
  includeAmount?: boolean;
}

export function generateOrderReference(): string {
  const stamp = Date.now().toString().slice(-6);
  const rand = Math.floor(100 + Math.random() * 900);
  return `MB${stamp}-${rand}`;
}

/**
 * Builds an NPCI-compatible UPI deep link for a personal/P2P VPA.
 * Avoids `tr` (merchant-only parameter that triggers PSP risk blocks on personal VPAs)
 * and uses `%20` encoding instead of `+` while keeping `@` unescaped in `pa`.
 */
export function buildUpiDeepLink({
  amount,
  orderRef,
  note,
  includeAmount = true,
}: UpiLinkOptions): string {
  const parts: string[] = [
    `pa=${SITE_CONFIG.upiId}`,
    `pn=${encodeURIComponent(SITE_CONFIG.upiPayeeName)}`,
  ];

  if (includeAmount && typeof amount === 'number' && amount > 0) {
    parts.push(`am=${amount.toFixed(2)}`);
  }

  parts.push('cu=INR');

  if (includeAmount && (note || orderRef)) {
    const cleanNote = (note ?? `Mango Bar ${orderRef ?? ''}`).trim();
    if (cleanNote) {
      parts.push(`tn=${encodeURIComponent(cleanNote)}`);
    }
  }

  return `upi://pay?${parts.join('&')}`;
}
