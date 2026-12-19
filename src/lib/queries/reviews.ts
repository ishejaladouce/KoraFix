import { cacheLife, cacheTag } from "next/cache";
import { reviewerName } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

/** Only a customer with a finished job can leave a review, so every review is real */
const isReview = { status: "COMPLETED", rating: { not: null } } satisfies Prisma.JobWhereInput;

/** Names are shortened here, so a private name never reaches the browser */
async function findReviews(where: Prisma.JobWhereInput, take: number) {
  const [rows, total] = await Promise.all([
    prisma.job.findMany({
      where: { ...where, ...isReview },
      select: {
        id: true, kind: true, title: true, category: true, area: true, customerName: true,
        rating: true, review: true, reviewPrivate: true, reviewedAt: true, updatedAt: true,
        fundi: { select: { id: true, name: true } },
      },
      orderBy: [{ reviewedAt: { sort: "desc", nulls: "last" } }, { updatedAt: "desc" }],
      take,
    }),
    prisma.job.aggregate({ where: { ...where, ...isReview }, _avg: { rating: true }, _count: true }),
  ]);

  return {
    count: total._count,
    average: total._avg.rating ?? 0,
    reviews: rows.map((row) => ({
      id: row.id,
      rating: row.rating ?? 0,
      text: row.review,
      name: reviewerName(row.customerName, row.reviewPrivate),
      // Quote titles are written by the customer, so only show the type of work
      service: row.kind === "QUICK_FIX" ? row.title : row.category === "Other" || !row.category ? "Home repair" : row.category,
      area: row.area,
      date: row.reviewedAt ?? row.updatedAt,
      fundi: row.fundi,
    })),
  };
}

export type Review = Awaited<ReturnType<typeof findReviews>>["reviews"][number];

/** For the home page: the newest reviews with a few words */
export async function getLatestReviews() {
  "use cache";
  cacheTag("reviews");
  cacheLife("minutes");

  const [all, written] = await Promise.all([
    findReviews({}, 1),
    findReviews({ review: { not: null } }, 5),
  ]);
  return { average: all.average, count: all.count, reviews: written.count > 0 ? written.reviews : all.reviews };
}

/** Everything on a fundi's public page. No phone number here. */
export async function getFundiPublic(id: string) {
  "use cache";
  cacheTag("fundis", "reviews");
  cacheLife("minutes");

  const fundi = await prisma.fundiProfile.findFirst({
    where: { id, status: "APPROVED", verified: true, NOT: { user: { suspended: true } } },
    select: {
      id: true, name: true, skills: true, areas: true, experience: true, badges: true,
      workType: true, teamSize: true, cooperative: true, jobsDone: true,
    },
  });
  if (!fundi) return null;
  return { fundi, ...(await findReviews({ fundiId: id }, 30)) };
}

/** For the page with all fundis: the best rated and most experienced first */
export async function getFundis() {
  "use cache";
  cacheTag("fundis", "reviews");
  cacheLife("minutes");

  const [fundis, counts] = await Promise.all([
    prisma.fundiProfile.findMany({
      where: { status: "APPROVED", verified: true, NOT: { user: { suspended: true } } },
      select: { id: true, name: true, skills: true, areas: true, jobsDone: true },
      orderBy: [{ jobsDone: "desc" }, { name: "asc" }],
    }),
    prisma.job.groupBy({ by: ["fundiId"], where: isReview, _count: true, _avg: { rating: true } }),
  ]);
  // The stars come from the same reviews that people can read on the fundi's page
  const reviews = new Map(counts.map((row) => [row.fundiId, row]));
  return fundis
    .map((fundi) => {
      const own = reviews.get(fundi.id);
      return { ...fundi, rating: own?._avg.rating ?? 0, reviews: own?._count ?? 0 };
    })
    .sort((a, b) => b.rating - a.rating);
}

export type FundiCard = Awaited<ReturnType<typeof getFundis>>[number];

/** May this customer review this fundi? Only after a finished job, once per job. */
export async function getReviewChance(userId: string, fundiId: string) {
  const [self, job, reviewed] = await Promise.all([
    prisma.fundiProfile.count({ where: { id: fundiId, userId } }),
    prisma.job.findFirst({
      where: { customerId: userId, fundiId, status: "COMPLETED", rating: null },
      orderBy: { date: "desc" },
      select: { id: true },
    }),
    prisma.job.count({ where: { customerId: userId, fundiId, ...isReview } }),
  ]);
  return { isSelf: self > 0, jobId: job?.id, reviewed: reviewed > 0 };
}
