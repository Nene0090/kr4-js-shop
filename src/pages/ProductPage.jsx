import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProductById } from '../api/productsApi.js';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice, getFinalPrice } from '../utils/productUtils.js';

export default function ProductPage() {
  const { productId } = useParams();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setIsLoading(true);
      setError('');
      setProduct(null);
      try {
        const data = await getProductById(productId, controller.signal);
        if (active) setProduct(data);
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (active) setError(err.message || 'Не удалось загрузить товар.');
      } finally {
        if (active) setIsLoading(false);
      }
    }

    load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [productId, reloadKey]);

  if (isLoading) {
    return <p className="loading-block">Загрузка товара…</p>;
  }

  if (error) {
    return (
      <div className="error-block">
        <p>{error === 'Товар не найден' ? 'Товар не найден' : error}</p>
        <Link className="btn btn--small" to="/catalog">Вернуться в каталог</Link>
        <button className="btn btn--small" type="button" onClick={() => setReloadKey((k) => k + 1)}>
          Попробовать снова
        </button>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="error-block">
        <p>Товар не найден</p>
        <Link className="btn btn--small" to="/catalog">Вернуться в каталог</Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="page-title">{product.title}</h1>

      <div className="product-detail">
        <div className="product-info">
          <p className="product-detail__rating">★ {product.rating.toFixed(1)}</p>
          <p className="price">
            {product.discountPercent > 0 ? (
              <>
                <span className="product-detail__price-old">{formatPrice(product.price)}</span>
                <span className="product-detail__price-new">{formatPrice(getFinalPrice(product))}</span>
              </>
            ) : (
              formatPrice(product.price)
            )}
          </p>
          <p>{product.description}</p>
          <p className={`product-detail__status ${product.isAvailable ? '' : 'is-unavailable'}`}>
            {product.isAvailable ? 'В наличии' : 'Нет в наличии'}
          </p>
          <button
            className="btn btn--accent"
            type="button"
            disabled={!product.isAvailable}
            onClick={() => addItem(product.id)}
          >
            {product.isAvailable ? 'В корзину' : 'Недоступно'}
          </button>
          <Link className="btn" to="/order">Оформить заявку</Link>
          <Link className="btn" to="/catalog">← Назад в каталог</Link>
        </div>
        <div className="product-image">
          <img src={product.image} alt={product.title} className="main-img" />
        </div>
      </div>

      <h2>Характеристики</h2>
      <div className="table-wrapper">
        <table className="styled-table">
          <caption>Характеристики товара</caption>
          <thead>
            <tr><th>Параметр</th><th>Значение</th></tr>
          </thead>
          <tbody>
            {Object.entries(product.specs || {}).map(([key, value]) => (
              <tr key={key}>
                <td>{key}</td>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}