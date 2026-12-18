import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Mail, MessageCircle, Phone } from "lucide-react";
import { Page, PageHeader } from "@/components/ui/layout";
import { EMAIL, PHONE_DISPLAY, PHONE_LINK, WHATSAPP_LINK } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Talk to KoFi by WhatsApp, phone or email.",
};

const others = [
  { icon: Phone, title: "Call us", value: PHONE_DISPLAY, href: PHONE_LINK },
  { icon: Mail, title: "Email us", value: EMAIL, href: `mailto:${EMAIL}` },
];

export default function ContactPage() {
  return (
    <Page>
      <PageHeader eyebrow="Contact" title="Talk to a person">
        Tell us what you need. If it is about a booking or an order, have its reference ready.
      </PageHeader>
      <div className="mt-12 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <a
          href={WHATSAPP_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="on-dark group flex min-h-72 flex-col rounded-3xl bg-ink p-8 text-white transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-10"
        >
          <span className="flex items-center justify-between">
            <MessageCircle className="h-8 w-8" strokeWidth={1.5} aria-hidden="true" />
            <ArrowUpRight
              className="h-6 w-6 text-white/70 transition group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-white"
              aria-hidden="true"
            />
          </span>
          <span className="mt-auto pt-12 font-heading text-3xl font-semibold tracking-tight">
            Chat on WhatsApp
          </span>
          <span className="mt-2 text-white/75">The easiest way. You can also send photos of the problem.</span>
        </a>
        <div className="grid gap-4">
          {others.map(({ icon: Icon, title, value, href }) => (
            <a
              key={title}
              href={href}
              className="flex flex-col justify-center rounded-3xl border border-ink/10 p-7 transition hover:border-ink/30 hover:shadow-soft"
            >
              <Icon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
              <span className="mt-5 text-ink/65">{title}</span>
              <span className="mt-0.5 text-lg font-medium">{value}</span>
            </a>
          ))}
        </div>
      </div>
      <p className="mt-10 text-ink/70">
        Looking for a quick answer? Read the{" "}
        <Link href="/help" className="font-medium text-ink underline underline-offset-4">
          questions and answers
        </Link>
        .
      </p>
    </Page>
  );
}
