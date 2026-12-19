import { cache } from "react";
import { lang } from "next/root-params";
import { createT, type T } from "@/i18n/create-t";
import { en } from "@/i18n/en";
import { fr } from "@/i18n/fr";
import { DEFAULT_LANGUAGE, isLanguage } from "@/i18n/languages";
import { rw } from "@/i18n/rw";

const all = { en: createT("en", en), rw: createT("rw", rw), fr: createT("fr", fr) };

/** The texts in the visitor's language, for pages and server components */
export const getT = cache(async (): Promise<T> => {
  const language = await lang();
  return all[isLanguage(language) ? language : DEFAULT_LANGUAGE];
});
