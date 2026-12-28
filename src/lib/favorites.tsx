'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from 'react';

export type FavoriteItem = {
  id: number;
  name: string;
  slug: string;
  price: number;
  oldPrice?: number | null;
  stock?: number;
  image: string;
};

type FavCtx = {
  items: FavoriteItem[];
  count: number;
  has: (id: number) => boolean;
  toggle: (item: FavoriteItem) => boolean; // يعيد true إذا أُضيف
  remove: (id: number) => void;
  clear: () => void;
};

const Ctx = createContext<FavCtx | null>(null);
const KEY = 'hadi-favorites';

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<FavoriteItem[]>([]);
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

  const toggle = useCallback((item: FavoriteItem) => {
    let added = false;
    setItems((prev) => {
      if (prev.some((p) => p.id === item.id)) return prev.filter((p) => p.id !== item.id);
      added = true;
      return [...prev, item];
    });
    return added;
  }, []);

  const value = useMemo<FavCtx>(
    () => ({
      items,
      count: items.length,
      has: (id: number) => items.some((p) => p.id === id),
      toggle,
      remove: (id: number) => setItems((prev) => prev.filter((p) => p.id !== id)),
      clear: () => setItems([]),
    }),
    [items, toggle],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFavorites(): FavCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useFavorites outside provider');
  return ctx;
}
