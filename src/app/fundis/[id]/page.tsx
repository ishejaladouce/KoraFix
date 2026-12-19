import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgeCheck, MapPin, MessageSquareQuote, Users, Wrench } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { RatingSummary, ReviewCard } from "@/components/reviews";
import { Badge } from "@/components/status-badge";
import { DashboardSkeleton, Skeleton, EmptyState, Eyebrow, Page, SectionTitle } from "@/components/ui/layout";
import { WriteReview } from "@/components/write-review";
import { initialsOf, plural, publicName } from "@/lib/format";
import { getFundiPublic } from "@/lib/queries/reviews";

export const metadata: Metadata = {
  title: "Fundi profile",
  description: "Skills, areas and real customer reviews of a verified KoFi fundi.",
};

type Props = { params: Promise<{ id: string }> };

export default function FundiProfilePage({ params }: Props) {
  return (
    <Page>
      <Suspense fallback={<DashboardSkeleton />}>
        <Profile params={params} />
      </Suspense>
    </Page>
  );
}

async function Profile({ params }: Props) {
  const { id } = await params;
  const profile = await getFundiPublic(id);
  if (!profile) notFound();
  const { fundi, reviews, count, average } = profile;

  const facts = [
    { icon: Wrench, label: "Skills", value: fundi.skills.join(", ") },
    { icon: MapPin, label: "Works in", value: fundi.areas.join(", ") },
    { icon: BadgeCheck, label: "Experience", value: fundi.experience },
    {
      icon: Users,
      label: "Team",
      value:
        fundi.workType === "TEAM"
          ? `Team of ${fundi.teamSize}${fundi.cooperative ? `, ${fundi.cooperative}` : ""}`
          : "Works alone",
    },
  ];

  return (
    <>
      <div className="flex animate-rise flex-col gap-8 sm:flex-row sm:items-center sm:gap-10">
        <span
          aria-hidden="true"
          className="flex h-40 w-32 shrink-0 items-center justify-center rounded-t-full rounded-b-3xl border border-fg/20 bg-surface font-heading text-4xl font-medium sm:h-52 sm:w-40 sm:text-5xl"
        >
          {initialsOf(fundi.name)}
        </span>
        <div>
          <Eyebrow>KoFi fundi</Eyebrow>
          <h1 translate="no" className="mt-4 text-5xl leading-[1.04] sm:text-7xl">{publicName(fundi.name)}</h1>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Badge tone="solid">
              <BadgeCheck className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Verified
            </Badge>
            {fundi.badges.map((badge) => (
              <Badge key={badge} tone="outline">
                {badge}
              </Badge>
            ))}
            <Badge tone="outline">{fundi.jobsDone > 0 ? `${plural(fundi.jobsDone, "job")} done` : "New on KoFi"}</Badge>
          </div>
        </div>
      </div>

      <dl className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-fg/10 bg-fg/10 sm:grid-cols-2 lg:grid-cols-4">
        {facts.map(({ icon: Icon, label, value }) => (
          <div key={label} className="bg-surface p-6">
            <dt className="flex items-center gap-2 text-sm text-fg/65">
              <Icon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              {label}
            </dt>
            <dd className="mt-3 leading-relaxed">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-20">
        <SectionTitle title="Reviews" note="Only customers with a finished job can write here." />
        <div className="mt-8">
          <Suspense fallback={<Skeleton className="h-28" />}>
            <WriteReview fundi={fundi} />
          </Suspense>
        </div>
        {count > 0 ? (
          <div className="mt-10 grid gap-12 lg:grid-cols-[16rem_1fr] lg:gap-16">
            <RatingSummary average={average} count={count} />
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
            <EmptyState icon={MessageSquareQuote} title="Be the first to review">
              No customer has rated {publicName(fundi.name)} yet. After a finished job, your review appears here.
            </EmptyState>
          </div>
        )}
      </section>
    </>
  );
}
