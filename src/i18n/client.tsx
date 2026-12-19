"use client";

import { createContext, use } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import type { T } from "@/i18n/create-t";
import { type Language, withoutLanguage } from "@/i18n/languages";

export const TextContext = createContext<T | null>(null);

// Each visitor only downloads their own language
const providers = {
  en: dynamic(() => import("@/i18n/provider-en")),
  rw: dynamic(() => import("@/i18n/provider-rw")),
  fr: dynamic(() => import("@/i18n/provider-fr")),
};

/** Gives the texts to every client component */
export function TextProvider({ language, children }: { language: Language; children: React.ReactNode }) {
  const Provider = providers[language];
  return <Provider>{children}</Provider>;
}

/** The texts in the visitor's language, for client components */
export function useT(): T {
  const t = use(TextContext);
  if (!t) throw new Error("useT needs TextProvider");
  return t;
}

/** The address of this page, without the hidden language part */
export const usePath = () => withoutLanguage(usePathname());
