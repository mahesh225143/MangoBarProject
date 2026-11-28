import { useState, type FormEvent } from 'react';
import heroMangoSpreadImg from '../assets/hero-mango-spread.jpg';
import { buildBulkOrderMessage, openWhatsApp } from '../utils/whatsapp';
import { PRODUCTS } from '../data/products';

interface FormValues {
  customerName: string;
  phoneNumber: string;
  requirement: string;
  quantity: string;
  preferredDate: string;
  additionalMessage: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_VALUES: FormValues = {
  customerName: '',
  phoneNumber: '',
  requirement: PRODUCTS[0].name,
  quantity: '',
  preferredDate: '',
  additionalMessage: '',
};

const EVENT_BADGES = ['🎂 Birthdays', '💍 Weddings', '🏢 Corporate', '🎉 Events'];

const QUALITY_CARDS = [
  { icon: '🥭', label: 'Farm-sourced mangoes' },
  { icon: '✨', label: 'Hygienic preparation' },
  { icon: '💛', label: 'Made with care' },
  { icon: '📲', label: 'Easy WhatsApp ordering' },
];

function validatePhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return /^[6-9]\d{9}$/.test(digits);
  if (digits.length === 12 && digits.startsWith('91')) {
    return /^91[6-9]\d{9}$/.test(digits);
  }
  return digits.length >= 10 && digits.length <= 13;
}

