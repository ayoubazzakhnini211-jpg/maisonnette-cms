import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { linePrice, FREE_SHIPPING_FROM, SHIPPING_FEE } from '../utils.js';

const CartContext = createContext(null);
const KEY = 'mn_cart';

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(load); // [{ product, qty }]
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* ignore */ }
  }, [items]);

  const value = useMemo(() => {
    const add = (product, qty = 1) =>
      setItems((cur) => {
        const found = cur.find((i) => i.product._id === product._id);
        if (found) return cur.map((i) => (i === found ? { ...i, qty: Math.min(20, i.qty + qty) } : i));
        return [...cur, { product, qty }];
      });
    const setQty = (id, qty) =>
      setItems((cur) => (qty <= 0 ? cur.filter((i) => i.product._id !== id) : cur.map((i) => (i.product._id === id ? { ...i, qty: Math.min(20, qty) } : i))));
    const remove = (id) => setItems((cur) => cur.filter((i) => i.product._id !== id));
    const clear = () => setItems([]);

    const gross = items.reduce((s, i) => s + i.product.price * i.qty, 0);
    const subtotal = items.reduce((s, i) => s + linePrice(i.product, i.qty), 0);
    const shipping = items.length === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
    const count = items.reduce((s, i) => s + i.qty, 0);

    return {
      items, open, setOpen, add, setQty, remove, clear, count,
      gross, subtotal, discount: gross - subtotal, shipping, total: subtotal + shipping,
      toFreeShipping: Math.max(0, FREE_SHIPPING_FROM - subtotal),
    };
  }, [items, open]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
