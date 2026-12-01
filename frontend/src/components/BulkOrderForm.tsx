import { useState, type FormEvent } from 'react';
import bulkPhoto from '../assets/ref/ref-7.jpg';
import { buildBulkOrderMessage, openWhatsApp } from '../utils/whatsapp';

const EVENT_OPTIONS = [
  'Birthday Party',
  'Wedding / Engagement',
  'Corporate Event',
  'Family Function',
  'Other Event',
];

export function BulkOrderForm() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [eventType, setEventType] = useState(EVENT_OPTIONS[0]);
  const [eventDate, setEventDate] = useState('');
  const [guests, setGuests] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [nameInvalid, setNameInvalid] = useState(false);
  const [phoneInvalid, setPhoneInvalid] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const digitCount = trimmedPhone.replace(/\D/g, '').length;

    const missingFields: string[] = [];
    if (!trimmedName) missingFields.push('Your name');
    if (!trimmedPhone) missingFields.push('Your contact number');

    if (missingFields.length > 0) {
      setNameInvalid(!trimmedName);
      setPhoneInvalid(!trimmedPhone);
      setFormError(
        missingFields.length === 2
          ? 'Please fill the mandatory fields: Your name and Your contact number.'
          : `Please fill the mandatory field: ${missingFields[0]}.`
      );
      return;
    }

    if (trimmedName.length < 2) {
      setNameInvalid(true);
      setPhoneInvalid(false);
      setFormError('Please enter a valid name (at least 2 characters).');
      return;
    }

    if (!/^[0-9+\-\s()]+$/.test(trimmedPhone) || digitCount < 10 || digitCount > 15) {
      setNameInvalid(false);
      setPhoneInvalid(true);
      setFormError('Please enter a valid 10 to 15 digit contact number.');
      return;
    }

    setNameInvalid(false);
    setPhoneInvalid(false);
    setFormError(null);
    const message = buildBulkOrderMessage({
      customerName: trimmedName,
      phoneNumber: trimmedPhone,
      eventType,
      preferredDate: eventDate,
      guests,
      additionalMessage: notes,
    });
    openWhatsApp(message);
  };

  return (
    <section className="section bulk" id="bulk">
      <div className="bulk-inner">
        <div className="bulk-info">
          <div>
            <span className="kicker" style={{ color: '#ffcf2d' }}>
              Big plans? Bigger mango energy.
            </span>
            <h2>GOT A MANGO-SIZED CELEBRATION? 🎉</h2>
            <p>
              You bring the people. We&apos;ll bring the mango madness! Tell us about your
              birthday, wedding, office party, or special event and we&apos;ll help you customise
              your mango menu.
            </p>
            <div className="badges">
              <span className="badge" style={{ color: '#075b35' }}>
                🎂 Birthdays
              </span>
              <span className="badge" style={{ color: '#075b35' }}>
                💍 Weddings
              </span>
              <span className="badge" style={{ color: '#075b35' }}>
                🏢 Corporate
              </span>
              <span className="badge" style={{ color: '#075b35' }}>
                🎉 Events
              </span>
            </div>
          </div>

          <img
            className="bulk-photo"
            src={bulkPhoto}
            alt="Mango drinks arranged for a celebration"
          />
        </div>

        <form className="bulk-form" id="bulkForm" onSubmit={handleSubmit} noValidate>
          <h3>BUILD MY MANGO MENU</h3>
          <label htmlFor="bname" className="text-xs font-extrabold text-[#173b27]">
            Your name <span className="text-[#dc2626]" aria-hidden="true">*</span>
          </label>
          <input
            id="bname"
            type="text"
            aria-label="Your name"
            placeholder="Your name *"
            required
            aria-invalid={nameInvalid}
            style={nameInvalid ? { borderColor: '#dc2626' } : undefined}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setNameInvalid(false);
              if (formError) setFormError(null);
            }}
          />
          <label htmlFor="bphone" className="text-xs font-extrabold text-[#173b27]">
            Your contact number <span className="text-[#dc2626]" aria-hidden="true">*</span>
          </label>
          <input
            id="bphone"
            type="tel"
            inputMode="tel"
            aria-label="Your contact number"
            placeholder="Your contact number (e.g. +91 9876543210) *"
            required
            aria-invalid={phoneInvalid}
            style={phoneInvalid ? { borderColor: '#dc2626' } : undefined}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setPhoneInvalid(false);
              if (formError) setFormError(null);
            }}
          />
          <label htmlFor="bevent" className="text-xs font-extrabold text-[#173b27]">
            Event Name
          </label>
          <select
            id="bevent"
            aria-label="Event Name"
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
          >
            {EVENT_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <label htmlFor="bdate" className="text-xs font-extrabold text-[#173b27]">
            Preferred Event Date
          </label>
          <input
            id="bdate"
            type="date"
            aria-label="Event date"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
          />
          <label htmlFor="bguests" className="text-xs font-extrabold text-[#173b27]">
            Number of guests
          </label>
          <input
            id="bguests"
            type="number"
            min={1}
            aria-label="Number of guests"
            placeholder="Number of guests"
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
          />
          <label htmlFor="bnotes" className="text-xs font-extrabold text-[#173b27]">
            Description
          </label>
          <textarea
            id="bnotes"
            aria-label="Description"
            placeholder="Drinks, quantities or custom ideas..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          {formError && (
            <p
              id="bulk-error"
              role="alert"
              style={{
                color: '#b91c1c',
                background: '#fee2e2',
                padding: '10px 12px',
                borderRadius: '10px',
                fontSize: '0.9rem',
                fontWeight: 800,
                margin: 0,
              }}
            >
              {formError}
            </p>
          )}
          <button type="submit">GET MY CUSTOM QUOTE ON WHATSAPP ↗</button>
          <small className="note" style={{ color: '#526454' }}>
            Your request opens in WhatsApp; no order is sent until you press Send.
          </small>
        </form>
      </div>

      <div className="quality">
        <div>
          <b>🥭</b>Farm-sourced mangoes
        </div>
        <div>
          <b>✨</b>Hygienic preparation
        </div>
        <div>
          <b>💛</b>Made with care
        </div>
        <div>
          <b>📲</b>Easy WhatsApp ordering
        </div>
      </div>
    </section>
  );
}
