import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Instagram, MessageCircle } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export function Footer() {
  const location = useLocation();
  const navigate = useNavigate();

  const quickLinkClass =
    'inline-block underline decoration-[#ffcb2e]/55 decoration-[1.5px] underline-offset-4 transition hover:text-[#ffcb2e] hover:decoration-[#ffcb2e]';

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
    <footer className="relative z-[2] bg-[#063c26] px-[clamp(18px,5vw,72px)] pt-12 pb-24 text-[#fff6d7]">
      <div className="mx-auto max-w-[1300px]">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Left column: Brand & Story */}
          <div className="md:col-span-2 lg:col-span-5">
            <div className="flex items-center gap-3.5">
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ffd43b] to-[#ff920a] text-2xl shadow-md"
                aria-hidden="true"
              >
                🥭
              </span>
              <div>
                <div className="font-display text-2xl font-extrabold tracking-wide text-[#ffcb2e]">
                  {SITE_CONFIG.brandName}
                </div>
                <p className="text-sm font-extrabold text-[#ffcb2e]">
                  {SITE_CONFIG.tagline}
                </p>
              </div>
            </div>

            <p className="mt-4 max-w-md text-base leading-relaxed font-semibold text-[#e6efd9]">
              {SITE_CONFIG.mainHeadline} Crafted fresh with real mangoes, rich cream, dry fruits,
              and hygienic kitchen care.
            </p>
          </div>

          {/* Middle column: Quick Links */}
          <div className="md:col-span-1 lg:col-span-3">
            <h3 className="text-sm font-black tracking-wider text-[#ffcb2e] uppercase">
              QUICK LINKS
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-base font-bold text-[#f2f6e6]">
              <li>
                <a
                  href="/#home"
                  onClick={(e) => {
                    e.preventDefault();
                    handleSectionLink('#home');
                  }}
                  className={quickLinkClass}
                >
                  Home
                </a>
              </li>
              <li>
                <Link to="/menu" className={quickLinkClass}>
                  Menu
                </Link>
              </li>
              <li>
                <Link to="/cart" className={quickLinkClass}>
                  Your Cart
                </Link>
              </li>
              <li>
                <a
                  href="/#story"
                  onClick={(e) => {
                    e.preventDefault();
                    handleSectionLink('#story');
                  }}
                  className={quickLinkClass}
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="/#bulk"
                  onClick={(e) => {
                    e.preventDefault();
                    handleSectionLink('#bulk');
                  }}
                  className={quickLinkClass}
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Right column: Order & Connect */}
          <div className="md:col-span-1 lg:col-span-4">
            <h3 className="text-sm font-black tracking-wider text-[#ffcb2e] uppercase">
              ORDER &amp; CONNECT
            </h3>
            <div className="mt-3.5 flex flex-col gap-3">
              <a
                href={buildWhatsAppUrl(SITE_CONFIG.defaultWhatsAppMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#16a45c] px-5 py-3 text-sm font-black whitespace-nowrap text-white shadow-md transition hover:bg-[#13834c] sm:text-base"
              >
                <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>WhatsApp: {SITE_CONFIG.whatsappDisplayNumber}</span>
              </a>

              <a
                href={SITE_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border-2 border-[#a8822b] bg-[#0a4c30]/70 px-5 py-3 text-sm font-black whitespace-nowrap text-[#ffcb2e] transition hover:border-[#ffcb2e] hover:bg-[#0c5938] sm:text-base"
              >
                <Instagram className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Instagram: {SITE_CONFIG.instagramHandle}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Divider & Copyright Row */}
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#166242] pt-6 text-sm font-semibold text-[#cfe0c9] sm:flex-row sm:items-center">
          <p>© 2026 {SITE_CONFIG.brandName}. All rights reserved.</p>
          <p>Made fresh with love &amp; mangoes 🥭</p>
        </div>
      </div>
    </footer>
  );
}
