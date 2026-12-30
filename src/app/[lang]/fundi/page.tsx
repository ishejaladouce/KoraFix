import { Suspense } from "react";
import type { Metadata } from "next";
import { BadgeCheck, Banknote, Briefcase, Hourglass, Inbox, ShieldCheck, Star } from "lucide-react";
import { ActiveJob } from "@/components/active-job";
import { Announce } from "@/components/announce";
import { AutoRefresh } from "@/components/auto-refresh";
import { FeeCard } from "@/components/payments/fee-card";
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
import { firstName, formatRwf, isPastDay } from "@/lib/format";
import { fundiJobStep } from "@/lib/next-step";
import { getFundiPortal } from "@/lib/queries/fundi";
import { requireRole } from "@/lib/session";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Fundi portal"), robots: { index: false } };
}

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
  const t = await getT();
  const user = await requireRole("/fundi", "FUNDI");
  const portal = await getFundiPortal(user.id);
  if (!portal) return <NoProfile portal="fundi" />;

  const { fundi, offers, jobs, quotes, feePayment } = portal;

  if (fundi.status !== "APPROVED") {
    return (
      <>
        <PageHeader eyebrow={t("Fundi portal")} title={t("Hello, {}", firstName(fundi.name))} />
        <div className="mt-10">
          <EmptyState
            icon={Hourglass}
            title={fundi.status === "PENDING" ? t("We are checking your details") : t("Your application was not approved")}
            action={
              <ButtonLink href="/contact" variant="outline">
                {t("Contact KoFi")}
              </ButtonLink>
            }
          >
            {fundi.status === "PENDING"
              ? t("We check your ID and your skills first. When you are approved, job offers appear here.")
              : t("Talk to us if you think this is a mistake or if you have new documents.")}
          </EmptyState>
        </div>
      </>
    );
  }

  const active = jobs.filter((job) => job.status !== "COMPLETED");
  const finished = jobs.filter((job) => job.status === "COMPLETED").reverse();
  const steps = new Map(jobs.map((job) => [job.id, fundiJobStep(t, job)]));
  const payments = jobs.flatMap((job) => job.payments);
  const total = (status: string) =>
    payments.filter((payment) => payment.status === status).reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <>
      <AutoRefresh />
      <Announce news={[...steps].map(([id, step]) => ({ id, ...step }))} />
      <PageHeader
        eyebrow={t("Fundi portal")}
        title={t("Hello, {}", firstName(fundi.name))}
        action={
          <ButtonLink href={`/fundis/${fundi.id}`} variant="outline">
            {t("See my public profile")}
          </ButtonLink>
        }
      >
        <p>
          {t("{} in {}", fundi.skills.map(t.say).join(", "), fundi.areas.join(", "))}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-fg">
          {fundi.rating > 0 && (
            <span className="mr-1 inline-flex items-center gap-1.5 text-sm font-medium">
              <Star className="h-4 w-4 fill-fg" aria-hidden="true" />
              {t("{} rating", fundi.rating.toFixed(1))}
            </span>
          )}
          {fundi.badges.map((badge) => (
            <Badge key={badge}>{t.say(badge)}</Badge>
          ))}
          {fundi.workType === "TEAM" && <Badge>{t("Team of {}", fundi.teamSize ?? 2)}</Badge>}
        </div>
      </PageHeader>
      <TestModeNote className="mt-6" />

      <div className="mt-8">
        <FeeCard paidUntil={fundi.paidUntil} payment={feePayment} />
      </div>

      <div className="mt-10">
        <StatGrid
          stats={[
            { label: t("Earned"), value: formatRwf(total("RELEASED")), note: t("From finished jobs"), icon: Banknote },
            { label: t("Held for you"), value: formatRwf(total("HELD")), note: t("Released when you finish"), icon: ShieldCheck },
            { label: t("Job offers"), value: String(offers.length), note: t("In your areas now"), icon: Inbox },
            { label: t("Jobs done"), value: String(fundi.jobsDone), note: t("With KoFi"), icon: BadgeCheck },
          ]}
        />
      </div>

      <section id="my-jobs" className="mt-16">
        <SectionTitle title={t("My jobs")} />
        <div className="mt-6 grid grid-cols-1 gap-5">
          {active.length > 0 ? (
            active.map(({ payments: [payment], ...job }) => (
              <ActiveJob key={job.id} job={job} paid={payment?.status === "HELD"} step={steps.get(job.id)!} />
            ))
          ) : (
            <EmptyState icon={Briefcase} title={t("No active jobs")}>
              {offers.length > 0
                ? t("Accept an offer below and it will appear here.")
                : t("When you get a job, the address and phone number appear here.")}
            </EmptyState>
          )}
        </div>
      </section>

      <section className="mt-16">
        <SectionTitle title={t("Job offers")} note={t("New jobs that match your skills and areas.")} />
        <div className="mt-6 grid grid-cols-1 gap-5">
          {offers.length > 0 ? (
            offers.map((job) => <OfferCard key={job.id} job={job} late={isPastDay(job.date)} />)
          ) : (
            <EmptyState icon={Inbox} title={t("No new offers right now")}>
              {t("Keep this page open. New jobs appear by themselves.")}
            </EmptyState>
          )}
        </div>
      </section>

      {quotes.length > 0 && (
        <section className="mt-16">
          <SectionTitle title={t("Quotes I sent")} />
          <ul className={`${cardClass} mt-6 divide-y divide-fg/10`}>
            {quotes.map((quote) => (
              <li key={quote.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 p-5 sm:px-7">
                <div>
                  <p className="font-medium">{quote.job.title}</p>
                  <p className="text-sm text-fg/65">
                    {formatRwf(quote.amount)} · {t.count(quote.days, "{} day", "{} days")} · {quote.job.area}
                  </p>
                </div>
                <Badge tone={quote.status === "ACCEPTED" ? "solid" : quote.status === "SENT" ? "outline" : "muted"}>
                  {quote.status === "ACCEPTED"
                    ? t("You were chosen")
                    : quote.status === "SENT"
                      ? t("Waiting for the customer")
                      : t("Not chosen")}
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      )}

      {finished.length > 0 && (
        <section className="mt-16">
          <SectionTitle title={t("Finished jobs")} />
          <ul className={`${cardClass} mt-6 divide-y divide-fg/10`}>
            {finished.map((job) => (
              <li key={job.id} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 p-5 sm:px-7">
                <div>
                  <p className="font-medium">{job.title}</p>
                  <p className="text-sm text-fg/65">
                    {t.day(job.date)} · {job.area}
                    {job.price ? ` · ${formatRwf(job.price)}` : ""}
                  </p>
                  {job.rating && (
                    <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-fg/75">
                      <Stars rating={job.rating} />
                      {job.review && `“${job.review}”`}
                    </p>
                  )}
                </div>
                <div className="sm:text-right">
                  <PaymentBadge status={job.payments[0]?.status ?? "PENDING"} />
                  {job.payments[0]?.status !== "RELEASED" && (
                    <p className="mt-1.5 max-w-60 text-sm text-fg/70">{steps.get(job.id)?.text}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
