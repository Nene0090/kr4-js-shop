import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductList from '../components/ProductList.jsx';
import { getProducts } from '../api/productsApi.js';

const SLIDES = [
  { src: 'images/cup-steam.jpg', alt: 'Кофе 4', caption: 'Эстетика' },
  { src: 'images/kitty.jpg', alt: 'Кофе 5', caption: 'Забыл' },
  { src: 'images/lodi.jpg', alt: 'Кофе 6', caption: 'Ну я' },
];

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setIsLoading(true);
      setError('');
      try {
        const data = await getProducts(controller.signal);
        if (active) setProducts(data.slice(0, 3));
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
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Интернет-кафе</h1>
          <p className="hero-desc">I just wanna be part of your symphony</p>
          <a className="btn" href="#popular">Перейти к товарам</a>
        </div>

        <div className="carousel-container">
          <div className="carousel">
            <div
              className="carousel-track"
              style={{ transform: `translateX(-${slideIndex * 100}%)` }}
            >
              {SLIDES.map((slide) => (
                <div className="carousel-item" key={slide.src}>
                  <img src={slide.src} alt={slide.alt} className="carousel-img" />
                  <span className="carousel-caption">{slide.caption}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="carousel-controls">
            <button
              className="carousel-btn"
              aria-label="Предыдущий слайд"
              onClick={() => setSlideIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
            >
              &#10094;
            </button>
            <button
              className="carousel-btn"
              aria-label="Следующий слайд"
              onClick={() => setSlideIndex((prev) => (prev + 1) % SLIDES.length)}
            >
              &#10095;
            </button>
          </div>
        </div>
      </section>

      <section className="info-section">
        <div className="info-img-container">
          <picture>
            <source media="(max-width: 767px)" srcSet="images/oioi(1).jpg" />
            <img src="images/oioi.jpg" alt="Наш кофе" className="info-img" />
          </picture>
        </div>
        <div className="info-content">
          <h2>О нас</h2>
          <ul className="info-list">
            <li>Мы правда крутые</li>
            <li>Правда-правда</li>
          </ul>
          <h2>Преимущества</h2>
          <ul className="info-list">
            <li>Закажи прямо сейчас</li>
            <li>Удобство и быстрота</li>
            <li>Выбор по красивым картинкам</li>
          </ul>
        </div>
      </section>

      <section id="popular" className="popular-section">
        <h2>Популярные товары</h2>
        {isLoading && <p className="loading-block">Загрузка товаров…</p>}
        {error && !isLoading && (
          <div className="error-block">
            <p>{error}</p>
            <button className="btn btn--small" type="button" onClick={() => setReloadKey((k) => k + 1)}>
              Попробовать снова
            </button>
          </div>
        )}
        {!isLoading && !error && products.length === 0 && (
          <p className="catalog-empty">Товары пока недоступны.</p>
        )}
        {!isLoading && !error && products.length > 0 && (
          <ProductList products={products} />
        )}
        <div className="popular-more">
          <Link className="btn" to="/catalog">Смотреть весь каталог</Link>
        </div>
      </section>
    </>
  );
}