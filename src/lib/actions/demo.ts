"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { DEMO_ACCOUNTS, demoLoginOn, type DemoRole } from "@/lib/demo";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/actions/bookings";

const NOT_READY = "The demo accounts are not ready yet. Run the demo data script first.";

/** Logs in to one of the four demo accounts, only while demo log-in is on (see src/lib/demo.ts) */
export async function demoLogin(role: DemoRole): Promise<ActionResult> {
  if (!demoLoginOn()) return { ok: false, error: "Demo log-in is off." };
  const account = DEMO_ACCOUNTS.find((item) => item.role === role);
  if (!account) return { ok: false, error: "Choose a demo account." };

  // Only the accounts made by the demo script, with the right role
  const user = await prisma.user.findUnique({
    where: { phoneNumber: account.phone },
    select: { role: true, suspended: true },
  });
  if (!user || user.role !== role || user.suspended) return { ok: false, error: NOT_READY };

  try {
    // The normal log-in, with the code read straight from the database instead of an SMS
    await auth.api.sendPhoneNumberOTP({ body: { phoneNumber: account.phone } });
    const saved = await prisma.verification.findFirst({
      where: { identifier: { in: [`phone-number-otp-${account.phone}`, account.phone] }, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    });
    const code = saved?.value.match(/^\d{6}/)?.[0];
    if (!code) return { ok: false, error: NOT_READY };
    await auth.api.verifyPhoneNumber({ body: { phoneNumber: account.phone, code }, headers: await headers() });
    return { ok: true };
  } catch (error) {
    console.error("[KoFi] Demo log-in failed:", role, error);
    return { ok: false, error: "We couldn't open the demo. Please try again." };
  }
}
