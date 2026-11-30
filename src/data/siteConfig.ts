export interface SiteConfig {
  brandName: string;
  instagramHandle: string;
  instagramUrl: string;
  tagline: string;
  mainHeadline: string;
  whatsappDisplayNumber: string;
  whatsappUrlNumber: string;
  defaultWhatsAppMessage: string;
  currencySymbol: string;
  upiId: string;
  upiPayeeName: string;
  deliveryFee: number;
  deliveryFeeLabel: string;
  location: string | null;
  businessHours: string | null;
  mapsUrl: string | null;
}

export const SITE_CONFIG: SiteConfig = {
  brandName: 'MANGO BAR',
  instagramHandle: 'THE MANGO BAR',
  instagramUrl: 'https://www.instagram.com/tha_mango_bar?hvrq=dWs1eWo1aHQzN3p0',
  tagline: 'Limited Time – Beat the Heat with a Mango Treat',
  mainHeadline: "NOT JUST MANGOES. IT'S MANGO MADNESS!",
  whatsappDisplayNumber: '+91 9381261779',
  whatsappUrlNumber: '919381261779',
  defaultWhatsAppMessage:
    "Hey Mango Bar! 🥭💛 I'm craving something sweet, creamy & refreshing! Can't wait to enjoy some of your delicious Mango Bar treats. Let's make my day sweeter! I'd love to place an order! 😋",
  currencySymbol: '₹',
  upiId: '7032016215-2@ybl',
  upiPayeeName: 'MANGO BAR',
  deliveryFee: 0,
  deliveryFeeLabel: 'Paid directly to Rapido rider',
  location: null,
  businessHours: null,
  mapsUrl: null,
};
