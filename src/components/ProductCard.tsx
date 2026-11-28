import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Minus, Plus, ShoppingBag, Sparkles } from 'lucide-react';
import type { Product } from '../data/products';
import { formatCardPrice } from '../utils/formatCurrency';
import { useCart } from '../hooks/useCart';

interface ProductCardProps {
  product: Product;
  index?: number;
}

const TAG_STYLES: Record<NonNullable<Product['tag']>, string> = {
  Bestseller: 'bg-[#FF7A00] text-white',
  'Seasonal Special': 'bg-[#16A34A] text-white',
  '100% Pure Fruit': 'bg-[#FFB800] text-[#2A1A0A]',
  'Signature Classic': 'bg-[#2A1A0A] text-[#FFD43B]',
};

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addToCart, getItemQuantity, lastAddedProductId } = useCart();
  const [quantity, setQuantity] = useState(1);

  const inCartQuantity = getItemQuantity(product.id);
  const justAdded = lastAddedProductId === product.id;

  const handleAdd = () => {
    addToCart(product, quantity);
    setQuantity(1);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay: Math.min(index * 0.05, 0.2) }}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#FFB800]/30 bg-white shadow-md shadow-[#FFB800]/10 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FF7A00]/60 hover:shadow-xl hover:shadow-[#FF7A00]/15"
    >
      {/* Product Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#FFF8E1]">
        <img
          src={product.image}
          alt={product.imageAlt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Tag Badge */}
        {product.tag && (
          <span
            className={`absolute top-3.5 left-3.5 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold tracking-wide shadow-md ${
              TAG_STYLES[product.tag]
            }`}
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {product.tag}
          </span>
        )}

        {/* In-cart count pill */}
        {inCartQuantity > 0 && (
          <span className="absolute top-3.5 right-3.5 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#15803D] shadow-md backdrop-blur-xs">
            {inCartQuantity} in cart
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl font-bold text-[#2A1A0A]">
            {product.name}
          </h3>
          <span className="shrink-0 rounded-full bg-[#FFF8E1] px-3 py-1 text-xs font-extrabold text-[#B45309] ring-1 ring-[#FFB800]/40">
            {formatCardPrice(product.price)}
          </span>
        </div>

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#5C3D1E]">
          {product.description}
        </p>

        {/* Highlight Chips */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {product.highlights.map((highlight) => (
            <span
              key={highlight}
              className="rounded-full bg-[#F0FDF4] px-2.5 py-1 text-[11px] font-semibold text-[#15803D]"
            >
              {highlight}
            </span>
          ))}
        </div>

        {/* Quantity & Add to Cart Row */}
        <div className="mt-5 flex items-center gap-2.5 border-t border-[#FFB800]/20 pt-4">
          <div
            className="flex items-center rounded-full border border-[#FFB800]/40 bg-[#FFFDF5] p-1"
            role="group"
            aria-label={`Select quantity for ${product.name}`}
          >
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#2A1A0A] transition hover:bg-[#FFB800]/25 disabled:opacity-40"
              disabled={quantity <= 1}
              aria-label={`Decrease quantity for ${product.name}`}
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="min-w-7 text-center text-sm font-bold text-[#2A1A0A]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#2A1A0A] transition hover:bg-[#FFB800]/25"
              aria-label={`Increase quantity for ${product.name}`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A] ${
              justAdded
                ? 'bg-[#16A34A] text-white shadow-md shadow-[#16A34A]/25'
                : 'bg-gradient-to-r from-[#FFB800] to-[#FF7A00] text-[#2A1A0A] shadow-sm shadow-[#FF7A00]/20 hover:brightness-105'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                Added!
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
