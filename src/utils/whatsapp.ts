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
  screenshotName?: string;
  deliveryDetails?: DeliveryDetails;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappUrlNumber}?text=${encodeURIComponent(message)}`;
}

export function openWhatsApp(message: string = SITE_CONFIG.defaultWhatsAppMessage): void {
  const url = buildWhatsAppUrl(message);
  window.open(url, '_blank', 'noopener,noreferrer');
}

async function copyImageFileToClipboard(file: File): Promise<boolean> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.clipboard?.write ||
    typeof ClipboardItem === 'undefined'
  ) {
    return false;
  }
  try {
    const imgUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = imgUrl;
      });
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return false;
      ctx.drawImage(img, 0, 0);
      const pngBlob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png')
      );
      if (!pngBlob) return false;
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
      return true;
    } finally {
      URL.revokeObjectURL(imgUrl);
    }
  } catch {
    return false;
  }
}

/**
 * Opens WhatsApp with the order text and, when a payment screenshot is provided:
 * - On mobile browsers supporting Web Share with files, shares both the image + text.
 * - Otherwise copies the screenshot to clipboard (for instant Ctrl+V / paste in WhatsApp)
 *   and opens wa.me with the pre-filled message + UTR.
 */
export async function sendOrderWithOptionalScreenshot(
  message: string,
  screenshotFile?: File | null
): Promise<'shared' | 'copied_and_opened' | 'opened'> {
  if (screenshotFile) {
    const isMobile =
      typeof navigator !== 'undefined' &&
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (
      isMobile &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [screenshotFile] })
    ) {
      try {
        await navigator.share({
          files: [screenshotFile],
          text: message,
          title: 'Mango Bar Order & Payment Screenshot',
        });
        return 'shared';
      } catch {
        // Fall back to clipboard + wa.me
      }
    }

    const copied = await copyImageFileToClipboard(screenshotFile);
    openWhatsApp(message);
    return copied ? 'copied_and_opened' : 'opened';
  }

  openWhatsApp(message);
  return 'opened';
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

  const screenshotLabel = options.screenshotName
    ? `Attaching in this WhatsApp chat (${options.screenshotName})`
    : 'Attaching in this WhatsApp chat';

  const paymentNote = options.upiPaid
    ? `\nPayment Status: Payment Done (Direct UPI to ${SITE_CONFIG.upiId})${
        options.orderRef ? `\nOrder Ref: ${options.orderRef}` : ''
      }${options.utr?.trim() ? `\nUTR / Transaction ID: ${options.utr.trim()}` : ''}${
        options.hasScreenshot ? `\nPayment Screenshot: ${screenshotLabel}` : ''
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
