"use server";

import { refresh } from "next/cache";
import { answerTestCharge, startCharge } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { type ActionResult, checkPayPhone } from "@/lib/validation";

const LOG_IN: ActionResult = { ok: false, error: "Please log in again." };
const CHANGED: ActionResult = {
  ok: false,
  error: "This has changed. Refresh the page to see the latest.",
};

export type PayTarget = { jobId: string } | { orderId: string };

/** The customer pays, or tries again with the same or another number */
export async function payNow(target: PayTarget, method: string, payPhone: string): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return LOG_IN;
  const pay = checkPayPhone(method, payPhone);
  if (!pay.ok) return pay;

  const paymentId =
    "jobId" in target
      ? await jobPayment(String(target.jobId), user.id, pay)
      : await orderPayment(String(target.orderId), user.id);
  if (!paymentId) return CHANGED;

  const result = await startCharge(paymentId, { method: pay.method, phone: pay.phone });
  if (result.ok) refresh();
  return result;
}

/** A job gets its payment the first time the customer presses Pay */
async function jobPayment(
  jobId: string,
  userId: string,
  pay: { method: "MOMO" | "AIRTEL_MONEY"; phone: string },
) {
  return prisma.$transaction(async (tx) => {
    // Lock the job, so a double click can't create two payments
    await tx.$queryRaw`SELECT "id" FROM "Job" WHERE "id" = ${jobId} FOR UPDATE`;
    const job = await tx.job.findFirst({
      where: {
        id: jobId,
        customerId: userId,
        status: { in: ["ASSIGNED", "IN_PROGRESS", "COMPLETED"] },
        price: { not: null },
      },
      include: { payments: true },
    });
    if (!job?.price) return null;
    if (job.payments.length > 0) {
      const all = job.payments.every((payment) => payment.status === "PENDING");
      return all ? job.payments[0].id : null;
    }
    const payment = await tx.payment.create({
      data: { kind: "JOB", userId, jobId: job.id, amount: job.price, method: pay.method, phone: pay.phone },
    });
    return payment.id;
  });
}

async function orderPayment(orderId: string, userId: string) {
  const payment = await prisma.payment.findFirst({
    where: { orderId, status: "PENDING", order: { customerId: userId, status: { not: "REJECTED" } } },
    select: { id: true },
  });
  return payment?.id ?? null;
}

/** Approve or decline on the pretend phone. Only works in test mode, for your own payment. */
export async function answerTestPhone(transferId: string, approve: boolean): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return LOG_IN;
  const result = await answerTestCharge(String(transferId), user.id, approve === true);
  refresh();
  return result;
}
