import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Instagram, MessageCircle } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { openWhatsApp } from '../utils/whatsapp';

export function Footer() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionLink = (hash: string) => {
    if (location.pathname === '/') {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate(`/${hash}`);
  };

  return (
    <footer className="border-t border-[#FFB800]/30 bg-[#2A1A0A] text-[#FFFDF5]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Summary */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFD43B] to-[#FF7A00] text-[#2A1A0A] shadow-md">
                <span className="text-xl" aria-hidden="true">
                  🥭
                </span>
              </span>
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#FFD43B]">
                  {SITE_CONFIG.brandName}
                </h2>
                <p className="text-xs font-medium text-[#FDE68A]">
                  {SITE_CONFIG.tagline}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#FFFDF5]/80">
              {SITE_CONFIG.mainHeadline} Crafted fresh with real mangoes, rich cream, dry fruits,
              and hygienic kitchen care.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-extrabold tracking-widest text-[#FFB800] uppercase">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  to="/"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-[#FFFDF5]/85 transition hover:text-[#FFD43B]"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link to="/menu" className="text-[#FFFDF5]/85 transition hover:text-[#FFD43B]">
                  Menu
                </Link>
              </li>
              <li>
                <Link to="/cart" className="text-[#FFFDF5]/85 transition hover:text-[#FFD43B]">
                  Your Cart
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleSectionLink('#about')}
                  className="cursor-pointer text-[#FFFDF5]/85 transition hover:text-[#FFD43B]"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleSectionLink('#contact')}
                  className="cursor-pointer text-[#FFFDF5]/85 transition hover:text-[#FFD43B]"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Connect & Order */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-extrabold tracking-widest text-[#FFB800] uppercase">
              Order &amp; Connect
            </h3>
            <div className="mt-4 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => openWhatsApp(SITE_CONFIG.defaultWhatsAppMessage)}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#16A34A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#15803D]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp: {SITE_CONFIG.whatsappDisplayNumber}
              </button>

              <a
                href={SITE_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#FFB800]/40 bg-white/10 px-5 py-3 text-sm font-bold text-[#FFD43B] transition hover:bg-white/15"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
                Instagram: {SITE_CONFIG.instagramHandle}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#FFFDF5]/65 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {SITE_CONFIG.brandName}. All rights reserved.
          </p>
          <p>Made fresh with love &amp; ripe mangoes.</p>
        </div>
      </div>
    </footer>
  );
}
