"use client";

import { useSyncExternalStore } from "react";
import { type Language, LANGUAGE_COOKIE } from "@/i18n/languages";

/*
  What a visitor chooses: the language, and dark or light.
  The language is a cookie, so the server can send the page in that language.
  Dark or light stays in the visitor's own browser.
*/
export type Theme = "dark" | "light";

const YEAR = 60 * 60 * 24 * 365;
const listeners = new Set<() => void>();
const html = () => document.documentElement;

/** Saves the language for a year and opens this page again in it */
export function saveLanguage(language: Language) {
  document.cookie = `${LANGUAGE_COOKIE}=${language}; path=/; max-age=${YEAR}; samesite=lax`;
  window.location.reload();
}

function apply(theme: string) {
  html().dataset.theme = theme;
  listeners.forEach((listener) => listener());
}

export function setTheme(theme: Theme) {
  try {
    localStorage.setItem("kofi-theme", theme);
  } catch {
    // Private browsing can block this. The choice still works on this page.
  }
  apply(theme);
}

// A change in one tab also changes the others
function onStorage(event: StorageEvent) {
  if (event.key === "kofi-theme") apply(event.newValue ?? "dark");
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export const useTheme = () =>
  useSyncExternalStore<Theme>(
    subscribe,
    () => (html().dataset.theme === "light" ? "light" : "dark"),
    () => "dark",
  );
