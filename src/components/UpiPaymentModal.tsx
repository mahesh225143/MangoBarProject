import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  ImagePlus,
  MessageCircle,
  QrCode,
  Smartphone,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { useCart } from '../hooks/useCart';
import { formatCurrency } from '../utils/formatCurrency';
import { generateQrMatrix } from '../utils/qrCode';
import { buildUpiDeepLink, generateOrderReference } from '../utils/upi';
import { buildCartCheckoutMessage, openWhatsApp } from '../utils/whatsapp';

interface UpiPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function UpiPaymentModal({ isOpen, onClose }: UpiPaymentModalProps) {
  const {
    items,
    subtotal,
    deliveryFee,
    total,
    upiPayment,
    deliveryDetails,
    markUpiPaymentDone,
    resetUpiPayment,
  } = useCart();

  const [orderRef, setOrderRef] = useState(() => generateOrderReference());
  const [utr, setUtr] = useState('');
  const [copied, setCopied] = useState(false);
  const [appOpened, setAppOpened] = useState(false);
  const [screenshotName, setScreenshotName] = useState<string | null>(null);
  const [screenshotUrl, setScreenshotUrl] = useState<string | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const justOpened = isOpen && !wasOpenRef.current;
    wasOpenRef.current = isOpen;
    if (!justOpened) return;

