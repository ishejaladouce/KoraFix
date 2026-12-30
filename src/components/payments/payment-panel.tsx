import { PayNow } from "@/components/payments/pay-now";
import { PaymentSteps } from "@/components/payments/payment-steps";
import { TestPhone } from "@/components/payments/test-phone";
import type { PayTarget } from "@/lib/actions/payments";
import { formatPhone, formatRwf } from "@/lib/format";
import { payStage } from "@/lib/next-step";
import { chargeState, paymentMode } from "@/lib/payments";
import { METHOD_LABEL } from "@/lib/status";
import type { Payment, Transfer } from "@/generated/prisma/client";
import type { JobStatus, OrderStatus } from "@/generated/prisma/enums";
import { getT } from "@/i18n/server";

/** The payment of one job or order: how much, how far it is, and the button to pay. Words about "what now" are in <NextStep>. */
export async function PaymentPanel({
  target,
  amount,
  payment,
  status,
}: {
  target: PayTarget;
  amount: number;
  payment?: Payment & { transfers: Transfer[] };
  status: JobStatus | OrderStatus;
}) {
  const t = await getT();
  const stage = payStage(payment, status);
  const charge = payment && stage === "asked" ? chargeState(payment.transfers) : null;
  const asksPhone = paymentMode() === "test";

  return (
    <div className="grid gap-5 rounded-2xl border border-fg/15 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-medium">
          {t("Payment")} · {formatRwf(payment?.amount ?? amount)}
        </p>
        {payment?.phone && (
          <p className="text-sm text-fg/65">
            {METHOD_LABEL[payment.method]} · {formatPhone(payment.phone)}
          </p>
        )}
      </div>

      <PaymentSteps stage={stage} receiver={"orderId" in target ? "shop" : "fundi"} />

      {payment?.phone && charge?.state === "waiting" && (
        <div className="border-t border-fg/10 pt-5">
          <TestPhone
            key={charge.id}
            transferId={charge.id}
            amount={payment.amount}
            method={payment.method}
            phone={payment.phone}
            secondsLeft={charge.secondsLeft}
          />
        </div>
      )}
      {(stage === "unpaid" || stage === "failed") && (
        <PayNow
          target={target}
          amount={amount}
          label={stage === "failed" ? t("Try again") : t("Pay {}", formatRwf(amount))}
          asksPhone={asksPhone}
        />
      )}
      {stage === "collect" && (
        <PayNow target={target} amount={amount} label={t("Change number")} quiet asksPhone={false} />
      )}
    </div>
  );
}
