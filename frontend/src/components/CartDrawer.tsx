import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  QrCode,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { SITE_CONFIG } from '../data/siteConfig';
import { formatCurrency } from '../utils/formatCurrency';
import {
  buildCartCheckoutMessage,
  sendOrderWithOptionalScreenshot,
} from '../utils/whatsapp';
import { UpiPaymentModal } from './UpiPaymentModal';

export function CartDrawer() {
  const {
    items,
    totalItems,
    subtotal,
    deliveryFee,
    total,
    upiPayment,
    deliveryDetails,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isUpiOpen, setIsUpiOpen] = useState(false);

  useEffect(() => {
    if (items.length > 0) setCheckoutError(null);
  }, [items.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDrawerOpen && !isUpiOpen) closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, isUpiOpen, closeDrawer]);

  const handleCheckout = async () => {
    if (items.length === 0) {
      setCheckoutError('Please add at least one Mango Bar treat before checking out.');
      return;
    }
    const msg = buildCartCheckoutMessage(items, {
      deliveryDetails,
      ...(upiPayment?.status === 'done'
        ? {
            orderRef: upiPayment.orderRef,
            upiPaid: true,
            utr: upiPayment.utr,
            hasScreenshot: upiPayment.hasScreenshot,
            screenshotName: upiPayment.screenshotName,
          }
        : {}),
    });
    await sendOrderWithOptionalScreenshot(
      msg,
      upiPayment?.status === 'done' ? upiPayment.screenshotFile : null
    );
  };

  const handleOpenUpi = () => {
    if (items.length === 0) {
      setCheckoutError('Please add at least one Mango Bar treat before paying via UPI.');
      return;
    }
    setIsUpiOpen(true);
  };

  return (
    <>
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeDrawer}
              className="fixed inset-0 z-50 bg-[#063c26]/50 backdrop-blur-xs"
              aria-hidden="true"
            />

            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed top-0 right-0 z-50 flex h-full w-full max-w-md flex-col bg-[#fffdf4] shadow-2xl"
              role="dialog"
              aria-modal="true"
              aria-label="Shopping Cart"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b-2 border-[#f6d76d] bg-[#fff9ea] px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#075b35] text-white">
                    <ShoppingCart className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-black text-[#075b35]">
                      YOUR MANGO CART
                    </h2>
                    <p className="text-xs font-bold text-[#526454]">
                      {totalItems} item{totalItems === 1 ? '' : 's'} selected
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeDrawer}
                  className="cursor-pointer rounded-full p-2 text-[#075b35] transition hover:bg-[#fff0ae]"
                  aria-label="Close cart drawer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto px-5 py-4">
                {items.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#fff0ae] text-4xl">
                      🥭
                    </div>
                    <h3 className="font-display mt-4 text-xl font-black text-[#075b35]">
                      Your cart is empty!
                    </h3>
                    <p className="mt-2 max-w-xs text-sm font-semibold text-[#526454]">
                      Explore our Mango Mania, Mango Cloud Shake, Mango Matka Royale, and Musk
                      Melon Madness.
                    </p>
                    <Link
                      to="/menu"
                      onClick={closeDrawer}
                      className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#075b35] px-6 py-3 text-sm font-black text-white shadow-md transition hover:bg-[#13834c]"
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
                          className="flex gap-3.5 rounded-2xl border border-[#f2e4b7] bg-white p-3.5 shadow-xs"
                        >
                          <img
                            src={item.product.image}
                            alt={item.product.imageAlt}
                            className="h-20 w-20 shrink-0 rounded-xl object-cover"
                          />
                          <div className="flex flex-1 flex-col justify-between">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h3 className="font-display text-sm font-black text-[#075b35]">
                                  {item.product.name}
                                </h3>
                                <p className="mt-0.5 text-xs font-black text-[#f15a24]">
                                  {lineTotal}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.product.id)}
                                className="cursor-pointer rounded-lg p-1 text-[#526454] transition hover:bg-red-50 hover:text-red-600"
                                aria-label={`Remove ${item.product.name} from cart`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>

                            <div className="mt-2 flex items-center justify-between">
                              <div className="flex items-center overflow-hidden rounded-lg border border-[#f1d26b] bg-[#fffdf4]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(item.product.id, item.quantity - 1)
                                  }
                                  className="flex h-7 w-7 cursor-pointer items-center justify-center bg-[#fff3c7] text-[#075b35] hover:bg-[#ffe48f]"
                                  aria-label={`Decrease ${item.product.name} quantity`}
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="min-w-6 text-center text-xs font-black text-[#075b35]">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(item.product.id, item.quantity + 1)
                                  }
                                  className="flex h-7 w-7 cursor-pointer items-center justify-center bg-[#fff3c7] text-[#075b35] hover:bg-[#ffe48f]"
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
                      className="cursor-pointer text-xs font-bold text-[#526454] underline underline-offset-2 hover:text-red-600"
                    >
                      Clear all items
                    </button>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="border-t-2 border-[#f6d76d] bg-[#fff9ea] p-5">
                {checkoutError && (
                  <p
                    role="alert"
                    className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700"
                  >
                    {checkoutError}
                  </p>
                )}

                {items.length > 0 && (
                  <div className="mb-4 space-y-1.5 text-sm">
                    <div className="flex justify-between font-bold text-[#526454]">
                      <span>Subtotal</span>
                      <span className="font-black text-[#075b35]">
                        {formatCurrency(subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 font-bold text-[#526454]">
                      <span>Delivery Fee</span>
                      <span className="text-right font-black text-[#f15a24]">
                        {deliveryFee > 0
                          ? formatCurrency(deliveryFee)
                          : SITE_CONFIG.deliveryFeeLabel}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#f1d26b] pt-2 text-base font-black text-[#075b35]">
                      <span>Total (Items)</span>
                      <span>{formatCurrency(total)}</span>
                    </div>
                    {upiPayment?.status === 'done' ? (
                      <div className="mt-2 flex items-center gap-2 rounded-xl border border-[#16a45c] bg-[#ecfdf3] px-3 py-2 text-xs font-black text-[#075b35]">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16a45c]" aria-hidden="true" />
                        <span>
                          Payment Done (Ref {upiPayment.orderRef}
                          {upiPayment.utr ? ` • UTR ${upiPayment.utr}` : ''})
                        </span>
                      </div>
                    ) : (
                      <p className="pt-1 text-[11px] font-semibold text-[#526454]">
                        Order on WhatsApp (primary) or pay directly via UPI (secondary).
                      </p>
                    )}
                  </div>
                )}

                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={handleCheckout}
                    disabled={items.length === 0}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#16a45c] px-5 py-3.5 text-sm font-black text-white shadow-md transition hover:bg-[#13834c] disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    {upiPayment?.status === 'done'
                      ? 'SEND PAID ORDER ON WHATSAPP'
                      : 'ORDER ON WHATSAPP'}
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenUpi}
                    disabled={items.length === 0}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#075b35] bg-white px-5 py-2.5 text-xs font-black text-[#075b35] transition hover:bg-[#fff0ae] disabled:cursor-not-allowed disabled:border-gray-300 disabled:text-gray-400"
                  >
                    {upiPayment?.status === 'done' ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-[#16a45c]" aria-hidden="true" />
                        PAYMENT DONE ✓ (VIEW RECEIPT)
                      </>
                    ) : (
                      <>
                        <QrCode className="h-4 w-4" aria-hidden="true" />
                        PAY VIA UPI (QR / APP)
                      </>
                    )}
                  </button>

                  <Link
                    to="/cart"
                    onClick={closeDrawer}
                    className="flex w-full items-center justify-center rounded-full border-2 border-[#f0b51a] bg-[#fff7d5] px-5 py-2.5 text-xs font-black text-[#075b35] transition hover:bg-[#ffefb7]"
                  >
                    Open Full Cart Page
                  </Link>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <UpiPaymentModal isOpen={isUpiOpen} onClose={() => setIsUpiOpen(false)} />
    </>
  );
}
