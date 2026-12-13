async function requestJson(url, signal) {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Ошибка HTTP: ${response.status}`);
  }

  return response.json();
}

export async function getProducts(signal) {
  return requestJson('/products.json', signal);
}

export async function getProductById(productId, signal) {
  const products = await getProducts(signal);
  const product = products.find((item) => item.id === Number(productId));

  if (!product) {
    throw new Error('Товар не найден');
  }

  return product;
}