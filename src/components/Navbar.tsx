import { useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { useCart } from '../hooks/useCart';

const NAV_ITEMS = [
  { label: 'Home', hash: '#home' },
  { label: 'Our Menu', hash: '#menu' },
  { label: 'Bulk Orders', hash: '#bulk' },
  { label: 'Our Story', hash: '#story' },
];

export function Navbar() {
  const { totalItems, openDrawer } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const handleNavClick = (hash: string) => {
    if (location.pathname === '/') {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate(`/${hash}`);
  };

  const handleCartClick = () => {
    if (totalItems === 0 && location.pathname === '/') {
      const menuEl = document.querySelector('#menu');
      if (menuEl) {
        menuEl.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    openDrawer();
  };

  return (
    <>
      {/* Top Announcement Strip */}
      <div className="bg-[#064c2d] px-3 py-2 text-center text-[0.76rem] font-black tracking-[0.08em] text-[#fff4bd]">
        🥭 REAL MANGO ENERGY • BIG FLAVOUR • HAPPY VIBES 🥭
      </div>

      {/* Sticky Cream Header */}
      <header className="sticky top-0 z-20 border-b-2 border-[#f6d76d] bg-[#fff9ea]/95 backdrop-blur-[14px]">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3 sm:px-8 lg:px-[clamp(16px,5vw,70px)]">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => handleNavClick('#home')}
            className="flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f15a24]"
            aria-label={`${SITE_CONFIG.brandName} Home`}
          >
            <span className="text-[1.45rem] leading-none" aria-hidden="true">
              🥭
            </span>
            <span className="font-display text-[1.45rem] font-extrabold tracking-tight sm:text-[1.65rem]">
              <span className="text-[#075b35]">MANGO </span>
              <span className="text-[#f15a24]">BAR</span>
            </span>
          </button>

          {/* Desktop Nav Links */}
          <nav
            className="hidden items-center gap-[25px] md:flex"
            aria-label="Primary Navigation"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.hash)}
                className="cursor-pointer whitespace-nowrap text-[0.92rem] font-black text-[#173b27] transition-colors hover:text-[#f15a24] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f15a24]"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Cart Pill Button */}
          <button
            type="button"
            onClick={handleCartClick}
            className="flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#075b35] px-4 py-2.5 text-sm font-black text-white transition hover:bg-[#13834c] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f15a24]"
            aria-label={`Cart ${totalItems}`}
          >
            <ShoppingCart className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Cart</span>
            <span id="navCount">{totalItems}</span>
          </button>
        </div>
      </header>
    </>
  );
}
