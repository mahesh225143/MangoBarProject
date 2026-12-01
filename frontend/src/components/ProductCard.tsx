import { useNavigate } from 'react-router-dom';
import type { Product } from '../data/products';
import { useCart } from '../hooks/useCart';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { getItemQuantity, changeQuantityByDelta, addToCart } = useCart();
  const navigate = useNavigate();
  const qty = getItemQuantity(product.id);

  const handleCardAction = () => {
    if (qty > 0) {
      navigate('/cart');
      return;
    }
    addToCart(product, 1);
  };

  return (
    <article
      className="product"
      data-id={product.id}
      data-name={product.name}
      data-price={product.price}
    >
      <span className="sticker">{product.tag}</span>
      <img
        className={product.isMelon ? 'product-img melon-product-img' : 'product-img'}
        src={product.image}
        alt={product.imageAlt}
      />
      <div className="product-body">
        <h3>{product.displayTitle}</h3>
        <p>{product.description}</p>
        <div className="price-row">
          <span className="price">₹{product.price}</span>
          <div className="qty">
            <button
              type="button"
              onClick={() => changeQuantityByDelta(product, -1)}
              aria-label={`Decrease ${product.name} quantity`}
            >
              −
            </button>
            <span id={`q-${product.id}`}>{qty}</span>
            <button
              type="button"
              onClick={() => changeQuantityByDelta(product, 1)}
              aria-label={`Increase ${product.name} quantity`}
            >
              +
            </button>
          </div>
        </div>
        <button
          type="button"
          className={qty > 0 ? 'add in-cart' : 'add'}
          onClick={handleCardAction}
        >
          {qty > 0 ? '✓ IN CART →' : '＋ ADD TO CART'}
        </button>
      </div>
    </article>
  );
}
