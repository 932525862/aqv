"use client";
import { createContext, useContext, useEffect, useState } from "react";

export type CartItem = { id: string; kg: number };
type Ctx = {
  items: CartItem[];
  has: (id: string) => boolean;
  toggle: (id: string) => void;
  /** adds a cut; if it is already in the cart the weight is added on top */
  add: (id: string, kg?: number) => void;
  remove: (id: string) => void;
  setKg: (id: string, kg: number) => void;
  clear: () => void;
  totalKg: number;
  drawer: boolean;
  setDrawer: (v: boolean) => void;
  bump: number; // increases on every add — used to animate the cart button
};
const CartCtx = createContext<Ctx | null>(null);
const KEY = "aqvo-cart";
const round = (kg: number) => Math.max(0.5, Math.round(kg * 2) / 2);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [drawer, setDrawer] = useState(false);
  const [bump, setBump] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try { const s = localStorage.getItem(KEY); if (s) setItems(JSON.parse(s)); } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  }, [items, ready]);

  const has = (id: string) => items.some((i) => i.id === id);
  const add = (id: string, kg = 1) => {
    setItems((s) => (s.some((i) => i.id === id) ? s.map((i) => (i.id === id ? { ...i, kg: round(i.kg + kg) } : i)) : [...s, { id, kg: round(kg) }]));
    setBump((b) => b + 1);
  };
  const remove = (id: string) => setItems((s) => s.filter((i) => i.id !== id));
  const toggle = (id: string) => (has(id) ? remove(id) : add(id));
  const setKg = (id: string, kg: number) => setItems((s) => s.map((i) => (i.id === id ? { ...i, kg: round(kg) } : i)));
  const clear = () => setItems([]);
  const totalKg = items.reduce((s, i) => s + i.kg, 0);

  return (
    <CartCtx.Provider value={{ items, has, toggle, add, remove, setKg, clear, totalKg, drawer, setDrawer, bump }}>
      {children}
    </CartCtx.Provider>
  );
}

export const useCart = () => useContext(CartCtx)!;
