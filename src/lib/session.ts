import { cache } from "react";
import { headers } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getApplication } from "@/lib/applications";
import { auth } from "@/lib/auth";
import { hasRealName } from "@/lib/format";
import type { Role } from "@/lib/roles";

export type CurrentUser = {
  id: string;
  name: string;
  phone: string;
  role: Role;
};

/** The logged-in person, or null. Suspended people count as logged out. Read once per request. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  await connection(); // wait for a real visitor: the log-in check reads the time
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || session.user.suspended) return null;
  const { id, name, role, phoneNumber } = session.user;
  return { id, name, phone: phoneNumber ?? "", role: (role ?? "CUSTOMER") as Role };
});

/**
 * For pages: send visitors to log in first, then back to `next`.
 * New people tell us their name once, before anything else.
 */
export async function requireUser(next: string, { nameNeeded = true } = {}): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (nameNeeded && !hasRealName(user.name)) redirect(`/welcome?next=${encodeURIComponent(next)}`);
  return user;
}

/** For pages: only these roles may continue. */
export async function requireRole(next: string, ...roles: Role[]): Promise<CurrentUser> {
  const user = await requireUser(next);
  if (!roles.includes(user.role)) redirect((await getApplication(user)) ? "/application" : "/no-access");
  return user;
}
