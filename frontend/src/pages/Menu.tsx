import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MessageCircle, ShoppingCart } from 'lucide-react';
import { ProductGrid } from '../components/ProductGrid';
import { BulkOrderForm } from '../components/BulkOrderForm';
import { useCart } from '../hooks/useCart';
import { SITE_CONFIG } from '../data/siteConfig';
import { openWhatsApp } from '../utils/whatsapp';

export function Menu() {
  const { totalItems, openDrawer } = useCart();

  useEffect(() => {
    document.title = 'Our Menu | MANGO BAR — Real Mango Energy';
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  return (
    <div>
      {/* Menu Header Banner */}
      <section className="hero-gradient px-5 py-12 sm:px-10 lg:px-14 lg:py-16">
        <div className="mx-auto flex max-w-[1300px] flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="mb-3">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-sm font-black text-[#f15a24] transition hover:text-[#075b35]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Home
              </Link>
            </div>
            <span className="eyebrow-shadow inline-flex items-center rounded-full border border-[#f6cf4d] bg-[#fff8df] px-4 py-1.5 text-xs font-black tracking-wide text-[#075b35] uppercase">
              🌱 {SITE_CONFIG.tagline}
            </span>
            <h1 className="font-display mt-4 text-[clamp(2.4rem,5vw,4rem)] leading-none font-black text-[#075b35]">
              THE MANGO LINE-UP 🥭
            </h1>
            <p className="mt-3 text-base font-bold text-[#173b27]">
              Pick your mood. Add your favourites. Every treat is freshly prepared with real
              fruit and hygienic care.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={openDrawer}
              className="pill-shadow inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#075b35] px-5 py-3 text-sm font-black text-white transition hover:bg-[#13834c]"
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              Cart ({totalItems})
            </button>
            <Link
              to="/cart"
              className="pill-shadow inline-flex items-center rounded-full border-2 border-[#f0b51a] bg-[#fff7d5] px-5 py-3 text-sm font-black text-[#075b35] transition hover:bg-white"
            >
              View Full Cart
            </Link>
            <button
              type="button"
              onClick={() => openWhatsApp(SITE_CONFIG.defaultWhatsAppMessage)}
              className="pill-shadow inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#16a45c] px-5 py-3 text-sm font-black text-white transition hover:bg-[#13834c]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Quick WhatsApp Order
            </button>
          </div>
        </div>
      </section>

      <ProductGrid showHeading={false} />
      <BulkOrderForm />
    </div>
  );
}
