import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { phoneNumber } from "better-auth/plugins";
import { prisma } from "@/lib/prisma";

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
      sendOTP: ({ phoneNumber, code }) => {
        // TODO: send by SMS with Africa's Talking.
        // For now the code is printed in the terminal (and in Vercel logs).
        console.log(`[KoFi] Login code for ${phoneNumber}: ${code}`);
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
