import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  MessageCircle,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { formatCardPrice, formatCurrency } from '../utils/formatCurrency';
import { buildCartCheckoutMessage, openWhatsApp } from '../utils/whatsapp';

export function Cart() {
  const {
    items,
    totalItems,
    subtotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Your Cart | MANGO BAR';
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  useEffect(() => {
    if (items.length > 0) setErrorMessage(null);
  }, [items.length]);

  const handleWhatsAppCheckout = () => {
    if (items.length === 0) {
      setErrorMessage('Your cart is empty. Add your favourite mango treats first!');
      return;
    }
    openWhatsApp(buildCartCheckoutMessage(items));
  };

  return (
    <section className="menu-gradient min-h-[72vh] px-5 pt-12 pb-24 sm:px-10 lg:px-14 lg:pt-16 lg:pb-24">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-1.5 text-sm font-black text-[#f15a24] transition hover:text-[#075b35]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Continue Exploring Menu
            </Link>
            <h1 className="font-display mt-2 text-3xl font-black text-[#075b35] sm:text-4xl">
              YOUR MANGO CART 🥭
            </h1>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="cursor-pointer rounded-full border border-red-300 bg-red-50 px-4 py-2 text-xs font-black text-red-700 transition hover:bg-red-100"
            >
              Clear Cart
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="card-shadow mt-10 flex flex-col items-center justify-center rounded-[26px] border border-[#f2e4b7] bg-[#fffdf6] px-6 py-16 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#fff0ae] text-5xl">
              🥭
            </div>
            <h2 className="font-display mt-5 text-2xl font-black text-[#075b35]">
              No mango treats in your cart yet
            </h2>
            <p className="mt-2 max-w-md text-sm font-semibold text-[#526454]">
              Head over to our menu to add Mango Madness Bowls, Thick Shakes, Pure Mango Pulp,
              Matka Kulfi, or Melon Madness!
            </p>
            <Link
              to="/menu"
              className="pill-shadow mt-7 inline-flex items-center gap-2 rounded-full bg-[#075b35] px-7 py-3.5 text-sm font-black text-white transition hover:bg-[#13834c]"
            >
              Explore Menu
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Cart Items */}
            <div className="space-y-4 lg:col-span-7">
              {items.map((item) => {
                const unitLabel = formatCardPrice(item.product.price);
                const lineTotalLabel =
                  item.product.price !== null
                    ? formatCurrency(item.product.price * item.quantity)
                    : 'Confirm on WhatsApp';

                return (
                  <div
                    key={item.product.id}
                    className="card-shadow flex flex-col gap-4 rounded-[22px] border border-[#f2e4b7] bg-[#fffdf6] p-4 sm:flex-row sm:items-center sm:p-5"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.imageAlt}
                      className="h-24 w-full rounded-2xl object-cover sm:h-24 sm:w-28"
                    />

                    <div className="flex flex-1 flex-col justify-between gap-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="font-display text-lg font-black text-[#075b35]">
                            {item.product.name}
                          </h2>
                          <p className="text-xs font-bold text-[#526454]">
                            Unit: {unitLabel}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.product.id)}
                          className="cursor-pointer rounded-xl p-2 text-[#526454] transition hover:bg-red-50 hover:text-red-600"
                          aria-label={`Remove ${item.product.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center overflow-hidden rounded-xl border border-[#f1d26b] bg-[#fffdf4]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity - 1)
                            }
                            className="flex h-8 w-8 cursor-pointer items-center justify-center bg-[#fff3c7] text-[#075b35] hover:bg-[#ffe48f]"
                            aria-label={`Decrease ${item.product.name} quantity`}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-8 text-center text-sm font-black text-[#075b35]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity + 1)
                            }
                            className="flex h-8 w-8 cursor-pointer items-center justify-center bg-[#fff3c7] text-[#075b35] hover:bg-[#ffe48f]"
                            aria-label={`Increase ${item.product.name} quantity`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <p className="text-sm font-black text-[#f15a24]">
                          {lineTotalLabel}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary */}
            <div className="lg:col-span-5">
              <div className="card-shadow sticky top-24 rounded-[26px] border border-[#f2e4b7] bg-[#fffdf6] p-6">
                <div className="flex items-center gap-2.5 border-b border-[#f1d26b] pb-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#075b35] text-white">
                    <ShoppingCart className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="font-display text-xl font-black text-[#075b35]">
                    ORDER SUMMARY
                  </h2>
                </div>

                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between font-bold text-[#526454]">
                    <span>Total Items</span>
                    <span className="font-black text-[#075b35]">{totalItems}</span>
                  </div>
                  <div className="flex justify-between font-bold text-[#526454]">
                    <span>Subtotal</span>
                    <span className="font-black text-[#075b35]">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#f1d26b] pt-3 text-base font-black text-[#075b35]">
                    <span>Total</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                </div>

                {errorMessage && (
                  <p
                    role="alert"
                    className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700"
                  >
                    {errorMessage}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleWhatsAppCheckout}
                  className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#16a45c] px-6 py-4 text-sm font-black text-white shadow-md transition hover:bg-[#13834c] active:scale-[0.99]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  ORDER ON WHATSAPP ↗
                </button>

                <div className="mt-4 rounded-2xl bg-[#fff0ae] p-3.5 text-xs leading-relaxed font-semibold text-[#075b35]">
                  <strong>How checkout works:</strong> Clicking <em>ORDER ON WHATSAPP</em>{' '}
                  opens our chat with your itemised order. Send the message to receive
                  confirmation from our team.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
