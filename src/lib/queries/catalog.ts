import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

/** Approved shops and everything they sell */
export async function getCatalog() {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  return prisma.shop.findMany({
    where: { status: "APPROVED", verified: true, NOT: { owner: { suspended: true } }, products: { some: { archived: false } } },
    select: {
      id: true, name: true, location: true, deliversTo: true, deliveryFee: true, deliveryTime: true,
      products: {
        where: { archived: false },
        select: { id: true, name: true, category: true, unit: true, price: true, inStock: true },
        orderBy: [{ inStock: "desc" }, { category: "asc" }, { name: "asc" }],
      },
    },
    orderBy: { createdAt: "asc" },
  });
}

export type CatalogShop = Awaited<ReturnType<typeof getCatalog>>[number];
