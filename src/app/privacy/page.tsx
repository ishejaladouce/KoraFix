import type { Metadata } from "next";
import Link from "next/link";
import { TextPage } from "@/components/text-page";
import { EMAIL } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What KoFi knows about you, why, and who sees it.",
};

export default function PrivacyPage() {
  return (
    <TextPage
      eyebrow="Privacy"
      title="Your information, handled with care"
      intro="What we keep, why we need it, and who can see it."
      sections={[
        {
          title: "What we keep",
          body: [
            "Your phone number and name, so you can log in and we know who you are.",
            "The address, date and notes of your jobs and orders.",
            "The number you pay with, and the amount and status of each payment. We never ask for your MoMo or Airtel Money PIN.",
            "Ratings and reviews that you write.",
            "For fundis and shops: the details in your application, such as skills, areas and shop address.",
          ],
        },
        {
          title: "Who sees it",
          body: [
            "Fundis who are looking for jobs see your area and the work, but not your full address.",
            "Only the fundi who takes your job sees your name, phone number and address.",
            "Only the shop that you order from sees your delivery details.",
            "Reviews are public. They show your first name, the repair and your area, or “A KoFi customer” if you keep your name private.",
            "Verified fundis have a public page with their short name, skills, areas and reviews. It never shows their phone number.",
            "KoFi staff can see bookings, orders and payments, to help you and solve problems.",
            "We do not sell your information.",
          ],
        },
        {
          title: "Cookies and statistics",
          body: [
            "One cookie keeps you logged in.",
            "Your cart is saved on your own device until you order.",
            "Your language and your choice of dark or light are also saved on your own device.",
            "We count page visits with Vercel Analytics, which does not use cookies.",
          ],
        },
        {
          title: "Your choices",
          body: [
            "You can change your name in your account.",
            <>
              To see, correct or delete your information, write to{" "}
              <a href={`mailto:${EMAIL}`} className="font-medium text-fg underline underline-offset-4">
                {EMAIL}
              </a>{" "}
              or use our{" "}
              <Link href="/contact" className="font-medium text-fg underline underline-offset-4">
                contact page
              </Link>
              . We may need to keep payment records if the law asks for it.
            </>,
          ],
        },
      ]}
    />
  );
}
