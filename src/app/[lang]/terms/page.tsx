import type { Metadata } from "next";
import Link from "next/link";
import { TextPage } from "@/components/text-page";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Terms"),
    description: t("The simple rules for customers, fundis and shops on KoFi."),
  };
}

export default async function TermsPage() {
  const t = await getT();
  return (
    <TextPage
      eyebrow={t("Terms")}
      title={t("The rules, in plain words")}
      intro={t("By using KoFi, you agree to these rules.")}
      sections={[
        {
          title: t("What KoFi does"),
          body: [
            t("KoFi connects customers with fundis and hardware shops in Kigali."),
            t("Fundis and shops are independent. They are responsible for their own work and products."),
            t("We check fundis and shops before we approve them, and we can remove anyone who breaks these rules."),
          ],
        },
        {
          title: t("For customers"),
          body: [
            t("Give a correct address and phone number, and be there at the time you chose."),
            t("The price of a quick fix covers the work that is described. Extra work needs a new agreement."),
            t("You can cancel for free until a fundi accepts your job."),
            t("Share your completion or delivery code only when you are satisfied. Sharing the code confirms the work or delivery and releases the payment."),
          ],
        },
        {
          title: t("For fundis and shops"),
          body: [
            t("Only accept jobs and orders that you can complete."),
            t("Keep to the agreed price. Do not ask the customer to pay outside KoFi."),
            t("Use the customer's phone number and address only for that job or order."),
          ],
        },
        {
          title: t("Payments and problems"),
          body: [
            t("Customers pay with MTN MoMo or Airtel Money. KoFi holds the money until the code confirms the job or delivery."),
            <>
              {t("If something goes wrong, do not share your code, and")}{" "}
              <Link href="/contact" className="font-medium text-fg underline underline-offset-4">
                {t("contact us")}
              </Link>
              {t(". We look at both sides before we release or return the money.")}
            </>,
          ],
        },
      ]}
    />
  );
}
