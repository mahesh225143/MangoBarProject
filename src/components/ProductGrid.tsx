import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { PRODUCT_CATEGORIES, PRODUCTS, type ProductCategory } from '../data/products';
import { ProductCard } from './ProductCard';
import { useCart } from '../hooks/useCart';
import { formatCurrency } from '../utils/formatCurrency';
import { buildCartCheckoutMessage, openWhatsApp } from '../utils/whatsapp';

interface ProductGridProps {
  showHeading?: boolean;
  initialCategory?: 'All' | ProductCategory;
}

export function ProductGrid({
  showHeading = true,
  initialCategory = 'All',
}: ProductGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>(
    initialCategory
  );
  const { items, totalItems, subtotal, openDrawer } = useCart();

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'All') return PRODUCTS;
    return PRODUCTS.filter((product) => product.category === selectedCategory);
  }, [selectedCategory]);

  const handleQuickCheckout = () => {
    if (items.length === 0) return;
    openWhatsApp(buildCartCheckoutMessage(items));
  };

  return (
    <section
      id="menu"
      className="menu-gradient scroll-mt-20 px-5 py-16 sm:px-10 lg:px-14 lg:py-20"
      aria-labelledby="menu-section-heading"
    >
      <div className="mx-auto max-w-[1300px]">
        {showHeading && (
          <div className="mx-auto max-w-[760px] text-center">
            <p className="text-xs font-black tracking-[0.15em] text-[#f15a24] uppercase">
              WARNING: SERIOUS MANGO CRAVINGS AHEAD
            </p>
            <h2
              id="menu-section-heading"
              className="font-display mt-3 text-[clamp(2.3rem,5vw,3.8rem)] leading-none font-black text-[#075b35]"
            >
              THE MANGO LINE-UP 🥭
            </h2>
            <p className="mt-3 text-base font-bold text-[#173b27]">
              Pick your mood. Add your favourites. We&apos;ll prepare your WhatsApp order in
              seconds.
            </p>
          </div>
        )}

        {/* Category Filter Tabs */}
        <div
          className="mt-8 flex flex-wrap items-center justify-center gap-2.5"
          role="tablist"
          aria-label="Filter menu by category"
        >
          {PRODUCT_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`cursor-pointer rounded-full px-5 py-2 text-sm font-black transition ${
                  active
                    ? 'bg-[#075b35] text-white shadow-sm'
                    : 'border border-[#f1d26b] bg-[#fffdf6] text-[#075b35] hover:bg-[#fff0ae]'
                }`}
              >
                {category === 'All' ? 'All Treats (5)' : category}
              </button>
            );
          })}
        </div>

        {/* 3-Column Product Card Grid */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Sticky Active Cart Bar matching reference (.cartbar) */}
        {totalItems > 0 && (
          <div className="sticky bottom-16 z-20 mx-auto mt-10 flex max-w-[760px] flex-col items-start justify-between gap-3 rounded-[20px] bg-[#064c2d] px-5 py-4 text-white shadow-2xl sm:bottom-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#075b35] text-[#ffc928]">
                <ShoppingCart className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-black tracking-wider text-[#ffc928] uppercase">
                  YOUR MANGO CART
                </p>
                <p className="text-sm font-bold text-[#fff4bd]">
                  {totalItems} item{totalItems === 1 ? '' : 's'} • {formatCurrency(subtotal)}
                </p>
              </div>
            </div>

            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <button
                type="button"
                onClick={openDrawer}
                className="cursor-pointer rounded-full border border-[#fff4bd]/40 px-4 py-2.5 text-xs font-black text-[#fff4bd] transition hover:bg-white/10"
              >
                Edit Cart
              </button>
              <Link
                to="/cart"
                className="rounded-full border border-[#fff4bd]/40 px-4 py-2.5 text-xs font-black text-[#fff4bd] transition hover:bg-white/10"
              >
                Full Cart
              </Link>
              <button
                type="button"
                onClick={handleQuickCheckout}
                className="flex-1 cursor-pointer rounded-full bg-[#ffc928] px-5 py-2.5 text-xs font-black tracking-wide text-[#143b27] uppercase transition hover:brightness-105 sm:flex-initial"
              >
                ORDER ON WHATSAPP ↗
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
