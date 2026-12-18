import type { Metadata } from "next";
import Link from "next/link";
import { TextPage } from "@/components/text-page";

export const metadata: Metadata = {
  title: "Terms",
  description: "The simple rules for customers, fundis and shops on KoFi.",
};

export default function TermsPage() {
  return (
    <TextPage
      eyebrow="Terms"
      title="The rules, in plain words"
      intro="By using KoFi, you agree to these rules."
      sections={[
        {
          title: "What KoFi does",
          body: [
            "KoFi connects customers with fundis and hardware shops in Kigali.",
            "Fundis and shops are independent. They are responsible for their own work and products.",
            "We check fundis and shops before we approve them, and we can remove anyone who breaks these rules.",
          ],
        },
        {
          title: "For customers",
          body: [
            "Give a correct address and phone number, and be there at the time you chose.",
            "The price of a quick fix covers the work that is described. Extra work needs a new agreement.",
            "You can cancel for free until a fundi accepts your job.",
            "Share your completion or delivery code only when you are satisfied. Sharing the code confirms the work or delivery and releases the payment.",
          ],
        },
        {
          title: "For fundis and shops",
          body: [
            "Only accept jobs and orders that you can complete.",
            "Keep to the agreed price. Do not ask the customer to pay outside KoFi.",
            "Use the customer's phone number and address only for that job or order.",
          ],
        },
        {
          title: "Payments and problems",
          body: [
            "Customers pay with MTN MoMo or Airtel Money. KoFi holds the money until the code confirms the job or delivery.",
            <>
              If something goes wrong, do not share your code, and{" "}
              <Link href="/contact" className="font-medium text-ink underline underline-offset-4">
                contact us
              </Link>
              . We look at both sides before we release or return the money.
            </>,
          ],
        },
      ]}
    />
  );
}
