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
import {
  buildCartCheckoutMessage,
  sendOrderWithOptionalScreenshot,
} from '../utils/whatsapp';

interface UpiPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onWhatsAppSent?: (outcome: 'shared' | 'copied_and_opened' | 'opened') => void;
}

export function UpiPaymentModal({ isOpen, onClose, onWhatsAppSent }: UpiPaymentModalProps) {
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
  const [qrMode, setQrMode] = useState<'amount' | 'basic'>('amount');
  const [screenshotName, setScreenshotName] = useState<string | null>(null);
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotUrl, setScreenshotUrl] = useState<string | null>(null);
  const [proofError, setProofError] = useState<string | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const justOpened = isOpen && !wasOpenRef.current;
    wasOpenRef.current = isOpen;
    if (!justOpened) return;

    if (upiPayment?.status === 'done') {
      setOrderRef(upiPayment.orderRef);
      setUtr(upiPayment.utr);
      if (upiPayment.screenshotName) {
        setScreenshotName(upiPayment.screenshotName);
      }
      if (upiPayment.screenshotFile) {
        setScreenshotFile(upiPayment.screenshotFile);
      }
    } else {
      setOrderRef(generateOrderReference());
      setUtr('');
      setAppOpened(false);
      setQrMode('amount');
      setScreenshotName(null);
      setScreenshotFile(null);
      setScreenshotUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    }
    setProofError(null);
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
        includeAmount: qrMode === 'amount',
      }),
    [total, orderRef, qrMode]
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
    setScreenshotFile(file);
    setScreenshotUrl(URL.createObjectURL(file));
    setProofError(null);
    if (upiPayment?.status === 'done') {
      markUpiPaymentDone({
        orderRef: upiPayment.orderRef,
        utr: upiPayment.utr,
        amount: upiPayment.amount,
        hasScreenshot: true,
        screenshotName: file.name,
        screenshotFile: file,
      });
    }
  };

  const validateProof = (): string | null => {
    const cleanUtr = utr.trim();
    const hasShot = Boolean(screenshotName);

    if (!cleanUtr && !hasShot) {
      return 'Please enter your UTR / Transaction ID and attach your payment screenshot.';
    }
    if (!cleanUtr) {
      return 'Please enter your UTR / Transaction ID.';
    }
    if (cleanUtr.length < 6 || !/^[A-Za-z0-9\-]+$/.test(cleanUtr)) {
      return 'Please enter a valid UTR / Transaction ID (at least 6 letters or digits).';
    }
    if (!hasShot) {
      return 'Please attach your payment screenshot.';
    }
    return null;
  };

  const handleMarkPaymentDone = () => {
    const err = validateProof();
    if (err) {
      setProofError(err);
      return;
    }
    setProofError(null);
    markUpiPaymentDone({
      orderRef,
      utr: utr.trim(),
      amount: total,
      hasScreenshot: true,
      screenshotName: screenshotName ?? undefined,
      screenshotFile,
    });
  };

  const handleSendWhatsAppReceipt = async () => {
    const activeUtr = (upiPayment?.utr ?? utr).trim();
    const activeFile = upiPayment?.screenshotFile ?? screenshotFile;
    const activeName = upiPayment?.screenshotName ?? screenshotName ?? undefined;
    const hasShot = upiPayment?.hasScreenshot || Boolean(activeName);
    if (!activeUtr || !hasShot) {
      setProofError(
        'Both UTR / Transaction ID and payment screenshot are required before sending.'
      );
      return;
    }
    const msg = buildCartCheckoutMessage(items, {
      orderRef: upiPayment?.orderRef ?? orderRef,
      upiPaid: true,
      utr: activeUtr,
      hasScreenshot: true,
      screenshotName: activeName,
      deliveryDetails,
    });
    const outcome = await sendOrderWithOptionalScreenshot(msg, activeFile);
    onWhatsAppSent?.(outcome);
    onClose();
  };

  const qrSize = qrMatrix.length;
  const quietZone = 2;
  const viewBoxSize = qrSize + quietZone * 2;
  const utrMissing = Boolean(proofError && utr.trim().length < 6);
  const shotMissing = Boolean(proofError && !screenshotName);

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
            <p className="mt-1.5 inline-block rounded-full bg-white px-3 py-1 text-xs font-black text-[#075b35]">
              UTR: {upiPayment.utr}
            </p>

            {screenshotUrl && (
              <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-[#bde8ce] bg-white p-2.5 text-left">
                <img
                  src={screenshotUrl}
                  alt="Attached UPI payment screenshot"
                  className="h-12 w-12 rounded-lg border border-[#e7d9a7] object-cover"
                />
                <div className="min-w-0 flex-1 text-[11px] font-bold text-[#526454]">
                  <p className="truncate text-[#075b35]">
                    Screenshot: {upiPayment.screenshotName ?? screenshotName}
                  </p>
                  <p>Attach this image when WhatsApp opens.</p>
                </div>
              </div>
            )}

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
              Back to QR / Edit UTR &amp; Screenshot
            </button>
          </div>
        ) : (
          <>
            {/* QR Mode Switcher */}
            <div
              className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl border border-[#f1d26b] bg-[#fff9e5] p-1 text-[11px] font-black"
              role="group"
              aria-label="UPI QR Mode"
            >
              <button
                type="button"
                onClick={() => setQrMode('amount')}
                className={`cursor-pointer rounded-lg px-2 py-1.5 transition ${
                  qrMode === 'amount'
                    ? 'bg-[#075b35] text-white'
                    : 'text-[#075b35] hover:bg-[#fff0ae]'
                }`}
              >
                Amount QR ({formatCurrency(total)})
              </button>
              <button
                type="button"
                onClick={() => setQrMode('basic')}
                className={`cursor-pointer rounded-lg px-2 py-1.5 transition ${
                  qrMode === 'basic'
                    ? 'bg-[#075b35] text-white'
                    : 'text-[#075b35] hover:bg-[#fff0ae]'
                }`}
              >
                Basic P2P QR (Any App)
              </button>
            </div>

            {/* QR Code */}
            <div className="mt-3 flex flex-col items-center rounded-2xl border border-[#f2e4b7] bg-white p-4 text-center">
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
                {qrMode === 'amount'
                  ? 'Scan inside GPay, PhonePe, Paytm or BHIM'
                  : `Scan & enter ${formatCurrency(total)} manually in your UPI app`}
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
              className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#f0b51a] bg-[#fff0ae] px-5 py-3 text-sm font-black text-[#075b35] transition hover:bg-[#ffe48f]"
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              {qrMode === 'amount'
                ? `OPEN UPI APP TO PAY ${formatCurrency(total)}`
                : 'OPEN UPI APP (ENTER AMOUNT IN APP)'}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <p className="mt-2 text-center text-[11px] font-semibold text-[#526454]">
              {qrMode === 'amount'
                ? 'App blocked the pre-filled amount? Switch to '
                : 'Want the amount pre-filled automatically? Switch back to '}
              <button
                type="button"
                onClick={() => setQrMode(qrMode === 'amount' ? 'basic' : 'amount')}
                className="cursor-pointer font-black text-[#075b35] underline"
              >
                {qrMode === 'amount' ? 'Basic P2P QR' : 'Amount QR'}
              </button>{' '}
              or copy <strong>{SITE_CONFIG.upiId}</strong> and pay in your UPI app.
            </p>

            {appOpened && (
              <p className="mt-2 rounded-xl bg-[#fff0ae] px-3 py-2 text-center text-xs font-bold text-[#075b35]">
                Completed your UPI transfer? Enter your UTR ID and attach your payment
                screenshot below.
              </p>
            )}

            {/* Required UTR Input */}
            <div className="mt-3.5">
              <label
                htmlFor="upi-utr-input"
                className="block text-xs font-extrabold text-[#173b27]"
              >
                UTR / Transaction Reference <span className="text-[#dc2626]">*</span>
              </label>
              <input
                id="upi-utr-input"
                type="text"
                inputMode="numeric"
                required
                aria-invalid={utrMissing}
                placeholder="e.g. 412345678901"
                value={utr}
                onChange={(e) => {
                  setUtr(e.target.value);
                  if (proofError) setProofError(null);
                }}
                className={`mt-1 w-full rounded-xl border bg-white px-3 py-2.5 text-sm font-bold text-[#173b27] ${
                  utrMissing ? 'border-[#dc2626]' : 'border-[#e7d9a7]'
                }`}
              />
            </div>

            {/* Required Payment Screenshot Attachment */}
            <div
              className={`mt-3 rounded-xl border bg-white p-3 ${
                shotMissing ? 'border-[#dc2626]' : 'border-[#e7d9a7]'
              }`}
            >
              <label
                htmlFor="upi-screenshot-input"
                className="flex cursor-pointer items-center justify-between gap-2 text-xs font-extrabold text-[#173b27]"
              >
                <span className="inline-flex items-center gap-1.5">
                  <ImagePlus className="h-4 w-4 text-[#16a45c]" aria-hidden="true" />
                  <span>
                    Payment Screenshot <span className="text-[#dc2626]">*</span>
                  </span>
                </span>
                <span className="rounded-full bg-[#fff0ae] px-2.5 py-1 text-[11px] font-black text-[#075b35]">
                  {screenshotName ? 'Change File' : 'Attach Screenshot'}
                </span>
              </label>
              <input
                id="upi-screenshot-input"
                type="file"
                accept="image/*"
                required
                onChange={handleScreenshotChange}
                className="sr-only"
              />
              {screenshotUrl ? (
                <div className="mt-2.5 flex items-center gap-2.5">
                  <img
                    src={screenshotUrl}
                    alt="Selected UPI payment screenshot preview"
                    className="h-12 w-12 rounded-lg border border-[#e7d9a7] object-cover"
                  />
                  <div className="min-w-0 flex-1 text-[11px] font-bold text-[#526454]">
                    <p className="truncate text-[#075b35]">{screenshotName}</p>
                    <p>Attached — remember to send it in WhatsApp too.</p>
                  </div>
                </div>
              ) : (
                <p className="mt-1.5 text-[11px] font-semibold text-[#526454]">
                  Attach a screenshot of your UPI payment confirmation.
                </p>
              )}
            </div>

            {proofError && (
              <p
                role="alert"
                className="mt-3 rounded-xl bg-[#fee2e2] px-3 py-2 text-xs font-extrabold text-[#b91c1c]"
              >
                {proofError}
              </p>
            )}

            <button
              type="button"
              onClick={handleMarkPaymentDone}
              className="mt-3.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#16a45c] px-5 py-3.5 text-sm font-black text-white shadow-md transition hover:bg-[#13834c]"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              PAYMENT DONE ✓
            </button>
          </>
        )}
      </div>
    </div>
  );
}
