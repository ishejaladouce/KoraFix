"use client";

import { useSyncExternalStore } from "react";
import type { Translate } from "@/i18n/translate";

// The dictionary that is in use now. English needs none.
const same: Translate = (text) => text;
let current: Translate = same;
const listeners = new Set<() => void>();

export function setTranslate(translate: Translate | null) {
  current = translate ?? same;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Only needed to search in the visitor's language. Pages are translated by themselves. */
export const useTranslate = () =>
  useSyncExternalStore(
    subscribe,
    () => current,
    () => same,
  );
