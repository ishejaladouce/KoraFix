"use client";

import { useSyncExternalStore } from "react";

/*
  What a visitor chooses in the Preferences menu: the language, and dark or light.
  It is kept in their own browser. Nothing is sent to us or to anyone else.
*/
export const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "fr", name: "Français" },
  { code: "sw", name: "Kiswahili" },
  { code: "no", name: "Norsk" },
] as const;

export type Language = (typeof LANGUAGES)[number]["code"];
export type Theme = "dark" | "light";

const listeners = new Set<() => void>();
const html = () => document.documentElement;

function apply(name: "language" | "theme", value: string) {
  if (name === "language") html().lang = value;
  else html().dataset.theme = value;
  listeners.forEach((listener) => listener());
}

function save(name: "language" | "theme", value: string) {
  try {
    localStorage.setItem(`kofi-${name}`, value);
  } catch {
    // Private browsing can block this. The choice still works on this page.
  }
  apply(name, value);
}

export const setLanguage = (language: Language) => save("language", language);
export const setTheme = (theme: Theme) => save("theme", theme);

// A change in one tab also changes the others
function onStorage(event: StorageEvent) {
  if (event.key === "kofi-language") apply("language", event.newValue ?? "en");
  if (event.key === "kofi-theme") apply("theme", event.newValue ?? "dark");
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export const useLanguage = () =>
  useSyncExternalStore<Language>(
    subscribe,
    () => html().lang as Language,
    () => "en",
  );

export const useTheme = () =>
  useSyncExternalStore<Theme>(
    subscribe,
    () => (html().dataset.theme === "light" ? "light" : "dark"),
    () => "dark",
  );
