import { BadgeCheck, CalendarClock } from "lucide-react";
import { PayNow } from "@/components/payments/pay-now";
import { TestPhone } from "@/components/payments/test-phone";
import { formatRwf } from "@/lib/format";
import { FUNDI_FEE, feePaid } from "@/lib/membership";
import { chargeState, paymentMode, type ChargeInfo } from "@/lib/payments";
import type { PayMethod } from "@/generated/prisma/enums";
import { getT } from "@/i18n/server";

type FeePayment = { amount: number; method: PayMethod; phone: string | null; transfers: ChargeInfo[] } | null;

/** The fundi's monthly fee: paid until when, or how to pay it now */
export async function FeeCard({ paidUntil, payment }: { paidUntil: Date | null; payment: FeePayment }) {
  const t = await getT();
  const paid = feePaid(paidUntil);
  const charge = payment ? chargeState(payment.transfers) : null;
  const asksPhone = paymentMode() === "test";
  const waiting = payment?.phone && charge?.state === "waiting" ? charge : null;

  return (
    <section
      aria-labelledby="fee-title"
      className={`grid gap-5 rounded-3xl border p-5 sm:p-6 ${paid ? "border-fg/10" : "border-fg bg-fg/[0.03]"}`}
    >
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-fg/20">
          {paid ? (
            <BadgeCheck className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <CalendarClock className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="fee-title" className="font-medium">
            {paid ? t("Monthly fee paid until {}", t.date(paidUntil!)) : t("Pay your monthly fee to take jobs")}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-fg/70">
            {paid
              ? t("Customers can see you and you can take jobs.")
              : t("{} a month. Right after you pay, customers can see you and you can take jobs.", formatRwf(FUNDI_FEE))}
          </p>
          {charge?.state === "failed" && <p className="mt-2 text-sm font-medium">{t.say(charge.reason)}</p>}
        </div>
      </div>

      {waiting && payment?.phone ? (
        <div className="border-t border-fg/10 pt-5">
          <TestPhone
            key={waiting.id}
            transferId={waiting.id}
            amount={payment.amount}
            method={payment.method}
            phone={payment.phone}
            secondsLeft={waiting.secondsLeft}
          />
        </div>
      ) : (
        <PayNow
          target={{ fee: true }}
          amount={FUNDI_FEE}
          label={
            paid
              ? t("Pay next month early")
              : charge?.state === "failed"
                ? t("Try again")
                : t("Pay {}", formatRwf(FUNDI_FEE))
          }
          quiet={paid}
          asksPhone={asksPhone}
        />
      )}
    </section>
  );
}
