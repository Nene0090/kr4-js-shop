export function formatPrice(price) {
  return `${price.toLocaleString('ru-RU')} руб.`;
}

export function getFinalPrice(product) {
  return Math.round(product.price - (product.price * product.discountPercent) / 100);
}

export function searchProducts(list, query) {
  const normalized = query.trim().toLowerCase();
  if (normalized === '') return list;
  return list.filter((product) => product.title.toLowerCase().includes(normalized));
}

export function filterByCategory(list, category) {
  if (category === 'all') return list;
  return list.filter((product) => product.category === category);
}

export function sortProducts(list, sortType) {
  const copy = [...list];
  if (sortType === 'price-asc') return copy.sort((a, b) => getFinalPrice(a) - getFinalPrice(b));
  if (sortType === 'price-desc') return copy.sort((a, b) => getFinalPrice(b) - getFinalPrice(a));
  if (sortType === 'title-asc') return copy.sort((a, b) => a.title.localeCompare(b.title));
  if (sortType === 'rating-desc') return copy.sort((a, b) => b.rating - a.rating);
  return copy;
}

export function prepareProducts(list, state, favoriteIds) {
  let result = [...list];

  if (state.onlyFavorites) {
    result = result.filter((product) => favoriteIds.includes(product.id));
  }

  result = searchProducts(result, state.query);
  result = filterByCategory(result, state.category);
  result = sortProducts(result, state.sort);

  return result;
}