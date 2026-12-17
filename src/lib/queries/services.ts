import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

// Services rarely change, so we keep them in cache for a few hours
export async function getServices() {
  "use cache";
  cacheTag("services");
  cacheLife("hours");

  return prisma.service.findMany({
    where: { active: true },
    orderBy: [{ category: "asc" }, { price: "asc" }],
  });
}

export async function getServiceBySlug(slug: string) {
  "use cache";
  cacheTag("services");
  cacheLife("hours");

  return prisma.service.findUnique({ where: { slug } });
}