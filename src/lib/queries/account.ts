import { prisma } from "@/lib/prisma";
import type { CurrentUser } from "@/lib/session";

/** Everything a customer sees in their account */
export async function getAccount(user: CurrentUser) {
  const [jobs, orders, fundiApplication, shopApplication] = await Promise.all([
    prisma.job.findMany({
      where: { customerId: user.id },
      include: {
        fundi: { select: { name: true, phone: true, rating: true, jobsDone: true } },
        quotes: {
          include: {
            fundi: {
              select: {
                name: true, rating: true, jobsDone: true, verified: true,
                workType: true, teamSize: true, badges: true,
              },
            },
          },
          orderBy: { amount: "asc" },
        },
        payments: { orderBy: { createdAt: "desc" }, take: 1, include: { transfers: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.materialOrder.findMany({
      where: { customerId: user.id },
      include: {
        shop: { select: { name: true } },
        items: { select: { quantity: true, price: true } },
        payments: { orderBy: { createdAt: "desc" }, take: 1, include: { transfers: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    user.phone
      ? prisma.fundiProfile.findUnique({ where: { phone: user.phone }, select: { status: true } })
      : null,
    user.phone
      ? prisma.shop.findUnique({ where: { phone: user.phone }, select: { status: true } })
      : null,
  ]);

  return { jobs, orders, fundiApplication, shopApplication };
}

export type AccountJob = Awaited<ReturnType<typeof getAccount>>["jobs"][number];
export type AccountOrder = Awaited<ReturnType<typeof getAccount>>["orders"][number];

/** One order, only for the customer who placed it (or KoFi staff) */
export async function getOrder(id: string, user: CurrentUser) {
  return prisma.materialOrder.findFirst({
    where: { id, ...(user.role === "ADMIN" ? {} : { customerId: user.id }) },
    include: {
      shop: { select: { name: true, phone: true, location: true } },
      items: { include: { product: { select: { name: true, unit: true } } } },
      payments: { orderBy: { createdAt: "desc" }, take: 1, include: { transfers: true } },
    },
  });
}

/** Fundis write a list of materials in their quote (saved as JSON) */
export function readMaterials(value: unknown): { name: string; quantity: string }[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((row) =>
    row && typeof row.name === "string"
      ? [{ name: row.name, quantity: typeof row.quantity === "string" ? row.quantity : "" }]
      : [],
  );
}
