/*
  The languages of KoFi. English is the default.
  The choice is saved in a cookie. src/proxy.ts reads it and opens the right version
  of the page (src/app/[lang]), so the address in the browser never changes.
*/
export const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "rw", name: "Kinyarwanda" },
  { code: "fr", name: "Français" },
] as const;

export type Language = (typeof LANGUAGES)[number]["code"];

export const DEFAULT_LANGUAGE: Language = "en";
export const LANGUAGE_COOKIE = "kofi-language";

export const isLanguage = (value: string | undefined): value is Language =>
  LANGUAGES.some((language) => language.code === value);

/** "/rw/services" -> "/services": the page itself, without the hidden language part */
export const withoutLanguage = (path: string) => path.replace(/^\/(en|rw|fr)(?=\/|$)/, "") || "/";
