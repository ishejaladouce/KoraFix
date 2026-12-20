import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BadgeCheck, Hammer, MapPin, MessageSquareQuote, ShieldCheck, Star, Users } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { RatingSummary, ReviewCard } from "@/components/reviews";
import { Badge } from "@/components/status-badge";
import { ButtonLink } from "@/components/ui/button";
import { DashboardSkeleton, EmptyState, IconTile, Page, SectionTitle, Skeleton, cardClass } from "@/components/ui/layout";
import { WorkPhoto } from "@/components/work-photo";
import { WriteReview } from "@/components/write-review";
import { firstName, formatRwf, publicName } from "@/lib/format";
import { getFundiPublic } from "@/lib/queries/reviews";
import { getServices } from "@/lib/queries/services";
import { getT } from "@/i18n/server";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getT();
  const profile = await getFundiPublic((await params).id);
  return {
    title: profile ? publicName(profile.fundi.name) : t("Fundi profile"),
    description: t("Skills, areas and real customer reviews of a verified KoFi fundi."),
  };
}

export default async function FundiProfilePage({ params }: Props) {
  const t = await getT();
  return (
    <Page>
      <Link href="/fundis" className="inline-flex min-h-10 items-center gap-1.5 text-sm text-fg/70 hover:text-fg">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t("All fundis")}
      </Link>
      <Suspense fallback={<DashboardSkeleton />}>
        <Profile params={params} />
      </Suspense>
    </Page>
  );
}

