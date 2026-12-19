"use server";

import { refresh, updateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import type { ActionResult } from "@/lib/validation";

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
        fundi: { status: "APPROVED", NOT: { user: { suspended: true } } },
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

/** A review is only possible for your own finished job, and only once */
export async function rateJob(
  jobId: string,
  input: { rating: number; review: string; isPrivate: boolean },
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return LOG_IN;
  const { rating } = input;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, error: "Choose from 1 to 5 stars." };
  }

  const saved = await prisma.$transaction(async (tx) => {
    const { count } = await tx.job.updateMany({
      where: {
        id: String(jobId),
        customerId: user.id,
        status: "COMPLETED",
        rating: null,
        fundiId: { not: null },
      },
      data: {
        rating,
        review: String(input.review).trim().slice(0, 500) || null,
        reviewPrivate: input.isPrivate === true,
        reviewedAt: new Date(),
      },
    });
    if (count === 0) return false;

    // The fundi's rating is always the average of their real reviews
    const { fundiId } = await tx.job.findUniqueOrThrow({ where: { id: String(jobId) } });
    const { _avg } = await tx.job.aggregate({
      where: { fundiId, status: "COMPLETED", rating: { not: null } },
      _avg: { rating: true },
    });
    await tx.fundiProfile.update({
      where: { id: fundiId! },
      data: { rating: Math.round((_avg.rating ?? rating) * 100) / 100 },
    });
    return true;
  });

  if (!saved) return CHANGED;
  updateTag("reviews");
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
