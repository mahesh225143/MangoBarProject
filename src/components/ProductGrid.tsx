import { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { PRODUCT_CATEGORIES, PRODUCTS, type ProductCategory } from '../data/products';
import { ProductCard } from './ProductCard';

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

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'All') return PRODUCTS;
    return PRODUCTS.filter((product) => product.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <section
      id="menu"
      className="scroll-mt-20 py-16 sm:py-20"
      aria-labelledby="menu-section-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {showHeading && (
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF8E1] px-4 py-1.5 text-xs font-extrabold tracking-wider text-[#EA580C] uppercase ring-1 ring-[#FFB800]/40">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Freshly Prepared Treats
            </span>
            <h2
              id="menu-section-heading"
              className="font-display mt-3 text-3xl font-bold tracking-tight text-[#2A1A0A] sm:text-4xl"
            >
              Our Signature Mango &amp; Melon Menu
            </h2>
            <p className="mt-3 text-base text-[#5C3D1E]">
              Choose your favourites, adjust quantities, and place your order directly on WhatsApp
              for fresh preparation.
            </p>
          </div>
        )}

        {/* Category Filter Pills */}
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
                className={`cursor-pointer rounded-full px-5 py-2 text-sm font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7A00] ${
                  active
                    ? 'bg-[#2A1A0A] text-[#FFD43B] shadow-md'
                    : 'border border-[#FFB800]/35 bg-white text-[#5C3D1E] hover:border-[#FF7A00] hover:bg-[#FFF8E1]'
                }`}
              >
                {category === 'All' ? 'All Treats (5)' : category}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
