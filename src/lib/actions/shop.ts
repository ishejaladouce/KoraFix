"use server";

import { refresh, updateTag } from "next/cache";
import { mayTryCode, TOO_MANY_TRIES } from "@/lib/code-attempts";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { type ActionResult, isOneOf, PRODUCT_CATEGORIES } from "@/lib/validation";

const NOT_ALLOWED: ActionResult = {
  ok: false,
  error: "Only approved partner shops can do this. Please log in again.",
};
const CHANGED: ActionResult = {
  ok: false,
  error: "This order has changed. Refresh the page to see the latest.",
};

async function currentShop() {
  const user = await getCurrentUser();
  if (!user || user.role !== "SHOP") return null;
  return prisma.shop.findFirst({
    where: { ownerId: user.id, status: "APPROVED", verified: true },
  });
}

/** Each step is only allowed from the step before it */
const STEPS = {
  confirm: { from: ["PLACED"], to: "CONFIRMED" },
  send: { from: ["CONFIRMED"], to: "OUT_FOR_DELIVERY" },
  reject: { from: ["PLACED", "CONFIRMED"], to: "REJECTED" },
} as const;

export type OrderStep = keyof typeof STEPS;

export async function moveOrder(orderId: string, step: OrderStep): Promise<ActionResult> {
  const shop = await currentShop();
  if (!shop) return NOT_ALLOWED;
  const move = Object.hasOwn(STEPS, step) ? STEPS[step] : null;
  if (!move) return CHANGED;

  const { count } = await prisma.materialOrder.updateMany({
    where: { id: String(orderId), shopId: shop.id, status: { in: [...move.from] } },
    data: { status: move.to },
  });
  refresh();
  return count ? { ok: true } : CHANGED;
}

/** The customer's code proves the delivery. Then the held money is released. */
export async function deliverOrder(orderId: string, code: string): Promise<ActionResult> {
  const shop = await currentShop();
  if (!shop) return NOT_ALLOWED;
  if (!/^\d{4}$/.test(code)) return { ok: false, error: "Enter the customer's 4-digit code." };

  const order = await prisma.materialOrder.findFirst({
    where: { id: String(orderId), shopId: shop.id, status: "OUT_FOR_DELIVERY" },
  });
  if (!order) return CHANGED;
  if (!(await mayTryCode(`order-${order.id}`))) return { ok: false, error: TOO_MANY_TRIES };
  if (code !== order.deliveryCode) {
    return { ok: false, error: "That code is not right. Ask the customer to check their order page." };
  }

  await prisma.$transaction(async (tx) => {
    const { count } = await tx.materialOrder.updateMany({
      where: { id: order.id, status: "OUT_FOR_DELIVERY" },
      data: { status: "DELIVERED" },
    });
    if (count === 0) return;
    await tx.payment.updateMany({
      where: { orderId: order.id, status: "HELD" },
      data: { status: "RELEASED" },
    });
  });
  refresh();
  return { ok: true };
}

export async function setStock(productId: string, inStock: boolean): Promise<ActionResult> {
  const shop = await currentShop();
  if (!shop) return NOT_ALLOWED;
  const { count } = await prisma.product.updateMany({
    where: { id: String(productId), shopId: shop.id },
    data: { inStock: inStock === true },
  });
  if (count === 0) return { ok: false, error: "We couldn't find this product." };
  updateTag("catalog");
  return { ok: true };
}

const validPrice = (value: number) =>
  Number.isInteger(value) && value >= 100 && value <= 10_000_000;

export async function setPrice(productId: string, price: number): Promise<ActionResult> {
  const shop = await currentShop();
  if (!shop) return NOT_ALLOWED;
  if (!validPrice(price)) return { ok: false, error: "Enter a price from RWF 100 upwards." };
  const { count } = await prisma.product.updateMany({
    where: { id: String(productId), shopId: shop.id },
    data: { price },
  });
  if (count === 0) return { ok: false, error: "We couldn't find this product." };
  updateTag("catalog");
  return { ok: true };
}

export type ProductInput = { name: string; category: string; unit: string; price: number };

export async function addProduct(input: ProductInput): Promise<ActionResult> {
  const shop = await currentShop();
  if (!shop) return NOT_ALLOWED;

  const name = input.name.trim().slice(0, 80);
  if (name.length < 2) return { ok: false, error: "Enter the product name." };
  if (!isOneOf(PRODUCT_CATEGORIES, input.category)) {
    return { ok: false, error: "Choose a category." };
  }
  const unit = input.unit.trim().slice(0, 40);
  if (!unit) return { ok: false, error: "Enter the size or unit, like 25 kg bag." };
  if (!validPrice(input.price)) return { ok: false, error: "Enter a price from RWF 100 upwards." };

  const same = await prisma.product.findFirst({
    where: { shopId: shop.id, name: { equals: name, mode: "insensitive" }, unit },
  });
  if (same) return { ok: false, error: "You already have this product with the same size." };

  await prisma.product.create({
    data: { shopId: shop.id, name, category: input.category, unit, price: input.price },
  });
  updateTag("catalog");
  return { ok: true };
}
