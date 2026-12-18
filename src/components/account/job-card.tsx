import { Phone, Star } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { CancelJob } from "@/components/account/cancel-job";
import { PayJob } from "@/components/account/pay-job";
import { Progress } from "@/components/progress";
import { type Offer, QuoteCompare } from "@/components/quote-compare";
import { RateJob, Stars } from "@/components/rate-job";
import { SecretCode } from "@/components/secret-code";
import { JobBadge, PaymentBadge } from "@/components/status-badge";
import { ButtonLink } from "@/components/ui/button";
import { Avatar, cardClass } from "@/components/ui/layout";
import { firstName, formatDay, formatPhone, formatRwf, initialsOf, plural } from "@/lib/format";
import { type AccountJob, readMaterials } from "@/lib/queries/account";
import { METHOD_LABEL, SLOT_LABEL } from "@/lib/status";

const QUICK = { steps: ["Requested", "Fundi confirmed", "In progress", "Done"], order: ["REQUESTED", "ASSIGNED", "IN_PROGRESS", "COMPLETED"] };
const QUOTED = { steps: ["Sent", "Quotes", "Fundi chosen", "Working", "Done"], order: ["REQUESTED", "QUOTED", "ASSIGNED", "IN_PROGRESS", "COMPLETED"] };

/** Waiting quotes, with a label on the cheapest, fastest and best rated */
function offersOf(job: AccountJob): Offer[] {
  const waiting = job.quotes.filter((quote) => quote.status === "SENT");
  const only = (pick: (quote: (typeof waiting)[number]) => number) => {
    const best = Math.min(...waiting.map(pick));
    const winners = waiting.filter((quote) => pick(quote) === best);
    return winners.length === 1 ? winners[0].id : null;
  };
  const compare = waiting.length > 1;
  const cheapest = compare && only((quote) => quote.amount);
  const fastest = compare && only((quote) => quote.days);
  const topRated = compare && only((quote) => -quote.fundi.rating);

  return waiting.map((quote) => ({
    id: quote.id,
    amount: quote.amount,
    days: quote.days,
    message: quote.message,
    materials: readMaterials(quote.materials),
    fundi: {
      name: quote.fundi.name,
      rating: quote.fundi.rating,
      jobsDone: quote.fundi.jobsDone,
      teamSize: quote.fundi.workType === "TEAM" ? quote.fundi.teamSize : null,
    },
    tags: [
      quote.id === cheapest && "Lowest price",
      quote.id === fastest && "Fastest",
      quote.id === topRated && "Best rated",
    ].filter((tag): tag is string => Boolean(tag)),
  }));
}

