"use client";

import { useSyncExternalStore } from "react";

/** The materials cart. Kept in the browser, so it survives logging in. */
export type Cart = {
  area: string;
  shopId: string;
  items: Record<string, Record<string, number>>; // shop id -> product id -> quantity
};

const KEY = "kofi-cart";
const EMPTY: Cart = { area: "", shopId: "", items: {} };

let memory: Cart | null = null;
const listeners = new Set<() => void>();

function read(): Cart {
  if (memory) return memory;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    memory =
      saved && typeof saved === "object" && typeof saved.items === "object"
        ? { ...EMPTY, ...saved }
        : EMPTY;
  } catch {
    memory = EMPTY;
  }
  return memory!;
}

export function updateCart(change: (cart: Cart) => Cart) {
  memory = change(read());
  try {
    localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    // Private browsing: the cart still works until the page closes
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);
