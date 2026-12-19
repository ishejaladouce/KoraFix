"use server";

import { refresh, updateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { type ActionResult, toRwandaPhone } from "@/lib/validation";

const NOT_ALLOWED: ActionResult = { ok: false, error: "Only KoFi staff can do this." };
const CHANGED: ActionResult = {
  ok: false,
  error: "This has already been changed. Refresh the page to see the latest.",
};

/** The person to change, or a reason why not. Nobody can lock out themselves or the owner. */
async function findPerson(id: string) {
  const me = await getCurrentUser();
  if (me?.role !== "ADMIN") return { refused: NOT_ALLOWED };
  const user = await prisma.user.findUnique({ where: { id: String(id) } });
  if (!user) return { refused: CHANGED };
  if (user.id === me.id) {
    return { refused: { ok: false, error: "You can't change your own account here." } satisfies ActionResult };
  }
  const owner = toRwandaPhone(process.env.ADMIN_PHONE ?? "");
  if (owner && user.phoneNumber === owner) {
    return { refused: { ok: false, error: "The owner's account can't be changed." } satisfies ActionResult };
  }
  return { user };
}

/** A suspended person is logged out everywhere at once and can't log in again */
export async function setSuspended(id: string, suspended: boolean): Promise<ActionResult> {
  const { user, refused } = await findPerson(id);
  if (!user) return refused;
  const stop = suspended === true;

  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { suspended: stop } }),
    ...(stop ? [prisma.session.deleteMany({ where: { userId: user.id } })] : []),
  ]);
  // Their public page, or their shop, disappears or comes back
  if (user.role === "FUNDI") updateTag("fundis");
  if (user.role === "SHOP") updateTag("catalog");
  refresh();
  return { ok: true };
}

/** Customers can become KoFi staff, and staff can become customers again */
export async function setStaff(id: string, staff: boolean): Promise<ActionResult> {
  const { user, refused } = await findPerson(id);
  if (!user) return refused;
  const [from, to] = staff === true ? (["CUSTOMER", "ADMIN"] as const) : (["ADMIN", "CUSTOMER"] as const);

  const { count } = await prisma.user.updateMany({
    where: { id: user.id, role: from, suspended: false },
    data: { role: to },
  });
  refresh();
  return count ? { ok: true } : CHANGED;
}
