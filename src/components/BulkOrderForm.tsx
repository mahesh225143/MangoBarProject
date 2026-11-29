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

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const message = buildBulkOrderMessage({
      customerName: name,
      phoneNumber: phone,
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

        <form className="bulk-form" id="bulkForm" onSubmit={handleSubmit}>
          <h3>BUILD MY MANGO MENU</h3>
          <input
            id="bname"
            placeholder="Your name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            id="bphone"
            placeholder="Your contact number"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <select
            id="bevent"
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
          >
            {EVENT_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <input
            id="bdate"
            type="date"
            aria-label="Event date"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
          />
          <input
            id="bguests"
            type="number"
            min={1}
            placeholder="Number of guests"
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
          />
          <textarea
            id="bnotes"
            placeholder="Drinks, quantities or custom ideas..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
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
