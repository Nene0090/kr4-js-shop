import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { formatPrice, getFinalPrice } from '../utils/productUtils.js';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { ids, toggle } = useFavorites();
  const isFavorite = ids.includes(product.id);

  return (
    <article className="product-card">
      {product.discountPercent > 0 && (
        <span className="product-card__badge">-{product.discountPercent}%</span>
      )}
      <button
        type="button"
        className={`product-card__favorite ${isFavorite ? 'is-active' : ''}`}
        aria-label="Добавить в избранное"
        onClick={() => toggle(product.id)}
      >
        {isFavorite ? '★' : '☆'}
      </button>
      <img className="product-card__image" src={product.image} alt={product.title} loading="lazy" />
      <h3 className="product-card__title">{product.title}</h3>
      <p className="product-card__rating">★ {product.rating.toFixed(1)}</p>
      <p className="product-card__description">{product.description}</p>
      <p className="product-card__price">
        {product.discountPercent > 0 ? (
          <>
            <span className="product-card__price-old">{formatPrice(product.price)}</span>
            <span className="product-card__price-new">{formatPrice(getFinalPrice(product))}</span>
          </>
        ) : (
          formatPrice(product.price)
        )}
      </p>
      <p className={`product-card__status ${product.isAvailable ? '' : 'is-unavailable'}`}>
        {product.isAvailable ? 'В наличии' : 'Нет в наличии'}
      </p>
      <div className="product-card__actions">
        <Link className="btn btn--small" to={`/catalog/${product.id}`}>Подробнее</Link>
        <button
          type="button"
          className="btn btn--small btn--accent"
          disabled={!product.isAvailable}
          onClick={() => addItem(product.id)}
        >
          {product.isAvailable ? 'В корзину' : 'Недоступно'}
        </button>
      </div>
    </article>
  );
}