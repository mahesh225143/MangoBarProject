import { useState, type FormEvent } from 'react';
import heroMangoSpreadImg from '../assets/hero-mango-spread.jpg';
import { buildBulkOrderMessage, openWhatsApp } from '../utils/whatsapp';

interface FormValues {
  customerName: string;
  phoneNumber: string;
  eventType: string;
  preferredDate: string;
  guests: string;
  additionalMessage: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const EVENT_TYPES = [
  'Birthday Party',
  'Wedding / Sangeet',
  'Corporate Event',
  'House Party',
  'Other Celebration',
];

const INITIAL_VALUES: FormValues = {
  customerName: '',
  phoneNumber: '',
  eventType: EVENT_TYPES[0],
  preferredDate: '',
  guests: '',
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
      nextErrors.customerName = 'Please enter your name.';
    }
    if (!values.phoneNumber.trim()) {
      nextErrors.phoneNumber = 'Please enter your contact number.';
    } else if (!validatePhone(values.phoneNumber)) {
      nextErrors.phoneNumber =
        'Enter a valid 10-digit mobile number (or include +91).';
    }
    if (!values.preferredDate.trim()) {
      nextErrors.preferredDate = 'Please select your preferred date.';
    }
    if (!values.guests.trim() || Number(values.guests) <= 0) {
      nextErrors.guests = 'Please enter the approximate number of guests.';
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
      eventType: values.eventType,
      preferredDate: values.preferredDate,
      guests: values.guests,
      additionalMessage: values.additionalMessage,
    });

    openWhatsApp(message);
    setSubmittedNotice(true);
  };

  return (
    <section
      id="bulk"
      className="relative scroll-mt-16 overflow-hidden bg-[#075b35] px-5 py-16 text-white sm:px-10 lg:px-14 lg:py-20"
      aria-labelledby="bulk-order-heading"
    >
      {/* Giant faint mango watermark */}
      <span
        className="pointer-events-none absolute -top-12 right-[2%] select-none text-[13rem] leading-none opacity-[0.13] rotate-[18deg] sm:text-[17rem]"
        aria-hidden="true"
      >
        🥭
      </span>

      <div className="relative mx-auto max-w-[1200px]">
        <div className="grid items-center gap-[30px] lg:grid-cols-[1.1fr_0.9fr]">
          {/* Left Copy & Celebration Photo */}
          <div>
            <p className="text-[0.78rem] font-black tracking-[0.15em] text-[#ffcf2d] uppercase">
              BIG PLANS? BIGGER MANGO ENERGY.
            </p>

            <h2
              id="bulk-order-heading"
              className="font-display mt-3 text-[clamp(2.3rem,4.8vw,3.8rem)] leading-none font-extrabold text-[#ffcf2d]"
            >
              GOT A MANGO-SIZED CELEBRATION? 🎉
            </h2>

            <p className="mt-4 max-w-xl text-base leading-relaxed font-semibold text-[#fff5ce]">
              You bring the people. We&apos;ll bring the mango madness! Tell us about your
              birthday, wedding, office party, or special event and we&apos;ll help you customise
              your mango menu.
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

            <img
              src={heroMangoSpreadImg}
              alt="Fresh Mango Bar celebration treats"
              loading="lazy"
              className="card-shadow mt-6 max-h-[220px] w-full rounded-[20px] object-cover"
            />
          </div>

          {/* Right Cream Form Card matching reference (.bulk-form) */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="card-shadow grid gap-3 rounded-[24px] bg-[#fff9e5] p-6 text-[#173b27]"
          >
            <h3 className="font-display text-2xl font-extrabold text-[#075b35]">
              BUILD MY MANGO MENU
            </h3>

            <div>
              <input
                id="bulk-customer-name"
                type="text"
                required
                aria-label="Your name"
                value={values.customerName}
                onChange={(e) => handleChange('customerName', e.target.value)}
                placeholder="Your name"
                aria-invalid={Boolean(errors.customerName)}
                className={`w-full rounded-xl border bg-[#fffefa] px-3.5 py-3 text-sm font-semibold text-[#173b27] placeholder:text-[#526454]/75 focus:ring-2 focus:outline-none ${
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

            <div>
              <input
                id="bulk-phone"
                type="tel"
                required
                aria-label="Your contact number"
                value={values.phoneNumber}
                onChange={(e) => handleChange('phoneNumber', e.target.value)}
                placeholder="Your contact number"
                aria-invalid={Boolean(errors.phoneNumber)}
                className={`w-full rounded-xl border bg-[#fffefa] px-3.5 py-3 text-sm font-semibold text-[#173b27] placeholder:text-[#526454]/75 focus:ring-2 focus:outline-none ${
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

            <div>
              <select
                id="bulk-event-type"
                aria-label="Event type"
                value={values.eventType}
                onChange={(e) => handleChange('eventType', e.target.value)}
                className="w-full rounded-xl border border-[#e7d9a7] bg-[#fffefa] px-3.5 py-3 text-sm font-semibold text-[#173b27] focus:border-[#075b35] focus:ring-2 focus:ring-[#ffc928]/40 focus:outline-none"
              >
                {EVENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <input
                id="bulk-date"
                type="date"
                required
                aria-label="Preferred date"
                min={todayIso}
                value={values.preferredDate}
                onChange={(e) => handleChange('preferredDate', e.target.value)}
                aria-invalid={Boolean(errors.preferredDate)}
                className={`w-full rounded-xl border bg-[#fffefa] px-3.5 py-3 text-sm font-semibold text-[#173b27] focus:ring-2 focus:outline-none ${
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

            <div>
              <input
                id="bulk-guests"
                type="number"
                min={1}
                required
                aria-label="Number of guests"
                value={values.guests}
                onChange={(e) => handleChange('guests', e.target.value)}
                placeholder="Number of guests"
                aria-invalid={Boolean(errors.guests)}
                className={`w-full rounded-xl border bg-[#fffefa] px-3.5 py-3 text-sm font-semibold text-[#173b27] placeholder:text-[#526454]/75 focus:ring-2 focus:outline-none ${
                  errors.guests
                    ? 'border-red-600 focus:ring-red-200'
                    : 'border-[#e7d9a7] focus:border-[#075b35] focus:ring-[#ffc928]/40'
                }`}
              />
              {errors.guests && (
                <p role="alert" className="mt-1 text-xs font-bold text-red-600">
                  {errors.guests}
                </p>
              )}
            </div>

            <div>
              <textarea
                id="bulk-notes"
                rows={3}
                aria-label="Drinks, quantities or custom ideas"
                value={values.additionalMessage}
                onChange={(e) => handleChange('additionalMessage', e.target.value)}
                placeholder="Drinks, quantities or custom ideas..."
                className="w-full rounded-xl border border-[#e7d9a7] bg-[#fffefa] px-3.5 py-3 text-sm font-semibold text-[#173b27] placeholder:text-[#526454]/75 focus:border-[#075b35] focus:ring-2 focus:ring-[#ffc928]/40 focus:outline-none"
              />
            </div>

            {submittedNotice && (
              <div
                role="status"
                className="rounded-xl border border-[#16a45c]/30 bg-[#f0fdf4] p-3 text-xs font-bold text-[#075b35]"
              >
                WhatsApp has been opened with your custom menu request! Send the message in
                WhatsApp to receive a quote.
              </div>
            )}

            <button
              type="submit"
              className="w-full cursor-pointer rounded-xl bg-[#f15a24] px-4 py-3.5 text-sm font-black tracking-wide text-white uppercase transition hover:brightness-105"
            >
              GET MY CUSTOM QUOTE ON WHATSAPP ↗
            </button>

            <small className="text-[0.8rem] font-semibold text-[#173b27]/80">
              Your request opens in WhatsApp; no order is sent until you press Send.
            </small>
          </form>
        </div>

        {/* 4-Card Quality Trust Strip (.quality) */}
        <div className="mt-[30px] grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {QUALITY_CARDS.map((card) => (
            <div
              key={card.label}
              className="rounded-[18px] bg-[#fff5cb] p-[18px] text-center text-[#075b35]"
            >
              <div className="text-2xl" aria-hidden="true">
                {card.icon}
              </div>
              <p className="mt-1.5 text-sm font-black">{card.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
