import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <>
      <h1 className="page-title">404 — Страница не найдена</h1>
      <p className="error-block">
        <span>Такой страницы не существует.</span>
        <Link className="btn btn--small" to="/">На главную</Link>
      </p>
    </>
  );
}