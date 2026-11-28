import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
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
    const message = buildCartCheckoutMessage(items);
    openWhatsApp(message);
  };

  return (
    <section className="min-h-[70vh] py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#9A3412] transition hover:text-[#EA580C]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Continue Exploring Menu
            </Link>
            <h1 className="font-display mt-2 text-3xl font-bold text-[#2A1A0A] sm:text-4xl">
              Your Mango Cart
            </h1>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="cursor-pointer rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100"
            >
              Clear Cart
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-[2rem] border border-[#FFB800]/35 bg-white px-6 py-16 text-center shadow-sm">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#FFF8E1] text-5xl">
              🥭
            </div>
            <h2 className="font-display mt-5 text-2xl font-bold text-[#2A1A0A]">
              No mango treats in your cart yet
            </h2>
            <p className="mt-2 max-w-md text-sm text-[#5C3D1E]">
              Head over to our menu to add Mango Madness Bowls, Thick Shakes, Pure Mango Pulp,
              Matka Kulfi, or Melon Madness!
            </p>
            <Link
              to="/menu"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FFB800] to-[#FF7A00] px-7 py-3.5 text-sm font-extrabold text-[#2A1A0A] shadow-md transition hover:brightness-105"
            >
              Explore Menu
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Cart Items List */}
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
                    className="flex flex-col gap-4 rounded-3xl border border-[#FFB800]/30 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.imageAlt}
                      className="h-24 w-full rounded-2xl object-cover sm:h-24 sm:w-28"
                    />

                    <div className="flex flex-1 flex-col justify-between gap-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="font-display text-lg font-bold text-[#2A1A0A]">
                            {item.product.name}
                          </h2>
                          <p className="text-xs font-medium text-[#5C3D1E]">
                            Unit: {unitLabel}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.product.id)}
                          className="cursor-pointer rounded-xl p-2 text-[#5C3D1E]/75 transition hover:bg-red-50 hover:text-red-600"
                          aria-label={`Remove ${item.product.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center rounded-full border border-[#FFB800]/45 bg-[#FFFDF5] p-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity - 1)
                            }
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#2A1A0A] hover:bg-[#FFB800]/25"
                            aria-label={`Decrease ${item.product.name} quantity`}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-8 text-center text-sm font-bold text-[#2A1A0A]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.product.id, item.quantity + 1)
                            }
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#2A1A0A] hover:bg-[#FFB800]/25"
                            aria-label={`Increase ${item.product.name} quantity`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <p className="text-sm font-extrabold text-[#B45309]">
                          {lineTotalLabel}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order Summary Card */}
            <div className="lg:col-span-5">
              <div className="sticky top-24 rounded-3xl border border-[#FFB800]/35 bg-white p-6 shadow-md">
                <div className="flex items-center gap-2.5 border-b border-[#FFB800]/20 pb-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF8E1] text-[#EA580C]">
                    <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="font-display text-xl font-bold text-[#2A1A0A]">
                    Order Summary
                  </h2>
                </div>

                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between text-[#5C3D1E]">
                    <span>Total Items</span>
                    <span className="font-bold text-[#2A1A0A]">{totalItems}</span>
                  </div>
                  <div className="flex justify-between text-[#5C3D1E]">
                    <span>Subtotal</span>
                    <span className="font-bold text-[#2A1A0A]">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#FFB800]/25 pt-3 text-base font-extrabold text-[#2A1A0A]">
                    <span>Total</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                </div>

                {errorMessage && (
                  <p
                    role="alert"
                    className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
                  >
                    {errorMessage}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleWhatsAppCheckout}
                  className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#16A34A] px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-[#16A34A]/25 transition hover:bg-[#15803D] active:scale-[0.99]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Order on WhatsApp
                </button>

                <div className="mt-4 rounded-2xl bg-[#FFF8E1] p-3.5 text-xs leading-relaxed text-[#5C3D1E]">
                  <strong className="text-[#2A1A0A]">How checkout works:</strong> Clicking{' '}
                  <em>Order on WhatsApp</em> opens our official chat with your itemised order.
                  Send the message to receive confirmation from our team.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
