"use server";

import { prisma } from "@/lib/prisma";
import { smsOn } from "@/lib/sms";
import { toRwandaPhone } from "@/lib/validation";

/*
  Until KoFi can send SMS, a new person has no way to receive their code.
  For testing and for the presentation, the code of a BRAND-NEW number can be shown
  on the sign-up page. It is never shown for a number that already has an account,
  a fundi or shop application, or for the admin, so nobody can enter someone's account.

  On the laptop this is on. On the live site it is off, unless SHOW_SIGNUP_CODE=true.
  Remove that setting before real customers use KoFi. Once SMS works (src/lib/sms.ts), it is off by itself.
*/
const enabled = () =>
  !smsOn() && (process.env.NODE_ENV !== "production" || process.env.SHOW_SIGNUP_CODE === "true");

export async function getSignUpCode(input: string): Promise<string | null> {
  const phone = toRwandaPhone(String(input));
  if (!enabled() || !phone || phone === toRwandaPhone(process.env.ADMIN_PHONE ?? "")) return null;

  const known = await Promise.all([
    prisma.user.count({ where: { phoneNumber: phone } }),
    prisma.fundiProfile.count({ where: { phone } }),
    prisma.shop.count({ where: { phone } }),
  ]);
  if (known.some((count) => count > 0)) return null;

  const saved = await prisma.verification.findFirst({
    where: { identifier: { in: [`phone-number-otp-${phone}`, phone] }, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  return saved?.value.match(/^\d{6}/)?.[0] ?? null; // saved as "123456:0"
}
