import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgeCheck, Star, Users } from "lucide-react";
import { ActiveJob } from "@/components/active-job";
import { OfferCard } from "@/components/offer-card";
import { formatRwf } from "@/data/services";
import { CURRENT_FUNDI_ID, getFundi, getJob, jobs, payments, quotes } from "@/data/sample";

export const metadata: Metadata = {
  title: "Fundi portal — KoFi",
};

export default function FundiPage() {
  const fundi = getFundi(CURRENT_FUNDI_ID);

  if (!fundi) {
    notFound();
  }

  // Offers: open jobs in the areas this fundi works in
  const offers = jobs.filter((job) => job.status === "requested" && fundi.areas.includes(job.area));
  const myJobs = jobs.filter((job) => job.fundiId === fundi.id);
  const activeJobs = myJobs.filter((job) => job.status === "assigned" || job.status === "in_progress");
  const myJobIds = myJobs.map((job) => job.id);
  const myPayments = payments.filter((payment) => payment.kind === "job" && myJobIds.includes(payment.refId));
  const earned = myPayments.filter((p) => p.status === "released").reduce((sum, p) => sum + p.amount, 0);
  const waiting = myPayments.filter((p) => p.status === "held").reduce((sum, p) => sum + p.amount, 0);
  const myQuotes = quotes.filter((quote) => quote.fundiId === fundi.id);

  const stats = [
    { label: "Earned", value: formatRwf(earned), note: "Paid to your MoMo" },
    { label: "Waiting", value: formatRwf(waiting), note: "Paid when customers confirm" },
    { label: "Jobs done", value: String(fundi.jobsDone), note: "With KoFi" },
  ];

  return (
    <main className="mx-auto max-w-5xl px-5 py-14 sm:px-8 md:py-20">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-taupe">Fundi portal</p>
      <h1 className="mt-4 flex items-center gap-3 text-5xl leading-[1.05]">
        Hello, {fundi.name.split(" ")[0]}
        {fundi.verified && <BadgeCheck size={28} strokeWidth={1.5} className="text-taupe" aria-label="Verified" />}
      </h1>
      <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-ink/60">
        <Star size={14} strokeWidth={1.5} className="fill-ink text-ink" />
        {fundi.rating.toFixed(1)} · {fundi.skills.join(", ")} · {fundi.areas.join(", ")}
      </p>
      {fundi.badges.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {fundi.badges.map((badge) => (
            <span key={badge} className="rounded-full border border-ink/15 px-3 py-1 text-xs">
              {badge}
            </span>
          ))}
        </div>
      )}

      {/* Earnings */}
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl bg-white/60 p-6">
            <p className="text-xs text-ink/50">{stat.label}</p>
            <p className="mt-2 font-serif text-3xl">{stat.value}</p>
            <p className="mt-1 text-xs text-ink/50">{stat.note}</p>
          </div>
        ))}
      </div>

      {/* Offers */}
      <section className="mt-16">
        <h2 className="text-3xl">New job offers</h2>
        {offers.length === 0 ? (
          <p className="mt-4 text-sm text-ink/50">No new offers. We will send you an SMS when one comes.</p>
        ) : (
          <div className="mt-6 space-y-4">
            {offers.map((job) => (
              <OfferCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </section>

      {/* Active jobs */}
      <section className="mt-16">
        <h2 className="text-3xl">My jobs</h2>
        {activeJobs.length === 0 ? (
          <p className="mt-4 text-sm text-ink/50">No jobs right now.</p>
        ) : (
          <div className="mt-6 space-y-4">
            {activeJobs.map((job) => (
              <ActiveJob key={job.id} job={job} />
            ))}
          </div>
        )}
      </section>

      {/* Quotes */}
      <section className="mt-16">
        <h2 className="text-3xl">Quotes I sent</h2>
        {myQuotes.length === 0 ? (
          <p className="mt-4 text-sm text-ink/50">No quotes yet.</p>
        ) : (
          <div className="mt-6 space-y-3">
            {myQuotes.map((quote) => (
              <div key={quote.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/60 p-5">
                <div>
                  <p className="font-medium">{getJob(quote.jobId)?.title}</p>
                  <p className="text-sm text-ink/60">
                    {formatRwf(quote.amount)} · {quote.days} days
                  </p>
                </div>
                <span className="rounded-full bg-taupe/20 px-3 py-1 text-[11px] font-medium">
                  {quote.status === "sent" ? "Waiting for customer" : quote.status === "accepted" ? "Chosen" : "Not chosen"}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Team (team leaders only) */}
      {fundi.workType === "team" && (
        <section className="mt-16 rounded-2xl bg-white/60 p-6">
          <Users size={20} strokeWidth={1.5} />
          <h2 className="mt-4 text-3xl">My team</h2>
          <p className="mt-2 text-sm text-ink/60">
            Team of {fundi.teamSize}. You are responsible for your helpers on every KoFi job.
          </p>
        </section>
      )}

      <p className="mt-16 text-center text-xs text-ink/50">
        No smartphone? You get the same offers by SMS and can reply YES or NO.
      </p>
    </main>
  );
}