import { useEffect, useMemo, useState } from 'react';
import CatalogControls from '../components/CatalogControls.jsx';
import ProductList from '../components/ProductList.jsx';
import { getProducts } from '../api/productsApi.js';
import { useFavorites } from '../context/FavoritesContext.jsx';
import { prepareProducts } from '../utils/productUtils.js';

const PER_PAGE = 6;

export default function CatalogPage() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('default');
  const [page, setPage] = useState(1);

  const { ids: favoriteIds } = useFavorites();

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
        if (active) setError(err.message || 'Не удалось загрузить каталог.');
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

  const prepared = useMemo(() => {
    const state = {
      query,
      category,
      sort,
      onlyFavorites: sort === 'favorites',
    };
    return prepareProducts(products, state, favoriteIds);
  }, [products, query, category, sort, favoriteIds]);

  const totalPages = Math.ceil(prepared.length / PER_PAGE);
  const safePage = totalPages === 0 ? 1 : Math.min(page, totalPages);
  const pageItems = prepared.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  useEffect(() => {
    setPage(1);
  }, [query, category, sort]);

  return (
    <>
      <h1 className="page-title">Каталог товаров</h1>

      <CatalogControls
        query={query}
        category={category}
        sort={sort}
        onQueryChange={setQuery}
        onCategoryChange={setCategory}
        onSortChange={setSort}
      />

      {isLoading && <p className="loading-block">Загрузка каталога…</p>}

      {error && !isLoading && (
        <div className="error-block">
          <p>{error}</p>
          <button className="btn btn--small" type="button" onClick={() => setReloadKey((k) => k + 1)}>
            Попробовать снова
          </button>
        </div>
      )}

      {!isLoading && !error && (
        <>
          <p className="catalog-count">Найдено товаров: {prepared.length}</p>
          {prepared.length === 0 ? (
            <p className="catalog-empty">По выбранным условиям товары не найдены.</p>
          ) : (
            <>
              <ProductList products={pageItems} />
              {totalPages > 1 && (
                <nav className="pagination" aria-label="Страницы каталога">
                  {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                    <button
                      key={pageNumber}
                      type="button"
                      className={`pagination__btn ${pageNumber === safePage ? 'is-active' : ''}`}
                      onClick={() => setPage(pageNumber)}
                    >
                      {pageNumber}
                    </button>
                  ))}
                </nav>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}