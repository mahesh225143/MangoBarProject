import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, ShoppingCart, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { SITE_CONFIG } from '../data/siteConfig';
import { useCart } from '../hooks/useCart';

const NAV_ITEMS = [
  { label: 'Home', path: '/', hash: '' },
  { label: 'Our Menu', path: '/menu', hash: '' },
  { label: 'Bulk Orders', path: '/', hash: '#bulk' },
  { label: 'Our Story', path: '/', hash: '#story' },
  { label: 'Contact', path: '/', hash: '#contact' },
];

export function Navbar() {
  const { totalItems, openDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleNavClick = (path: string, hash: string) => {
    setMobileOpen(false);
    if (!hash) {
      if (location.pathname === path) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        navigate(path);
      }
      return;
    }

    if (location.pathname === '/') {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate(`/${hash}`);
  };

  const isNavItemActive = (path: string, hash: string) => {
    if (hash) {
      return location.pathname === '/' && location.hash === hash;
    }
    if (path === '/') {
      return location.pathname === '/' && !location.hash;
    }
    return location.pathname === path;
  };

  return (
    <>
      {/* Top Announcement Strip */}
      <div className="bg-[#064c2d] px-3 py-2 text-center text-[0.74rem] font-black tracking-[0.08em] text-[#fff4bd] uppercase">
        🥭 REAL MANGO ENERGY • BIG FLAVOUR • HAPPY VIBES 🥭
      </div>

      {/* Sticky Cream Header */}
      <header className="sticky top-0 z-30 border-b-2 border-[#f6d76d] bg-[#fff9ea]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-4 py-3 sm:px-8 lg:px-14">
          {/* Brand Logo */}
          <Link
            to="/"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex shrink-0 items-center gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f15a24]"
            aria-label={`${SITE_CONFIG.brandName} Home`}
          >
            <span className="text-2xl leading-none" aria-hidden="true">
              🥭
            </span>
            <span className="font-display text-[1.45rem] font-black tracking-tight sm:text-[1.65rem]">
              <span className="text-[#075b35]">MANGO </span>
              <span className="text-[#f15a24]">BAR</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav
            className="hidden items-center gap-6 md:flex"
            aria-label="Primary Navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active = isNavItemActive(item.path, item.hash);
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item.path, item.hash)}
                  className={`cursor-pointer whitespace-nowrap text-[0.92rem] font-black transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f15a24] ${
                    active
                      ? 'text-[#f15a24]'
                      : 'text-[#173b27] hover:text-[#f15a24]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={openDrawer}
              className="flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#075b35] px-4 py-2.5 text-sm font-black text-white shadow-sm transition hover:bg-[#13834c] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f15a24]"
              aria-label={`Open shopping cart, ${totalItems} item${totalItems === 1 ? '' : 's'}`}
            >
              <ShoppingCart className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Cart</span>
              <span id="navCount" className="font-black">
                {totalItems}
              </span>
            </button>

            <Link
              to="/menu"
              className="hidden whitespace-nowrap rounded-full border-2 border-[#f0b51a] bg-[#fff7d5] px-4 py-2 text-xs font-black tracking-wide text-[#075b35] transition hover:bg-[#ffefb7] lg:inline-flex"
            >
              Order Now
            </Link>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex cursor-pointer items-center justify-center rounded-xl border-2 border-[#f0b51a] bg-[#fff7d5] p-2 text-[#075b35] transition hover:bg-[#ffefb7] md:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-menu"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              id="mobile-nav-menu"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-[#f6d76d] bg-[#fffdf4] md:hidden"
            >
              <nav className="flex flex-col gap-1 px-4 py-4" aria-label="Mobile Navigation">
                {NAV_ITEMS.map((item) => {
                  const active = isNavItemActive(item.path, item.hash);
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleNavClick(item.path, item.hash)}
                      className={`w-full cursor-pointer rounded-xl px-4 py-3 text-left text-base font-black transition ${
                        active
                          ? 'bg-[#fff0ae] text-[#f15a24]'
                          : 'text-[#173b27] hover:bg-[#fff6d5]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
                <Link
                  to="/cart"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between rounded-xl px-4 py-3 text-base font-black text-[#173b27] hover:bg-[#fff6d5]"
                >
                  <span>View Full Cart</span>
                  <span className="rounded-full bg-[#075b35] px-2.5 py-0.5 text-xs font-black text-white">
                    {totalItems}
                  </span>
                </Link>
                <Link
                  to="/menu"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 flex items-center justify-center rounded-full bg-[#075b35] px-5 py-3 text-sm font-black text-white"
                >
                  🥭 Order Now
                </Link>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
