# MANGO BAR — Tropical Fruit & Dessert Ordering App

> **NOT JUST MANGOES. IT'S MANGO MADNESS!**  
> *Limited Time - Beat the Heat with a Mango Treat*

A responsive, interactive React + TypeScript + Vite web application for **MANGO BAR** featuring a signature menu, persistent LocalStorage cart, WhatsApp Click-to-Chat ordering, and bulk/party order enquiries.

## Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **React Router DOM** (`/`, `/menu`, `/cart`)
- **Framer Motion** (smooth transitions & reduced-motion aware)
- **Lucide React** (crisp UI icons)
- **React Context + LocalStorage** (persistent shopping cart)

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Type-check and build for production
npm run lint
npm run build

# 4. Preview production build locally
npm run preview
```

## Owner Configuration Checklist

Before launching publicly, update the business details in two central files:

1. **Product Prices (`src/data/products.ts`)**
   - Each product currently has `price: null` so no prices are invented.
   - Replace `null` with your INR price (e.g. `price: 160`) to automatically show exact prices, cart subtotals, totals, and itemised WhatsApp checkout totals.

2. **Contact, Location, Hours & Socials (`src/data/siteConfig.ts`)**
   - `whatsappDisplayNumber` / `whatsappUrlNumber`: Currently set to `+91 9381261779` (`919381261779`).
   - `defaultWhatsAppMessage`: Preserved verbatim for all WhatsApp entry points.
   - `instagramUrl`: Currently points to `https://www.instagram.com/` — replace with the exact `@THE MANGO BAR` profile URL.
   - `location`, `businessHours`, and `mapsUrl`: Currently `null` — set these strings when your store address and timings are finalised.
