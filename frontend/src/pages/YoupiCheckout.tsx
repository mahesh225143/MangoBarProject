import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  QrCode,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { formatCurrency } from '../utils/formatCurrency';
import {
  fetchPaymentStatus,
  triggerSandboxWebhook,
  type BackendOrderRecord,
} from '../utils/paymentApi';
import { generateQrMatrix } from '../utils/qrCode';
import { buildUpiDeepLink } from '../utils/upi';

export function YoupiCheckout() {
  const { orderId = '' } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState<BackendOrderRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [utr, setUtr] = useState('');
  const [copied, setCopied] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  useEffect(() => {
    document.title = `YouPI Checkout ${orderId} | MANGO BAR`;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [orderId]);

  useEffect(() => {
    if (!orderId) return;
    let active = true;

    const pollStatus = async () => {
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
          const utrQuery = record.utr ? `&utr=${encodeURIComponent(record.utr)}` : '';
          navigate(`/order-success?order_id=${encodeURIComponent(record.orderId)}${utrQuery}`, {
            replace: true,
          });
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to reach Mango Bar backend');
      }
    };

    pollStatus();
    const timer = window.setInterval(pollStatus, 2500);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [orderId, navigate]);

  const upiLink = useMemo(() => {
    if (!order) return '';
    return buildUpiDeepLink({
      amount: order.amountRupees,
      orderRef: order.orderId,
      note: `Mango Bar ${order.orderId}`,
      includeAmount: true,
    });
  }, [order]);

  const qrMatrix = useMemo(() => {
    if (!upiLink) return [];
    return generateQrMatrix(upiLink);
  }, [upiLink]);

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.upiId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleCompletePayment = async () => {
    if (!order) return;
    setIsConfirming(true);
    setError(null);
    try {
      const result = await triggerSandboxWebhook(order.orderId, {
        event: 'OBSERVED_SUCCESS',
        utr: utr.trim() || undefined,
      });
      navigate(result.redirectUrl, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to confirm payment webhook');
      setIsConfirming(false);
    }
  };

  const qrSize = qrMatrix.length;
  const quietZone = 2;
  const viewBoxSize = qrSize + quietZone * 2;

  return (
    <section className="menu-gradient min-h-[75vh] px-5 pt-10 pb-24 sm:px-10">
      <div className="mx-auto max-w-lg rounded-[28px] border-2 border-[#f6d76d] bg-[#fffdf6] p-6 shadow-xl">
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-xs font-black text-[#f15a24] hover:text-[#075b35]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Cart
        </Link>

        <div className="mt-3 flex items-center gap-3 border-b border-[#f1d26b] pb-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#075b35] text-white">
            <QrCode className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-black text-[#075b35]">
              YOUPI GATEWAY CHECKOUT
            </h1>
            <p className="text-xs font-bold text-[#526454]">
              Order ID: {orderId} • Auto-redirects on webhook confirmation
            </p>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-red-50 px-3 py-2.5 text-xs font-extrabold text-red-700"
          >
            {error}
          </p>
        )}

        {!order ? (
          <div className="flex flex-col items-center py-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#075b35]" aria-hidden="true" />
            <p className="mt-3 text-sm font-bold text-[#526454]">
              Loading YouPI-PG payment session...
            </p>
          </div>
        ) : (
          <>
            <div className="mt-4 rounded-2xl border border-[#f2e4b7] bg-[#fff9e5] p-4 text-xs">
              <div className="flex justify-between font-bold text-[#526454]">
                <span>Items Subtotal</span>
                <span className="font-black text-[#075b35]">
                  {formatCurrency(order.amountRupees)}
                </span>
              </div>
              <div className="mt-1 flex justify-between font-bold text-[#526454]">
                <span>Delivery Fee</span>
                <span className="font-black text-[#f15a24]">
                  {SITE_CONFIG.deliveryFeeLabel}
                </span>
              </div>
              <div className="mt-2 flex justify-between border-t border-[#f1d26b] pt-2 text-base font-black text-[#075b35]">
                <span>Payable Now</span>
                <span className="text-[#f15a24]">{formatCurrency(order.amountRupees)}</span>
              </div>
            </div>

            <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#f2e4b7] bg-white p-4 text-center">
              {qrSize > 0 && (
                <svg
                  viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
                  className="h-44 w-44 rounded-lg"
                  role="img"
                  aria-label={`UPI QR Code to pay ${formatCurrency(order.amountRupees)} to ${SITE_CONFIG.upiId}`}
                >
                  <rect width={viewBoxSize} height={viewBoxSize} fill="#ffffff" />
                  {qrMatrix.map((row, rIdx) =>
                    row.map((dark, cIdx) =>
                      dark ? (
                        <rect
                          key={`${rIdx}-${cIdx}`}
                          x={cIdx + quietZone}
                          y={rIdx + quietZone}
                          width={1}
                          height={1}
                          fill="#173b27"
                        />
                      ) : null
                    )
                  )}
                </svg>
              )}

              <p className="mt-2 text-xs font-extrabold text-[#075b35]">
                Waiting for UPI payment webhook confirmation...
              </p>

              <div className="mt-2.5 flex items-center gap-2 rounded-full border border-[#f1d26b] bg-[#fff9e5] px-3 py-1.5 text-xs font-black text-[#075b35]">
                <span>{SITE_CONFIG.upiId}</span>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#fff0ae] px-2 py-0.5 text-[11px] font-black text-[#075b35]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            <a
              href={upiLink}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#f0b51a] bg-[#fff0ae] px-5 py-3 text-sm font-black text-[#075b35] transition hover:bg-[#ffe48f]"
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              OPEN UPI APP TO PAY {formatCurrency(order.amountRupees)}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <div className="mt-4 rounded-2xl border border-[#bde8ce] bg-[#ecfdf3] p-4">
              <div className="flex items-center gap-2 text-xs font-black text-[#075b35]">
                <ShieldCheck className="h-4 w-4 text-[#16a45c]" aria-hidden="true" />
                <span>YouPI-PG Webhook Auto-Redirect</span>
              </div>
              <p className="mt-1 text-[11px] font-semibold text-[#173b27]">
                Once your bank SMS/Gmail observer fires the signed webhook to{' '}
                <code>/api/youpi-webhook</code> (or click below in local sandbox mode), this
                page automatically redirects to <code>/order-success</code>.
              </p>

              <label
                htmlFor="sandbox-utr"
                className="mt-3 block text-xs font-extrabold text-[#173b27]"
              >
                UTR / Reference (optional for sandbox test)
              </label>
              <input
                id="sandbox-utr"
                type="text"
                inputMode="numeric"
                placeholder="e.g. 412345678901"
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#e7d9a7] bg-white px-3 py-2 text-sm font-bold text-[#173b27]"
              />

              <button
                type="button"
                disabled={isConfirming}
                onClick={handleCompletePayment}
                className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#16a45c] px-5 py-3 text-sm font-black text-white shadow-md transition hover:bg-[#13834c] disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {isConfirming
                  ? 'VERIFYING SIGNED WEBHOOK...'
                  : 'PAYMENT DONE — VERIFY & REDIRECT →'}
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
