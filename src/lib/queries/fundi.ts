import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

/** Jobs in the fundi's areas that need one of their skills */
export const matchesFundi = (fundi: { areas: string[]; skills: string[]; userId: string | null }) =>
  ({
    area: { in: fundi.areas },
    OR: [{ category: { in: fundi.skills } }, { category: "Other" }, { category: null }],
    // Nobody can take their own job
    ...(fundi.userId ? { customerId: { not: fundi.userId } } : {}),
  }) satisfies Prisma.JobWhereInput;

export async function getFundiPortal(userId: string) {
  const fundi = await prisma.fundiProfile.findUnique({ where: { userId } });
  if (!fundi) return null;

  const [offers, jobs, quotes, feePayment] = await Promise.all([
    prisma.job.findMany({
      where: {
        ...matchesFundi(fundi),
        fundiId: null,
        AND: {
          OR: [
            { kind: "QUICK_FIX", status: "REQUESTED" },
            {
              kind: "QUOTE",
              status: { in: ["REQUESTED", "QUOTED"] },
              quotes: { none: { fundiId: fundi.id } },
            },
          ],
        },
      },
      // No address, phone or name here: those are shared after the fundi gets the job
      select: {
        id: true, kind: true, title: true, category: true, area: true,
        date: true, slot: true, note: true, price: true,
        _count: { select: { quotes: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.job.findMany({
      where: { fundiId: fundi.id, status: { in: ["ASSIGNED", "IN_PROGRESS", "COMPLETED"] } },
      // The completion code is never sent to the fundi
      select: {
        id: true, title: true, status: true, area: true, address: true, date: true, slot: true,
        note: true, price: true, customerName: true, customerPhone: true, rating: true, review: true,
        payments: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            status: true, amount: true, phone: true,
            transfers: { select: { id: true, kind: true, status: true, reason: true, createdAt: true } },
          },
        },
      },
      orderBy: { date: "asc" },
    }),
    prisma.quote.findMany({
      where: { fundiId: fundi.id },
      include: { job: { select: { title: true, area: true, status: true } } },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    // The monthly fee being paid right now, if any
    prisma.payment.findFirst({
      where: { userId, kind: "MEMBERSHIP", status: "PENDING" },
      select: {
        amount: true, method: true, phone: true,
        transfers: { select: { id: true, kind: true, status: true, reason: true, createdAt: true } },
      },
    }),
  ]);

  return { fundi, offers: fundi.status === "APPROVED" ? offers : [], jobs, quotes, feePayment };
}

export type FundiPortal = NonNullable<Awaited<ReturnType<typeof getFundiPortal>>>;
export type FundiOffer = FundiPortal["offers"][number];
export type FundiJob = Omit<FundiPortal["jobs"][number], "payments">;
