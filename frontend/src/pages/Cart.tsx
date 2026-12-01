import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  QrCode,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { UpiPaymentModal } from '../components/UpiPaymentModal';
import { SITE_CONFIG } from '../data/siteConfig';
import { useCart } from '../hooks/useCart';
import { formatCardPrice, formatCurrency } from '../utils/formatCurrency';
import { createBackendPayment } from '../utils/paymentApi';
import {
  buildCartCheckoutMessage,
  sendOrderWithOptionalScreenshot,
} from '../utils/whatsapp';

export function Cart() {
  const {
    items,
    totalItems,
    subtotal,
    deliveryFee,
    total,
    upiPayment,
    deliveryDetails,
    setDeliveryDetails,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [waHint, setWaHint] = useState<string | null>(null);
  const [isUpiOpen, setIsUpiOpen] = useState(false);
  const [isCreatingGatewayOrder, setIsCreatingGatewayOrder] = useState(false);

  useEffect(() => {
    document.title = 'Your Cart | MANGO BAR';
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  useEffect(() => {
    if (items.length > 0) setErrorMessage(null);
  }, [items.length]);

  const handleWaOutcome = (outcome: 'shared' | 'copied_and_opened' | 'opened') => {
    if (outcome === 'copied_and_opened') {
      setWaHint(
        'Screenshot copied to clipboard — press Ctrl+V (or Paste) inside the WhatsApp chat to attach it with your UTR.'
      );
    } else {
      setWaHint(null);
    }
  };

  const validateDeliveryDetails = (): boolean => {
    const name = deliveryDetails.customerName.trim();
    const phone = deliveryDetails.phoneNumber.trim();
    const address = deliveryDetails.address.trim();
    const digitCount = phone.replace(/\D/g, '').length;

    if (!name || !phone || !address) {
      setErrorMessage(
        'Please fill your Name, Phone Number, and Delivery Address before ordering.'
      );
      return false;
    }

    if (!/^[0-9+\-\s()]+$/.test(phone) || digitCount < 10 || digitCount > 15) {
      setErrorMessage('Please enter a valid 10 to 15 digit contact number.');
      return false;
    }

    setErrorMessage(null);
    return true;
  };

  const handleWhatsAppCheckout = async () => {
    if (items.length === 0) {
      setErrorMessage('Your cart is empty. Add your favourite mango treats first!');
      return;
    }
    if (!validateDeliveryDetails()) return;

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
    const outcome = await sendOrderWithOptionalScreenshot(
      msg,
      upiPayment?.status === 'done' ? upiPayment.screenshotFile : null
    );
    handleWaOutcome(outcome);
  };

  const handleOpenUpi = async () => {
    if (items.length === 0) {
      setErrorMessage('Your cart is empty. Add your favourite mango treats first!');
      return;
    }
    if (!validateDeliveryDetails()) return;

    setIsCreatingGatewayOrder(true);
    try {
      const order = await createBackendPayment(items, deliveryDetails);
      if (order.mode === 'youpi_live' && order.checkoutUrl) {
        window.location.assign(order.checkoutUrl);
        return;
      }
      navigate(`/youpi-checkout/${encodeURIComponent(order.orderId)}`);
    } catch {
      // Fallback to pure-frontend UPI QR modal if backend server is unreachable
      setIsUpiOpen(true);
    } finally {
      setIsCreatingGatewayOrder(false);
    }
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
              Head over to our menu to add Mango Mania, Mango Cloud Shake, Mango Matka Royale,
              and Musk Melon Madness!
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
            {/* Cart Items & Delivery Details */}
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

              {/* Delivery Details Form (Swiggy / Zomato style) */}
              <div className="card-shadow rounded-[22px] border border-[#f2e4b7] bg-[#fffdf6] p-5">
                <div className="flex items-center gap-2.5 border-b border-[#f1d26b] pb-3.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f15a24] text-white">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-black text-[#075b35]">
                      DELIVERY DETAILS
                    </h2>
                    <p className="text-xs font-bold text-[#526454]">
                      Where should we deliver your Mango Bar order?
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="cart-name"
                      className="block text-xs font-extrabold text-[#173b27]"
                    >
                      Full Name <span className="text-[#dc2626]">*</span>
                    </label>
                    <input
                      id="cart-name"
                      type="text"
                      placeholder="Your name"
                      value={deliveryDetails.customerName}
                      onChange={(e) => {
                        setErrorMessage(null);
                        setDeliveryDetails((prev) => ({
                          ...prev,
                          customerName: e.target.value,
                        }));
                      }}
                      className="mt-1 w-full rounded-xl border border-[#e7d9a7] bg-white px-3 py-2.5 text-sm font-bold text-[#173b27]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cart-phone"
                      className="block text-xs font-extrabold text-[#173b27]"
                    >
                      Phone Number <span className="text-[#dc2626]">*</span>
                    </label>
                    <input
                      id="cart-phone"
                      type="tel"
                      inputMode="tel"
                      placeholder="e.g. 9876543210"
                      value={deliveryDetails.phoneNumber}
                      onChange={(e) => {
                        setErrorMessage(null);
                        setDeliveryDetails((prev) => ({
                          ...prev,
                          phoneNumber: e.target.value,
                        }));
                      }}
                      className="mt-1 w-full rounded-xl border border-[#e7d9a7] bg-white px-3 py-2.5 text-sm font-bold text-[#173b27]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="cart-address"
                      className="block text-xs font-extrabold text-[#173b27]"
                    >
                      Complete Delivery Address (House/Flat, Building, Street){' '}
                      <span className="text-[#dc2626]">*</span>
                    </label>
                    <textarea
                      id="cart-address"
                      rows={2}
                      placeholder="Flat / House No., Apartment, Street, Area..."
                      value={deliveryDetails.address}
                      onChange={(e) => {
                        setErrorMessage(null);
                        setDeliveryDetails((prev) => ({
                          ...prev,
                          address: e.target.value,
                        }));
                      }}
                      className="mt-1 w-full rounded-xl border border-[#e7d9a7] bg-white px-3 py-2.5 text-sm font-bold text-[#173b27]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cart-landmark"
                      className="block text-xs font-extrabold text-[#526454]"
                    >
                      Landmark / Area (optional)
                    </label>
                    <input
                      id="cart-landmark"
                      type="text"
                      placeholder="Near metro, temple, gate..."
                      value={deliveryDetails.landmark}
                      onChange={(e) =>
                        setDeliveryDetails((prev) => ({
                          ...prev,
                          landmark: e.target.value,
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#e7d9a7] bg-white px-3 py-2.5 text-sm font-bold text-[#173b27]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cart-instructions"
                      className="block text-xs font-extrabold text-[#526454]"
                    >
                      Delivery Instructions (optional)
                    </label>
                    <input
                      id="cart-instructions"
                      type="text"
                      placeholder="Call on arrival, leave at gate..."
                      value={deliveryDetails.instructions}
                      onChange={(e) =>
                        setDeliveryDetails((prev) => ({
                          ...prev,
                          instructions: e.target.value,
                        }))
                      }
                      className="mt-1 w-full rounded-xl border border-[#e7d9a7] bg-white px-3 py-2.5 text-sm font-bold text-[#173b27]"
                    />
                  </div>
                </div>
              </div>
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
                  <div className="flex justify-between gap-2 font-bold text-[#526454]">
                    <span>Delivery Fee</span>
                    <span className="text-right font-black text-[#f15a24]">
                      {deliveryFee > 0
                        ? formatCurrency(deliveryFee)
                        : SITE_CONFIG.deliveryFeeLabel}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#f1d26b] pt-3 text-base font-black text-[#075b35]">
                    <span>Total (Items)</span>
                    <span>{formatCurrency(total)}</span>
                  </div>
                </div>

                {upiPayment?.status === 'done' ? (
                  <div
                    role="status"
                    className="mt-4 rounded-2xl border-2 border-[#16a45c] bg-[#ecfdf3] p-3.5 text-xs text-[#075b35]"
                  >
                    <div className="flex items-center gap-2 font-black">
                      <CheckCircle2 className="h-4 w-4 text-[#16a45c]" aria-hidden="true" />
                      <span>PAYMENT DONE ✓</span>
                    </div>
                    <p className="mt-1 font-semibold">
                      Paid {formatCurrency(upiPayment.amount)} to{' '}
                      <strong>{SITE_CONFIG.upiId}</strong> (Ref: {upiPayment.orderRef}
                      {upiPayment.utr ? ` • UTR: ${upiPayment.utr}` : ''}) at{' '}
                      {upiPayment.paidAt}.
                    </p>
                  </div>
                ) : (
                  <div
                    role="status"
                    className="mt-4 rounded-2xl border border-[#f1d26b] bg-[#fff9e5] p-3 text-xs font-bold text-[#7c4a03]"
                  >
                    Payment Status: <strong>Payment Not Done Yet</strong>
                  </div>
                )}

                {errorMessage && (
                  <p
                    role="alert"
                    className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700"
                  >
                    {errorMessage}
                  </p>
                )}

                {waHint && (
                  <p
                    role="status"
                    className="mt-4 rounded-xl border border-[#bde8ce] bg-[#ecfdf3] px-3 py-2 text-xs font-bold text-[#075b35]"
                  >
                    {waHint}
                  </p>
                )}

                {/* Primary Checkout Option */}
                <button
                  type="button"
                  onClick={handleWhatsAppCheckout}
                  className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#16a45c] px-6 py-4 text-sm font-black text-white shadow-md transition hover:bg-[#13834c] active:scale-[0.99]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  {upiPayment?.status === 'done'
                    ? 'SEND PAID ORDER ON WHATSAPP ↗'
                    : 'ORDER ON WHATSAPP ↗'}
                </button>

                {/* Secondary Checkout Option: YouPI-PG / Direct UPI */}
                <button
                  type="button"
                  disabled={isCreatingGatewayOrder}
                  onClick={handleOpenUpi}
                  className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#075b35] bg-white px-6 py-3.5 text-xs font-black text-[#075b35] transition hover:bg-[#fff0ae] disabled:opacity-60"
                >
                  {upiPayment?.status === 'done' ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-[#16a45c]" aria-hidden="true" />
                      PAYMENT DONE ✓ (VIEW UPI RECEIPT)
                    </>
                  ) : isCreatingGatewayOrder ? (
                    <>
                      <QrCode className="h-4 w-4" aria-hidden="true" />
                      CONNECTING TO YOUPI GATEWAY...
                    </>
                  ) : (
                    <>
                      <QrCode className="h-4 w-4" aria-hidden="true" />
                      PAY VIA UPI ({SITE_CONFIG.upiId})
                    </>
                  )}
                </button>

                <div className="mt-4 rounded-2xl bg-[#fff0ae] p-3.5 text-xs leading-relaxed font-semibold text-[#075b35]">
                  <strong>How checkout works:</strong> Fill your delivery details, then order
                  on WhatsApp (primary) or pay your item total directly via UPI (secondary)
                  and attach your payment screenshot in WhatsApp. Delivery charges are paid
                  directly to the Rapido rider upon delivery.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <UpiPaymentModal
        isOpen={isUpiOpen}
        onClose={() => setIsUpiOpen(false)}
        onWhatsAppSent={handleWaOutcome}
      />
    </section>
  );
}
