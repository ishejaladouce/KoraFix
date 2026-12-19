import type { Metadata } from "next";
import Link from "next/link";
import { TextPage } from "@/components/text-page";
import { EMAIL } from "@/lib/contact";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Privacy"),
    description: t("What KoFi knows about you, why, and who sees it."),
  };
}

export default async function PrivacyPage() {
  const t = await getT();
  return (
    <TextPage
      eyebrow={t("Privacy")}
      title={t("Your information, handled with care")}
      intro={t("What we keep, why we need it, and who can see it.")}
      sections={[
        {
          title: t("What we keep"),
          body: [
            t("Your phone number and name, so you can log in and we know who you are."),
            t("The address, date and notes of your jobs and orders."),
            t("The number you pay with, and the amount and status of each payment. We never ask for your MoMo or Airtel Money PIN."),
            t("Ratings and reviews that you write."),
            t("For fundis and shops: the details in your application, such as skills, areas and shop address."),
          ],
        },
        {
          title: t("Who sees it"),
          body: [
            t("Fundis who are looking for jobs see your area and the work, but not your full address."),
            t("Only the fundi who takes your job sees your name, phone number and address."),
            t("Only the shop that you order from sees your delivery details."),
            t("Reviews are public. They show your first name, the repair and your area, or “A KoFi customer” if you keep your name private."),
            t("Verified fundis have a public page with their short name, skills, areas and reviews. It never shows their phone number."),
            t("KoFi staff can see bookings, orders and payments, to help you and solve problems."),
            t("We do not sell your information."),
          ],
        },
        {
          title: t("Cookies and statistics"),
          body: [
            t("One cookie keeps you logged in."),
            t("Your cart is saved on your own device until you order."),
            t("Your language and your choice of dark or light are also saved on your own device."),
            t("We count page visits with Vercel Analytics, which does not use cookies."),
          ],
        },
        {
          title: t("Your choices"),
          body: [
            t("You can change your name in your account."),
            <>
              {t("To see, correct or delete your information, write to")}{" "}
              <a href={`mailto:${EMAIL}`} className="font-medium text-fg underline underline-offset-4">
                {EMAIL}
              </a>{" "}{t("or use our")}{" "}
              <Link href="/contact" className="font-medium text-fg underline underline-offset-4">
                {t("contact page")}
              </Link>
              {t(". We may need to keep payment records if the law asks for it.")}
            </>,
          ],
        },
      ]}
    />
  );
}
