import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Dots, Page, PageHeader, cardClass } from "@/components/ui/layout";
import { CITY, EMAIL, HOURS, PHONE, PHONE_LINK, WHATSAPP_LINK } from "@/lib/contact";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Contact us"),
    description: t("Talk to the KoFi team in Kigali."),
  };
}

// WhatsApp is the main way once there is a number in src/lib/contact.ts. Until then, email.
const main = WHATSAPP_LINK
  ? {
      icon: MessageCircle,
      href: WHATSAPP_LINK,
      title: "Chat on WhatsApp",
      text: "The easiest way. You can also send photos of the problem.",
      external: true,
    }
  : {
      icon: Mail,
      href: `mailto:${EMAIL}`,
      title: "Write to us",
      text: `Send a message to ${EMAIL}. Photos of the problem help a lot.`,
      external: false,
    };

const details = [
  ...(PHONE_LINK ? [{ icon: Phone, title: "Call us", value: PHONE, href: PHONE_LINK }] : []),
  ...(WHATSAPP_LINK ? [{ icon: Mail, title: "Email us", value: EMAIL, href: `mailto:${EMAIL}` }] : []),
  { icon: MapPin, title: "Where we work", value: CITY, href: null },
  { icon: Clock, title: "Fundi visits", value: HOURS, href: null },
];

export default async function ContactPage() {
  const t = await getT();
  const MainIcon = main.icon;
  return (
    <Page>
      <PageHeader eyebrow={t("Contact")} title={t("Talk to a person")}>
        {t("Tell us what you need. If it is about a booking or an order, have its reference ready.")}
      </PageHeader>
      <div className="mt-14 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <a
          href={main.href}
          {...(main.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="theme-light group relative isolate flex min-h-80 flex-col overflow-hidden rounded-3xl p-8 transition duration-500 hover:-translate-y-1 sm:min-h-96 sm:p-12"
        >
          <Dots />
          <span className="flex items-center justify-between">
            <MainIcon className="h-9 w-9" strokeWidth={1.25} aria-hidden="true" />
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-fg text-bg transition duration-300 group-hover:rotate-45">
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </span>
          </span>
          <span className="mt-auto pt-10 font-heading text-2xl font-medium tracking-tight sm:text-3xl">{t.say(main.title)}</span>
          <span className="mt-4 max-w-md text-lg text-fg/75">{t.say(main.text)}</span>
        </a>
        <div className="grid gap-4">
          {details.map(({ icon: Icon, title, value, href }) => {
            const content = (
              <>
                <Icon className="h-6 w-6" strokeWidth={1.25} aria-hidden="true" />
                <span className="mt-6 text-sm text-fg/65">{t.say(title)}</span>
                <span className="mt-1 text-xl">{t.say(value)}</span>
              </>
            );
            const look = `${cardClass} flex flex-col justify-center p-7`;
            return href ? (
              <a key={title} href={href} className={`${look} flip`}>
                {content}
              </a>
            ) : (
              <div key={title} className={look}>
                {content}
              </div>
            );
          })}
        </div>
      </div>
      <p className="mt-10 text-fg/70">
        {t("Looking for a quick answer? Read the")}{" "}
        <Link href="/help" className="font-medium text-fg underline underline-offset-4">
          {t("questions and answers")}
        </Link>
        .
      </p>
    </Page>
  );
}
