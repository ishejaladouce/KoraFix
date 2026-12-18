"use server";

import { refresh, updateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { type ActionResult, checkPayPhone } from "@/lib/validation";

const LOG_IN: ActionResult = { ok: false, error: "Please log in again." };
const CHANGED: ActionResult = {
  ok: false,
  error: "This job has changed. Refresh the page to see the latest.",
};

/** The customer chooses one quote. That fundi gets the job, the others are declined. */
export async function acceptQuote(quoteId: string): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return LOG_IN;

  const saved = await prisma.$transaction(async (tx) => {
    const quote = await tx.quote.findFirst({
      where: {
        id: String(quoteId),
        status: "SENT",
        job: { customerId: user.id },
        fundi: { status: "APPROVED" },
      },
    });
    if (!quote) return false;

    // Only works while the job is still open, so two clicks can't both win
    const { count } = await tx.job.updateMany({
      where: { id: quote.jobId, customerId: user.id, status: { in: ["REQUESTED", "QUOTED"] } },
      data: { status: "ASSIGNED", fundiId: quote.fundiId, price: quote.amount },
    });
    if (count === 0) return false;

    await tx.quote.updateMany({
      where: { jobId: quote.jobId, id: { not: quote.id } },
      data: { status: "DECLINED" },
    });
    await tx.quote.update({ where: { id: quote.id }, data: { status: "ACCEPTED" } });
    return true;
  });

  if (!saved) return CHANGED;
  refresh();
  return { ok: true };
}

export async function declineQuote(quoteId: string): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return LOG_IN;

  const saved = await prisma.$transaction(async (tx) => {
    const quote = await tx.quote.findFirst({
      where: { id: String(quoteId), status: "SENT", job: { customerId: user.id, status: "QUOTED" } },
    });
    if (!quote) return false;
    await tx.quote.update({ where: { id: quote.id }, data: { status: "DECLINED" } });

    // No quotes left? Then we are looking for a fundi again.
    const left = await tx.quote.count({ where: { jobId: quote.jobId, status: "SENT" } });
    if (left === 0) {
      await tx.job.updateMany({
        where: { id: quote.jobId, status: "QUOTED" },
        data: { status: "REQUESTED" },
      });
    }
    return true;
  });

  if (!saved) return CHANGED;
  refresh();
  return { ok: true };
}

/** Free to cancel until a fundi is confirmed */
export async function cancelJob(jobId: string): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return LOG_IN;

  const { count } = await prisma.job.updateMany({
    where: { id: String(jobId), customerId: user.id, status: { in: ["REQUESTED", "QUOTED"] } },
    data: { status: "CANCELLED" },
  });
  if (count === 0) return CHANGED;
  await prisma.quote.updateMany({
    where: { jobId: String(jobId), status: "SENT" },
    data: { status: "DECLINED" },
  });
  refresh();
  return { ok: true };
}

/**
 * The customer tells us which number will pay. The payment stays "waiting" until
 * KoFi staff confirm the money arrived (later: the MoMo/Airtel API does this).
 */
export async function payForJob(
  jobId: string,
  method: string,
  payPhone: string,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return LOG_IN;

  const pay = checkPayPhone(method, payPhone);
  if (!pay.ok) return pay;

  const saved = await prisma.$transaction(async (tx) => {
    // Lock the job, so a double click can't create two payments
    await tx.$queryRaw`SELECT "id" FROM "Job" WHERE "id" = ${String(jobId)} FOR UPDATE`;
    const job = await tx.job.findFirst({
      where: {
        id: String(jobId),
        customerId: user.id,
        status: { in: ["ASSIGNED", "IN_PROGRESS", "COMPLETED"] },
        price: { not: null },
      },
      include: { payments: true },
    });
    if (!job?.price) return false;
    if (job.payments.some((payment) => payment.status !== "PENDING")) return false;

    const details = { amount: job.price, method: pay.method, phone: pay.phone };
    const waiting = job.payments[0];
    if (waiting) {
      await tx.payment.update({ where: { id: waiting.id }, data: details });
    } else {
      await tx.payment.create({
        data: { ...details, kind: "JOB", userId: user.id, jobId: job.id },
      });
    }
    return true;
  });

  if (!saved) return CHANGED;
  refresh();
  return { ok: true };
}

export async function rateJob(
  jobId: string,
  rating: number,
  review: string,
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return LOG_IN;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, error: "Choose from 1 to 5 stars." };
  }

  const saved = await prisma.$transaction(async (tx) => {
    const { count } = await tx.job.updateMany({
      where: { id: String(jobId), customerId: user.id, status: "COMPLETED", rating: null },
      data: { rating, review: review.trim().slice(0, 500) || null },
    });
    if (count === 0) return false;

    const job = await tx.job.findUniqueOrThrow({
      where: { id: String(jobId) },
      include: { fundi: true },
    });
    if (job.fundi) {
      // Average over all the fundi's jobs, with this one included
      const before = job.fundi.rating > 0 ? Math.max(job.fundi.jobsDone - 1, 0) : 0;
      const average = (job.fundi.rating * before + rating) / (before + 1);
      await tx.fundiProfile.update({
        where: { id: job.fundi.id },
        data: { rating: Math.round(average * 100) / 100 },
      });
    }
    return true;
  });

  if (!saved) return CHANGED;
  updateTag("fundis");
  return { ok: true };
}

export async function updateName(input: string): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return LOG_IN;
  const name = input.trim().replace(/\s+/g, " ").slice(0, 60);
  if (name.length < 2 || name.startsWith("+")) {
    return { ok: false, error: "Enter your full name." };
  }
  await prisma.user.update({ where: { id: user.id }, data: { name } });
  refresh();
  return { ok: true };
}
