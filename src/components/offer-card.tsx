"use client";

import { useState } from "react";
import { CalendarDays, Lock, MapPin } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { SendQuoteForm } from "@/components/send-quote-form";
import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form";
import { cardClass } from "@/components/ui/layout";
import { useAction } from "@/components/use-action";
import { acceptJob } from "@/lib/actions/fundi";
import { formatRwf } from "@/lib/format";
import type { FundiOffer } from "@/lib/queries/fundi";
import { SLOT_LABEL } from "@/lib/status";
import { useT } from "@/i18n/client";

export function OfferCard({ job, late }: { job: FundiOffer; late: boolean }) {
  const t = useT();
  const [quoting, setQuoting] = useState(false);
  const { pending, error, run } = useAction();
  const isQuote = job.kind === "QUOTE";

  return (
    <article className={`${cardClass} p-5 sm:p-7`}>
      <div className="flex items-start gap-4">
        <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-soft sm:flex">
          <CategoryIcon category={job.category} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1">
            <div>
              <p className="text-sm text-muted">
                {isQuote ? t("The customer wants a quote") : t("Fixed price")}
              </p>
              <h3 className="mt-0.5 text-xl">{job.title}</h3>
            </div>
            <p className="font-heading text-2xl font-semibold tracking-tight">
              {job.price ? formatRwf(job.price) : t("You set the price")}
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-fg/70">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {job.area}
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              {t.day(job.date)}, {t.say(SLOT_LABEL[job.slot]).toLowerCase()}
              {late && ` ${t("(agree a new day)")}`}
            </span>
          </div>
          {job.note && <p className="mt-4 leading-relaxed text-fg/80">“{job.note}”</p>}
        </div>
      </div>

      {quoting ? (
        <SendQuoteForm jobId={job.id} onCancel={() => setQuoting(false)} />
      ) : (
        <div className="mt-5 grid gap-4 border-t border-fg/10 pt-5">
          <FormError>{error}</FormError>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="flex max-w-sm items-start gap-2 text-sm text-fg/65">
              <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {isQuote && job._count.quotes > 0
                ? t.count(job._count.quotes, "{} other fundi has sent a quote.", "{} other fundis have sent a quote.")
                : t("You see the address and phone number after you get the job.")}
            </p>
            {isQuote ? (
              <Button onClick={() => setQuoting(true)}>{t("Write a quote")}</Button>
            ) : (
              <Button
                pending={pending}
                onClick={() =>
                  run(
                    () => acceptJob(job.id),
                    () => {
                      toast(t("The job is yours. Call the customer to say hello."));
                      document.getElementById("my-jobs")?.scrollIntoView();
                    },
                  )
                }
              >
                {t("Accept job")}
              </Button>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
