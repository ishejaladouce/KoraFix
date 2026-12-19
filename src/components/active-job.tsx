"use client";

import { MapPin, Phone, ShieldCheck, TriangleAlert } from "lucide-react";
import { CodeForm } from "@/components/code-form";
import { JobBadge } from "@/components/status-badge";
import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form";
import { Avatar, cardClass } from "@/components/ui/layout";
import { useAction } from "@/components/use-action";
import { finishJob, startJob } from "@/lib/actions/fundi";
import { formatPhone, formatRwf, initialsOf } from "@/lib/format";
import type { FundiJob } from "@/lib/queries/fundi";
import { SLOT_LABEL } from "@/lib/status";
import { useT } from "@/i18n/client";

export function ActiveJob({ job }: { job: FundiJob }) {
  const t = useT();
  const { pending, error, run } = useAction();
  const paid = job.payments.some((payment) => payment.status === "HELD");
  const started = job.status === "IN_PROGRESS";

  return (
    <article className={`${cardClass} p-5 sm:p-7`}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div>
          <h3 className="text-xl sm:text-2xl">{job.title}</h3>
          <p className="mt-1 text-fg/65">
            {t.day(job.date)}, {t.say(SLOT_LABEL[job.slot]).toLowerCase()}
            {job.price ? ` · ${formatRwf(job.price)}` : ""}
          </p>
        </div>
        <JobBadge status={job.status} />
      </div>

      <div className="mt-5 grid gap-4 rounded-2xl border border-fg/15 p-5 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="flex items-start gap-3">
          <Avatar initials={initialsOf(job.customerName)} />
          <div className="min-w-0">
            <p className="font-medium">{job.customerName}</p>
            <p className="flex items-start gap-1.5 text-fg/70">
              <MapPin className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
              {[job.address, job.area].filter(Boolean).join(", ")}
            </p>
          </div>
        </div>
        <a
          href={`tel:${job.customerPhone}`}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-fg/20 px-5 text-sm font-medium transition hover:border-fg"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          {formatPhone(job.customerPhone)}
        </a>
        {job.note && <p className="text-fg/80 sm:col-span-2">“{job.note}”</p>}
      </div>

      <p className="mt-4 flex items-start gap-2.5 text-sm text-fg/75">
        {paid ? (
          <>
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-fg" aria-hidden="true" />
            {t("The customer has paid. KoFi holds the money until you finish.")}
          </>
        ) : (
          <>
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-fg" aria-hidden="true" />
            {t("The customer has not paid yet. We show you here when the money arrives.")}
          </>
        )}
      </p>

      <div className="mt-5 grid justify-items-start gap-3">
        {started ? (
          <div className="w-full">
            <CodeForm
              id={`code-${job.id}`}
              label={t("Finished? Ask the customer for their 4-digit code.")}
              button={t("Finish job")}
              pending={pending}
              error={error}
              onSubmit={(code) =>
                run(
                  () => finishJob(job.id, code),
                  () => toast(t("Well done! The job is complete.")),
                )
              }
            />
          </div>
        ) : (
          <>
            <Button pending={pending} onClick={() => run(() => startJob(job.id))}>
              {t("Start job")}
            </Button>
            <FormError>{error}</FormError>
          </>
        )}
      </div>
    </article>
  );
}
