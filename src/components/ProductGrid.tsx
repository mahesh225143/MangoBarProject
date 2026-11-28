import { PRODUCTS } from '../data/products';
import { ProductCard } from './ProductCard';
import { useCart } from '../hooks/useCart';
import { buildCartCheckoutMessage, openWhatsApp } from '../utils/whatsapp';

interface ProductGridProps {
  showHeading?: boolean;
}

export function ProductGrid({ showHeading = true }: ProductGridProps) {
  const { items, totalItems, subtotal, openDrawer } = useCart();

  const handleCheckout = () => {
    if (items.length === 0) {
      window.alert('Add a mango favourite to your cart first!');
      return;
    }
    openWhatsApp(buildCartCheckoutMessage(items));
  };

  return (
    <section className="section menu" id="menu">
      {showHeading && (
        <div className="section-head">
          <span className="kicker">Warning: serious mango cravings ahead</span>
          <h2>THE MANGO LINE-UP 🥭</h2>
          <p>
            Pick your mood. Add your favourites. We&apos;ll prepare your WhatsApp order in
            seconds.
          </p>
        </div>
      )}

      <div className="products">
        {PRODUCTS.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      <div className={`cartbar ${totalItems > 0 ? 'show' : ''}`} id="cartbar">
        <div
          onClick={openDrawer}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') openDrawer();
          }}
          className="cursor-pointer"
        >
          <strong>🛒 YOUR MANGO CART</strong>
          <br />
          <span id="cartSummary">
            {totalItems} item{totalItems === 1 ? '' : 's'} • ₹{subtotal}
          </span>
        </div>
        <button type="button" onClick={handleCheckout}>
          ORDER ON WHATSAPP →
        </button>
      </div>
    </section>
  );
}
