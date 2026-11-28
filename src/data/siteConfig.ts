/**
 * Central business & brand configuration for MANGO BAR.
 * Update WhatsApp settings, Instagram URL, location, and operating hours here.
 */

export interface SiteConfig {
  brandName: string;
  instagramHandle: string;
  instagramUrl: string;
  instagramNote: string;
  tagline: string;
  mainHeadline: string;
  whatsappDisplayNumber: string;
  whatsappUrlNumber: string;
  defaultWhatsAppMessage: string;
  currencySymbol: string;
  /**
   * Set your store address when ready, or leave as null until confirmed.
   * Example: "Shop 12, Jubilee Hills Road No. 36, Hyderabad"
   */
  location: string | null;
  /**
   * Set your operating hours when ready, or leave as null until confirmed.
   * Example: "Daily: 11:00 AM – 11:00 PM"
   */
  businessHours: string | null;
  /**
   * Optional Google Maps link when location is finalized.
   */
  mapsUrl: string | null;
}

export const SITE_CONFIG: SiteConfig = {
  brandName: 'MANGO BAR',
  instagramHandle: 'THE MANGO BAR',
  // Update with the exact Instagram profile URL once created/verified
  instagramUrl: 'https://www.instagram.com/',
  instagramNote: 'Follow @THE MANGO BAR on Instagram',
  tagline: 'Limited Time - Beat the Heat with a Mango Treat',
  mainHeadline: "NOT JUST MANGOES. IT'S MANGO MADNESS!",
  whatsappDisplayNumber: '+91 9381261779',
  whatsappUrlNumber: '919381261779',
  defaultWhatsAppMessage:
    'Hey Mango Bar! 🥭 I’m craving some MANGO BAR goodness! I’d like to place an order.',
  currencySymbol: '₹',
  location: null,
  businessHours: null,
  mapsUrl: null,
};
