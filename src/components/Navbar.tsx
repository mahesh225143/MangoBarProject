import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useCart } from '../hooks/useCart';

export function Navbar() {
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
    if (location.pathname !== '/') {
      openDrawer();
      return;
    }
    const menuEl = document.getElementById('menu');
    if (menuEl) menuEl.scrollIntoView({ behavior: 'smooth' });
    window.setTimeout(() => {
      const bar = document.getElementById('cartbar');
      if (bar) {
        bar.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else {
        openDrawer();
      }
    }, 250);
  };

  const navItems = [
    { label: 'Home', hash: '#home' },
    { label: 'Our Menu', hash: '#menu' },
    { label: 'Bulk Orders', hash: '#bulk' },
    { label: 'Our Story', hash: '#story' },
  ];

  return (
    <>
      <div className="topline">🥭 REAL MANGO ENERGY • BIG FLAVOUR • HAPPY VIBES 🥭</div>
      <header className="nav-wrap">
        <div className="nav">
          <a
            className="brand"
            href="#home"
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
                href={item.hash}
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
                href={item.hash}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToHash(item.hash);
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>
    </>
  );
}
