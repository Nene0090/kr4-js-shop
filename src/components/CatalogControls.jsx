export default function CatalogControls({
  query,
  category,
  sort,
  onQueryChange,
  onCategoryChange,
  onSortChange,
}) {
  return (
    <section className="catalog-controls" aria-label="Управление каталогом">
      <div className="catalog-controls__group">
        <label htmlFor="catalog-search">Поиск товара</label>
        <input
          id="catalog-search"
          className="catalog-controls__input"
          type="search"
          placeholder="Введите название товара"
          autoComplete="off"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
        />
      </div>

      <div className="catalog-controls__group">
        <label htmlFor="category-filter">Категория</label>
        <select
          id="category-filter"
          className="catalog-controls__select"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          <option value="all">Все категории</option>
          <option value="hot">Горячие напитки</option>
          <option value="cold">Холодные напитки</option>
          <option value="dessert">Десерты</option>
        </select>
      </div>

      <div className="catalog-controls__group">
        <label htmlFor="sort-select">Сортировка</label>
        <select
          id="sort-select"
          className="catalog-controls__select"
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
        >
          <option value="default">По умолчанию</option>
          <option value="price-asc">Сначала дешевле</option>
          <option value="price-desc">Сначала дороже</option>
          <option value="title-asc">По названию А-Я</option>
          <option value="rating-desc">По рейтингу</option>
          <option value="favorites">Только избранное</option>
        </select>
      </div>
    </section>
  );
}