import { prisma } from "@/lib/prisma";

export async function getShopPortal(ownerId: string) {
  const shop = await prisma.shop.findUnique({
    where: { ownerId },
    include: { products: { where: { archived: false }, orderBy: [{ category: "asc" }, { name: "asc" }] } },
  });
  if (!shop) return null;

  const orders = await prisma.materialOrder.findMany({
    where: { shopId: shop.id },
    // The delivery code is never sent to the shop
    select: {
      id: true, status: true, customerName: true, area: true, address: true,
      deliveryDate: true, deliverySlot: true, deliveryFee: true, createdAt: true,
      customer: { select: { phoneNumber: true } },
      items: {
        select: { id: true, quantity: true, price: true, product: { select: { name: true, unit: true } } },
      },
      payments: { select: { status: true, amount: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return { shop, orders };
}

export type ShopPortal = NonNullable<Awaited<ReturnType<typeof getShopPortal>>>;
export type ShopOrder = ShopPortal["orders"][number];
export type ShopProduct = ShopPortal["shop"]["products"][number];
