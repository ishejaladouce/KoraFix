import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

/** Approved shops and everything they sell */
export async function getCatalog() {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  return prisma.shop.findMany({
    where: { status: "APPROVED", verified: true, products: { some: {} } },
    select: {
      id: true, name: true, location: true, deliversTo: true, deliveryFee: true, deliveryTime: true,
      products: {
        select: { id: true, name: true, category: true, unit: true, price: true, inStock: true },
        orderBy: [{ inStock: "desc" }, { category: "asc" }, { name: "asc" }],
      },
    },
    orderBy: { createdAt: "asc" },
  });
}

export type CatalogShop = Awaited<ReturnType<typeof getCatalog>>[number];

/** The best-rated verified fundis, for the home page */
export async function getTopFundis() {
  "use cache";
  cacheTag("fundis");
  cacheLife("hours");

  return prisma.fundiProfile.findMany({
    where: { status: "APPROVED", verified: true, jobsDone: { gt: 0 } },
    select: {
      id: true, name: true, skills: true, areas: true, rating: true, jobsDone: true,
      workType: true, teamSize: true,
    },
    orderBy: [{ rating: "desc" }, { jobsDone: "desc" }],
    take: 3,
  });
}
