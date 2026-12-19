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

export const PAY_METHODS = ["MOMO", "AIRTEL_MONEY"] as const;
export type PayMethodValue = (typeof PAY_METHODS)[number];

/** Whole francs, from RWF 100 */
export const validPrice = (value: number) =>
  Number.isInteger(value) && value >= 100 && value <= 10_000_000;

export const PRODUCT_CATEGORIES = ["Paint", "Plumbing", "Electrical", "Tiles", "Tools"] as const;

/** Checks that a number belongs to the chosen mobile money network */
export function checkPayPhone(
  method: string,
  input: string,
): { ok: true; phone: string; method: PayMethodValue } | { ok: false; error: string } {
  if (!isOneOf(PAY_METHODS, method)) {
    return { ok: false, error: "Choose MTN MoMo or Airtel Money." };
  }
  const phone = toRwandaPhone(input);
  const matches = phone && (method === "MOMO" ? /^\+2507[89]/ : /^\+2507[23]/).test(phone);
  if (!matches) {
    return {
      ok: false,
      error:
        method === "MOMO"
          ? "Enter an MTN number that starts with 078 or 079."
          : "Enter an Airtel number that starts with 072 or 073.",
    };
  }
  return { ok: true, phone, method: method as PayMethodValue };
}
