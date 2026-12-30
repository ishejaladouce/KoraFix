import type { Prisma } from "@/generated/prisma/client";

/*
  Fundis pay KoFi a monthly fee to take jobs and to be listed for customers.
  Paying early adds a month on top of the time that is left.
*/
export const FUNDI_FEE = 3000; // RWF per month

/** Has this fundi paid for today? */
export const feePaid = (paidUntil: Date | null | undefined) => Boolean(paidUntil && paidUntil.getTime() > Date.now());

/** One more month, counted from today or from the end of the month already paid */
export function nextPaidUntil(paidUntil: Date | null | undefined) {
  const from = paidUntil && paidUntil.getTime() > Date.now() ? new Date(paidUntil) : new Date();
  from.setMonth(from.getMonth() + 1);
  return from;
}

/** Records one paid month for the fundi of this user. Use inside the transaction that marks the payment. */
export async function addPaidMonth(tx: Prisma.TransactionClient, userId: string) {
  const fundi = await tx.fundiProfile.findUnique({ where: { userId }, select: { id: true, paidUntil: true } });
  if (!fundi) return;
  await tx.fundiProfile.update({ where: { id: fundi.id }, data: { paidUntil: nextPaidUntil(fundi.paidUntil) } });
}
