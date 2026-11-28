import { Clock, ExternalLink, Instagram, MapPin, MessageCircle } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { openWhatsApp } from '../utils/whatsapp';

export function ContactSection() {
  return (
    <section
      id="contact"
      className="scroll-mt-20 py-16 sm:py-20"
      aria-labelledby="contact-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF8E1] px-4 py-1.5 text-xs font-extrabold tracking-wider text-[#EA580C] uppercase ring-1 ring-[#FFB800]/40">
            Get In Touch
          </span>
          <h2
            id="contact-heading"
            className="font-display mt-3 text-3xl font-bold tracking-tight text-[#2A1A0A] sm:text-4xl"
          >
            Craving Mango Madness Right Now?
          </h2>
          <p className="mt-3 text-base text-[#5C3D1E]">
            Message us directly on WhatsApp to place an order, check today&apos;s fresh batch
            availability, or follow <strong className="text-[#2A1A0A]">{SITE_CONFIG.instagramHandle}</strong>{' '}
            for seasonal updates.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {/* WhatsApp Ordering Card */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#16A34A]/30 bg-gradient-to-br from-[#F0FDF4] to-white p-6 shadow-sm">
            <div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#16A34A] text-white shadow-md shadow-[#16A34A]/25">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display mt-4 text-xl font-bold text-[#2A1A0A]">
                WhatsApp Orders
              </h3>
              <p className="mt-1.5 text-sm font-semibold text-[#15803D]">
                {SITE_CONFIG.whatsappDisplayNumber}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#5C3D1E]">
                Tap below to open our WhatsApp chat with a pre-filled greeting and place your
                order quickly.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openWhatsApp(SITE_CONFIG.defaultWhatsAppMessage)}
              className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#16A34A] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#15803D]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Chat on WhatsApp
            </button>
          </div>

          {/* Instagram Card */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#FFB800]/35 bg-gradient-to-br from-[#FFF8E1] to-white p-6 shadow-sm">
            <div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF7A00] to-[#FFB800] text-[#2A1A0A] shadow-md shadow-[#FF7A00]/20">
                <Instagram className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display mt-4 text-xl font-bold text-[#2A1A0A]">
                Instagram
              </h3>
              <p className="mt-1.5 text-sm font-bold text-[#9A3412]">
                {SITE_CONFIG.instagramHandle}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#5C3D1E]">
                Behind-the-scenes mango drops, fresh bowls, and limited-time summer specials.
              </p>
            </div>
            <a
              href={SITE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-full border border-[#FF7A00]/50 bg-white px-4 py-2.5 text-xs font-extrabold text-[#9A3412] transition hover:bg-[#FFF8E1]"
            >
              Visit {SITE_CONFIG.instagramHandle}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          {/* Location Card (Editable in siteConfig.ts) */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#FFB800]/30 bg-white p-6 shadow-sm">
            <div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF8E1] text-[#EA580C]">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display mt-4 text-xl font-bold text-[#2A1A0A]">
                Location
              </h3>
              {SITE_CONFIG.location ? (
                <p className="mt-2 text-sm leading-relaxed font-medium text-[#5C3D1E]">
                  {SITE_CONFIG.location}
                </p>
              ) : (
                <p className="mt-2 text-sm leading-relaxed text-[#5C3D1E]">
                  Store location to be announced. Reach out on WhatsApp for pickup or delivery
                  availability in your area.
                </p>
              )}
            </div>
            {SITE_CONFIG.mapsUrl ? (
              <a
                href={SITE_CONFIG.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FFF8E1] px-4 py-2.5 text-xs font-bold text-[#2A1A0A] hover:bg-[#FFE89E]"
              >
                Open in Maps
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => openWhatsApp(SITE_CONFIG.defaultWhatsAppMessage)}
                className="mt-5 inline-flex cursor-pointer items-center justify-center rounded-full bg-[#FFF8E1] px-4 py-2.5 text-xs font-bold text-[#9A3412] hover:bg-[#FFE89E]"
              >
                Ask Location on WhatsApp
              </button>
            )}
          </div>

          {/* Operating Hours Card (Editable in siteConfig.ts) */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#FFB800]/30 bg-white p-6 shadow-sm">
            <div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF8E1] text-[#EA580C]">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display mt-4 text-xl font-bold text-[#2A1A0A]">
                Business Hours
              </h3>
              {SITE_CONFIG.businessHours ? (
                <p className="mt-2 text-sm leading-relaxed font-medium text-[#5C3D1E]">
                  {SITE_CONFIG.businessHours}
                </p>
              ) : (
                <p className="mt-2 text-sm leading-relaxed text-[#5C3D1E]">
                  Operating hours to be updated. Message us on WhatsApp anytime to check fresh
                  batch timings.
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => openWhatsApp(SITE_CONFIG.defaultWhatsAppMessage)}
              className="mt-5 inline-flex cursor-pointer items-center justify-center rounded-full bg-[#FFF8E1] px-4 py-2.5 text-xs font-bold text-[#9A3412] hover:bg-[#FFE89E]"
            >
              Check Availability
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
