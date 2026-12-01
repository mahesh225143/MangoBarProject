import { Clock, ExternalLink, Instagram, MapPin, MessageCircle } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { openWhatsApp } from '../utils/whatsapp';

export function ContactSection() {
  return (
    <section
      id="contact"
      className="scroll-mt-20 bg-[#fffdf4] px-5 py-16 sm:px-10 lg:px-14"
      aria-labelledby="contact-heading"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-black tracking-[0.15em] text-[#f15a24] uppercase">
            CONNECT WITH MANGO BAR
          </p>
          <h2
            id="contact-heading"
            className="font-display mt-3 text-[clamp(2rem,4vw,3.1rem)] leading-tight font-black text-[#075b35]"
          >
            Order on WhatsApp or Follow {SITE_CONFIG.instagramHandle}
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* WhatsApp */}
          <div className="card-shadow flex flex-col justify-between rounded-[22px] border border-[#f2e4b7] bg-[#fff9e5] p-5">
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#075b35] text-white">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display mt-3 text-lg font-black text-[#075b35]">
                WhatsApp Orders
              </h3>
              <p className="mt-1 text-sm font-black text-[#f15a24]">
                {SITE_CONFIG.whatsappDisplayNumber}
              </p>
              <p className="mt-1.5 text-xs font-semibold text-[#526454]">
                Tap to chat and order your mango favourites directly.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openWhatsApp(SITE_CONFIG.defaultWhatsAppMessage)}
              className="mt-4 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#16a45c] px-4 py-2.5 text-xs font-black text-white transition hover:bg-[#13834c]"
            >
              Chat on WhatsApp ↗
            </button>
          </div>

          {/* Instagram */}
          <div className="card-shadow flex flex-col justify-between rounded-[22px] border border-[#f2e4b7] bg-[#fff9e5] p-5">
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#f15a24] text-white">
                <Instagram className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display mt-3 text-lg font-black text-[#075b35]">
                Instagram
              </h3>
              <p className="mt-1 text-sm font-black text-[#f15a24]">
                {SITE_CONFIG.instagramHandle}
              </p>
              <p className="mt-1.5 text-xs font-semibold text-[#526454]">
                Fresh mango drops, seasonal specials &amp; updates.
              </p>
            </div>
            <a
              href={SITE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-[#f0b51a] bg-[#fff0ae] px-4 py-2 text-xs font-black text-[#075b35] transition hover:bg-[#ffe48f]"
            >
              Visit {SITE_CONFIG.instagramHandle}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          {/* Location */}
          <div className="card-shadow flex flex-col justify-between rounded-[22px] border border-[#f2e4b7] bg-[#fff9e5] p-5">
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff0ae] text-[#075b35]">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display mt-3 text-lg font-black text-[#075b35]">
                Location
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed font-semibold text-[#526454]">
                {SITE_CONFIG.location ??
                  'Store location to be announced. Message us on WhatsApp for pickup or delivery availability.'}
              </p>
            </div>
            {SITE_CONFIG.mapsUrl ? (
              <a
                href={SITE_CONFIG.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center justify-center rounded-full bg-[#075b35] px-4 py-2 text-xs font-black text-white"
              >
                Open Maps ↗
              </a>
            ) : (
              <button
                type="button"
                onClick={() => openWhatsApp(SITE_CONFIG.defaultWhatsAppMessage)}
                className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-full border border-[#f1d26b] bg-white px-4 py-2 text-xs font-black text-[#075b35] hover:bg-[#fff0ae]"
              >
                Ask Location on WhatsApp
              </button>
            )}
          </div>

          {/* Operating Hours */}
          <div className="card-shadow flex flex-col justify-between rounded-[22px] border border-[#f2e4b7] bg-[#fff9e5] p-5">
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff0ae] text-[#075b35]">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display mt-3 text-lg font-black text-[#075b35]">
                Business Hours
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed font-semibold text-[#526454]">
                {SITE_CONFIG.businessHours ??
                  'Operating hours to be updated. Message us on WhatsApp anytime for fresh batch timings.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openWhatsApp(SITE_CONFIG.defaultWhatsAppMessage)}
              className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-full border border-[#f1d26b] bg-white px-4 py-2 text-xs font-black text-[#075b35] hover:bg-[#fff0ae]"
            >
              Check Availability
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
