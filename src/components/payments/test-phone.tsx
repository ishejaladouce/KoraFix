"use client";

import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form";
import { useAction } from "@/components/use-action";
import { answerTestPhone } from "@/lib/actions/payments";
import { formatPhone, formatRwf } from "@/lib/format";
import { METHOD_LABEL } from "@/lib/status";
import { useT } from "@/i18n/client";

/** Shows the payment request the way it arrives on the customer's phone. Test mode only. */
export function TestPhone({
  transferId,
  amount,
  method,
  phone,
}: {
  transferId: string;
  amount: number;
  method: keyof typeof METHOD_LABEL;
  phone: string;
}) {
  const t = useT();
  const { pending, error, run } = useAction();
  const answer = (approve: boolean) =>
    run(
      () => answerTestPhone(transferId, approve),
      () => toast(approve ? t("Paid. KoFi holds your money safely.") : t("Payment declined. Nothing was paid.")),
    );

  return (
    <div className="flex flex-wrap items-center gap-x-10 gap-y-7" role="group" aria-label={t("Payment request")}>
      <div className="mx-auto w-full max-w-[15rem] animate-pop rounded-[2.4rem] border border-fg/30 bg-bg p-2.5 shadow-lift sm:mx-0">
        <div className="theme-light relative overflow-hidden rounded-[1.9rem] bg-surface px-5 pt-9 pb-5 text-center text-fg">
          <span aria-hidden="true" className="absolute top-2.5 left-1/2 h-1.5 w-14 -translate-x-1/2 rounded-full bg-fg/85" />
          <p className="text-xs tracking-[0.14em] text-fg/65 uppercase">{METHOD_LABEL[method]}</p>
          <p className="mt-4 text-sm text-fg/75">{t("Pay KoFi")}</p>
          <p className="mt-0.5 font-heading text-[1.7rem] font-medium tracking-tight tabular-nums">{formatRwf(amount)}</p>
          <p className="mt-1 text-xs text-fg/65">{t("from {}", formatPhone(phone))}</p>
          <div className="mt-5 grid gap-1.5">
            <Button size="sm" className="w-full" pending={pending} onClick={() => answer(true)}>
              {t("Approve")}
            </Button>
            <Button size="sm" variant="ghost" className="w-full" disabled={pending} onClick={() => answer(false)}>
              {t("Decline")}
            </Button>
          </div>
        </div>
      </div>
      <div className="min-w-0 flex-1 basis-56">
        <p className="font-heading text-2xl">{t("Check your phone")}</p>
        <p className="mt-2 max-w-sm text-fg/75">
          {t("This is how the request looks on your phone. With real payments, you type your secret PIN there. KoFi never asks for it.")}
        </p>
        <p className="mt-3 text-sm text-fg/65">{t("Test mode. The request works for 3 minutes.")}</p>
        <div className="mt-3 empty:hidden">
          <FormError>{error}</FormError>
        </div>
      </div>
    </div>
  );
}
