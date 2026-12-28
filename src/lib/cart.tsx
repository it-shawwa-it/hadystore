'use client';

import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';

export type CartItem = {
  productId: number;
  name: string;
  slug: string;
  price: number;
  image: string;
  quantity: number;
  stock?: number;
  size?: string;
  color?: string;
};

type CartCtx = {
  items: CartItem[];
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (item: CartItem) => void;
  remove: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  count: number;
  subtotal: number;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = 'hadi-cart';

export function cartKey(i: Pick<CartItem, 'productId' | 'size' | 'color'>): string {
  return `${i.productId}|${i.size || ''}|${i.color || ''}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, loaded]);

  const value = useMemo<CartCtx>(() => {
    const clampQty = (item: CartItem, qty: number) =>
      item.stock != null ? Math.min(qty, Math.max(1, item.stock)) : qty;
    const add = (item: CartItem) => {
      setItems((prev) => {
        const k = cartKey(item);
        const found = prev.find((p) => cartKey(p) === k);
        if (found)
          return prev.map((p) =>
            cartKey(p) === k ? { ...p, stock: item.stock ?? p.stock, quantity: clampQty(item, p.quantity + item.quantity) } : p,
          );
        return [...prev, { ...item, quantity: clampQty(item, item.quantity) }];
      });
      setOpen(true);
    };
    const remove = (key: string) => setItems((prev) => prev.filter((p) => cartKey(p) !== key));
    const setQty = (key: string, qty: number) =>
      setItems((prev) =>
        qty <= 0
          ? prev.filter((p) => cartKey(p) !== key)
          : prev.map((p) => (cartKey(p) === key ? { ...p, quantity: p.stock != null ? Math.min(qty, Math.max(1, p.stock)) : qty } : p)),
      );
    const clear = () => setItems([]);
    const count = items.reduce((s, i) => s + i.quantity, 0);
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    return { items, open, setOpen, add, remove, setQty, clear, count, subtotal };
  }, [items, open]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart(): CartCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useCart outside provider');
  return ctx;
}
