"use server";

import { refresh, updateTag } from "next/cache";
import { recordByHand, recordFeeByHand, sendMoney } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import type { ActionResult } from "@/lib/validation";
import type { Prisma } from "@/generated/prisma/client";

const NOT_ALLOWED: ActionResult = { ok: false, error: "Only KoFi staff can do this." };
const CHANGED: ActionResult = {
  ok: false,
  error: "This has already been changed. Refresh the page to see the latest.",
};
const OTHER_ROLE: ActionResult = {
  ok: false,
  error: "This phone number already belongs to another type of KoFi account.",
};

const isAdmin = async () => (await getCurrentUser())?.role === "ADMIN";

/**
 * Gives a phone number its log-in with the right role.
 * Returns null when the number already belongs to another kind of account.
 */
async function accountFor(
  tx: Prisma.TransactionClient,
  phone: string,
  name: string,
  role: "FUNDI" | "SHOP",
) {
  const existing = await tx.user.findUnique({ where: { phoneNumber: phone } });
  if (!existing) {
    return tx.user.create({
      data: {
        name,
        phoneNumber: phone,
        // Same placeholder email as phone log-in (see src/lib/auth.ts)
        email: `${phone.replace("+", "")}@phone.kofi.local`,
        role,
      },
    });
  }
  if (existing.role !== "CUSTOMER" && existing.role !== role) return null;
  return tx.user.update({
    where: { id: existing.id },
    data: { role, name: existing.name.startsWith("+") ? name : existing.name },
  });
}

export async function approveFundi(id: string): Promise<ActionResult> {
  if (!(await isAdmin())) return NOT_ALLOWED;
  const fundi = await prisma.fundiProfile.findUnique({ where: { id: String(id) } });
  if (!fundi || fundi.status === "APPROVED") return CHANGED;

  const saved = await prisma.$transaction(async (tx) => {
    const user = await accountFor(tx, fundi.phone, fundi.name, "FUNDI");
    if (!user) return false;
    await tx.fundiProfile.update({
      where: { id: fundi.id },
      data: {
        status: "APPROVED",
        verified: true,
        userId: user.id,
        badges: fundi.badges.includes("Verified ID") ? undefined : { push: "Verified ID" },
      },
    });
    return true;
  });
  if (!saved) return OTHER_ROLE;
  updateTag("fundis");
  return { ok: true };
}

export async function rejectFundi(id: string): Promise<ActionResult> {
  if (!(await isAdmin())) return NOT_ALLOWED;
  const { count } = await prisma.fundiProfile.updateMany({
    where: { id: String(id), status: "PENDING" },
    data: { status: "REJECTED", verified: false },
  });
  refresh();
  return count ? { ok: true } : CHANGED;
}

export async function approveShop(id: string): Promise<ActionResult> {
  if (!(await isAdmin())) return NOT_ALLOWED;
  const shop = await prisma.shop.findUnique({ where: { id: String(id) } });
  if (!shop || shop.status === "APPROVED") return CHANGED;

  const saved = await prisma.$transaction(async (tx) => {
    const user = await accountFor(tx, shop.phone, shop.ownerName ?? shop.name, "SHOP");
    if (!user) return false;
    await tx.shop.update({
      where: { id: shop.id },
      data: { status: "APPROVED", verified: true, ownerId: user.id },
    });
    return true;
  });
  if (!saved) return OTHER_ROLE;
  updateTag("catalog");
  return { ok: true };
}

export async function rejectShop(id: string): Promise<ActionResult> {
  if (!(await isAdmin())) return NOT_ALLOWED;
  const { count } = await prisma.shop.updateMany({
    where: { id: String(id), status: "PENDING" },
    data: { status: "REJECTED", verified: false },
  });
  refresh();
  return count ? { ok: true } : CHANGED;
}

/** Money that staff moved themselves, on a phone or at the bank */
const PAYMENT_STEPS = {
  received: { from: "PENDING", to: "HELD" },
  release: { from: "HELD", to: "RELEASED" },
  refund: { from: "HELD", to: "REFUNDED" },
} as const;

export type PaymentStep = keyof typeof PAYMENT_STEPS;

export async function movePayment(id: string, step: PaymentStep): Promise<ActionResult> {
  if (!(await isAdmin())) return NOT_ALLOWED;
  const move = Object.hasOwn(PAYMENT_STEPS, step) ? PAYMENT_STEPS[step] : null;
  if (!move) return CHANGED;
  const result = await recordByHand(String(id), move);
  refresh();
  return result;
}

/** KoFi sends the money: to the fundi or shop after the code, or back to the customer */
export async function sendPayment(id: string, kind: "PAYOUT" | "REFUND"): Promise<ActionResult> {
  if (!(await isAdmin())) return NOT_ALLOWED;
  if (kind !== "PAYOUT" && kind !== "REFUND") return CHANGED;
  const result = await sendMoney(String(id), kind);
  refresh();
  return result;
}

/** A fundi paid the monthly fee to KoFi directly: one more month */
export async function markFeePaid(fundiId: string): Promise<ActionResult> {
  if (!(await isAdmin())) return NOT_ALLOWED;
  const result = await recordFeeByHand(String(fundiId));
  if (result.ok) updateTag("fundis");
  refresh();
  return result;
}
