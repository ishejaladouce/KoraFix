import { prisma } from "@/lib/prisma";
import { HOME_FOR_ROLE, type Role } from "@/lib/roles";

type Person = { role: Role; phone: string };
export type OpenApplication = { kind: "fundi" | "shop"; status: "PENDING" | "REJECTED"; name: string };

/**
 * A customer who applied as a fundi or shop and is not approved (yet).
 * After approval the account has another role, so this returns null.
 */
export async function getApplication({ role, phone }: Person): Promise<OpenApplication | null> {
  if (role !== "CUSTOMER" || !phone) return null;
  const [fundi, shop] = await Promise.all([
    prisma.fundiProfile.findUnique({ where: { phone }, select: { status: true, name: true } }),
    prisma.shop.findUnique({ where: { phone }, select: { status: true, ownerName: true } }),
  ]);
  const all = [
    { kind: "fundi" as const, status: fundi?.status, name: fundi?.name },
    { kind: "shop" as const, status: shop?.status, name: shop?.ownerName },
  ];
  // One that is still waiting matters more than one that was refused
  const found = all.find((item) => item.status === "PENDING") ?? all.find((item) => item.status === "REJECTED");
  return (found as OpenApplication | undefined) ?? null;
}

/** The first page after logging in */
export const homeFor = async (person: Person) =>
  (await getApplication(person)) ? "/application" : HOME_FOR_ROLE[person.role];
