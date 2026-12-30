"use server";

import { refresh, updateTag } from "next/cache";
import { mayTryCode, TOO_MANY_TRIES } from "@/lib/code-attempts";
import { payOutAfterCode } from "@/lib/payments";
import { feePaid } from "@/lib/membership";
import { prisma } from "@/lib/prisma";
import { matchesFundi } from "@/lib/queries/fundi";
import { getCurrentUser } from "@/lib/session";
import type { ActionResult } from "@/lib/validation";

const NOT_ALLOWED: ActionResult = {
  ok: false,
  error: "Only approved fundis can do this. Please log in again.",
};
const TAKEN: ActionResult = {
  ok: false,
  error: "This job is no longer open. Another fundi may have taken it.",
};

const FEE_DUE: ActionResult = {
  ok: false,
  error: "Pay your monthly KoFi fee first. Then you can take jobs.",
};

async function currentFundi() {
  const user = await getCurrentUser();
  if (!user || user.role !== "FUNDI") return null;
  return prisma.fundiProfile.findFirst({
    where: { userId: user.id, status: "APPROVED", verified: true },
  });
}

/** Take a fixed-price job. The first fundi to accept gets it. */
export async function acceptJob(jobId: string): Promise<ActionResult> {
  const fundi = await currentFundi();
  if (!fundi) return NOT_ALLOWED;
  if (!feePaid(fundi.paidUntil)) return FEE_DUE;

  const { count } = await prisma.job.updateMany({
    where: {
      id: String(jobId),
      kind: "QUICK_FIX",
      status: "REQUESTED",
      fundiId: null,
      ...matchesFundi(fundi),
    },
    data: { status: "ASSIGNED", fundiId: fundi.id },
  });
  if (count === 0) return TAKEN;
  refresh();
  return { ok: true };
}

export type QuoteInput = {
  jobId: string;
  amount: number;
  days: number;
  message: string;
  materials: { name: string; quantity: string }[];
};

export async function sendQuote(input: QuoteInput): Promise<ActionResult> {
  const fundi = await currentFundi();
  if (!fundi) return NOT_ALLOWED;
  if (!feePaid(fundi.paidUntil)) return FEE_DUE;

  const amount = Number(input.amount);
  if (!Number.isInteger(amount) || amount < 1000 || amount > 20_000_000) {
    return { ok: false, error: "Enter your price in RWF, from 1,000 upwards." };
  }
  const days = Number(input.days);
  if (!Number.isInteger(days) || days < 1 || days > 90) {
    return { ok: false, error: "Enter how many days you need (1 to 90)." };
  }
  const message = input.message.trim().slice(0, 500);
  if (message.length < 10) {
    return { ok: false, error: "Write a short message to the customer." };
  }
  const materials = input.materials
    .slice(0, 20)
    .map((row) => ({
      name: row.name.trim().slice(0, 80),
      quantity: row.quantity.trim().slice(0, 40),
    }))
    .filter((row) => row.name);

  const saved = await prisma.$transaction(async (tx) => {
    // Lock the job, so a double click can't send the same quote twice
    await tx.$queryRaw`SELECT "id" FROM "Job" WHERE "id" = ${String(input.jobId)} FOR UPDATE`;
    const job = await tx.job.findFirst({
      where: {
        id: String(input.jobId),
        kind: "QUOTE",
        status: { in: ["REQUESTED", "QUOTED"] },
        quotes: { none: { fundiId: fundi.id } },
        ...matchesFundi(fundi),
      },
    });
    if (!job) return false;
    await tx.quote.create({
      data: { jobId: job.id, fundiId: fundi.id, amount, days, message, materials },
    });
    await tx.job.update({ where: { id: job.id }, data: { status: "QUOTED" } });
    return true;
  });

  if (!saved) return TAKEN;
  refresh();
  return { ok: true };
}

export async function startJob(jobId: string): Promise<ActionResult> {
  const fundi = await currentFundi();
  if (!fundi) return NOT_ALLOWED;

  const { count } = await prisma.job.updateMany({
    where: { id: String(jobId), fundiId: fundi.id, status: "ASSIGNED" },
    data: { status: "IN_PROGRESS" },
  });
  refresh();
  return count ? { ok: true } : { ok: false, error: "This job has already started." };
}

/** The customer's code proves the job is done. Then the held money is released. */
export async function finishJob(jobId: string, code: string): Promise<ActionResult> {
  const fundi = await currentFundi();
  if (!fundi) return NOT_ALLOWED;
  if (!/^\d{4}$/.test(code)) return { ok: false, error: "Enter the customer's 4-digit code." };

  const job = await prisma.job.findFirst({
    where: { id: String(jobId), fundiId: fundi.id, status: "IN_PROGRESS" },
  });
  if (!job) return { ok: false, error: "This job is not in progress." };
  if (!(await mayTryCode(`job-${job.id}`))) return { ok: false, error: TOO_MANY_TRIES };
  if (code !== job.completionCode) {
    return { ok: false, error: "That code is not right. Ask the customer to check their account." };
  }

  await prisma.$transaction(async (tx) => {
    const { count } = await tx.job.updateMany({
      where: { id: job.id, status: "IN_PROGRESS" },
      data: { status: "COMPLETED" },
    });
    if (count === 0) return;
    await tx.fundiProfile.update({
      where: { id: fundi.id },
      data: { jobsDone: { increment: 1 } },
    });
  });
  await payOutAfterCode({ jobId: job.id });

  updateTag("fundis");
  return { ok: true };
}
