import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { phoneNumber } from "better-auth/plugins";
import { DEMO_ACCOUNTS } from "@/lib/demo";
import { prisma } from "@/lib/prisma";
import { sendSms, smsOn } from "@/lib/sms";
import { toRwandaPhone } from "@/lib/validation";

// Phone-only accounts get a placeholder email (same format as the seed)
const phoneEmail = (phone: string) =>
  `${phone.replace("+", "")}@phone.kofi.local`;

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),

  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "CUSTOMER",
        input: false, // users can never choose their own role
      },
      suspended: {
        type: "boolean",
        defaultValue: false,
        input: false, // only an admin changes this (src/lib/actions/users.ts)
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        // Everyone starts as a customer, except the owner's own number
        before: async (user) => {
          const { phoneNumber: phone } = user as { phoneNumber?: string | null };
          const owner = toRwandaPhone(process.env.ADMIN_PHONE ?? "");
          return { data: { ...user, role: owner && phone === owner ? "ADMIN" : "CUSTOMER", suspended: false } };
        },
      },
    },
    session: {
      create: {
        // The right code is not enough when an admin has suspended the account
        before: async (session) => {
          const user = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { suspended: true },
          });
          if (user?.suspended) {
            throw new APIError("FORBIDDEN", { code: "ACCOUNT_SUSPENDED", message: "This account is suspended." });
          }
        },
      },
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 30, // stay logged in for 30 days
    updateAge: 60 * 60 * 24, // refresh once a day
  },

  // Limits are counted per internet connection, and many people can share one
  // Wi-Fi. Every code still stops working after 3 wrong tries.
  rateLimit: {
    customRules: {
      "/get-session": false, // only reads who is logged in
      "/phone-number/*": { window: 60, max: 60 },
    },
  },

  plugins: [
    phoneNumber({
      otpLength: 6,
      expiresIn: 300, // code works for 5 minutes
      phoneNumberValidator: (phone) => /^\+2507[2389]\d{7}$/.test(phone),
      sendOTP: async ({ phoneNumber, code }) => {
        // Demo accounts open with one tap (src/lib/demo.ts): no text to their made-up numbers
        const demo = DEMO_ACCOUNTS.some((account) => account.phone === phoneNumber);
        if (!smsOn() || demo) {
          // No SMS account yet: the code is printed in the terminal (and in Vercel logs)
          console.log(`[KoFi] Login code for ${phoneNumber}: ${code}`);
          return;
        }
        const sent = await sendSms(phoneNumber, `Your KoFi code is ${code}. It works for 5 minutes. Never share it.`);
        if (!sent) throw new APIError("BAD_GATEWAY", { message: "We couldn't send the code." });
      },
      signUpOnVerification: {
        getTempEmail: phoneEmail,
        getTempName: (phone) => phone,
      },
    }),
    nextCookies(), // must stay last
  ],
});

export type Session = typeof auth.$Infer.Session;
