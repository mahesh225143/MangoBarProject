import { Link, useLocation, useNavigate } from 'react-router-dom';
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
    <footer className="bg-[#063c26] px-5 py-10 text-[#fff6d7] sm:px-10 lg:px-16">
      <div className="mx-auto flex max-w-[1260px] flex-wrap items-start justify-between gap-8">
        {/* Brand Block */}
        <div>
          <strong className="font-display block text-2xl font-black text-[#ffcb2e]">
            🥭 {SITE_CONFIG.brandName}
          </strong>
          <p className="mt-1.5 text-sm font-bold text-[#fff6d7]">
            {SITE_CONFIG.mainHeadline}
          </p>
          <p className="mt-1 text-xs font-semibold text-[#fff4bd]/80">
            {SITE_CONFIG.tagline}
          </p>
        </div>

        {/* WhatsApp & Instagram Contact Block */}
        <div>
          <p className="text-xs font-black tracking-wider text-[#ffcb2e] uppercase">
            Order on WhatsApp
          </p>
          <button
            type="button"
            onClick={() => openWhatsApp(SITE_CONFIG.defaultWhatsAppMessage)}
            className="mt-1 block cursor-pointer text-base font-black text-white hover:text-[#ffcb2e]"
          >
            {SITE_CONFIG.whatsappDisplayNumber}
          </button>
          <a
            href={SITE_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1.5 inline-block text-xs font-extrabold text-[#fff4bd] underline underline-offset-4 hover:text-[#ffcb2e]"
          >
            Instagram: {SITE_CONFIG.instagramHandle}
          </a>
          <p className="mt-2 text-xs text-[#fff6d7]/75">
            Delivery area, availability and charges to be confirmed on WhatsApp.
          </p>
        </div>

        {/* Quick Links */}
        <div className="text-sm font-bold">
          <p className="font-black text-[#ffcb2e]">Ready for mango time?</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Link to="/menu" className="text-[#fff6d7] hover:text-[#ffcb2e]">
              Explore the menu
            </Link>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => handleSectionLink('#bulk')}
              className="cursor-pointer text-[#fff6d7] hover:text-[#ffcb2e]"
            >
              Bulk orders
            </button>
            <span aria-hidden="true">·</span>
            <Link to="/cart" className="text-[#fff6d7] hover:text-[#ffcb2e]">
              Your Cart
            </Link>
          </div>
          <p className="mt-4 text-xs text-[#fff6d7]/65">
            &copy; {new Date().getFullYear()} {SITE_CONFIG.brandName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
