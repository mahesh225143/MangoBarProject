import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { useCart } from '../hooks/useCart';
import { formatCurrency } from '../utils/formatCurrency';
import { fetchPaymentStatus, type BackendOrderRecord } from '../utils/paymentApi';
import { openWhatsApp } from '../utils/whatsapp';

export function OrderSuccess() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order_id') || '';
  const queryUtr = searchParams.get('utr') || '';
  const { clearCart } = useCart();

  const [order, setOrder] = useState<BackendOrderRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = orderId ? `Order ${orderId} | MANGO BAR` : 'Order Status | MANGO BAR';
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [orderId]);

  useEffect(() => {
    if (!orderId) return;
    let active = true;

    const load = async () => {
      try {
        const record = await fetchPaymentStatus(orderId);
        if (!active) return;
        setOrder(record);
        setError(null);
        if (
          record.status === 'OBSERVED_SUCCESS' ||
          record.status === 'RECONCILED' ||
          record.status === 'SUCCESS'
        ) {
          clearCart();
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load order status');
      }
    };

    load();
    const timer = window.setInterval(load, 4000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [orderId, clearCart]);

  const effectiveStatus = order?.status ?? 'PENDING';
  const isPaid =
    effectiveStatus === 'OBSERVED_SUCCESS' ||
    effectiveStatus === 'RECONCILED' ||
    effectiveStatus === 'SUCCESS';
  const isFailed =
    effectiveStatus === 'FAILED' ||
    effectiveStatus === 'EXPIRED' ||
    effectiveStatus === 'CANCELLED' ||
    effectiveStatus === 'MANUAL_REVIEW';

  const handleSendWhatsApp = () => {
    if (!order) {
      openWhatsApp(SITE_CONFIG.defaultWhatsAppMessage);
      return;
    }
    const itemLines = order.items
      .map((i) => `${i.name} x ${i.quantity} = ₹${i.price * i.quantity}`)
      .join('\n');
    const d = order.deliveryDetails || {};
    const utrText = order.utr || queryUtr;
    const msg = [
      `Hi Mango Bar! 🥭 Here is my confirmed YouPI-PG order:`,
      '',
      `Order ID: ${order.orderId}`,
      `Status: ${order.status} (${order.settlementState})`,
      utrText ? `UTR: ${utrText}` : null,
      '',
      itemLines,
      '',
      `Items Total: ₹${order.amountRupees}`,
      `Delivery Fee: ${SITE_CONFIG.deliveryFeeLabel}`,
      d.customerName ? `Name: ${d.customerName}` : null,
      d.phoneNumber ? `Phone: ${d.phoneNumber}` : null,
      d.address ? `Address: ${d.address}` : null,
      d.landmark ? `Landmark: ${d.landmark}` : null,
    ]
      .filter((line) => line !== null)
      .join('\n');

    openWhatsApp(msg);
  };

  return (
    <section className="menu-gradient min-h-[75vh] px-5 pt-12 pb-24 sm:px-10">
      <div className="mx-auto max-w-2xl rounded-[28px] border border-[#f2e4b7] bg-[#fffdf6] p-6 shadow-xl sm:p-8">
        <Link
          to="/menu"
          className="inline-flex items-center gap-1.5 text-sm font-black text-[#f15a24] hover:text-[#075b35]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Menu
        </Link>

        <div className="mt-5 flex flex-col items-center text-center">
          <div
            className={`flex h-16 w-16 items-center justify-center rounded-full ${
              isPaid
                ? 'bg-[#ecfdf3] text-[#16a45c]'
                : isFailed
                  ? 'bg-red-50 text-red-600'
                  : 'bg-[#fff3c7] text-[#f15a24]'
            }`}
          >
            {isPaid ? (
              <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
            ) : isFailed ? (
              <AlertTriangle className="h-9 w-9" aria-hidden="true" />
            ) : (
              <Clock className="h-9 w-9" aria-hidden="true" />
            )}
          </div>

          <h1 className="font-display mt-4 text-3xl font-black text-[#075b35]">
            {effectiveStatus === 'RECONCILED'
              ? 'PAYMENT RECONCILED & CONFIRMED 🥭'
              : effectiveStatus === 'OBSERVED_SUCCESS'
                ? 'PAYMENT RECEIVED & ORDER CONFIRMED 🥭'
                : isFailed
                  ? `ORDER ${effectiveStatus}`
                  : 'VERIFYING PAYMENT...'}
          </h1>

          <p className="mt-2 text-sm font-bold text-[#526454]">
            {orderId ? `Order ID: ${orderId}` : 'No order reference provided'}
            {(order?.utr || queryUtr) && ` • UTR: ${order?.utr || queryUtr}`}
          </p>
        </div>

        {error && (
          <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
            {error}
          </p>
        )}

        {order && (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-[#f2e4b7] bg-[#fff9e5] p-4 text-sm">
              <div className="mb-2 flex items-center justify-between border-b border-[#f1d26b] pb-2 text-xs font-black text-[#075b35]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#16a45c]" aria-hidden="true" />
                  Webhook Status: {order.status}
                </span>
                <span>{order.settlementState}</span>
              </div>

              <div className="space-y-1.5 text-xs font-bold text-[#526454]">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-black text-[#075b35]">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between pt-1">
                  <span>Delivery Fee</span>
                  <span className="font-black text-[#f15a24]">
                    {SITE_CONFIG.deliveryFeeLabel}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#f1d26b] pt-2 text-sm font-black text-[#075b35]">
                  <span>Total Paid (Items)</span>
                  <span>{formatCurrency(order.amountRupees)}</span>
                </div>
              </div>
            </div>

            {order.deliveryDetails?.address && (
              <div className="rounded-2xl border border-[#f2e4b7] bg-white p-4 text-xs font-semibold text-[#526454]">
                <p className="font-black text-[#075b35]">Delivery To:</p>
                <p className="mt-1">
                  {order.deliveryDetails.customerName} ({order.deliveryDetails.phoneNumber})
                </p>
                <p>{order.deliveryDetails.address}</p>
                {order.deliveryDetails.landmark && (
                  <p>Landmark: {order.deliveryDetails.landmark}</p>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleSendWhatsApp}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#16a45c] px-6 py-4 text-sm font-black text-white shadow-md transition hover:bg-[#13834c]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              NOTIFY KITCHEN ON WHATSAPP ↗
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
