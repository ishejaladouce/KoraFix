"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form";
import { useAction } from "@/components/use-action";
import { answerTestPhone } from "@/lib/actions/payments";
import { formatPhone, formatRwf } from "@/lib/format";
import { METHOD_LABEL } from "@/lib/status";
import { useT } from "@/i18n/client";

/** A real MoMo payment needs a moment too. So the practice one shows "processing" long enough to read it. */
const PROCESSING_MS = 1500;

/** Shows the payment request the way it arrives on the customer's phone. Test mode only. */
export function TestPhone({
  transferId,
  amount,
  method,
  phone,
  secondsLeft,
}: {
  transferId: string;
  amount: number;
  method: keyof typeof METHOD_LABEL;
  phone: string;
  secondsLeft: number;
}) {
  const t = useT();
  const router = useRouter();
  const { pending, error, run } = useAction();
  const [approving, setApproving] = useState(false);
  const [left, setLeft] = useState(secondsLeft);

  useEffect(() => {
    const end = Date.now() + secondsLeft * 1000;
    const timer = setInterval(() => {
      const seconds = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(seconds);
      if (seconds === 0) {
        clearInterval(timer);
        router.refresh(); // the server now says "out of time" and offers to try again
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft, router]);

  // The page itself says what happened, with the next step
  function answer(approve: boolean) {
    setApproving(approve);
    run(async () => {
      if (approve) await new Promise((resolve) => setTimeout(resolve, PROCESSING_MS));
      return answerTestPhone(transferId, approve);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-x-10 gap-y-6" role="group" aria-label={t("Payment request")}>
      <div className="mx-auto w-full max-w-[14rem] animate-pop rounded-[2.2rem] border border-fg/30 bg-bg p-2 shadow-lift sm:mx-0">
        <div className="theme-light relative overflow-hidden rounded-[1.8rem] bg-surface px-5 pt-8 pb-4 text-center text-fg">
          <span aria-hidden="true" className="absolute top-2.5 left-1/2 h-1.5 w-14 -translate-x-1/2 rounded-full bg-fg/85" />
          <p className="text-xs tracking-[0.14em] text-fg/65 uppercase">{METHOD_LABEL[method]}</p>
          <p className="mt-3 text-sm text-fg/75">{t("Pay KoFi")}</p>
          <p className="mt-0.5 font-heading text-2xl font-medium tracking-tight tabular-nums">{formatRwf(amount)}</p>
          <p className="mt-1 text-xs text-fg/65">{t("from {}", formatPhone(phone))}</p>
          <div className="mt-4 grid gap-1.5">
            <Button size="sm" className="w-full" pending={pending && approving} disabled={pending} onClick={() => answer(true)}>
              {t("Approve")}
            </Button>
            <Button size="sm" variant="ghost" className="w-full" disabled={pending} onClick={() => answer(false)}>
              {t("Decline")}
            </Button>
          </div>
        </div>
      </div>
      <div className="min-w-0 flex-1 basis-56" aria-live="polite">
        {pending && approving ? (
          <>
            <p className="flex items-center gap-2.5 text-lg font-medium">
              <Loader2 className="h-5 w-5 shrink-0 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              {t("Processing your payment")}
            </p>
            <p className="mt-1.5 max-w-sm text-sm text-fg/75">{t("This takes a few seconds. Please keep this page open.")}</p>
          </>
        ) : (
          <>
            <p className="text-lg font-medium">{t("Check your phone")}</p>
            <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-fg/75">
              {t("Test mode: press Approve here. With real payments, you type your PIN on your own phone. KoFi never asks for it.")}
            </p>
          </>
        )}
        {!pending && (
          <p className="mt-3 text-sm text-fg/75 tabular-nums" aria-live="off">
            {t("Time left: {}", `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`)}
          </p>
        )}
        <div className="mt-3 empty:hidden">
          <FormError>{error}</FormError>
        </div>
      </div>
    </div>
  );
}
