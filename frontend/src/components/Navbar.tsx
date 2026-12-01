import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../hooks/useCart';

export function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems, openDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const scrollToHash = (hash: string) => {
    setMobileOpen(false);
    if (location.pathname === '/') {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate(`/${hash}`);
  };

  const handleGoToCart = () => {
    setMobileOpen(false);
    openDrawer();
  };

  const navItems = [
    { label: 'Home', hash: '#home', href: '/#home' },
    { label: 'Our Menu', hash: '#menu', href: '/#menu' },
    { label: 'Bulk Orders', hash: '#bulk', href: '/#bulk' },
    { label: 'Our Story', hash: '#story', href: '/#story' },
  ];

  return (
    <>
      <div className="topline">🥭 REAL MANGO ENERGY • BIG FLAVOUR • HAPPY VIBES 🥭</div>
      <header className="nav-wrap">
        <div className="nav">
          <a
            className="brand"
            href="/#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToHash('#home');
            }}
          >
            🥭 THE MANGO <span>BAR</span>
          </a>

          <nav className="navlinks" aria-label="Primary Navigation">
            {navItems.map((item) => (
              <a
                key={item.hash}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToHash(item.hash);
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            {user ? (
              <div className="hidden items-center gap-1.5 sm:flex">
                <span className="inline-flex items-center gap-1 rounded-full border border-[#f1d26b] bg-[#fff8df] px-3 py-1.5 text-xs font-black text-[#075b35]">
                  <User size={13} aria-hidden="true" />
                  {user.fullName.split(' ')[0]}
                </span>
                <button
                  type="button"
                  onClick={() => void logout()}
                  title="Log out"
                  aria-label="Log out"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#f1d26b] bg-[#fff8df] text-[#075b35] hover:bg-[#ffe9a3]"
                >
                  <LogOut size={14} aria-hidden="true" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden items-center gap-1 rounded-full border-2 border-[#075b35] bg-white px-3.5 py-1.5 text-xs font-black text-[#075b35] transition hover:bg-[#fff8df] sm:inline-flex"
              >
                <User size={13} aria-hidden="true" />
                Login
              </Link>
            )}
            <button type="button" className="cart-pill" onClick={handleGoToCart}>
              🛒 Cart <span id="navCount">{totalItems}</span>
            </button>
            <button
              type="button"
              className="nav-toggle"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="mobile-nav" aria-label="Mobile Navigation">
            {navItems.map((item) => (
              <a
                key={item.hash}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToHash(item.hash);
                }}
              >
                {item.label}
              </a>
            ))}
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  void logout();
                }}
                className="mt-1 flex items-center justify-between rounded-xl bg-[#fff3c7] px-3.5 py-2.5 text-left text-sm font-black text-[#075b35]"
              >
                <span>👤 {user.fullName}</span>
                <span className="text-xs text-[#f15a24]">Logout</span>
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="mt-1 rounded-xl bg-[#075b35] px-3.5 py-2.5 text-center text-sm font-black text-white"
              >
                Customer Login / Sign Up
              </Link>
            )}
          </nav>
        )}
      </header>
    </>
  );
}
