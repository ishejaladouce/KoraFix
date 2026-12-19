"use server";

import { updateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { type ActionResult, QUOTE_CATEGORIES, isOneOf, validPrice } from "@/lib/validation";

const NOT_ALLOWED: ActionResult = { ok: false, error: "Only KoFi staff can do this." };
const GONE: ActionResult = { ok: false, error: "We couldn't find this service. Refresh the page." };

const isAdmin = async () => (await getCurrentUser())?.role === "ADMIN";

export type ServiceInput = {
  id?: string; // empty for a new service
  title: string;
  category: string;
  description: string;
  price: number;
  duration: string;
};

/** "Fix a leaking tap" -> "fix-a-leaking-tap", or "…-2" when that link is taken */
async function freeSlug(title: string) {
  const base =
    title
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "service";
  const taken = new Set(
    (
      await prisma.service.findMany({ where: { slug: { startsWith: base } }, select: { slug: true } })
    ).map((row) => row.slug),
  );
  let slug = base;
  for (let number = 2; taken.has(slug); number++) slug = `${base}-${number}`;
  return slug;
}

export async function saveService(input: ServiceInput): Promise<ActionResult> {
  if (!(await isAdmin())) return NOT_ALLOWED;

  const title = String(input.title).trim().replace(/\s+/g, " ");
  if (title.length < 3 || title.length > 60) {
    return { ok: false, error: "Give the service a title of 3 to 60 letters." };
  }
  if (!isOneOf(QUOTE_CATEGORIES, input.category)) return { ok: false, error: "Choose a category." };
  const description = String(input.description).trim();
  if (description.length < 10 || description.length > 200) {
    return { ok: false, error: "Describe the service in 10 to 200 letters." };
  }
  if (!validPrice(input.price)) return { ok: false, error: "Enter a price from RWF 100 upwards." };
  const duration = String(input.duration).trim();
  if (duration.length < 2 || duration.length > 40) {
    return { ok: false, error: "Say how long it takes, like 1–2 hours." };
  }

  const id = input.id ? String(input.id) : undefined;
  const same = await prisma.service.findFirst({
    where: { title: { equals: title, mode: "insensitive" }, ...(id && { id: { not: id } }) },
  });
  if (same) return { ok: false, error: "There is already a service with this title." };

  const data = { title, category: input.category, description, price: input.price, duration };
  if (id) {
    // The link stays the same, so shared links keep working
    const { count } = await prisma.service.updateMany({ where: { id }, data });
    if (count === 0) return GONE;
  } else {
    await prisma.service.create({ data: { ...data, slug: await freeSlug(title) } });
  }
  updateTag("services");
  return { ok: true };
}

/** Hidden services can't be booked. Jobs that were already booked continue. */
export async function setServiceActive(id: string, active: boolean): Promise<ActionResult> {
  if (!(await isAdmin())) return NOT_ALLOWED;
  const { count } = await prisma.service.updateMany({
    where: { id: String(id) },
    data: { active: active === true },
  });
  if (count === 0) return GONE;
  updateTag("services");
  return { ok: true };
}