async function Profile({ params }: Props) {
  const t = await getT();
  const { id } = await params;
  const [profile, allServices] = await Promise.all([getFundiPublic(id), getServices()]);
  if (!profile) notFound();
  const { fundi, reviews, count, average, perStar } = profile;
  const services = allServices.filter((service) => fundi.skills.includes(service.category)).slice(0, 5);

  const checks = [
    { icon: ShieldCheck, label: t("ID and skills"), value: t("Checked before the first job") },
    { icon: BadgeCheck, label: t("Experience"), value: t.say(fundi.experience) },
    { icon: MapPin, label: t("Works in"), value: fundi.areas.join(", ") },
    {
      icon: Users,
      label: t("Team"),
      value:
        fundi.workType === "TEAM"
          ? `${t("Team of {}", fundi.teamSize ?? 2)}${fundi.cooperative ? `, ${fundi.cooperative}` : ""}`
          : t("Works alone"),
    },
  ];

  return (
    <>
      {/* Who it is */}
      <div className="mt-5 grid animate-rise items-stretch gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <div className="flex flex-col justify-center lg:py-10">
          <div className="flex flex-wrap gap-2">
            <Badge tone="solid">
              <BadgeCheck className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              {t("Verified by KoFi")}
            </Badge>
            {fundi.badges.map((badge) => (
              <Badge key={badge} tone="outline">
                {t.say(badge)}
              </Badge>
            ))}
          </div>
          <h1 translate="no" className="mt-6 text-4xl leading-[1.08] wrap-break-word sm:text-5xl">
            {publicName(fundi.name)}
          </h1>
          <p className="mt-4 text-lg text-fg/75">{fundi.skills.map(t.say).join(", ")}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-fg/15 pt-6">
            {count > 0 ? (
              <p className="flex items-center gap-2">
                <Star className="h-5 w-5 fill-fg" aria-hidden="true" />
                <span className="font-heading text-2xl font-medium tabular-nums">{average.toFixed(1)}</span>
                <span className="text-fg/70">{t.count(count, "{} review", "{} reviews")}</span>
              </p>
            ) : (
              <p className="text-fg/70">{t("No reviews yet")}</p>
            )}
            <p className="flex items-center gap-2 text-fg/70">
              <Hammer className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>{fundi.jobsDone > 0 ? t.count(fundi.jobsDone, "{} job done", "{} jobs done") : t("New on KoFi")}</span>
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            {services.length > 0 ? (
              <ButtonLink href="#prices" size="lg">
                {t("See prices and book")}
              </ButtonLink>
            ) : (
              <ButtonLink href="/quote" size="lg">
                {t("Get a free quote")}
              </ButtonLink>
            )}
            {count > 0 && (
              <ButtonLink href="#reviews" size="lg" variant="outline">
                {t("Read reviews")}
              </ButtonLink>
            )}
          </div>
        </div>
        <WorkPhoto
          skill={fundi.skills[0]}
          eager
          sizes="(min-width: 1024px) 38rem, 100vw"
          className="aspect-[4/3] rounded-3xl lg:aspect-auto lg:min-h-[26rem]"
        />
      </div>

      <div className="mt-16 grid items-start gap-10 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-16">
        {/* What they can do, with real prices */}
        <section id="prices">
          <SectionTitle title={t("What {} can fix", firstName(fundi.name))} />
          <p className="mt-4 max-w-xl leading-relaxed text-fg/70">
            {services.length > 0
              ? t("Fixed prices. Your booking goes to every verified fundi with the right skill in your area, and the first to accept takes the job.")
              : t("Work like this has no fixed price yet. Describe it, and verified fundis send you theirs.")}
          </p>
          {services.length > 0 && (
            <ul className={`${cardClass} mt-8 divide-y divide-fg/10 overflow-hidden`}>
              {services.map((service) => (
                <li key={service.id}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="group flex items-center justify-between gap-5 p-5 transition hover:bg-faint focus-visible:-outline-offset-2 sm:px-7 sm:py-6"
                  >
                    <span className="min-w-0">
                      <span className="block text-lg font-medium">{service.title}</span>
                      <span className="mt-0.5 block text-sm text-fg/65">{t.say(service.duration)}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-4">
                      <span className="font-heading text-lg font-medium">{formatRwf(service.price)}</span>
                      <ArrowRight
                        className="h-5 w-5 text-fg/50 transition group-hover:translate-x-1 group-hover:text-fg"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link
            href="/quote"
            className="mt-5 inline-flex min-h-11 items-center font-medium underline decoration-fg/30 underline-offset-8 transition hover:decoration-fg"
          >
            {t("Something else? Ask for a free quote")}
          </Link>
        </section>

        {/* Why you can trust them */}
        <aside className={`${cardClass} p-6 sm:p-7 lg:sticky lg:top-24`}>
          <h2 className="text-2xl">{t("Checked by KoFi")}</h2>
          <dl className="mt-6 grid gap-5">
            {checks.map(({ icon, label, value }) => (
              <div key={label} className="flex items-center gap-4">
                <IconTile icon={icon} />
                <div className="min-w-0">
                  <dt className="text-sm text-fg/65">{label}</dt>
                  <dd className="mt-0.5 font-medium">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </aside>
      </div>

      <section id="reviews" className="mt-16 lg:mt-20">
        <SectionTitle title={t("Reviews")} note={t("Only customers with a finished job can write here.")} />
        <div className="mt-8">
          <Suspense fallback={<Skeleton className="h-28" />}>
            <WriteReview fundi={fundi} />
          </Suspense>
        </div>
        {count > 0 ? (
          <div className="mt-10 grid items-start gap-8 lg:grid-cols-[18rem_1fr] lg:gap-14">
            <RatingSummary average={average} count={count} perStar={perStar} />
            <ul className="grid gap-4 sm:grid-cols-2">
              {reviews.map((review, index) => (
                <li key={review.id}>
                  <Reveal className="h-full" delay={(index % 2) * 80}>
                    <ReviewCard review={review} withFundi={false} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="mt-8">
            <EmptyState icon={MessageSquareQuote} title={t("Be the first to review")}>
              {t("No customer has rated {} yet. After a finished job, your review appears here.", publicName(fundi.name))}
            </EmptyState>
          </div>
        )}
      </section>
    </>
  );
}
