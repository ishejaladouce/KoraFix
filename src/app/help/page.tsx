import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Dots, Page, PageHeader } from "@/components/ui/layout";

export const metadata: Metadata = {
  title: "Questions and answers",
  description: "How booking, payment, quotes and materials work on KoFi.",
};

const link = "font-medium text-fg underline underline-offset-4";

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
        q: "Are the reviews real?",
        a: "Yes. Only a customer whose job is finished can write one. You can keep your name private if you like.",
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
      <div className="mt-16 md:mt-24">
        {groups.map((group, index) => (
          <section
            key={group.id}
            id={group.id}
            className="grid gap-x-16 gap-y-6 border-t border-fg/15 py-12 lg:grid-cols-[1fr_2fr] lg:py-16"
          >
            <div className="lg:sticky lg:top-28 lg:self-start">
              <span aria-hidden="true" className="text-sm text-muted tabular-nums">
                0{index + 1}
              </span>
              <h2 className="mt-3 text-3xl md:text-4xl">{group.title}</h2>
            </div>
            <div className="divide-y divide-fg/12">
              {group.items.map((item) => (
                <details key={item.q} className="group">
                  <summary className="flex min-h-18 list-none items-center justify-between gap-6 py-5 text-xl font-medium transition group-open:pb-3 hover:text-fg/75 [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-fg/20 transition duration-300 group-open:rotate-45 group-open:bg-fg group-open:text-bg">
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </summary>
                  <p className="max-w-2xl animate-pop pr-12 pb-7 text-lg leading-relaxed text-fg/75">{item.a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
        <div className="theme-light relative isolate flex flex-wrap items-center justify-between gap-6 overflow-hidden rounded-3xl p-8 sm:p-12">
          <Dots />
          <p className="font-heading text-3xl font-medium tracking-tight sm:text-5xl">Still have a question?</p>
          <ButtonLink href="/contact" size="lg">
            Contact us
          </ButtonLink>
        </div>
      </div>
    </Page>
  );
}
