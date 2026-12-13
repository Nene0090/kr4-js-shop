# КР №5. SPA интернет-магазина на React

## Студентка

ФИО: Шаталова Мария Романовна
Группа: ЭФБО-06-25

## Выбранный вариант

React

## Тема

SPA-приложение интернет-магазина «Star Hit Cafe» с подготовкой к подключению backend API.

## Описание предметной области

Учебная кофейня: горячие и холодные напитки, десерты. Каталог, поиск, фильтрация по категории, сортировка по цене/названию/рейтингу, избранное, корзина с промокодами и форма заявки.

## Запуск проекта

```bash
npm install
npm run dev
```

Сборка: `npm run build`, предпросмотр: `npm run preview`.

## Основные возможности

- каталог товаров с карточками;
- поиск по названию;
- фильтрация по категории;
- сортировка по цене, названию, рейтингу, избранному;
- страница товара по `:productId`;
- форма заявки с controlled-полями и валидацией;
- корзина с промокодами и сохранением в localStorage;
- избранное с сохранением в localStorage;
- тёмная и светлая темы;
- маршрутизация через React Router;
- страница 404;
- API-слой с загрузкой из `public/products.json`, состояниями loading/error, retry и AbortController.

## Маршруты

| Маршрут | Назначение |
| --- | --- |
| `/` | главная |
| `/catalog` | каталог |
| `/catalog/:productId` | товар |
| `/order` | заявка |
| `/cart` | корзина |
| `*` | 404 |

## Структура проекта

```
public/
  products.json
src/
  api/productsApi.js
  components/CatalogControls.jsx, FormField.jsx, Header.jsx, ProductCard.jsx, ProductList.jsx
  context/CartContext.jsx, FavoritesContext.jsx, ThemeContext.jsx
  pages/CartPage.jsx, CatalogPage.jsx, HomePage.jsx, NotFoundPage.jsx, OrderPage.jsx, ProductPage.jsx
  utils/formValidation.js, phoneMask.js, productUtils.js
  App.jsx, App.css, index.css, main.jsx
```

## Компоненты

- `Header` — навигация, переключатель темы, счётчик корзины.
- `CatalogControls` — controlled-поля поиска, категории, сортировки.
- `ProductCard` — карточка с бейджем скидки, избранным, ценой, статусом и кнопками.
- `ProductList` — сетка карточек.
- `FormField` — обёртка поля формы с label и ошибкой.
- Контексты `CartContext`, `FavoritesContext`, `ThemeContext` хранят состояние и синхронизируют localStorage.

## Данные

Товары лежат в `public/products.json` и имитируют ответ backend API. Доступ через `src/api/productsApi.js`.

## API/mock-слой

`src/api/productsApi.js`:

- `requestJson(url, signal)` — общий помощник с проверкой `response.ok`;
- `getProducts(signal)` — список товаров;
- `getProductById(productId, signal)` — один товар, иначе ошибка «Товар не найден».

Компоненты `CatalogPage`, `HomePage`, `ProductPage`, `OrderPage`, `CartPage` используют эти функции, отслеживают `isLoading`, `error`, `reloadKey`, отменяют запрос через `AbortController` при размонтировании, поддерживают повторную загрузку.

## Поиск, фильтрация, сортировка

Логика вынесена в `src/utils/productUtils.js` и используется в `CatalogPage` через `useMemo`. Поддерживаются сортировки по цене (возр/убыв), названию, рейтингу, режим «только избранное».

## Форма

`OrderPage` реализует controlled-форму с полями имя, e-mail, телефон (маска `+7 (XXX) XXX-XX-XX`), дата, товар, комментарий, согласие. Валидация — `src/utils/formValidation.js` и `src/utils/phoneMask.js`. Ошибки выводятся в форме, `alert()` не используется. Черновик сохраняется в `localStorage` и очищается после успешной проверки.

## Самостоятельные доработки

- корзина с промокодами `STAR10`, `HIT20`, `CAFE15`;
- избранное с сохранением в localStorage;
- тёмная/светлая темы с сохранением;
- карусель на главной;
- повторная загрузка данных на всех страницах, использующих API-слой.

## Публикация

Ссылка на опубликованную версию: https://github.com/Nene0090/kr5-react-shop