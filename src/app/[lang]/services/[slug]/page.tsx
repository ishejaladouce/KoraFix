import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BadgeCheck, Clock, MapPin, Package, ShieldCheck, Star, Wallet } from "lucide-react";
import { BookingForm } from "@/components/booking-form";
import { Eyebrow, IconTile, Page, SectionTitle, Skeleton, cardClass } from "@/components/ui/layout";
import { formatRwf, initialsOf, publicName } from "@/lib/format";
import { getFundisFor } from "@/lib/queries/reviews";
import { getServiceBySlug, getServices } from "@/lib/queries/services";
import { getT } from "@/i18n/server";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getT();
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: t("Service not found") };
  return {
    title: service.title,
    description: t("{} {}, fixed price in Kigali.", service.description, formatRwf(service.price)),
  };
}

const promises = [
  {
    icon: ShieldCheck,
    title: "A verified fundi",
    text: "We check the ID and skills of every fundi before their first job.",
  },
  {
    icon: Wallet,
    title: "No payment now",
    text: "Pay with MoMo or Airtel Money once a fundi accepts. KoFi holds the money until you share your completion code.",
  },
];

export default async function ServicePage({ params }: Props) {
  const t = await getT();
  return (
    <Page>
      <Link
        href="/services"
        className="inline-flex min-h-10 items-center gap-1.5 text-sm text-fg/70 hover:text-fg"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t("All services")}
      </Link>
      <Suspense fallback={<ServiceSkeleton />}>
        <ServiceDetails params={params} />
      </Suspense>
    </Page>
  );
}

async function ServiceDetails({ params }: Props) {
  const t = await getT();
  const { slug } = await params;
  const [service, services] = await Promise.all([getServiceBySlug(slug), getServices()]);
  if (!service?.active) notFound();

  const related = services
    .filter((item) => item.slug !== service.slug)
    .sort((a, b) => Number(b.category === service.category) - Number(a.category === service.category))
    .slice(0, 3);

  return (
    <>
      <div className="mt-5 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-16">
        <div className="animate-rise">
          <Eyebrow>{t.say(service.category)}</Eyebrow>
          <h1 className="mt-4 text-3xl leading-[1.12] wrap-break-word sm:text-4xl lg:text-5xl">{service.title}</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-fg/75">{service.description}</p>
          <p className="mt-5 flex items-center gap-2 text-fg/75">
            <Clock className="h-4 w-4" aria-hidden="true" />
            {t.say(service.duration)}
          </p>

          <Suspense fallback={<Skeleton className="mt-10 h-56" />}>
            <ServiceFundis category={service.category} />
          </Suspense>

          <ul className="mt-12 hidden gap-8 lg:grid lg:grid-cols-3">
            <Promises />
          </ul>
        </div>

        <div className="lg:sticky lg:top-24">
          <BookingForm slug={service.slug} title={service.title} price={service.price} />
        </div>

        <ul className="grid gap-7 lg:hidden">
          <Promises />
        </ul>
      </div>

      {related.length > 0 && (
        <section className="mt-24">
          <SectionTitle title={t("Other quick fixes")} />
          <ul className="mt-8 grid gap-4 sm:grid-cols-3">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/services/${item.slug}`}
                  className={`${cardClass} flip group flex h-full items-center justify-between gap-4 p-6`}
                >
                  <span>
                    <span className="block font-medium">{item.title}</span>
                    <span className="mt-1 block text-sm text-fg/65">{formatRwf(item.price)}</span>
                  </span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-fg/50 transition group-hover:translate-x-1 group-hover:text-fg"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** The fundis who do this work, so people see who may come before they book */
async function ServiceFundis({ category }: { category: string }) {
  const t = await getT();
  const fundis = await getFundisFor(category);

  return (
    <section className="mt-10" aria-labelledby="service-fundis">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="service-fundis" className="text-xl">{t("Fundis who do this")}</h2>
        {fundis.length > 0 && (
          <Link href="/fundis" className="shrink-0 text-sm text-fg/70 underline-offset-4 hover:text-fg hover:underline">
            {t("See all")}
          </Link>
        )}
      </div>
      {fundis.length === 0 ? (
        <p className="mt-3 max-w-xl text-fg/70">{t("Book now and we will find a verified fundi near you.")}</p>
      ) : (
        <>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {fundis.map((fundi) => (
              <li key={fundi.id}>
                <Link
                  href={`/fundis/${fundi.id}`}
                  className={`${cardClass} group flex h-full flex-col gap-3 p-5 transition hover:border-fg/40`}
                >
                  <span className="flex items-center gap-3">
                    <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-fg text-sm font-medium text-bg">
                      {initialsOf(fundi.name)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span translate="no" className="block truncate font-medium">{publicName(fundi.name)}</span>
                      <span className="flex items-center gap-1 text-sm text-fg/65">
                        <BadgeCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                        {fundi.jobsDone > 0 ? t.count(fundi.jobsDone, "{} job done", "{} jobs done") : t("New on KoFi")}
                      </span>
                    </span>
                    {fundi.reviews > 0 && (
                      <span className="flex items-center gap-1 text-sm font-medium tabular-nums" aria-label={t("{} out of 5 stars", fundi.rating.toFixed(1))}>
                        <Star className="h-3.5 w-3.5 fill-fg" aria-hidden="true" />
                        {fundi.rating.toFixed(1)}
                      </span>
                    )}
                  </span>
                  {fundi.quote ? (
                    <span className="line-clamp-2 text-sm leading-relaxed text-fg/75">
                      <span translate="no">“{fundi.quote.text}”</span> <span className="text-fg/55">· {fundi.quote.name}</span>
                    </span>
                  ) : (
                    <span className="flex items-start gap-1.5 text-sm text-fg/65">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      {fundi.areas.slice(0, 3).join(", ")}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-fg/65">{t("Book once: a verified fundi near you accepts the job.")}</p>
        </>
      )}
    </section>
  );
}

async function ServiceSkeleton() {
  const t = await getT();
  return (
    <div
      role="status"
      aria-label={t("Loading")}
      className="mt-5 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-16"
    >
      <div>
        <Skeleton className="h-3 w-24 rounded-full" />
        <Skeleton className="mt-5 h-12 w-80 max-w-full" />
        <Skeleton className="mt-4 h-20 max-w-xl" />
      </div>
      <Skeleton className="h-[32rem]" />
    </div>
  );
}

async function Promises() {
  const t = await getT();
  return (
    <>
      {promises.map(({ icon, title, text }) => (
        <li key={title} className="flex gap-4 lg:flex-col">
          <IconTile icon={icon} />
          <div>
            <p className="font-medium">{t.say(title)}</p>
            <p className="mt-0.5 leading-relaxed text-fg/70">{t.say(text)}</p>
          </div>
        </li>
      ))}
      <li className="flex gap-4 lg:flex-col">
        <IconTile icon={Package} />
        <div>
          <p className="font-medium">{t("Materials are separate")}</p>
          <p className="mt-0.5 leading-relaxed text-fg/70">
            {t("Need parts or paint?")}{" "}
            <Link href="/materials" className="font-medium text-fg underline underline-offset-4">
              {t("Order from a partner shop")}
            </Link>
            .
          </p>
        </div>
      </li>
    </>
  );
}
