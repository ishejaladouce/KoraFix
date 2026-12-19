"use server";

import { randomInt } from "node:crypto";
import { startCharge } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { hasRealName } from "@/lib/format";
import { checkPayPhone, isArea, isSlot, parseFutureDate } from "@/lib/validation";

export type OrderInput = {
  shopId: string;
  items: { productId: string; quantity: number }[];
  area: string;
  address: string;
  date: string;
  slot: string;
  method: string;
  payPhone: string;
  name?: string;
};

export type OrderResult = { ok: true; orderId: string } | { ok: false; error: string };

export async function createOrder(input: OrderInput): Promise<OrderResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Please log in to order." };

  // Items: whole numbers, one line per product
  const quantities = new Map<string, number>();
  for (const item of input.items.slice(0, 50)) {
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return { ok: false, error: "Choose between 1 and 99 of each item." };
    }
    quantities.set(String(item.productId), quantity);
  }
  if (quantities.size === 0) return { ok: false, error: "Add at least one item." };

  if (!isArea(input.area)) return { ok: false, error: "Choose your delivery area." };
  const address = input.address.trim().slice(0, 200);
  if (address.length < 5) {
    return { ok: false, error: "Add your street or house details so the driver can find you." };
  }
  const deliveryDate = parseFutureDate(input.date);
  if (!deliveryDate) return { ok: false, error: "Choose today or a later date." };
  if (!isSlot(input.slot)) return { ok: false, error: "Choose a time of day." };
  const pay = checkPayPhone(input.method, input.payPhone);
  if (!pay.ok) return pay;

  let name = user.name;
  if (!hasRealName(name)) {
    name = input.name?.trim().slice(0, 60) ?? "";
    if (name.length < 2) return { ok: false, error: "Tell us your name." };
  }

  const shop = await prisma.shop.findFirst({
    where: { id: String(input.shopId), status: "APPROVED", verified: true, NOT: { owner: { suspended: true } } },
    include: { products: { where: { id: { in: [...quantities.keys()] }, archived: false } } },
  });
  if (!shop) return { ok: false, error: "This shop is not available right now." };
  if (!shop.deliversTo.includes(input.area)) {
    return { ok: false, error: `${shop.name} does not deliver to ${input.area}.` };
  }
  if (shop.products.length !== quantities.size) {
    return { ok: false, error: "An item is no longer sold. Please check your order." };
  }
  const soldOut = shop.products.find((product) => !product.inStock);
  if (soldOut) {
    return { ok: false, error: `${soldOut.name} just went out of stock. Please remove it.` };
  }

  // Prices always come from the database, never from the browser
  const items = shop.products.map((product) => ({
    productId: product.id,
    quantity: quantities.get(product.id)!,
    price: product.price,
  }));
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // One write, so the order, its items and its payment are saved together
  const order = await prisma.materialOrder.create({
    data: {
      customerId: user.id,
      customerName: name,
      shopId: shop.id,
      area: input.area,
      address,
      deliveryDate,
      deliverySlot: input.slot,
      deliveryFee: shop.deliveryFee,
      deliveryCode: String(randomInt(1000, 10000)),
      items: { create: items },
      payments: {
        create: {
          kind: "MATERIALS",
          userId: user.id,
          amount: subtotal + shop.deliveryFee,
          method: pay.method,
          phone: pay.phone,
        },
      },
    },
    select: { id: true, payments: { select: { id: true } } },
  });
  // The order is safe even if this fails: the customer can press Pay on the order page
  await startCharge(order.payments[0].id, { method: pay.method, phone: pay.phone }).catch((error) =>
    console.error("[KoFi] Could not ask for the payment:", order.id, error),
  );

  if (name !== user.name) {
    await prisma.user.update({ where: { id: user.id }, data: { name } });
  }

  return { ok: true, orderId: order.id };
}
