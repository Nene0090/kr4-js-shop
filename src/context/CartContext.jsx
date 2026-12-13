import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);

const STORAGE_KEY = 'starhit-cart';
const PROMO_KEY = 'starhit-promo';

const PROMO_CODES = {
  STAR10: 10,
  HIT20: 20,
  CAFE15: 15,
};

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const value = raw === null ? [] : JSON.parse(raw);
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function loadDiscount() {
  try {
    const raw = localStorage.getItem(PROMO_KEY);
    const value = raw === null ? 0 : Number(raw);
    return Number.isFinite(value) ? value : 0;
  } catch {
    return 0;
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);
  const [discountPercent, setDiscountPercent] = useState(loadDiscount);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(PROMO_KEY, String(discountPercent));
    } catch {}
  }, [discountPercent]);

  function addItem(productId) {
    setItems((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { productId, quantity: 1 }];
    });
  }

  function increase(productId) {
    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  }

  function decrease(productId) {
    setItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function remove(productId) {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }

  function applyPromo(code) {
    const normalized = code.trim().toUpperCase();
    if (normalized === '') {
      setDiscountPercent(0);
      return { ok: false, message: 'Введите промокод.' };
    }
    if (Object.prototype.hasOwnProperty.call(PROMO_CODES, normalized)) {
      const percent = PROMO_CODES[normalized];
      setDiscountPercent(percent);
      return { ok: true, message: `Промокод применён: скидка ${percent}%.` };
    }
    setDiscountPercent(0);
    return { ok: false, message: 'Промокод не найден.' };
  }

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalQuantity,
        discountPercent,
        addItem,
        increase,
        decrease,
        remove,
        applyPromo,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}