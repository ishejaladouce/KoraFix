import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

/*
  Cached for a minute. Admin changes show at once (updateTag), and changes made
  from another computer or a script show after a short wait.
*/
export async function getServices() {
  "use cache";
  cacheTag("services");
  cacheLife("minutes");

  return prisma.service.findMany({
    where: { active: true },
    orderBy: [{ category: "asc" }, { price: "asc" }],
  });
}

export async function getServiceBySlug(slug: string) {
  "use cache";
  cacheTag("services");
  cacheLife("minutes");

  return prisma.service.findUnique({ where: { slug } });
}