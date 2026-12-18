import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Page, PageHeader } from "@/components/ui/layout";

export const metadata: Metadata = {
  title: "Questions and answers",
  description: "How booking, payment, quotes and materials work on KoFi.",
};

const link = "font-medium text-ink underline underline-offset-4";

const groups: { id: string; title: string; items: { q: string; a: React.ReactNode }[] }[] = [
  {
    id: "booking",
    title: "Booking a repair",
    items: [
      {
        q: "How do I book a fundi?",
        a: (
          <>
            Choose a{" "}
            <Link href="/services" className={link}>
              fixed-price service
            </Link>
            , pick a day and time, and add your address. Verified fundis in your area see the job,
            and the first one who accepts it is yours. Follow everything in your account.
          </>
        ),
      },
      {
        q: "What if my job is not in the list?",
        a: (
          <>
            <Link href="/quote" className={link}>
              Ask for a free quote
            </Link>
            . Describe the work, and fundis send you their prices. You compare them and accept the
            one you like.
          </>
        ),
      },
      {
        q: "Can I cancel?",
        a: "Yes, for free, until a fundi accepts your job. Use the Cancel button in your account. After that, contact us and we will help.",
      },
      {
        q: "Are materials included in the price?",
        a: (
          <>
            No. The price is for the work. You can order paint, pipes, tiles and tools from{" "}
            <Link href="/materials" className={link}>
              our partner shops
            </Link>
            , with delivery.
          </>
        ),
      },
    ],
  },
  {
    id: "payment",
    title: "Payment and safety",
    items: [
      {
        q: "When do I pay?",
        a: "After a fundi accepts your job, or after you accept a quote. You pay with MTN MoMo or Airtel Money. Booking itself is free.",
      },
      {
        q: "How is my money protected?",
        a: "KoFi holds your payment while the fundi works. The money is only released to the fundi when you share your completion code.",
      },
      {
        q: "What is the completion code?",
        a: "Four digits that you find in your account when a fundi takes your job. Give them to the fundi only when you are happy with the work. Materials have their own delivery code for the shop.",
      },
      {
        q: "How do you check fundis?",
        a: "We look at every application, check the person's ID and skills, and only then approve them. After each job, the customer rates the work.",
      },
      {
        q: "Something is not right with the work. What now?",
        a: (
          <>
            Do not share your code yet, and{" "}
            <Link href="/contact" className={link}>
              contact us
            </Link>
            . We hold the money while we look for a solution with you and the fundi.
          </>
        ),
      },
    ],
  },
  {
    id: "work",
    title: "Fundis and shops",
    items: [
      {
        q: "How do I become a KoFi fundi?",
        a: (
          <>
            <Link href="/join" className={link}>
              Send your application
            </Link>
            . It takes about 2 minutes and is free. We call you to check your ID and skills. Once
            you are approved, log in with the same phone number to see jobs.
          </>
        ),
      },
      {
        q: "Can my shop sell on KoFi?",
        a: (
          <>
            Yes. Hardware shops in Kigali can{" "}
            <Link href="/partners" className={link}>
              apply as a partner
            </Link>
            . You add your own products and prices, and choose where you deliver and for how much.
          </>
        ),
      },
      {
        q: "When do fundis and shops get paid?",
        a: "The payment is released when the customer's code is entered: the completion code for a job, or the delivery code for an order.",
      },
    ],
  },
];

export default function HelpPage() {
  return (
    <Page>
      <PageHeader eyebrow="Help" title="Questions and answers">
        How KoFi works, in simple words.
      </PageHeader>
      <div className="mt-12 grid gap-10 lg:grid-cols-[14rem_1fr] lg:gap-16">
        <nav aria-label="Topics" className="hidden lg:block">
          <ul className="sticky top-24 grid gap-1">
            {groups.map((group) => (
              <li key={group.id}>
                <a
                  href={`#${group.id}`}
                  className="flex min-h-10 items-center rounded-full px-4 text-ink/75 transition hover:bg-cream hover:text-ink"
                >
                  {group.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="grid max-w-2xl gap-14">
          {groups.map((group) => (
            <section key={group.id} id={group.id}>
              <h2 className="text-2xl">{group.title}</h2>
              <div className="mt-4 divide-y divide-ink/10 border-y border-ink/10">
                {group.items.map((item) => (
                  <details key={item.q} className="group">
                    <summary className="flex min-h-16 list-none items-center justify-between gap-6 py-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
                      {item.q}
                      <Plus
                        className="h-5 w-5 shrink-0 text-ink/60 transition duration-300 group-open:rotate-45"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="pr-10 pb-6 leading-relaxed text-ink/75">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-beige p-7">
            <p className="text-lg font-medium">Still have a question?</p>
            <ButtonLink href="/contact">Contact us</ButtonLink>
          </div>
        </div>
      </div>
    </Page>
  );
}
