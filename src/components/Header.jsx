import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { totalQuantity } = useCart();
  const { theme, toggleTheme } = useTheme();

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="logo" onClick={closeMenu}>
          Star Hit Cafe
        </Link>
        <nav className="site-nav" aria-label="Основная навигация">
          <button
            className="menu-toggle"
            aria-label="Открыть меню"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            ☰ Меню
          </button>
          <ul className={`nav-list ${menuOpen ? 'active' : ''}`}>
            <li><NavLink to="/" className="nav-link" onClick={closeMenu} end>Главная</NavLink></li>
            <li><NavLink to="/catalog" className="nav-link" onClick={closeMenu}>Каталог</NavLink></li>
            <li><NavLink to="/order" className="nav-link" onClick={closeMenu}>Заказ</NavLink></li>
            <li><NavLink to="/cart" className="nav-link" onClick={closeMenu}>Корзина</NavLink></li>
          </ul>
        </nav>
        <div className="header-actions">
          <button
            className="header-action"
            type="button"
            aria-pressed={theme === 'dark'}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
          </button>
          <Link className="header-action cart-counter" to="/cart">
            Корзина: {totalQuantity}
          </Link>
        </div>
      </div>
    </header>
  );
}