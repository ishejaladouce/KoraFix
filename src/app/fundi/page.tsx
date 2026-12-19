import { Suspense } from "react";
import type { Metadata } from "next";
import { BadgeCheck, Banknote, Briefcase, Hourglass, Inbox, ShieldCheck, Star } from "lucide-react";
import { ActiveJob } from "@/components/active-job";
import { AutoRefresh } from "@/components/auto-refresh";
import { TestModeNote } from "@/components/payments/test-mode-note";
import { OfferCard } from "@/components/offer-card";
import { NoProfile } from "@/components/no-profile";
import { Stars } from "@/components/stars";
import { Badge, PaymentBadge } from "@/components/status-badge";
import { ButtonLink } from "@/components/ui/button";
import {
  DashboardSkeleton,
  EmptyState,
  Page,
  PageHeader,
  SectionTitle,
  StatGrid,
  cardClass,
} from "@/components/ui/layout";
import { firstName, formatDay, formatRwf, isPastDay, plural } from "@/lib/format";
import { getFundiPortal } from "@/lib/queries/fundi";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Fundi portal", robots: { index: false } };

export default function FundiPage() {
  return (
    <Page>
      <Suspense fallback={<DashboardSkeleton />}>
        <FundiPortal />
      </Suspense>
    </Page>
  );
}

async function FundiPortal() {
  const user = await requireRole("/fundi", "FUNDI", "ADMIN");
  const portal = await getFundiPortal(user.id);
  if (!portal) return <NoProfile portal="fundi" isAdmin={user.role === "ADMIN"} />;

  const { fundi, offers, jobs, quotes } = portal;

  if (fundi.status !== "APPROVED") {
    return (
      <>
        <PageHeader eyebrow="Fundi portal" title={`Hello, ${firstName(fundi.name)}`} />
        <div className="mt-10">
          <EmptyState
            icon={Hourglass}
            title={fundi.status === "PENDING" ? "We are checking your details" : "Your application was not approved"}
            action={
              <ButtonLink href="/contact" variant="outline">
                Contact KoFi
              </ButtonLink>
            }
          >
            {fundi.status === "PENDING"
              ? "We check your ID and your skills first. When you are approved, job offers appear here."
              : "Talk to us if you think this is a mistake or if you have new documents."}
          </EmptyState>
        </div>
      </>
    );
  }

  const active = jobs.filter((job) => job.status !== "COMPLETED");
  const finished = jobs.filter((job) => job.status === "COMPLETED").reverse();
  const payments = jobs.flatMap((job) => job.payments);
  const total = (status: string) =>
    payments.filter((payment) => payment.status === status).reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <>
      <AutoRefresh />
      <PageHeader
        eyebrow="Fundi portal"
        title={`Hello, ${firstName(fundi.name)}`}
        action={
          <ButtonLink href={`/fundis/${fundi.id}`} variant="outline">
            See my public profile
          </ButtonLink>
        }
      >
        <p>
          {fundi.skills.join(", ")} in {fundi.areas.join(", ")}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-fg">
          {fundi.rating > 0 && (
            <span className="mr-1 inline-flex items-center gap-1.5 text-sm font-medium">
              <Star className="h-4 w-4 fill-fg" aria-hidden="true" />
              {fundi.rating.toFixed(1)} rating
            </span>
          )}
          {fundi.badges.map((badge) => (
            <Badge key={badge}>{badge}</Badge>
          ))}
          {fundi.workType === "TEAM" && <Badge>Team of {fundi.teamSize}</Badge>}
        </div>
      </PageHeader>
      <TestModeNote className="mt-6" />

      <div className="mt-10">
        <StatGrid
          stats={[
            { label: "Earned", value: formatRwf(total("RELEASED")), note: "From finished jobs", icon: Banknote },
            { label: "Held for you", value: formatRwf(total("HELD")), note: "Released when you finish", icon: ShieldCheck },
            { label: "Job offers", value: String(offers.length), note: "In your areas now", icon: Inbox },
            { label: "Jobs done", value: String(fundi.jobsDone), note: "With KoFi", icon: BadgeCheck },
          ]}
        />
      </div>

      <section id="my-jobs" className="mt-16">
        <SectionTitle title="My jobs" />
        <div className="mt-6 grid gap-5">
          {active.length > 0 ? (
            active.map((job) => <ActiveJob key={job.id} job={job} />)
          ) : (
            <EmptyState icon={Briefcase} title="No active jobs">
              {offers.length > 0
                ? "Accept an offer below and it will appear here."
                : "When you get a job, the address and phone number appear here."}
            </EmptyState>
          )}
        </div>
      </section>

      <section className="mt-16">
        <SectionTitle title="Job offers" note="New jobs that match your skills and areas." />
        <div className="mt-6 grid gap-5">
          {offers.length > 0 ? (
            offers.map((job) => <OfferCard key={job.id} job={job} late={isPastDay(job.date)} />)
          ) : (
            <EmptyState icon={Inbox} title="No new offers right now">
              Keep this page open. New jobs appear by themselves.
            </EmptyState>
          )}
        </div>
      </section>

      {quotes.length > 0 && (
        <section className="mt-16">
          <SectionTitle title="Quotes I sent" />
          <ul className={`${cardClass} mt-6 divide-y divide-fg/10`}>
            {quotes.map((quote) => (
              <li key={quote.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 p-5 sm:px-7">
                <div>
                  <p className="font-medium">{quote.job.title}</p>
                  <p className="text-sm text-fg/65">
                    {formatRwf(quote.amount)} · {plural(quote.days, "day")} · {quote.job.area}
                  </p>
                </div>
                <Badge tone={quote.status === "ACCEPTED" ? "solid" : quote.status === "SENT" ? "outline" : "muted"}>
                  {quote.status === "ACCEPTED"
                    ? "You were chosen"
                    : quote.status === "SENT"
                      ? "Waiting for the customer"
                      : "Not chosen"}
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      )}

      {finished.length > 0 && (
        <section className="mt-16">
          <SectionTitle title="Finished jobs" />
          <ul className={`${cardClass} mt-6 divide-y divide-fg/10`}>
            {finished.map((job) => (
              <li key={job.id} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 p-5 sm:px-7">
                <div>
                  <p className="font-medium">{job.title}</p>
                  <p className="text-sm text-fg/65">
                    {formatDay(job.date)} · {job.area}
                    {job.price ? ` · ${formatRwf(job.price)}` : ""}
                  </p>
                  {job.rating && (
                    <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-fg/75">
                      <Stars rating={job.rating} />
                      {job.review && `“${job.review}”`}
                    </p>
                  )}
                </div>
                <PaymentBadge status={job.payments[0]?.status ?? "PENDING"} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