export function JobCard({ job }: { job: AccountJob }) {
  const flow = job.kind === "QUOTE" ? QUOTED : QUICK;
  const offers = offersOf(job);
  const payment = job.payments[0];
  const open = job.status === "REQUESTED" || job.status === "QUOTED";
  const confirmed = job.status === "ASSIGNED" || job.status === "IN_PROGRESS";
  const accepted = job.quotes.find((quote) => quote.status === "ACCEPTED");
  const materials = readMaterials(accepted?.materials);

  return (
    <article id={`job-${job.id}`} className={`${cardClass} p-5 sm:p-8`}>
      <div className="flex items-start gap-4">
        <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-beige sm:flex">
          <CategoryIcon category={job.category} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <h3 className="text-xl sm:text-2xl">{job.title}</h3>
            <JobBadge status={job.status} />
          </div>
          <p className="mt-1.5 text-ink/65">
            {formatDay(job.date)}, {SLOT_LABEL[job.slot].toLowerCase()} · {job.area}
            {job.price ? ` · ${formatRwf(job.price)}` : ""}
          </p>
        </div>
      </div>

      <div className="mt-7">
        <Progress steps={flow.steps} current={flow.order.indexOf(job.status)} />
      </div>

      <div className="mt-7 grid gap-4">
        {job.status === "REQUESTED" && (
          <p className="rounded-2xl bg-cream p-5 text-ink/75">
            {job.kind === "QUOTE"
              ? `Verified fundis in ${job.area} can see your request. Their prices will appear here.`
              : `Verified fundis in ${job.area} can see your job. The first one to accept will appear here.`}
          </p>
        )}

        {offers.length > 0 && (
          <div>
            <p className="mb-3 font-medium">
              {plural(offers.length, "fundi has", "fundis have")} sent a price
            </p>
            <QuoteCompare offers={offers} />
          </div>
        )}

        {confirmed && job.fundi && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink/15 p-5">
            <div className="flex items-center gap-3">
              <Avatar initials={initialsOf(job.fundi.name)} dark />
              <div>
                <p className="text-sm text-ink/65">Your fundi</p>
                <p className="font-medium">{job.fundi.name}</p>
                {job.fundi.rating > 0 && (
                  <p className="flex items-center gap-1 text-sm text-ink/65">
                    <Star className="h-3.5 w-3.5 fill-ink text-ink" aria-hidden="true" />
                    {job.fundi.rating.toFixed(1)} · {plural(job.fundi.jobsDone, "job")}
                  </p>
                )}
              </div>
            </div>
            <a
              href={`tel:${job.fundi.phone}`}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-ink/20 px-5 text-sm font-medium transition hover:border-ink"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {formatPhone(job.fundi.phone)}
            </a>
          </div>
        )}

        {confirmed && materials.length > 0 && (
          <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl bg-cream p-5">
            <div className="text-sm">
              <p className="text-base font-medium">Materials to buy before the job</p>
              <ul className="mt-1.5 grid gap-0.5 text-ink/75">
                {materials.map((row) => (
                  <li key={row.name}>
                    {row.name}
                    {row.quantity && `: ${row.quantity}`}
                  </li>
                ))}
              </ul>
            </div>
            <ButtonLink href="/materials" variant="outline" size="sm">
              Buy materials
            </ButtonLink>
          </div>
        )}

        {confirmed && job.price && !payment && <PayJob jobId={job.id} amount={job.price} />}
        {confirmed && job.price && payment && (
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-2xl border border-ink/15 p-5">
            <div>
              <p className="font-medium">
                {formatRwf(payment.amount)} · {METHOD_LABEL[payment.method]}
                {payment.phone && ` · ${formatPhone(payment.phone)}`}
              </p>
              <p className="mt-0.5 text-sm text-ink/70">
                {payment.status === "PENDING"
                  ? "We will contact you on this number to collect the payment."
                  : "Your money is safe with KoFi until the job is done."}
              </p>
            </div>
            <PaymentBadge status={payment.status} />
            {payment.status === "PENDING" && <PayJob jobId={job.id} amount={job.price} change />}
          </div>
        )}

        {confirmed && (
          <SecretCode label="Your completion code" code={job.completionCode}>
            Happy with the work? Give this code to {firstName(job.fundi?.name ?? "your fundi")}. It
            confirms the job is done and releases the payment. Never share it before that.
          </SecretCode>
        )}

        {open && <CancelJob jobId={job.id} />}
      </div>
    </article>
  );
}

/** Finished and cancelled jobs: one quiet row each */
export function PastJob({ job }: { job: AccountJob }) {
  const payment = job.payments[0];
  return (
    <li className="p-5 sm:px-8 sm:py-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div>
          <h3 className="text-lg">{job.title}</h3>
          <p className="mt-0.5 text-sm text-ink/65">
            {formatDay(job.date)} · {job.area}
            {job.fundi && job.status === "COMPLETED" ? ` · ${job.fundi.name}` : ""}
            {job.price && job.status === "COMPLETED" ? ` · ${formatRwf(job.price)}` : ""}
          </p>
          {job.rating && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink/70">
              <Stars rating={job.rating} />
              {job.review ? `“${job.review}”` : "Thank you for your rating"}
            </div>
          )}
        </div>
        <JobBadge status={job.status} />
      </div>
      {job.status === "COMPLETED" && job.price && !payment && (
        <div className="mt-4">
          <PayJob jobId={job.id} amount={job.price} />
        </div>
      )}
      {job.status === "COMPLETED" && !job.rating && job.fundi && (
        <div className="mt-4">
          <RateJob jobId={job.id} fundiName={firstName(job.fundi.name)} />
        </div>
      )}
    </li>
  );
}
