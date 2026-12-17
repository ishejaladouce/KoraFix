import { AREAS } from "@/lib/types";

export type ActionResult = { ok: true } | { ok: false; error: string };

export const SLOTS = ["MORNING", "AFTERNOON", "EVENING"] as const;
export type Slot = (typeof SLOTS)[number];

export const SLOT_OPTIONS = [
  { value: "MORNING", label: "Morning", time: "8:00–12:00" },
  { value: "AFTERNOON", label: "Afternoon", time: "12:00–16:00" },
  { value: "EVENING", label: "Evening", time: "16:00–18:00" },
] as const;

export const SKILLS = [
  "Plumbing",
  "Electrical",
  "Painting",
  "Tiling",
  "Masonry",
  "Carpentry",
] as const;

export const QUOTE_CATEGORIES = [...SKILLS, "Other"] as const;

export const EXPERIENCE = [
  "Less than 1 year",
  "1–3 years",
  "3–5 years",
  "5+ years",
] as const;

export const DELIVERY_TIMES = ["Same day", "Next day", "2–3 days"] as const;

export const isSlot = (value: string): value is Slot =>
  (SLOTS as readonly string[]).includes(value);

export const isArea = (value: string) =>
  (AREAS as readonly string[]).includes(value);

export const isOneOf = (list: readonly string[], value: string) =>
  list.includes(value);

// "0788 123 456", "788123456" or "+250788123456" -> "+250788123456"
export function toRwandaPhone(input: string): string | null {
  const local = input
    .replace(/[\s-]/g, "")
    .replace(/^\+?250/, "")
    .replace(/^0/, "");
  return /^7[2389]\d{7}$/.test(local) ? `+250${local}` : null;
}

// "2026-12-20" -> Date, only if it's today (Kigali time) or later
export function parseFutureDate(value: string): Date | null {
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return null;
  const today = new Date(Date.now() + 2 * 60 * 60 * 1000);
  today.setUTCHours(0, 0, 0, 0);
  return date < today ? null : date;
}