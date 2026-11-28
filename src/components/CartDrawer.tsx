import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { formatCurrency } from '../utils/formatCurrency';
import { buildCartCheckoutMessage, openWhatsApp } from '../utils/whatsapp';

export function CartDrawer() {
  const {
    items,
    totalItems,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    if (items.length > 0) {
      setCheckoutError(null);
    }
  }, [items.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDrawerOpen) closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  const handleCheckout = () => {
    if (items.length === 0) {
      setCheckoutError('Please add at least one Mango Bar treat before checking out.');
      return;
    }
    const message = buildCartCheckoutMessage(items);
    openWhatsApp(message);
  };

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 z-50 bg-[#2A1A0A]/45 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed top-0 right-0 z-50 flex h-full w-full max-w-md flex-col bg-[#FFFDF5] shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Cart"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#FFB800]/25 bg-white px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF8E1] text-[#EA580C]">
                  <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#2A1A0A]">
                    Your Mango Cart
                  </h2>
                  <p className="text-xs font-medium text-[#5C3D1E]">
                    {totalItems} item{totalItems === 1 ? '' : 's'} selected
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDrawer}
                className="cursor-pointer rounded-full p-2 text-[#5C3D1E] transition hover:bg-[#FFF8E1] hover:text-[#2A1A0A]"
                aria-label="Close cart drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#FFF8E1] text-4xl shadow-inner">
                    🥭
                  </div>
                  <h3 className="font-display mt-4 text-xl font-bold text-[#2A1A0A]">
                    Your cart is empty!
                  </h3>
                  <p className="mt-2 max-w-xs text-sm text-[#5C3D1E]">
                    Explore our fresh Mango Madness Bowls, Thick Shakes, Matka Kulfi, and Melon
                    Madness.
                  </p>
                  <Link
                    to="/menu"
                    onClick={closeDrawer}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FFB800] to-[#FF7A00] px-6 py-3 text-sm font-bold text-[#2A1A0A] shadow-md transition hover:brightness-105"
                  >
                    Explore Menu
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => {
                    const lineTotal =
                      item.product.price !== null
                        ? formatCurrency(item.product.price * item.quantity)
                        : 'Confirm on WhatsApp';

                    return (
                      <div
                        key={item.product.id}
                        className="flex gap-3.5 rounded-2xl border border-[#FFB800]/25 bg-white p-3.5 shadow-xs"
                      >
                        <img
                          src={item.product.image}
                          alt={item.product.imageAlt}
                          className="h-20 w-20 shrink-0 rounded-xl object-cover"
                        />
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-display text-sm font-bold text-[#2A1A0A]">
                                {item.product.name}
                              </h3>
                              <p className="mt-0.5 text-xs font-semibold text-[#B45309]">
                                {lineTotal}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.product.id)}
                              className="cursor-pointer rounded-lg p-1 text-[#5C3D1E]/70 transition hover:bg-red-50 hover:text-red-600"
                              aria-label={`Remove ${item.product.name} from cart`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-2 flex items-center justify-between">
                            <div className="flex items-center rounded-full border border-[#FFB800]/40 bg-[#FFFDF5] p-0.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.product.id, item.quantity - 1)
                                }
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#2A1A0A] hover:bg-[#FFB800]/25"
                                aria-label={`Decrease ${item.product.name} quantity`}
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-6 text-center text-xs font-bold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.product.id, item.quantity + 1)
                                }
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#2A1A0A] hover:bg-[#FFB800]/25"
                                aria-label={`Increase ${item.product.name} quantity`}
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={clearCart}
                    className="cursor-pointer text-xs font-semibold text-[#5C3D1E]/75 underline underline-offset-2 hover:text-red-600"
                  >
                    Clear all items
                  </button>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-[#FFB800]/25 bg-white p-5">
              {checkoutError && (
                <p
                  role="alert"
                  className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
                >
                  {checkoutError}
                </p>
              )}

              {items.length > 0 && (
                <div className="mb-4 space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#5C3D1E]">
                    <span>Subtotal</span>
                    <span className="font-semibold text-[#2A1A0A]">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#FFB800]/20 pt-2 text-base font-extrabold text-[#2A1A0A]">
                    <span>Total</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  <p className="pt-1 text-[11px] leading-snug text-[#5C3D1E]/85">
                    Sending opens WhatsApp with your order summary. Our team will confirm your
                    order directly in chat.
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleCheckout}
                  disabled={items.length === 0}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#16A34A] px-5 py-3.5 text-sm font-extrabold text-white shadow-md shadow-[#16A34A]/25 transition hover:bg-[#15803D] disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500 disabled:shadow-none"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Order on WhatsApp
                </button>

                <Link
                  to="/cart"
                  onClick={closeDrawer}
                  className="flex w-full items-center justify-center rounded-full border border-[#FFB800]/50 bg-[#FFF8E1] px-5 py-2.5 text-xs font-bold text-[#2A1A0A] transition hover:bg-[#FFE89E]"
                >
                  Open Full Cart Page
                </Link>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
