/** 8000 -> "RWF 8,000". \u00a0 keeps "RWF" and the number on one line. */
export const formatRwf = (amount: number) => `RWF\u00a0${amount.toLocaleString("en-US")}`;

const dayFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC", // booking dates are saved without a time
});

const momentFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Africa/Kigali",
});

/** A booking or delivery day: "Fri 11 Dec" */
export const formatDay = (date: Date) => dayFormat.format(date).replace(",", "");

/** When something was created: "11 Dec 2026" */
export const formatMoment = (date: Date) => momentFormat.format(date);

/** Today in Kigali as "YYYY-MM-DD". Only call in the browser or after dynamic data. */
export const todayInKigali = () =>
  new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString().slice(0, 10);

export const isPastDay = (date: Date) =>
  date.toISOString().slice(0, 10) < todayInKigali();

/** "+250788123456" -> "+250 788 123 456" */
export const formatPhone = (phone: string) =>
  phone.replace(/^(\+250)(\d{3})(\d{3})(\d{3})$/, "$1\u00a0$2\u00a0$3\u00a0$4");

/** A short, readable reference made from a database id: "K4P9X2" */
export const shortRef = (id: string) => id.slice(-6).toUpperCase();

/** New accounts only have a phone number as their name */
export const hasRealName = (name: string) => !name.startsWith("+");

export const firstName = (name: string) =>
  hasRealName(name) ? name.trim().split(/\s+/)[0] : "there";

/** "Isheja Ladouce" -> "IL", "+250788123456" -> "K" */
export function initialsOf(name: string) {
  if (!hasRealName(name)) return "K";
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "K") + (parts[1]?.[0] ?? "")).toUpperCase();
}

/** "Jean Bosco Habimana" -> "Jean Bosco H." (for public pages) */
export function publicName(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length < 2) return name;
  return `${parts.slice(0, -1).join(" ")} ${parts[parts.length - 1][0]}.`;
}

/** The name shown with a public review */
export const reviewerName = (name: string, isPrivate: boolean) =>
  isPrivate || !hasRealName(name) ? "A KoFi customer" : firstName(name);

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;
