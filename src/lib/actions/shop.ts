"use server";

import { refresh, updateTag } from "next/cache";
import { mayTryCode, TOO_MANY_TRIES } from "@/lib/code-attempts";
import { payOutAfterCode } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { type ActionResult, isOneOf, PRODUCT_CATEGORIES, validPrice } from "@/lib/validation";

const NOT_ALLOWED: ActionResult = {
  ok: false,
  error: "Only approved partner shops can do this. Please log in again.",
};
const CHANGED: ActionResult = {
  ok: false,
  error: "This order has changed. Refresh the page to see the latest.",
};

const NO_PRODUCT: ActionResult = { ok: false, error: "We couldn't find this product." };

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

  const { count } = await prisma.materialOrder.updateMany({
    where: { id: order.id, status: "OUT_FOR_DELIVERY" },
    data: { status: "DELIVERED" },
  });
  if (count === 0) return CHANGED;
  await payOutAfterCode({ orderId: order.id });
  refresh();
  return { ok: true };
}

export async function setStock(productId: string, inStock: boolean): Promise<ActionResult> {
  const shop = await currentShop();
  if (!shop) return NOT_ALLOWED;
  const { count } = await prisma.product.updateMany({
    where: { id: String(productId), shopId: shop.id, archived: false },
    data: { inStock: inStock === true },
  });
  if (count === 0) return NO_PRODUCT;
  updateTag("catalog");
  return { ok: true };
}

export type ProductInput = {
  id?: string; // empty for a new product
  name: string;
  category: string;
  unit: string;
  price: number;
  inStock: boolean;
};

export async function saveProduct(input: ProductInput): Promise<ActionResult> {
  const shop = await currentShop();
  if (!shop) return NOT_ALLOWED;

  const name = String(input.name).trim().replace(/\s+/g, " ").slice(0, 80);
  if (name.length < 2) return { ok: false, error: "Enter the product name." };
  if (!isOneOf(PRODUCT_CATEGORIES, input.category)) {
    return { ok: false, error: "Choose a category." };
  }
  const unit = String(input.unit).trim().slice(0, 40);
  if (!unit) return { ok: false, error: "Enter the size or unit, like 25 kg bag." };
  if (!validPrice(input.price)) return { ok: false, error: "Enter a price from RWF 100 upwards." };

  const id = input.id ? String(input.id) : undefined;
  const same = await prisma.product.findFirst({
    where: {
      shopId: shop.id,
      archived: false,
      name: { equals: name, mode: "insensitive" },
      unit: { equals: unit, mode: "insensitive" },
      ...(id && { id: { not: id } }),
    },
  });
  if (same) return { ok: false, error: "You already have this product with the same size." };

  const data = { name, category: input.category, unit, price: input.price, inStock: input.inStock === true };
  if (id) {
    const { count } = await prisma.product.updateMany({
      where: { id, shopId: shop.id, archived: false },
      data,
    });
    if (count === 0) return NO_PRODUCT;
  } else {
    await prisma.product.create({ data: { ...data, shopId: shop.id } });
  }
  updateTag("catalog");
  return { ok: true };
}

/** Products that were ever ordered stay in old orders, but nobody can buy them again */
export async function deleteProduct(productId: string): Promise<ActionResult> {
  const shop = await currentShop();
  if (!shop) return NOT_ALLOWED;
  const mine = { id: String(productId), shopId: shop.id, archived: false };

  const { count } = await prisma.product.deleteMany({ where: { ...mine, orderItems: { none: {} } } });
  if (count === 0) {
    const kept = await prisma.product.updateMany({ where: mine, data: { archived: true, inStock: false } });
    if (kept.count === 0) return NO_PRODUCT;
  }
  updateTag("catalog");
  return { ok: true };
}
