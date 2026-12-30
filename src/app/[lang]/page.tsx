import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Hammer, HardHat, House, Search, Store } from "lucide-react";
import { CategoryShowcase, type ShowcaseItem } from "@/components/home/category-showcase";
import { HeroPhoto } from "@/components/home/hero-photo";
import { HowItWorks, WhyKofi } from "@/components/home/timelines";
import { Reveal } from "@/components/reveal";
import { ReviewsSection } from "@/components/reviews";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { Dots, EmptyState, Eyebrow, NumberedLabel, container } from "@/components/ui/layout";
import { categoryInfo } from "@/data/categories";
import { getLatestReviews } from "@/lib/queries/reviews";
import { getServices } from "@/lib/queries/services";
import { getT } from "@/i18n/server";

type Service = Awaited<ReturnType<typeof getServices>>[number];

/** One row per category that has services, with its lowest price */
function showcaseOf(services: Service[]): ShowcaseItem[] {
  return [...new Set(services.map((service) => service.category))].map((category) => {
    const own = services.filter((service) => service.category === category);
    return {
      category,
      ...categoryInfo(category),
      from: Math.min(...own.map((service) => service.price)),
      count: own.length,
      examples: own.slice(0, 3).map((service) => service.title),
    };
  });
}

/** Quick searches: one real service from each category, then the rest */
function chipsOf(services: Service[]) {
  const first = services.filter(
    (service, index) => services.findIndex((other) => other.category === service.category) === index,
  );
  return [...first, ...services.filter((service) => !first.includes(service))].slice(0, 4);
}

/** The three people KoFi is for, each with one clear way in */
const roles = [
  { href: "/services", icon: House, title: "I need a repair", text: "Find a trusted fundi" },
  { href: "/join", icon: HardHat, title: "I am a fundi", text: "Get jobs near you" },
  { href: "/partners", icon: Store, title: "I have a shop", text: "Sell your materials" },
] as const;

const section = "relative isolate overflow-clip py-16 md:py-24";

