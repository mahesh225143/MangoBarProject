import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart';

export function Navbar() {
  const { totalItems, openDrawer } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const scrollToHash = (hash: string) => {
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

  return (
    <>
      <div className="topline">🥭 REAL MANGO ENERGY • BIG FLAVOUR • HAPPY VIBES 🥭</div>
      <header className="nav">
        <a
          className="brand"
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            scrollToHash('#home');
          }}
        >
          🥭 MANGO <span>BAR</span>
        </a>

        <nav className="navlinks" aria-label="Primary Navigation">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToHash('#home');
            }}
          >
            Home
          </a>
          <a
            href="#menu"
            onClick={(e) => {
              e.preventDefault();
              scrollToHash('#menu');
            }}
          >
            Our Menu
          </a>
          <a
            href="#bulk"
            onClick={(e) => {
              e.preventDefault();
              scrollToHash('#bulk');
            }}
          >
            Bulk Orders
          </a>
          <a
            href="#story"
            onClick={(e) => {
              e.preventDefault();
              scrollToHash('#story');
            }}
          >
            Our Story
          </a>
        </nav>

        <button type="button" className="cart-pill" onClick={handleGoToCart}>
          🛒 Cart <span id="navCount">{totalItems}</span>
        </button>
      </header>
    </>
  );
}
