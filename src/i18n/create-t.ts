import type { Dictionary, Key } from "@/i18n/en";
import type { Language } from "@/i18n/languages";

type Value = string | number;

/*
  t("Log in")                          one text
  t("Hello, {}", name)                 "{}" is replaced by a name or a number
  t.count(3, "{} job", "{} jobs")      one or many
  t.say(text)                          a text from a list or an error message. Words that
                                       people typed themselves stay as they are.
  t.date(date), t.day(date), t.moment(date)   "11 Dec", "Fri 11 Dec", "11 Dec 2026"
*/
export type T = {
  (key: Key, ...values: Value[]): string;
  count: (count: number, one: Key, many: Key, ...values: Value[]) => string;
  say: (text: string) => string;
  day: (date: Date) => string;
  moment: (date: Date) => string;
  date: (date: Date) => string;
  language: Language;
};

// Written out, because not every phone knows the Kinyarwanda names
const DAYS: Record<Language, string[]> = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  rw: ["Ku cyumweru", "Ku wa mbere", "Ku wa kabiri", "Ku wa gatatu", "Ku wa kane", "Ku wa gatanu", "Ku wa gatandatu"],
  fr: ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."],
};
const MONTHS: Record<Language, string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  rw: ["Mutarama", "Gashyantare", "Werurwe", "Mata", "Gicurasi", "Kamena", "Nyakanga", "Kanama", "Nzeri", "Ukwakira", "Ugushyingo", "Ukuboza"],
  fr: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
};

const KIGALI = 2 * 60 * 60 * 1000; // Kigali is always 2 hours ahead of UTC

/** "{}" takes the next value. "{1}" and "{2}" choose one, when a language needs another order. */
function fill(text: string, values: Value[]) {
  let next = 0;
  return text.replace(/\{(\d?)\}/g, (_, place: string) => String(values[place ? Number(place) - 1 : next++] ?? ""));
}

export function createT(language: Language, words: Dictionary): T {
  const t = ((key: Key, ...values: Value[]) => fill(words[key] ?? key, values)) as T;

  t.language = language;
  t.count = (count, one, many, ...values) =>
    // In French, zero is also "one"
    t(count === 1 || (language === "fr" && count === 0) ? one : many, count, ...values);

  t.say = (text) => {
    if (Object.hasOwn(words, text)) return words[text as Key];
    // An error with a name in it, like "Amahoro Hardware does not deliver to Remera."
    for (const key in words) {
      if (!key.includes("{}") || key.replaceAll("{}", "").length < 14) continue;
      const pattern = key.split("{}").map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
      const found = text.match(new RegExp(`^${pattern.join("(.+?)")}$`));
      if (found) return t(key as Key, ...found.slice(1));
    }
    return text;
  };

  // Booking days are saved without a time, so UTC gives the right day
  t.date = (date) => `${date.getUTCDate()} ${MONTHS[language][date.getUTCMonth()]}`;
  t.day = (date) => `${DAYS[language][date.getUTCDay()]} ${t.date(date)}`;
  t.moment = (date) => {
    const local = new Date(date.getTime() + KIGALI);
    return `${local.getUTCDate()} ${MONTHS[language][local.getUTCMonth()]} ${local.getUTCFullYear()}`;
  };
  return t;
}
