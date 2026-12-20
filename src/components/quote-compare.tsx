"use client";

import Link from "next/link";
import { BadgeCheck, Star } from "lucide-react";
import { Badge } from "@/components/status-badge";
import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm";
import { FormError } from "@/components/ui/form";
import { Avatar } from "@/components/ui/layout";
import { useAction } from "@/components/use-action";
import { acceptQuote, declineQuote } from "@/lib/actions/jobs";
import { formatRwf, initialsOf } from "@/lib/format";
import { useT } from "@/i18n/client";

export type Offer = {
  id: string;
  amount: number;
  days: number;
  message: string;
  materials: { name: string; quantity: string }[];
  fundi: { id: string; name: string; rating: number; jobsDone: number; teamSize: number | null };
  tags: string[];
};

export function QuoteCompare({ offers }: { offers: Offer[] }) {
  const t = useT();
  const { pending, error, run } = useAction();

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className={`grid grid-cols-1 gap-4 ${offers.length > 1 ? "lg:grid-cols-2" : ""}`}>
        {offers.map(({ id, amount, days, message, materials, fundi, tags }) => (
          <article key={id} className="flex min-w-0 flex-col rounded-2xl border border-fg/15 p-4 sm:p-6">
            <div className="flex items-start gap-3">
              <Avatar initials={initialsOf(fundi.name)} />
              <div className="min-w-0 flex-1">
                <h4 className="flex items-center gap-1.5 font-medium">
                  <Link
                    href={`/fundis/${fundi.id}`}
                    className="truncate underline decoration-fg/30 underline-offset-4 hover:decoration-fg"
                  >
                    {fundi.name}
                  </Link>
                  <BadgeCheck className="h-4 w-4 shrink-0" aria-label={t("Verified fundi")} />
                </h4>
                <p className="mt-0.5 flex flex-wrap items-center gap-1 text-sm text-fg/65">
                  {fundi.jobsDone > 0 ? (
                    <>
                      {fundi.rating > 0 && (
                        <>
                          <Star className="h-3.5 w-3.5 fill-fg text-fg" aria-hidden="true" />
                          {`${fundi.rating.toFixed(1)} · `}
                        </>
                      )}
                      {t.count(fundi.jobsDone, "{} job", "{} jobs")}
                    </>
                  ) : (
                    t("New on KoFi")
                  )}
                  {fundi.teamSize ? ` · ${t("Team of {}", fundi.teamSize)}` : ""}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="font-heading text-2xl font-semibold tracking-tight">{formatRwf(amount)}</p>
              <p className="text-sm text-fg/65">{t.count(days, "{} day of work", "{} days of work")}</p>
            </div>
            {tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Badge key={tag}>{t.say(tag)}</Badge>
                ))}
              </div>
            )}

            <p className="mt-4 leading-relaxed text-fg/80">“{message}”</p>
            {materials.length > 0 && (
              <div className="mt-4 rounded-2xl bg-faint p-4 text-sm">
                <p className="font-medium">{t("Materials you need to buy")}</p>
                <ul className="mt-2 grid gap-1 text-fg/75">
                  {materials.map((row) => (
                    <li key={row.name} className="flex justify-between gap-4">
                      <span>{row.name}</span>
                      <span className="shrink-0">{row.quantity}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
              <Button size="sm" disabled={pending} onClick={() => run(() => acceptQuote(id), () => toast(t("{} is your fundi", fundi.name), t("Next, pay safely with KoFi.")))}>
                {t("Accept this quote")}
              </Button>
              <ConfirmButton
                label={t("Decline")}
                question={t("Decline it?")}
                confirmLabel={t("Yes")}
                pending={pending}
                onConfirm={() => run(() => declineQuote(id), () => toast(t("Quote declined")))}
              />
            </div>
          </article>
        ))}
      </div>
      <FormError>{error}</FormError>
    </div>
  );
}
