import { SITE_CONFIG } from '../data/siteConfig';
import type { CartItem } from '../context/CartContext';
import { formatCurrency } from './formatCurrency';

export interface BulkOrderDetails {
  customerName: string;
  phoneNumber: string;
  requirement: string;
  quantity: string;
  preferredDate: string;
  additionalMessage?: string;
}

/**
 * Builds the WhatsApp Click-to-Chat URL using the centralized business number.
 */
export function buildWhatsAppUrl(message: string): string {
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${SITE_CONFIG.whatsappUrlNumber}?text=${encodedMessage}`;
}

/**
 * Opens the business WhatsApp chat in a new tab with appropriate security attributes.
 */
export function openWhatsApp(message: string = SITE_CONFIG.defaultWhatsAppMessage): void {
  const url = buildWhatsAppUrl(message);
  window.open(url, '_blank', 'noopener,noreferrer');
}

/**
 * Formats the dynamic cart checkout message starting with the exact default greeting.
 */
export function buildCartCheckoutMessage(items: CartItem[]): string {
  const lines = items.map((item, index) => {
    const linePrice =
      item.product.price !== null
        ? formatCurrency(item.product.price * item.quantity)
        : '₹___';
    return `${index + 1}. ${item.product.name} x ${item.quantity} - ${linePrice}`;
  });

  const allPriced = items.every((item) => item.product.price !== null);
  const subtotalValue = allPriced
    ? items.reduce((sum, item) => sum + (item.product.price ?? 0) * item.quantity, 0)
    : null;

  const subtotalText = subtotalValue !== null ? formatCurrency(subtotalValue) : '₹___';
  const totalText = subtotalText;

  return [
    SITE_CONFIG.defaultWhatsAppMessage,
    '',
    'My Order:',
    ...lines,
    '',
    `Subtotal: ${subtotalText}`,
    `Total: ${totalText}`,
    '',
    'Please confirm my order. Thank you!',
  ].join('\n');
}

/**
 * Formats a bulk / event enquiry into a structured WhatsApp message.
 */
export function buildBulkOrderMessage(details: BulkOrderDetails): string {
  const parts = [
    SITE_CONFIG.defaultWhatsAppMessage,
    '',
    'Bulk / Party Order Enquiry:',
    `Name: ${details.customerName.trim()}`,
    `Phone: ${details.phoneNumber.trim()}`,
    `Product / Requirement: ${details.requirement.trim()}`,
    `Quantity: ${details.quantity.trim()}`,
    `Preferred Date: ${details.preferredDate.trim()}`,
  ];

  if (details.additionalMessage && details.additionalMessage.trim()) {
    parts.push(`Additional Notes: ${details.additionalMessage.trim()}`);
  }

  parts.push('', 'Please share availability and pricing. Thank you!');
  return parts.join('\n');
}
