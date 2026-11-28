import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, ShoppingBag, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { SITE_CONFIG } from '../data/siteConfig';
import { useCart } from '../hooks/useCart';

const NAV_ITEMS = [
  { label: 'Home', path: '/', hash: '' },
  { label: 'Menu', path: '/menu', hash: '' },
  { label: 'About Us', path: '/', hash: '#about' },
  { label: 'Contact', path: '/', hash: '#contact' },
];

export function Navbar() {
  const { totalItems, openDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
        scrolled
          ? 'border-[#FFB800]/25 bg-[#FFFDF5]/95 shadow-sm backdrop-blur-md'
          : 'border-transparent bg-[#FFFDF5]/85 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="group flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7A00]"
          aria-label={`${SITE_CONFIG.brandName} Home`}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFD43B] via-[#FFB800] to-[#FF7A00] shadow-md shadow-[#FFB800]/30 transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3">
            <svg
              width="24"
              height="24"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M34.5 11.5C27 7 20 9.5 19 15C25.5 17 31 15 34.5 11.5Z"
                fill="#15803D"
              />
              <path
                d="M34 12C45.5 12 52 21 50.5 34C49 46.5 39 57 27.5 57C18 57 13 49.5 14 40.5C15 32.5 20.5 29 21 22C21.5 15.5 26.5 12 34 12Z"
                fill="#FFFDF5"
              />
            </svg>
          </span>
          <div className="leading-tight whitespace-nowrap">
            <span className="font-display block text-xl font-bold tracking-tight text-[#2A1A0A] sm:text-2xl">
              {SITE_CONFIG.brandName}
            </span>
            <span className="block text-[10px] font-semibold tracking-wider text-[#15803D] uppercase">
              Fresh Tropical Fruit Bar
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const active = isNavItemActive(item.path, item.hash);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.path, item.hash)}
                className={`cursor-pointer whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7A00] lg:px-4 ${
                  active
                    ? 'bg-[#FFB800]/20 text-[#9A3412]'
                    : 'text-[#2A1A0A]/80 hover:bg-[#FFB800]/15 hover:text-[#2A1A0A]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2.5">
          {/* Cart Button */}
          <button
            type="button"
            onClick={openDrawer}
            className="relative flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#FFB800]/40 bg-white px-3.5 py-2 text-sm font-semibold text-[#2A1A0A] shadow-xs transition hover:border-[#FF7A00] hover:bg-[#FFF8E1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7A00]"
            aria-label={`Open shopping cart, ${totalItems} item${totalItems === 1 ? '' : 's'}`}
          >
            <ShoppingBag className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
            <span className="hidden sm:inline">Cart</span>
            <span
              className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-bold ${
                totalItems > 0
                  ? 'bg-[#16A34A] text-white'
                  : 'bg-[#FFB800]/25 text-[#2A1A0A]'
              }`}
            >
              {totalItems}
            </span>
          </button>

          {/* Prominent Order Now Button */}
          <Link
            to="/menu"
            className="hidden items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#FFB800] via-[#FF9900] to-[#FF7A00] px-5 py-2.5 text-sm font-bold text-[#2A1A0A] shadow-md shadow-[#FF7A00]/25 transition hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A] sm:inline-flex"
          >
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            Order Now
          </Link>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-[#FFB800]/40 bg-white p-2 text-[#2A1A0A] transition hover:bg-[#FFF8E1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7A00] md:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-[#FFB800]/25 bg-[#FFFDF5] md:hidden"
          >
            <nav className="flex flex-col gap-1 px-4 py-4" aria-label="Mobile Navigation">
              {NAV_ITEMS.map((item) => {
                const active = isNavItemActive(item.path, item.hash);
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleNavClick(item.path, item.hash)}
                    className={`w-full cursor-pointer rounded-xl px-4 py-3 text-left text-base font-semibold transition ${
                      active
                        ? 'bg-[#FFB800]/20 text-[#9A3412]'
                        : 'text-[#2A1A0A] hover:bg-[#FFF8E1]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              <Link
                to="/cart"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-xl px-4 py-3 text-base font-semibold text-[#2A1A0A] hover:bg-[#FFF8E1]"
              >
                <span>View Full Cart</span>
                <span className="rounded-full bg-[#16A34A] px-2.5 py-0.5 text-xs font-bold text-white">
                  {totalItems}
                </span>
              </Link>
              <Link
                to="/menu"
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FFB800] via-[#FF9900] to-[#FF7A00] px-5 py-3 text-base font-bold text-[#2A1A0A] shadow-md"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Order Now
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
