import { useEffect, useMemo, useState } from 'react';
import FormField from '../components/FormField.jsx';
import { getProducts } from '../api/productsApi.js';
import { useCart } from '../context/CartContext.jsx';
import { formatPhone, isPhoneValid } from '../utils/phoneMask.js';
import {
  validateAgreement,
  validateEmail,
  validateName,
  validatePhone,
  validateProduct,
} from '../utils/formValidation.js';
import { formatPrice, getFinalPrice } from '../utils/productUtils.js';

const DRAFT_KEY = 'starhit-order-draft';

export default function OrderPage() {
  const { items, discountPercent, increase, decrease, remove, applyPromo } = useCart();
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    product: '',
    comment: '',
    agreement: false,
  });

  const [errors, setErrors] = useState({});
  const [formMessage, setFormMessage] = useState({ text: '', type: '' });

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
        if (active) setError(err.message || 'Не удалось загрузить товары.');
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

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          setForm((prev) => ({ ...prev, ...parsed, agreement: false }));
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      const toSave = { ...form, agreement: false };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(toSave));
    } catch {}
  }, [form]);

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

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handlePhoneChange(value) {
    updateField('phone', formatPhone(value));
  }

  function handlePromoApply() {
    const result = applyPromo(promoInput);
    setPromoMessage({ text: result.message, type: result.ok ? 'success' : 'error' });
  }

  function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      phone: isPhoneValid(form.phone) ? '' : validatePhone(form.phone),
      product: validateProduct(form.product),
      agreement: validateAgreement(form.agreement),
    };

    setErrors(nextErrors);

    const isValid = Object.values(nextErrors).every((message) => message === '');

    if (isValid) {
      setFormMessage({ text: 'Заявка прошла проверку. Данные не отправлены.', type: 'success' });
      setForm({ name: '', email: '', phone: '', date: '', product: '', comment: '', agreement: false });
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {}
    } else {
      setFormMessage({ text: 'Проверьте поля формы.', type: 'error' });
    }
  }

  return (
    <>
      <h1 className="page-title">Оформление заказа</h1>

      <section className="cart-section" aria-labelledby="cart-title">
        <h2 id="cart-title">Корзина</h2>

        {isLoading && <p className="loading-block">Загрузка корзины…</p>}

        {error && !isLoading && (
          <div className="error-block">
            <p>{error}</p>
            <button className="btn btn--small" type="button" onClick={() => setReloadKey((k) => k + 1)}>
              Попробовать снова
            </button>
          </div>
        )}

        {!isLoading && !error && cartDetails.length === 0 && (
          <p className="cart-empty">Корзина пуста.</p>
        )}

        {!isLoading && !error && cartDetails.length > 0 && (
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
      </section>

      <h2 className="order-subtitle">Данные для заявки</h2>

      <form className="order-form" onSubmit={handleSubmit} noValidate>
        <FormField id="name" label="Имя *" error={errors.name}>
          <input
            type="text"
            id="name"
            name="name"
            placeholder="Введите ваше имя"
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
            aria-invalid={errors.name ? 'true' : undefined}
          />
        </FormField>

        <FormField id="email" label="E-mail *" error={errors.email}>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="example@mail.ru"
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            aria-invalid={errors.email ? 'true' : undefined}
          />
        </FormField>

        <FormField id="phone" label="Телефон *" error={errors.phone}>
          <input
            type="tel"
            id="phone"
            name="phone"
            placeholder="+7 (900) 000-00-00"
            value={form.phone}
            onChange={(e) => handlePhoneChange(e.target.value)}
            aria-invalid={errors.phone ? 'true' : undefined}
          />
        </FormField>

        <FormField id="date" label="Дата связи" error={errors.date}>
          <input
            type="date"
            id="date"
            name="date"
            value={form.date}
            onChange={(e) => updateField('date', e.target.value)}
          />
        </FormField>

        <FormField id="product" label="Выберите товар *" error={errors.product} fullWidth>
          <select
            id="product"
            name="product"
            value={form.product}
            onChange={(e) => updateField('product', e.target.value)}
            aria-invalid={errors.product ? 'true' : undefined}
          >
            <option value="">-- Выберите из списка --</option>
            {products.map((product) => (
              <option value={String(product.id)} key={product.id}>
                {product.title}
              </option>
            ))}
          </select>
        </FormField>

        <FormField id="comment" label="Комментарий" error={errors.comment} fullWidth>
          <textarea
            id="comment"
            name="comment"
            rows="4"
            placeholder="Дополнительная информация"
            value={form.comment}
            onChange={(e) => updateField('comment', e.target.value)}
          />
        </FormField>

        <div className="form-group full-width">
          <label className="checkbox-label">
            <input
              type="checkbox"
              id="agreement"
              checked={form.agreement}
              onChange={(e) => updateField('agreement', e.target.checked)}
            />
            Я согласен на обработку данных *
          </label>
          <p className="form-error">{errors.agreement || ''}</p>
        </div>

        <div className="form-actions full-width">
          <button type="submit" className="btn">Отправить заявку</button>
        </div>

        {formMessage.text && (
          <p className={`form-message full-width is-${formMessage.type}`}>{formMessage.text}</p>
        )}
      </form>
    </>
  );
}