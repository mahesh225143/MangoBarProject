import { useState, type FormEvent } from 'react';
import { Calendar, MessageCircle, PackageCheck, Phone, User } from 'lucide-react';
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
      id="bulk-orders"
      className="scroll-mt-20 bg-gradient-to-b from-[#FFFDF5] via-[#FFF8E1] to-[#FFFDF5] py-16 sm:py-20"
      aria-labelledby="bulk-order-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] border border-[#FFB800]/35 bg-white shadow-xl shadow-[#FFB800]/10 lg:grid lg:grid-cols-12">
          {/* Left Info Panel */}
          <div className="flex flex-col justify-between bg-gradient-to-br from-[#FFB800] via-[#FF9900] to-[#FF7A00] p-8 text-[#2A1A0A] sm:p-10 lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1 text-xs font-extrabold tracking-wider text-[#9A3412] uppercase">
                <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Parties, Events &amp; Group Cravings
              </span>

              <h2
                id="bulk-order-heading"
                className="font-display mt-4 text-3xl font-bold tracking-tight sm:text-4xl"
              >
                Planning a Mango Party or Bulk Order?
              </h2>

              <p className="mt-4 text-sm leading-relaxed font-medium text-[#2A1A0A]/90 sm:text-base">
                Hosting a house party, office treat, birthday, or summer get-together? Fill in
                your event requirements and send your enquiry straight to our team on WhatsApp.
              </p>

              <ul className="mt-6 space-y-3 text-sm font-semibold">
                <li className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2A1A0A] text-xs font-bold text-[#FFD43B]">
                    1
                  </span>
                  Freshly prepared batch orders on your preferred date
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2A1A0A] text-xs font-bold text-[#FFD43B]">
                    2
                  </span>
                  Mix &amp; match bowls, thick shakes, pulp, kulfi &amp; Melon Madness
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2A1A0A] text-xs font-bold text-[#FFD43B]">
                    3
                  </span>
                  Instant WhatsApp chat with zero waiting on forms
                </li>
              </ul>
            </div>

            <div className="mt-8 rounded-2xl bg-[#2A1A0A]/10 p-4 text-xs font-semibold text-[#2A1A0A]">
              Note: Enquiries are not stored in a database — submitting constructs your message
              and opens WhatsApp so you can send it directly to MANGO BAR.
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="p-8 sm:p-10 lg:col-span-7">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                {/* Customer Name */}
                <div>
                  <label
                    htmlFor="bulk-customer-name"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-[#2A1A0A]"
                  >
                    <User className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
                    Customer Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="bulk-customer-name"
                    type="text"
                    required
                    value={values.customerName}
                    onChange={(e) => handleChange('customerName', e.target.value)}
                    placeholder="e.g., Aarav Sharma"
                    aria-invalid={Boolean(errors.customerName)}
                    className={`w-full rounded-xl border bg-[#FFFDF5] px-4 py-3 text-sm text-[#2A1A0A] placeholder:text-[#5C3D1E]/50 focus:ring-2 focus:outline-none ${
                      errors.customerName
                        ? 'border-red-500 focus:ring-red-200'
                        : 'border-[#FFB800]/45 focus:border-[#FF7A00] focus:ring-[#FFB800]/30'
                    }`}
                  />
                  {errors.customerName && (
                    <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600">
                      {errors.customerName}
                    </p>
                  )}
                </div>

                {/* Phone Number */}
                <div>
                  <label
                    htmlFor="bulk-phone"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-[#2A1A0A]"
                  >
                    <Phone className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
                    Phone Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="bulk-phone"
                    type="tel"
                    required
                    value={values.phoneNumber}
                    onChange={(e) => handleChange('phoneNumber', e.target.value)}
                    placeholder="e.g., 9876543210"
                    aria-invalid={Boolean(errors.phoneNumber)}
                    className={`w-full rounded-xl border bg-[#FFFDF5] px-4 py-3 text-sm text-[#2A1A0A] placeholder:text-[#5C3D1E]/50 focus:ring-2 focus:outline-none ${
                      errors.phoneNumber
                        ? 'border-red-500 focus:ring-red-200'
                        : 'border-[#FFB800]/45 focus:border-[#FF7A00] focus:ring-[#FFB800]/30'
                    }`}
                  />
                  {errors.phoneNumber && (
                    <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600">
                      {errors.phoneNumber}
                    </p>
                  )}
                </div>
              </div>

              {/* Product / Requirement */}
              <div>
                <label
                  htmlFor="bulk-requirement"
                  className="mb-1.5 block text-sm font-bold text-[#2A1A0A]"
                >
                  Product / Requirement <span className="text-red-600">*</span>
                </label>
                <input
                  id="bulk-requirement"
                  type="text"
                  required
                  value={values.requirement}
                  onChange={(e) => handleChange('requirement', e.target.value)}
                  placeholder="e.g., Mango Madness Bowl + Mango Thick Shake combo"
                  aria-invalid={Boolean(errors.requirement)}
                  className={`w-full rounded-xl border bg-[#FFFDF5] px-4 py-3 text-sm text-[#2A1A0A] placeholder:text-[#5C3D1E]/50 focus:ring-2 focus:outline-none ${
                    errors.requirement
                      ? 'border-red-500 focus:ring-red-200'
                      : 'border-[#FFB800]/45 focus:border-[#FF7A00] focus:ring-[#FFB800]/30'
                  }`}
                />
                {/* Quick select chips */}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PRODUCTS.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => handleChange('requirement', product.name)}
                      className="cursor-pointer rounded-full border border-[#FFB800]/40 bg-[#FFF8E1] px-2.5 py-1 text-[11px] font-semibold text-[#5C3D1E] transition hover:border-[#FF7A00] hover:bg-[#FFB800]/25"
                    >
                      {product.name}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => handleChange('requirement', 'Assorted Party Combo')}
                    className="cursor-pointer rounded-full border border-[#16A34A]/40 bg-[#F0FDF4] px-2.5 py-1 text-[11px] font-semibold text-[#15803D] transition hover:bg-[#16A34A]/15"
                  >
                    Assorted Party Combo
                  </button>
                </div>
                {errors.requirement && (
                  <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600">
                    {errors.requirement}
                  </p>
                )}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {/* Quantity */}
                <div>
                  <label
                    htmlFor="bulk-quantity"
                    className="mb-1.5 block text-sm font-bold text-[#2A1A0A]"
                  >
                    Quantity <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="bulk-quantity"
                    type="text"
                    required
                    value={values.quantity}
                    onChange={(e) => handleChange('quantity', e.target.value)}
                    placeholder="e.g., 30 servings / 5 litres"
                    aria-invalid={Boolean(errors.quantity)}
                    className={`w-full rounded-xl border bg-[#FFFDF5] px-4 py-3 text-sm text-[#2A1A0A] placeholder:text-[#5C3D1E]/50 focus:ring-2 focus:outline-none ${
                      errors.quantity
                        ? 'border-red-500 focus:ring-red-200'
                        : 'border-[#FFB800]/45 focus:border-[#FF7A00] focus:ring-[#FFB800]/30'
                    }`}
                  />
                  {errors.quantity && (
                    <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600">
                      {errors.quantity}
                    </p>
                  )}
                </div>

                {/* Preferred Date */}
                <div>
                  <label
                    htmlFor="bulk-date"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-[#2A1A0A]"
                  >
                    <Calendar className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
                    Preferred Date <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="bulk-date"
                    type="date"
                    required
                    min={todayIso}
                    value={values.preferredDate}
                    onChange={(e) => handleChange('preferredDate', e.target.value)}
                    aria-invalid={Boolean(errors.preferredDate)}
                    className={`w-full rounded-xl border bg-[#FFFDF5] px-4 py-3 text-sm text-[#2A1A0A] focus:ring-2 focus:outline-none ${
                      errors.preferredDate
                        ? 'border-red-500 focus:ring-red-200'
                        : 'border-[#FFB800]/45 focus:border-[#FF7A00] focus:ring-[#FFB800]/30'
                    }`}
                  />
                  {errors.preferredDate && (
                    <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600">
                      {errors.preferredDate}
                    </p>
                  )}
                </div>
              </div>

              {/* Additional Message */}
              <div>
                <label
                  htmlFor="bulk-notes"
                  className="mb-1.5 block text-sm font-bold text-[#2A1A0A]"
                >
                  Additional Message <span className="text-xs font-normal text-[#5C3D1E]">(Optional)</span>
                </label>
                <textarea
                  id="bulk-notes"
                  rows={3}
                  value={values.additionalMessage}
                  onChange={(e) => handleChange('additionalMessage', e.target.value)}
                  placeholder="Any delivery timing, topping preferences, or event details..."
                  className="w-full rounded-xl border border-[#FFB800]/45 bg-[#FFFDF5] px-4 py-3 text-sm text-[#2A1A0A] placeholder:text-[#5C3D1E]/50 focus:border-[#FF7A00] focus:ring-2 focus:ring-[#FFB800]/30 focus:outline-none"
                />
              </div>

              {submittedNotice && (
                <div
                  role="status"
                  className="rounded-2xl border border-[#16A34A]/30 bg-[#F0FDF4] p-4 text-sm font-medium text-[#15803D]"
                >
                  WhatsApp has been opened with your bulk enquiry details! Please send the
                  pre-filled message in WhatsApp so our team can review availability and reply.
                </div>
              )}

              <button
                type="submit"
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#16A34A] px-6 py-4 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-[#16A34A]/25 transition hover:bg-[#15803D] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2A1A0A]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Send Bulk Enquiry on WhatsApp
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
