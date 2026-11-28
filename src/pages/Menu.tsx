import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, ShoppingBag, Sparkles } from 'lucide-react';
import { ProductGrid } from '../components/ProductGrid';
import { BulkOrderForm } from '../components/BulkOrderForm';
import { useCart } from '../hooks/useCart';
import { SITE_CONFIG } from '../data/siteConfig';
import { openWhatsApp } from '../utils/whatsapp';

export function Menu() {
  const { totalItems, openDrawer } = useCart();

  useEffect(() => {
    document.title = 'Menu | MANGO BAR — Fresh Mango Bowls, Thick Shakes & More';
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  return (
    <div>
      {/* Menu Page Banner */}
      <section className="bg-gradient-to-br from-[#FFF4CC] via-[#FFF9E3] to-[#FFFDF5] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold tracking-wider text-[#EA580C] uppercase shadow-xs ring-1 ring-[#FFB800]/40">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {SITE_CONFIG.tagline}
              </span>
              <h1 className="font-display mt-3 text-4xl font-bold tracking-tight text-[#2A1A0A] sm:text-5xl">
                Explore the MANGO BAR Menu
              </h1>
              <p className="mt-3 text-base text-[#5C3D1E]">
                Every treat is freshly blended and chilled using ripe mangoes, rich cream,
                crunchy dry fruits, and strict hygiene.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={openDrawer}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#FFB800]/50 bg-white px-5 py-3 text-sm font-bold text-[#2A1A0A] shadow-xs transition hover:bg-[#FFF8E1]"
              >
                <ShoppingBag className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
                Cart ({totalItems})
              </button>
              <Link
                to="/cart"
                className="inline-flex items-center gap-2 rounded-full bg-[#2A1A0A] px-5 py-3 text-sm font-bold text-[#FFD43B] transition hover:bg-[#5C3D1E]"
              >
                Go to Checkout
              </Link>
              <button
                type="button"
                onClick={() => openWhatsApp(SITE_CONFIG.defaultWhatsAppMessage)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#16A34A] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#15803D]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Quick WhatsApp Order
              </button>
            </div>
          </div>
        </div>
      </section>

      <ProductGrid showHeading={false} />
      <BulkOrderForm />
    </div>
  );
}
