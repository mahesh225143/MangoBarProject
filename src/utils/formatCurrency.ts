import { SITE_CONFIG } from '../data/siteConfig';

/**
 * Formats a product or cart price in INR.
 * Returns a clean fallback label when the owner has not yet set a numeric price.
 */
export function formatCurrency(amount: number | null): string {
  if (amount === null || Number.isNaN(amount)) {
    return `${SITE_CONFIG.currencySymbol}___ (Confirm on WhatsApp)`;
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Compact price badge for product cards when price is unconfigured vs configured.
 */
export function formatCardPrice(amount: number | null): string {
  if (amount === null || Number.isNaN(amount)) {
    return 'Price on WhatsApp';
  }
  return formatCurrency(amount);
}