    if (upiPayment?.status === 'done') {
      setOrderRef(upiPayment.orderRef);
      setUtr(upiPayment.utr);
    } else {
      setOrderRef(generateOrderReference());
      setUtr('');
      setAppOpened(false);
      setScreenshotName(null);
      setScreenshotUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    }
    setCopied(false);
  }, [isOpen, upiPayment]);

  useEffect(() => {
    return () => {
      if (screenshotUrl) URL.revokeObjectURL(screenshotUrl);
    };
  }, [screenshotUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const upiLink = useMemo(
    () =>
      buildUpiDeepLink({
        amount: total,
        orderRef,
        note: `Mango Bar ${orderRef}`,
      }),
    [total, orderRef]
  );

  const qrMatrix = useMemo(() => {
    if (!isOpen || total <= 0) return [];
    return generateQrMatrix(upiLink);
  }, [isOpen, total, upiLink]);

  if (!isOpen || items.length === 0) return null;

  const isDone = upiPayment?.status === 'done';

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.upiId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleScreenshotChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (screenshotUrl) URL.revokeObjectURL(screenshotUrl);
    setScreenshotName(file.name);
    setScreenshotUrl(URL.createObjectURL(file));
    if (upiPayment?.status === 'done') {
      markUpiPaymentDone({
        orderRef: upiPayment.orderRef,
        utr: upiPayment.utr,
        amount: upiPayment.amount,
        hasScreenshot: true,
      });
    }
  };

  const handleMarkPaymentDone = () => {
    markUpiPaymentDone({
      orderRef,
      utr,
      amount: total,
      hasScreenshot: Boolean(screenshotName),
    });
  };

  const handleSendWhatsAppReceipt = () => {
    openWhatsApp(
      buildCartCheckoutMessage(items, {
        orderRef: upiPayment?.orderRef ?? orderRef,
        upiPaid: true,
        utr: upiPayment?.utr ?? utr,
        hasScreenshot: Boolean(screenshotName),
        deliveryDetails,
      })
    );
    onClose();
  };

  const qrSize = qrMatrix.length;
  const quietZone = 2;
  const viewBoxSize = qrSize + quietZone * 2;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#063c26]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Direct UPI Payment"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[26px] border-2 border-[#f6d76d] bg-[#fffdf4] p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#f1d26b] pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#075b35] text-white">
              {isDone ? (
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              ) : (
                <QrCode className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <div>
              <h2 className="font-display text-lg font-black text-[#075b35]">
                {isDone ? 'PAYMENT DONE' : 'DIRECT UPI PAYMENT'}
              </h2>
              <p className="text-xs font-bold text-[#526454]">
                Order Ref: {upiPayment?.orderRef ?? orderRef} • Zero gateway fee
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-1.5 text-[#075b35] transition hover:bg-[#fff0ae]"
            aria-label="Close UPI payment modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Live Payment Status Pill */}
        <div
          role="status"
          className={`mt-3 flex items-center justify-between rounded-xl px-3 py-2 text-xs font-black ${
            isDone
              ? 'border border-[#16a45c] bg-[#ecfdf3] text-[#075b35]'
              : 'border border-[#f1d26b] bg-[#fff3c7] text-[#7c4a03]'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            {isDone ? (
              <CheckCircle2 className="h-4 w-4 text-[#16a45c]" aria-hidden="true" />
            ) : (
              <Clock className="h-4 w-4 text-[#f15a24]" aria-hidden="true" />
            )}
            Payment Status:
          </span>
          <span>{isDone ? 'Payment Done ✓' : 'Payment Not Done Yet'}</span>
        </div>

        {/* Amount Breakdown */}
        <div className="mt-3 rounded-2xl border border-[#f2e4b7] bg-[#fff9e5] p-3.5 text-xs">
          <div className="flex justify-between font-bold text-[#526454]">
            <span>Items Subtotal</span>
            <span className="font-black text-[#075b35]">{formatCurrency(subtotal)}</span>
          </div>
          <div className="mt-1 flex justify-between gap-2 font-bold text-[#526454]">
            <span>Delivery Fee</span>
            <span className="text-right font-black text-[#f15a24]">
              {deliveryFee > 0 ? formatCurrency(deliveryFee) : SITE_CONFIG.deliveryFeeLabel}
            </span>
          </div>
          <div className="mt-2 flex justify-between border-t border-[#f1d26b] pt-2 text-base font-black text-[#075b35]">
            <span>Payable to Mango Bar</span>
            <span className="text-[#f15a24]">{formatCurrency(total)}</span>
          </div>
        </div>

        {isDone ? (
          <div className="mt-4 rounded-2xl border-2 border-[#16a45c] bg-[#ecfdf3] p-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#16a45c] text-white">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </div>
            <h3 className="font-display mt-3 text-xl font-black text-[#075b35]">
              Payment Done ✓
            </h3>
            <p className="mt-1 text-xs font-bold text-[#173b27]">
              Recorded at {upiPayment.paidAt} for {formatCurrency(upiPayment.amount)} to{' '}
              <span className="font-black">{SITE_CONFIG.upiId}</span>
            </p>
            {upiPayment.utr && (
              <p className="mt-1.5 inline-block rounded-full bg-white px-3 py-1 text-xs font-black text-[#075b35]">
                UTR: {upiPayment.utr}
              </p>
            )}

            {/* Optional Payment Screenshot Selector */}
            <div className="mt-4 rounded-xl border border-[#bde8ce] bg-white p-3 text-left">
              <label
                htmlFor="upi-screenshot-input"
                className="flex cursor-pointer items-center justify-between gap-2 text-xs font-black text-[#075b35]"
              >
                <span className="inline-flex items-center gap-1.5">
                  <ImagePlus className="h-4 w-4 text-[#16a45c]" aria-hidden="true" />
                  {screenshotName ? 'Screenshot ready' : 'Select payment screenshot (optional)'}
                </span>
                <span className="rounded-full bg-[#fff0ae] px-2.5 py-1 text-[11px] font-black">
                  Choose File
                </span>
              </label>
              <input
                id="upi-screenshot-input"
                type="file"
                accept="image/*"
                onChange={handleScreenshotChange}
                className="sr-only"
              />
              {screenshotUrl && (
                <div className="mt-2.5 flex items-center gap-2.5">
                  <img
                    src={screenshotUrl}
                    alt="Selected UPI payment screenshot preview"
                    className="h-12 w-12 rounded-lg border border-[#e7d9a7] object-cover"
                  />
                  <div className="min-w-0 flex-1 text-[11px] font-bold text-[#526454]">
                    <p className="truncate text-[#075b35]">{screenshotName}</p>
                    <p>Attach this image when WhatsApp opens.</p>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleSendWhatsAppReceipt}
              className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#16a45c] px-5 py-3.5 text-sm font-black text-white shadow-md transition hover:bg-[#13834c]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              SEND ORDER &amp; SCREENSHOT ON WHATSAPP ↗
            </button>

            <button
              type="button"
              onClick={resetUpiPayment}
              className="mt-2.5 cursor-pointer text-xs font-bold text-[#526454] underline underline-offset-2 hover:text-[#075b35]"
            >
              Back to QR / Edit UTR
            </button>
          </div>
        ) : (
          <>
            {/* QR Code */}
            <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#f2e4b7] bg-white p-4 text-center">
              {qrSize > 0 && (
                <svg
                  viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
                  className="h-44 w-44 rounded-lg"
                  role="img"
                  aria-label={`UPI QR Code to pay ${formatCurrency(total)} to ${SITE_CONFIG.upiId}`}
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
                Scan with GPay, PhonePe, Paytm or any UPI app
              </p>

              <div className="mt-2.5 flex items-center gap-2 rounded-full border border-[#f1d26b] bg-[#fff9e5] px-3 py-1.5 text-xs font-black text-[#075b35]">
                <span>{SITE_CONFIG.upiId}</span>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#fff0ae] px-2 py-0.5 text-[11px] font-black text-[#075b35] hover:bg-[#ffe48f]"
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

            {/* Direct Deep Link */}
            <a
              href={upiLink}
              onClick={() => setAppOpened(true)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#f0b51a] bg-[#fff0ae] px-5 py-3 text-sm font-black text-[#075b35] transition hover:bg-[#ffe48f]"
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              OPEN UPI APP TO PAY {formatCurrency(total)}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            {appOpened && (
              <p className="mt-2 rounded-xl bg-[#fff0ae] px-3 py-2 text-center text-xs font-bold text-[#075b35]">
                Completed your UPI transfer? Enter UTR (optional) and click{' '}
                <strong>Payment Done</strong> below.
              </p>
            )}

            {/* Optional UTR + Manual Confirmation Trigger */}
            <div className="mt-4">
              <label
                htmlFor="upi-utr-input"
                className="block text-xs font-extrabold text-[#173b27]"
              >
                UTR / Transaction Reference (optional after paying)
              </label>
              <input
                id="upi-utr-input"
                type="text"
                inputMode="numeric"
                placeholder="e.g. 412345678901"
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#e7d9a7] bg-white px-3 py-2.5 text-sm font-bold text-[#173b27]"
              />
            </div>

            <button
              type="button"
              onClick={handleMarkPaymentDone}
              className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#16a45c] px-5 py-3.5 text-sm font-black text-white shadow-md transition hover:bg-[#13834c]"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              PAYMENT DONE ✓
            </button>

            <p className="mt-3 text-center text-[11px] font-semibold text-[#526454]">
              Direct UPI credits straight to <strong>{SITE_CONFIG.upiId}</strong>. Without a
              backend bank webhook, tap <strong>Payment Done</strong> after paying and share
              your payment screenshot in WhatsApp.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