export default async function HomePage() {
  const t = await getT();
  const [services, reviews] = await Promise.all([getServices(), getLatestReviews()]);
  const showcase = showcaseOf(services);
  const chips = chipsOf(services);

  return (
    <main>
      {/* Hero */}
      <section className="relative isolate overflow-clip">
        <Dots />
        <div
          className={`${container} grid grid-cols-[minmax(0,1fr)] items-center gap-14 pt-12 pb-16 lg:min-h-[calc(100dvh-4.5rem)] lg:grid-cols-[minmax(0,1.34fr)_minmax(0,1fr)] lg:gap-10 lg:py-16`}
        >
          <div className="animate-rise">
            <Eyebrow>{t("Home repairs in Kigali")}</Eyebrow>
            <h1 className="mt-5 text-4xl leading-[1.08] font-medium min-[400px]:text-[2.6rem] sm:text-5xl xl:text-6xl">
              {t("Home repairs,")}
              <br />
              <span className="text-fg/50">{t("made simple.")}</span>
            </h1>
            <p className="mt-5 max-w-md leading-relaxed text-fg/75 sm:text-lg">
              {t("KoFi connects homes, fundis and hardware shops. We check everyone and keep the money safe until the work is done.")}
            </p>

            <ul className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-3" aria-label={t("Who are you?")}>
              {roles.map(({ href, icon: Icon, title, text }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="group flex h-full items-center gap-4 rounded-3xl border border-fg/15 bg-surface p-4 transition hover:border-fg sm:flex-col sm:items-start sm:gap-3 sm:p-5"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-fg/20 transition group-hover:bg-fg group-hover:text-bg">
                      <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{t(title)}</span>
                      <span className="mt-0.5 block text-sm leading-snug text-fg/65">{t(text)}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-fg/50 transition group-hover:translate-x-1 group-hover:text-fg sm:hidden" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>

            <form
              action="/services"
              role="search"
              className="mt-8 flex h-14 max-w-lg items-center rounded-full border border-fg/25 bg-surface pr-2 pl-5 transition hover:border-fg/50 focus-within:border-fg focus-within:ring-4 focus-within:ring-fg/12"
            >
              <Search className="h-5 w-5 shrink-0 text-fg/70" aria-hidden="true" />
              <label htmlFor="q" className="sr-only">
                {t("What needs fixing?")}
              </label>
              <input
                id="q"
                name="q"
                type="search"
                placeholder={t("What needs fixing?")}
                className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-base placeholder:text-fg/60"
              />
              <button type="submit" className={buttonClass({}, "max-sm:px-4")}>
                {t("Search")}
              </button>
            </form>

            {chips.length > 0 && (
              <ul className="mt-4 flex max-w-lg flex-wrap gap-2 text-sm" aria-label={t("Quick choices")}>
                {chips.map((service) => (
                  <li key={service.slug}>
                    <Link
                      href={`/services/${service.slug}`}
                      className="inline-flex min-h-9 items-center rounded-full border border-fg/15 bg-surface px-3.5 text-fg/80 transition hover:border-fg hover:text-fg"
                    >
                      {service.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <HeroPhoto />
        </div>
      </section>

      {/* 01 What we fix */}
      <section className={`theme-light ${section}`} aria-labelledby="what">
        <div className={container}>
          <Reveal className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
            <div>
              <NumberedLabel number="01">{t("What we fix")}</NumberedLabel>
              <h2 id="what" className="mt-4 max-w-2xl text-3xl leading-[1.15] sm:text-4xl">
                {t("One place for the whole house")}
              </h2>
            </div>
            <p className="max-w-xs leading-relaxed text-fg/70">
              {t("Every price is fixed and shown before you book.")}
            </p>
          </Reveal>
          {showcase.length > 0 ? (
            <CategoryShowcase items={showcase} />
          ) : (
            <div className="mt-14">
              <EmptyState
                icon={Hammer}
                title={t("Services coming soon")}
                action={<ButtonLink href="/quote">{t("Get a free quote")}</ButtonLink>}
              >
                {t("We are setting our fixed prices. Need something now? Describe it, and fundis send you their price.")}
              </EmptyState>
            </div>
          )}
        </div>
      </section>

      {/* 02 How it works */}
      <section className={section}>
        <Dots className="right-1/3 bottom-1/4" />
        <div className={container}>
          <HowItWorks />
        </div>
      </section>

      {/* 03 Why KoFi */}
      <section className={`theme-light ${section}`}>
        <Dots />
        <div className={container}>
          <WhyKofi />
        </div>
      </section>

      {/* 04 Reviews */}
      <section className={section}>
        <div className={container}>
          <Reveal>
            <ReviewsSection {...reviews} />
          </Reveal>
        </div>
      </section>

      {/* 05 Work with us */}
      <section className={`theme-light ${section}`}>
        <div className={container}>
          <Reveal>
            <NumberedLabel number="05">{t("Work with us")}</NumberedLabel>
          </Reveal>
          <div className="mt-10 grid gap-4 lg:grid-cols-2 lg:gap-6">
            <Reveal>
              <CallToAction
                href="/join"
                image="/images/hands.jpg"
                alt={t("Experienced hands measuring a piece of wood")}
                title={t("Are you a fundi?")}
                text={t("Get jobs near you at clear prices, and know the money is waiting before you finish.")}
                button={t("Join as a fundi")}
              />
            </Reveal>
            <Reveal delay={120}>
              <CallToAction
                href="/partners"
                image="/images/shop.jpg"
                alt={t("Drill bits lined up in a hardware shop")}
                title={t("Partner shops")}
                text={t("Sell paint, pipes and tools to homes across Kigali. You set your prices and your delivery.")}
                button={t("Become a partner")}
              />
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  );
}

function CallToAction({
  href,
  image,
  alt,
  title,
  text,
  button,
}: {
  href: string;
  image: string;
  alt: string;
  title: string;
  text: string;
  button: string;
}) {
  return (
    <div className="theme-photo group relative isolate flex min-h-88 flex-col justify-end overflow-hidden rounded-3xl p-6 sm:min-h-104 sm:p-8">
      <Image src={image} alt={alt} fill sizes="(min-width: 1024px) 40rem, 100vw" className="photo -z-20 object-cover" />
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-black via-black/60 to-black/15" />
      <h2 className="text-2xl sm:text-3xl">{title}</h2>
      <p className="mt-2.5 max-w-md leading-relaxed text-white/80">{text}</p>
      <div className="mt-6">
        <ButtonLink href={href}>
          {button}
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
        </ButtonLink>
      </div>
    </div>
  );
}
