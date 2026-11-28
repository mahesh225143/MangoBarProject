import { useState } from 'react';
import { Check, Minus, Plus } from 'lucide-react';
import type { Product } from '../data/products';
import { formatCardPrice } from '../utils/formatCurrency';
import { useCart } from '../hooks/useCart';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, getItemQuantity, lastAddedProductId } = useCart();
  const [quantity, setQuantity] = useState(1);

  const inCartQuantity = getItemQuantity(product.id);
  const justAdded = lastAddedProductId === product.id;

  const handleAdd = () => {
    addToCart(product, quantity);
    setQuantity(1);
  };

  return (
    <article className="card-shadow group relative flex h-full flex-col overflow-hidden rounded-[26px] border border-[#f2e4b7] bg-[#fffdf6] transition duration-200 hover:-translate-y-2 hover:-rotate-[0.4deg]">
      {/* Tilted Sticker Pill matching reference */}
      {product.tag && (
        <span className="absolute top-3.5 left-3.5 z-10 -rotate-6 rounded-full border-[3px] border-[#fff2a4] bg-[#f15a24] px-3.5 py-1.5 text-xs font-black tracking-wide text-white uppercase shadow-md">
          {product.tag}
        </span>
      )}

      {/* In-cart pill */}
      {inCartQuantity > 0 && (
        <span className="absolute top-3.5 right-3.5 z-10 rounded-full border border-[#f1d26b] bg-[#fff8df]/95 px-3 py-1 text-xs font-black text-[#075b35] shadow-sm">
          {inCartQuantity} in cart
        </span>
      )}

      {/* Product Photo */}
      <div className="h-[245px] w-full overflow-hidden bg-[#fff3c7]">
        <img
          src={product.image}
          alt={product.imageAlt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-[1.45rem] leading-[1.08] font-black tracking-tight text-[#075b35] uppercase">
          {product.name}
        </h3>

        <p className="mt-2.5 flex-1 text-sm leading-relaxed font-semibold text-[#526454]">
          {product.description}
        </p>

        {/* Price + Qty Stepper Row */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-[1.25rem] font-black text-[#f15a24]">
            {formatCardPrice(product.price)}
          </span>

          <div
            className="flex items-center overflow-hidden rounded-xl border border-[#f1d26b] bg-[#fffdf4]"
            role="group"
            aria-label={`Select quantity for ${product.name}`}
          >
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              className="flex h-9 w-9 cursor-pointer items-center justify-center bg-[#fff3c7] font-black text-[#075b35] transition hover:bg-[#ffe48f] disabled:opacity-40"
              aria-label={`Decrease quantity for ${product.name}`}
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="min-w-8 text-center text-sm font-black text-[#075b35]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              className="flex h-9 w-9 cursor-pointer items-center justify-center bg-[#fff3c7] font-black text-[#075b35] transition hover:bg-[#ffe48f]"
              aria-label={`Increase quantity for ${product.name}`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Full-Width Add to Cart Button */}
        <button
          type="button"
          onClick={handleAdd}
          className={`mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-[13px] py-3.5 text-sm font-black tracking-wide text-white uppercase transition active:scale-[0.98] ${
            justAdded
              ? 'bg-[#16a45c]'
              : 'bg-[#075b35] hover:bg-[#13834c]'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              ADDED TO CART!
            </>
          ) : (
            '＋ ADD TO CART'
          )}
        </button>
      </div>
    </article>
  );
}