export function BulkOrderForm() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const todayIso = new Date().toISOString().split('T')[0];

  const handleChange = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submittedNotice) {
      setSubmittedNotice(false);
    }
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!values.customerName.trim() || values.customerName.trim().length < 2) {
      nextErrors.customerName = 'Please enter your full name (at least 2 characters).';
    }
    if (!values.phoneNumber.trim()) {
      nextErrors.phoneNumber = 'Please enter your phone number.';
    } else if (!validatePhone(values.phoneNumber)) {
      nextErrors.phoneNumber =
        'Enter a valid 10-digit mobile number (or include +91).';
    }
    if (!values.requirement.trim()) {
      nextErrors.requirement = 'Please specify the product or requirement.';
    }
    if (!values.quantity.trim()) {
      nextErrors.quantity = 'Please enter an approximate quantity (e.g., 25 bowls).';
    }
    if (!values.preferredDate.trim()) {
      nextErrors.preferredDate = 'Please select your preferred date.';
    }
    return nextErrors;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const message = buildBulkOrderMessage({
      customerName: values.customerName,
      phoneNumber: values.phoneNumber,
      requirement: values.requirement,
      quantity: values.quantity,
      preferredDate: values.preferredDate,
      additionalMessage: values.additionalMessage,
    });

    openWhatsApp(message);
    setSubmittedNotice(true);
  };

  return (
    <section
      id="bulk"
      className="relative scroll-mt-20 overflow-hidden bg-[#075b35] px-5 py-16 text-white sm:px-10 lg:px-14 lg:py-20"
      aria-labelledby="bulk-order-heading"
    >
      {/* Large subtle mango watermark */}
      <span
        className="pointer-events-none absolute -top-12 right-[2%] select-none text-[13rem] leading-none opacity-[0.13] rotate-[18deg] sm:text-[17rem]"
        aria-hidden="true"
      >
        🥭
      </span>

      <div className="relative mx-auto max-w-[1200px]">
        <div className="grid items-center gap-9 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Left Story & Celebration Visual */}
          <div>
            <p className="text-xs font-black tracking-[0.15em] text-[#ffcf2d] uppercase">
              BIG PLANS? BIGGER MANGO ENERGY.
            </p>

            <h2
              id="bulk-order-heading"
              className="font-display mt-3 text-[clamp(2.2rem,4.5vw,3.6rem)] leading-[1.02] font-black text-[#ffcf2d]"
            >
              GOT A MANGO-SIZED CELEBRATION? 🎉
            </h2>

            <p className="mt-4 max-w-xl text-base leading-relaxed font-semibold text-[#fff5ce]">
              You bring the people. We&apos;ll bring the mango madness! Tell us about your
              birthday, wedding, office party, or special event and we&apos;ll help you customise
              your fresh mango menu.
            </p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              {EVENT_BADGES.map((badge) => (
                <span
                  key={badge}
                  className="rounded-full border border-[#f1d26b] bg-[#fff0ae] px-4 py-2 text-xs font-black text-[#075b35] sm:text-sm"
                >
                  {badge}
                </span>
              ))}
            </div>

            <div className="mt-6 overflow-hidden rounded-[22px] border-2 border-[#ffcf2d]/40 shadow-2xl">
              <img
                src={heroMangoSpreadImg}
                alt="Freshly prepared Mango Bar bowls and thick mango shakes ready for parties and celebrations"
                loading="lazy"
                className="h-[220px] w-full object-cover sm:h-[250px]"
              />
            </div>
          </div>

          {/* Right Cream Quote Form Card */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="card-shadow grid gap-3.5 rounded-[24px] bg-[#fff9e5] p-6 text-[#173b27] sm:p-7"
          >
            <h3 className="font-display text-2xl font-black text-[#075b35]">
              BUILD MY MANGO MENU
            </h3>

            {/* Customer Name */}
            <div>
              <label
                htmlFor="bulk-customer-name"
                className="mb-1 block text-xs font-black tracking-wide text-[#075b35] uppercase"
              >
                Customer Name <span className="text-[#f15a24]">*</span>
              </label>
              <input
                id="bulk-customer-name"
                type="text"
                required
                value={values.customerName}
                onChange={(e) => handleChange('customerName', e.target.value)}
                placeholder="Your name"
                aria-invalid={Boolean(errors.customerName)}
                className={`w-full rounded-xl border bg-[#fffefa] px-3.5 py-2.5 text-sm font-semibold text-[#173b27] placeholder:text-[#526454]/60 focus:ring-2 focus:outline-none ${
                  errors.customerName
                    ? 'border-red-600 focus:ring-red-200'
                    : 'border-[#e7d9a7] focus:border-[#075b35] focus:ring-[#ffc928]/40'
                }`}
              />
              {errors.customerName && (
                <p role="alert" className="mt-1 text-xs font-bold text-red-600">
                  {errors.customerName}
                </p>
              )}
            </div>

            {/* Phone Number */}
            <div>
              <label
                htmlFor="bulk-phone"
                className="mb-1 block text-xs font-black tracking-wide text-[#075b35] uppercase"
              >
                Phone Number <span className="text-[#f15a24]">*</span>
              </label>
              <input
                id="bulk-phone"
                type="tel"
                required
                value={values.phoneNumber}
                onChange={(e) => handleChange('phoneNumber', e.target.value)}
                placeholder="Your contact number (e.g., 9876543210)"
                aria-invalid={Boolean(errors.phoneNumber)}
                className={`w-full rounded-xl border bg-[#fffefa] px-3.5 py-2.5 text-sm font-semibold text-[#173b27] placeholder:text-[#526454]/60 focus:ring-2 focus:outline-none ${
                  errors.phoneNumber
                    ? 'border-red-600 focus:ring-red-200'
                    : 'border-[#e7d9a7] focus:border-[#075b35] focus:ring-[#ffc928]/40'
                }`}
              />
              {errors.phoneNumber && (
                <p role="alert" className="mt-1 text-xs font-bold text-red-600">
                  {errors.phoneNumber}
                </p>
              )}
            </div>

            {/* Product / Requirement */}
            <div>
              <label
                htmlFor="bulk-requirement"
                className="mb-1 block text-xs font-black tracking-wide text-[#075b35] uppercase"
              >
                Product / Requirement <span className="text-[#f15a24]">*</span>
              </label>
              <input
                id="bulk-requirement"
                type="text"
                required
                value={values.requirement}
                onChange={(e) => handleChange('requirement', e.target.value)}
                placeholder="e.g., Mango Madness Bowl + Mango Thick Shake"
                aria-invalid={Boolean(errors.requirement)}
                className={`w-full rounded-xl border bg-[#fffefa] px-3.5 py-2.5 text-sm font-semibold text-[#173b27] placeholder:text-[#526454]/60 focus:ring-2 focus:outline-none ${
                  errors.requirement
                    ? 'border-red-600 focus:ring-red-200'
                    : 'border-[#e7d9a7] focus:border-[#075b35] focus:ring-[#ffc928]/40'
                }`}
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {PRODUCTS.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => handleChange('requirement', product.name)}
                    className="cursor-pointer rounded-full border border-[#f1d26b] bg-[#fff0ae] px-2.5 py-1 text-[11px] font-black text-[#075b35] transition hover:bg-[#ffe48f]"
                  >
                    {product.name}
                  </button>
                ))}
              </div>
              {errors.requirement && (
                <p role="alert" className="mt-1 text-xs font-bold text-red-600">
                  {errors.requirement}
                </p>
              )}
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              {/* Quantity */}
              <div>
                <label
                  htmlFor="bulk-quantity"
                  className="mb-1 block text-xs font-black tracking-wide text-[#075b35] uppercase"
                >
                  Quantity <span className="text-[#f15a24]">*</span>
                </label>
                <input
                  id="bulk-quantity"
                  type="text"
                  required
                  value={values.quantity}
                  onChange={(e) => handleChange('quantity', e.target.value)}
                  placeholder="e.g., 25 bowls"
                  aria-invalid={Boolean(errors.quantity)}
                  className={`w-full rounded-xl border bg-[#fffefa] px-3.5 py-2.5 text-sm font-semibold text-[#173b27] placeholder:text-[#526454]/60 focus:ring-2 focus:outline-none ${
                    errors.quantity
                      ? 'border-red-600 focus:ring-red-200'
                      : 'border-[#e7d9a7] focus:border-[#075b35] focus:ring-[#ffc928]/40'
                  }`}
                />
                {errors.quantity && (
                  <p role="alert" className="mt-1 text-xs font-bold text-red-600">
                    {errors.quantity}
                  </p>
                )}
              </div>

              {/* Preferred Date */}
              <div>
                <label
                  htmlFor="bulk-date"
                  className="mb-1 block text-xs font-black tracking-wide text-[#075b35] uppercase"
                >
                  Preferred Date <span className="text-[#f15a24]">*</span>
                </label>
                <input
                  id="bulk-date"
                  type="date"
                  required
                  min={todayIso}
                  value={values.preferredDate}
                  onChange={(e) => handleChange('preferredDate', e.target.value)}
                  aria-invalid={Boolean(errors.preferredDate)}
                  className={`w-full rounded-xl border bg-[#fffefa] px-3.5 py-2.5 text-sm font-semibold text-[#173b27] focus:ring-2 focus:outline-none ${
                    errors.preferredDate
                      ? 'border-red-600 focus:ring-red-200'
                      : 'border-[#e7d9a7] focus:border-[#075b35] focus:ring-[#ffc928]/40'
                  }`}
                />
                {errors.preferredDate && (
                  <p role="alert" className="mt-1 text-xs font-bold text-red-600">
                    {errors.preferredDate}
                  </p>
                )}
              </div>
            </div>

            {/* Additional Message */}
            <div>
              <label
                htmlFor="bulk-notes"
                className="mb-1 block text-xs font-black tracking-wide text-[#075b35] uppercase"
              >
                Additional Message <span className="font-semibold text-[#526454] lowercase">(optional)</span>
              </label>
              <textarea
                id="bulk-notes"
                rows={3}
                value={values.additionalMessage}
                onChange={(e) => handleChange('additionalMessage', e.target.value)}
                placeholder="Drinks, quantities or custom ideas..."
                className="w-full rounded-xl border border-[#e7d9a7] bg-[#fffefa] px-3.5 py-2.5 text-sm font-semibold text-[#173b27] placeholder:text-[#526454]/60 focus:border-[#075b35] focus:ring-2 focus:ring-[#ffc928]/40 focus:outline-none"
              />
            </div>

            {submittedNotice && (
              <div
                role="status"
                className="rounded-xl border border-[#16a45c]/30 bg-[#f0fdf4] p-3 text-xs font-bold text-[#075b35]"
              >
                WhatsApp has been opened with your bulk enquiry details! Please send the
                message in WhatsApp so our team can review availability and reply.
              </div>
            )}

            <button
              type="submit"
              className="w-full cursor-pointer rounded-xl bg-[#f15a24] px-5 py-3.5 text-sm font-black tracking-wide text-white uppercase shadow-md transition hover:brightness-105 active:scale-[0.99]"
            >
              GET MY CUSTOM QUOTE ON WHATSAPP ↗
            </button>

            <small className="text-xs font-semibold text-[#526454]">
              Your request opens in WhatsApp; enquiries are not stored in a database and no
              order is sent until you press Send.
            </small>
          </form>
        </div>

        {/* 4-Card Quality Trust Strip matching reference (.quality) */}
        <div className="mt-10 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {QUALITY_CARDS.map((card) => (
            <div
              key={card.label}
              className="rounded-[18px] bg-[#fff5cb] p-5 text-center text-[#075b35] shadow-sm"
            >
              <div className="text-2xl" aria-hidden="true">
                {card.icon}
              </div>
              <p className="mt-2 text-sm font-black">{card.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
