"use client";

import Link from "next/link";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { CART_STORAGE_KEY, cartLineKey, parseStoredCart, resolveCart } from "@/lib/cart";
import type { CartItem, DecantSize } from "@/lib/types";

type CartContextValue = {
  items: CartItem[];
  ready: boolean;
  count: number;
  addItem: (productId: string, size: DecantSize, quantity?: number) => void;
  setQuantity: (productId: string, size: DecantSize, quantity: number) => void;
  removeItem: (productId: string, size: DecantSize) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setItems(parseStoredCart(localStorage.getItem(CART_STORAGE_KEY)));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const value = useMemo<CartContextValue>(() => {
    const { count } = resolveCart(items);

    return {
      items,
      ready,
      count,
      addItem: (productId, size, quantity = 1) => {
        const amount = Math.max(1, Math.min(20, Math.floor(quantity)));
        setItems((current) => {
          const index = current.findIndex(
            (item) => cartLineKey(item.productId, item.size) === cartLineKey(productId, size),
          );
          if (index === -1) {
            return [...current, { productId, size, quantity: amount }];
          }
          const next = [...current];
          next[index] = {
            ...next[index],
            quantity: Math.min(20, next[index].quantity + amount),
          };
          return next;
        });
        setNotice("Added to your cart");
      },
      setQuantity: (productId, size, quantity) => {
        setItems((current) =>
          current.flatMap((item) => {
            if (cartLineKey(item.productId, item.size) !== cartLineKey(productId, size)) {
              return [item];
            }
            if (quantity < 1) return [];
            return [{ ...item, quantity: Math.min(20, Math.floor(quantity)) }];
          }),
        );
      },
      removeItem: (productId, size) => {
        setItems((current) =>
          current.filter(
            (item) => cartLineKey(item.productId, item.size) !== cartLineKey(productId, size),
          ),
        );
      },
      clearCart: () => setItems([]),
    };
  }, [items, ready]);

  return (
    <CartContext.Provider value={value}>
      {children}
      {notice ? (
        <div
          role="status"
          className="fixed right-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] left-4 z-[70] flex items-center justify-between gap-4 border border-gold/40 bg-matte px-4 py-3 text-sm text-ivory shadow-2xl sm:left-auto sm:max-w-sm"
        >
          <span>{notice}</span>
          <Link href="/cart" className="text-[11px] uppercase tracking-[0.18em] text-gold">
            View cart
          </Link>
        </div>
      ) : null}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
