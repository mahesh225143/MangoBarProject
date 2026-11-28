import { ShoppingCart } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { ProductCard } from './ProductCard';
import { useCart } from '../hooks/useCart';
import { formatCurrency } from '../utils/formatCurrency';
import { buildCartCheckoutMessage, openWhatsApp } from '../utils/whatsapp';

interface ProductGridProps {
  showHeading?: boolean;
}

export function ProductGrid({ showHeading = true }: ProductGridProps) {
  const { items, totalItems, subtotal, openDrawer } = useCart();

  const handleQuickCheckout = () => {
    if (items.length === 0) return;
    openWhatsApp(buildCartCheckoutMessage(items));
  };

  return (
    <section
      id="menu"
      className="menu-gradient scroll-mt-16 px-5 py-16 sm:px-10 lg:px-14 lg:py-20"
      aria-labelledby="menu-section-heading"
    >
      <div className="mx-auto max-w-[1300px]">
        {showHeading && (
          <div className="mx-auto max-w-[760px] text-center">
            <p className="text-[0.78rem] font-black tracking-[0.15em] text-[#f15a24] uppercase">
              WARNING: SERIOUS MANGO CRAVINGS AHEAD
            </p>
            <h2
              id="menu-section-heading"
              className="font-display mt-3 text-[clamp(2.4rem,5vw,4rem)] leading-none font-extrabold text-[#075b35]"
            >
              THE MANGO LINE-UP 🥭
            </h2>
            <p className="mt-3 text-base font-bold text-[#173b27]">
              Pick your mood. Add your favourites. We&apos;ll prepare your WhatsApp order in
              seconds.
            </p>
          </div>
        )}

        {/* 3-Column Product Grid matching reference */}
        <div className="mx-auto mt-10 grid max-w-[480px] gap-[22px] md:max-w-none md:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Sticky Active Cart Bar matching reference (.cartbar) */}
        {totalItems > 0 && (
          <div className="sticky bottom-3 z-10 mx-auto mt-10 flex max-w-[700px] flex-wrap items-center justify-between gap-3 rounded-[20px] bg-[#064c2d] px-[18px] py-[14px] text-white shadow-2xl">
            <button
              type="button"
              onClick={openDrawer}
              className="flex cursor-pointer items-center gap-3 text-left"
            >
              <ShoppingCart className="h-5 w-5 shrink-0 text-[#ffc928]" aria-hidden="true" />
              <div>
                <p className="text-sm font-black tracking-wide text-white uppercase">
                  YOUR MANGO CART
                </p>
                <p className="text-xs font-bold text-[#fff4bd]">
                  {totalItems} item{totalItems === 1 ? '' : 's'} • {formatCurrency(subtotal)}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={handleQuickCheckout}
              className="cursor-pointer rounded-full bg-[#ffc928] px-5 py-2.5 text-xs font-black tracking-wide text-[#143b27] uppercase transition hover:brightness-105"
            >
              ORDER ON WHATSAPP ↗
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
