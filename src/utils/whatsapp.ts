import { SITE_CONFIG } from '../data/siteConfig';
import type { CartItem } from '../context/CartContext';

export interface BulkOrderDetails {
  customerName: string;
  phoneNumber: string;
  eventType: string;
  preferredDate: string;
  guests: string;
  additionalMessage?: string;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappUrlNumber}?text=${encodeURIComponent(message)}`;
}

export function openWhatsApp(message: string = SITE_CONFIG.defaultWhatsAppMessage): void {
  const url = buildWhatsAppUrl(message);
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function buildCartCheckoutMessage(items: CartItem[]): string {
  const lines = items.map(
    (item) => `${item.product.name} x ${item.quantity} = ₹${item.product.price * item.quantity}`
  );
  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return `Hi Mango Bar! 🥭 I'd like to place an order:\n\n${lines.join('\n')}\n\nTotal: ₹${total}\n\nPlease confirm availability, delivery/pickup options and any charges.`;
}

export function buildBulkOrderMessage(details: BulkOrderDetails): string {
  const val = (v?: string) => (v && v.trim() ? v.trim() : 'Not specified');
  return [
    "Hi Mango Bar! 🥭 I'd like a custom bulk-order quote.",
    `Name: ${val(details.customerName)}`,
    `Contact: ${val(details.phoneNumber)}`,
    `Event: ${val(details.eventType)}`,
    `Date: ${val(details.preferredDate)}`,
    `Guests: ${val(details.guests)}`,
    `Custom menu/details: ${val(details.additionalMessage)}`,
  ].join('\n');
}
