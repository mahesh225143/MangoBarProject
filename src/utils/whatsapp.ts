import { SITE_CONFIG } from '../data/siteConfig';
import type { CartItem, DeliveryDetails } from '../context/CartContext';

export interface BulkOrderDetails {
  customerName: string;
  phoneNumber: string;
  eventType: string;
  preferredDate: string;
  guests: string;
  additionalMessage?: string;
}

export interface CartCheckoutOptions {
  orderRef?: string;
  upiPaid?: boolean;
  utr?: string;
  hasScreenshot?: boolean;
  deliveryDetails?: DeliveryDetails;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappUrlNumber}?text=${encodeURIComponent(message)}`;
}

export function openWhatsApp(message: string = SITE_CONFIG.defaultWhatsAppMessage): void {
  const url = buildWhatsAppUrl(message);
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function buildCartCheckoutMessage(
  items: CartItem[],
  options: CartCheckoutOptions = {}
): string {
  const lines = items.map(
    (item) => `${item.product.name} x ${item.quantity} = ₹${item.product.price * item.quantity}`
  );
  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const deliveryFee = items.length > 0 ? SITE_CONFIG.deliveryFee : 0;
  const total = subtotal + deliveryFee;
  const deliveryLine =
    deliveryFee > 0
      ? `Delivery Fee: ₹${deliveryFee}`
      : `Delivery Fee: ${SITE_CONFIG.deliveryFeeLabel}`;

  const d = options.deliveryDetails;
  const hasDeliveryInfo =
    d && (d.customerName.trim() || d.phoneNumber.trim() || d.address.trim());

  const deliverySection = hasDeliveryInfo
    ? `\n\nDelivery Details:\n${
        d.customerName.trim() ? `Name: ${d.customerName.trim()}\n` : ''
      }${d.phoneNumber.trim() ? `Phone: ${d.phoneNumber.trim()}\n` : ''}${
        d.address.trim() ? `Address: ${d.address.trim()}\n` : ''
      }${d.landmark.trim() ? `Landmark: ${d.landmark.trim()}\n` : ''}${
        d.instructions.trim() ? `Instructions: ${d.instructions.trim()}` : ''
      }`.trimEnd()
    : '';

  const paymentNote = options.upiPaid
    ? `\nPayment Status: Payment Done (Direct UPI to ${SITE_CONFIG.upiId})${
        options.orderRef ? `\nOrder Ref: ${options.orderRef}` : ''
      }${options.utr?.trim() ? `\nUTR / Transaction ID: ${options.utr.trim()}` : ''}${
        options.hasScreenshot ? '\nPayment Screenshot: Attaching in this WhatsApp chat' : ''
      }`
    : '\nPayment Status: Payment Not Done Yet (Pay on confirmation)';

  return `Hi Mango Bar! 🥭 I'd like to place an order:\n\n${lines.join('\n')}\n\nSubtotal: ₹${subtotal}\n${deliveryLine}\nTotal (Items): ₹${total}${deliverySection}${paymentNote}\n\nPlease confirm availability and delivery.`;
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
