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
    <footer className="bg-[#063c26] px-[clamp(18px,5vw,72px)] py-9 text-[#fff6d7]">
      <div className="mx-auto flex max-w-[1300px] flex-wrap items-start justify-between gap-6">
        {/* Left Brand Block */}
        <div>
          <strong className="font-display block text-2xl font-extrabold text-[#ffcb2e]">
            🥭 {SITE_CONFIG.brandName}
          </strong>
          <p className="mt-1 text-sm font-bold text-[#fff6d7]">
            Not just mangoes. It&apos;s mango madness!
          </p>
          <p className="mt-3 text-sm font-semibold text-[#fff6d7]">Order on WhatsApp</p>
          <button
            type="button"
            onClick={() => openWhatsApp(SITE_CONFIG.defaultWhatsAppMessage)}
            className="mt-0.5 block cursor-pointer text-base font-black text-white hover:text-[#ffcb2e]"
          >
            {SITE_CONFIG.whatsappDisplayNumber}
          </button>
          <p className="mt-1 text-xs text-[#fff6d7]/80">
            Delivery area, availability and charges to be confirmed.
          </p>
        </div>

        {/* Right Links Block */}
        <div className="text-sm font-bold">
          <p className="font-black text-[#fff6d7]">Ready for mango time?</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[#fff6d7]">
            <button
              type="button"
              onClick={() => handleSectionLink('#menu')}
              className="cursor-pointer hover:text-[#ffcb2e]"
            >
              Explore the menu
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => handleSectionLink('#bulk')}
              className="cursor-pointer hover:text-[#ffcb2e]"
            >
              Bulk orders
            </button>
            <span aria-hidden="true">·</span>
            <Link to="/cart" className="hover:text-[#ffcb2e]">
              Your Cart
            </Link>
            <span aria-hidden="true">·</span>
            <a
              href={SITE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#ffcb2e]"
            >
              {SITE_CONFIG.instagramHandle}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
