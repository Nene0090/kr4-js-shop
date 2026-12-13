import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../api/productsApi.js';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice, getFinalPrice } from '../utils/productUtils.js';

export default function CartPage() {
  const { items, discountPercent, increase, decrease, remove, applyPromo } = useCart();
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [promoInput, setPromoInput] = useState('');
  const [promoMessage, setPromoMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setIsLoading(true);
      setError('');
      try {
        const data = await getProducts(controller.signal);
        if (active) setProducts(data);
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (active) setError(err.message || 'Не удалось загрузить корзину.');
      } finally {
        if (active) setIsLoading(false);
      }
    }

    load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [reloadKey]);

  const cartDetails = useMemo(() => {
    return items
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return { product, quantity: item.quantity };
      })
      .filter(Boolean);
  }, [items, products]);

  const subtotal = cartDetails.reduce(
    (sum, entry) => sum + getFinalPrice(entry.product) * entry.quantity,
    0
  );
  const discountValue = Math.round((subtotal * discountPercent) / 100);
  const total = subtotal - discountValue;

  function handlePromoApply() {
    const result = applyPromo(promoInput);
    setPromoMessage({ text: result.message, type: result.ok ? 'success' : 'error' });
  }

  return (
    <>
      <h1 className="page-title">Корзина</h1>

      {isLoading && <p className="loading-block">Загрузка корзины…</p>}

      {error && !isLoading && (
        <div className="error-block">
          <p>{error}</p>
          <button className="btn btn--small" type="button" onClick={() => setReloadKey((k) => k + 1)}>
            Попробовать снова
          </button>
        </div>
      )}

      {!isLoading && !error && (
        <section className="cart-section">
          {cartDetails.length === 0 ? (
            <p className="cart-empty">Корзина пуста.</p>
          ) : (
            <>
              <div className="cart-list">
                {cartDetails.map((entry) => (
                  <article className="cart-item" key={entry.product.id}>
                    <img className="cart-item__image" src={entry.product.image} alt={entry.product.title} />
                    <div className="cart-item__info">
                      <h3 className="cart-item__title">{entry.product.title}</h3>
                      <p className="cart-item__price">{formatPrice(getFinalPrice(entry.product))}</p>
                      <div className="cart-item__controls">
                        <button
                          type="button"
                          className="cart-item__btn"
                          aria-label="Уменьшить количество"
                          onClick={() => decrease(entry.product.id)}
                        >
                          −
                        </button>
                        <span className="cart-item__quantity">{entry.quantity}</span>
                        <button
                          type="button"
                          className="cart-item__btn"
                          aria-label="Увеличить количество"
                          onClick={() => increase(entry.product.id)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="cart-item__remove"
                      aria-label="Удалить товар из корзины"
                      onClick={() => remove(entry.product.id)}
                    >
                      ×
                    </button>
                  </article>
                ))}
              </div>

              <div className="cart-summary">
                <p className="cart-summary__line">Подытог: {formatPrice(subtotal)}</p>
                {discountValue > 0 && (
                  <p className="cart-summary__line cart-summary__line--discount">
                    Скидка по промокоду ({discountPercent}%): −{formatPrice(discountValue)}
                  </p>
                )}
                <p className="cart-summary__line cart-summary__line--total">Итого: {formatPrice(total)}</p>
              </div>
            </>
          )}

          <div className="cart-promo">
            <label htmlFor="promo-input">Промокод</label>
            <div className="cart-promo__row">
              <input
                id="promo-input"
                className="cart-promo__input"
                type="text"
                placeholder="STAR10, HIT20, CAFE15"
                autoComplete="off"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
              />
              <button id="promo-apply" className="btn btn--small" type="button" onClick={handlePromoApply}>
                Применить
              </button>
            </div>
            {promoMessage.text && (
              <p className={`promo-message is-${promoMessage.type}`}>{promoMessage.text}</p>
            )}
          </div>

          <div className="popular-more">
            <Link className="btn" to="/order">Перейти к оформлению</Link>
          </div>
        </section>
      )}
    </>
  );
}