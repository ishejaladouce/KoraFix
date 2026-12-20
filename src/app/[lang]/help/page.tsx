import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Dots, Page, PageHeader } from "@/components/ui/layout";
import type { T } from "@/i18n/create-t";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Questions and answers"),
    description: t("How booking, payment, quotes and materials work on KoFi."),
  };
}

type Item = { q: string; a: string; link?: { href: string; text: string } };

const groupsOf = (t: T): { id: string; title: string; items: Item[] }[] => [
  {
    id: "booking",
    title: t("Booking a repair"),
    items: [
      {
        q: t("How do I book a fundi?"),
        a: t("Choose a service, pick a day and time, and add your address. Verified fundis in your area see the job, and the first one who accepts it is yours. Follow everything in your account."),
        link: { href: "/services", text: t("See fixed prices") },
      },
      {
        q: t("What if my job is not in the list?"),
        a: t("Describe the work, and fundis send you their prices. You compare them and accept the one you like."),
        link: { href: "/quote", text: t("Get a free quote") },
      },
      {
        q: t("Can I cancel?"),
        a: t("Yes, for free, until a fundi accepts your job. Use the Cancel button in your account. After that, contact us and we will help."),
      },
      {
        q: t("Are materials included in the price?"),
        a: t("No. The price is for the work. You can order paint, pipes, tiles and tools from our partner shops, with delivery."),
        link: { href: "/materials", text: t("See materials") },
      },
    ],
  },
  {
    id: "payment",
    title: t("Payment and safety"),
    items: [
      {
        q: t("When do I pay?"),
        a: t("After a fundi accepts your job, or after you accept a quote. You pay with MTN MoMo or Airtel Money. Booking itself is free."),
      },
      {
        q: t("How is my money protected?"),
        a: t("KoFi holds your payment while the fundi works. The money is only released to the fundi when you share your completion code."),
      },
      {
        q: t("What is the completion code?"),
        a: t("Four digits that you find in your account when a fundi takes your job. Give them to the fundi only when you are happy with the work. Materials have their own delivery code for the shop."),
      },
      {
        q: t("How do you check fundis?"),
        a: t("We look at every application, check the person's ID and skills, and only then approve them. After each job, the customer rates the work."),
      },
      {
        q: t("Are the reviews real?"),
        a: t("Yes. Only a customer whose job is finished can write one. You can keep your name private if you like."),
      },
      {
        q: t("Something is not right with the work. What now?"),
        a: t("Do not share your code yet, and contact us. We hold the money while we look for a solution with you and the fundi."),
        link: { href: "/contact", text: t("Contact us") },
      },
    ],
  },
  {
    id: "work",
    title: t("Fundis and shops"),
    items: [
      {
        q: t("How do I become a KoFi fundi?"),
        a: t("Send your application. It takes about 2 minutes and is free. We call you to check your ID and skills. Once you are approved, log in with the same phone number to see jobs."),
        link: { href: "/join", text: t("Join as a fundi") },
      },
      {
        q: t("Can my shop sell on KoFi?"),
        a: t("Yes, if it is a hardware shop in Kigali. You add your own products and prices, and choose where you deliver and for how much."),
        link: { href: "/partners", text: t("Become a partner") },
      },
      {
        q: t("When do fundis and shops get paid?"),
        a: t("The payment is released when the customer's code is entered: the completion code for a job, or the delivery code for an order."),
      },
    ],
  },
];

export default async function HelpPage() {
  const t = await getT();
  return (
    <Page>
      <PageHeader eyebrow={t("Help")} title={t("Questions and answers")}>
        {t("How KoFi works, in simple words.")}
      </PageHeader>
      <div className="mt-16 md:mt-24">
        {groupsOf(t).map((group, index) => (
          <section
            key={group.id}
            id={group.id}
            className="grid gap-x-16 gap-y-6 border-t border-fg/15 py-12 lg:grid-cols-[1fr_2fr] lg:py-16"
          >
            <div className="lg:sticky lg:top-28 lg:self-start">
              <span aria-hidden="true" className="text-sm text-muted tabular-nums">
                0{index + 1}
              </span>
              <h2 className="mt-3 text-2xl md:text-3xl">{group.title}</h2>
            </div>
            <div className="divide-y divide-fg/12">
              {group.items.map(({ q, a, link }) => (
                <details key={q} className="group">
                  <summary className="flex min-h-18 list-none items-center justify-between gap-6 py-5 text-xl font-medium transition group-open:pb-3 hover:text-fg/75 [&::-webkit-details-marker]:hidden">
                    {q}
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-fg/20 transition duration-300 group-open:rotate-45 group-open:bg-fg group-open:text-bg">
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </summary>
                  <div className="max-w-2xl animate-pop pr-12 pb-7 text-lg leading-relaxed text-fg/75">
                    <p>{a}</p>
                    {link && (
                      <Link
                        href={link.href}
                        className="mt-2 inline-flex min-h-10 items-center font-medium text-fg underline underline-offset-4"
                      >
                        {link.text}
                      </Link>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </section>
        ))}
        <div className="theme-light relative isolate flex flex-wrap items-center justify-between gap-6 overflow-hidden rounded-3xl p-8 sm:p-12">
          <Dots />
          <p className="font-heading text-2xl font-medium tracking-tight sm:text-3xl">{t("Still have a question?")}</p>
          <ButtonLink href="/contact" size="lg">
            {t("Contact us")}
          </ButtonLink>
        </div>
      </div>
    </Page>
  );
}
