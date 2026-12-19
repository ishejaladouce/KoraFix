import { CircleAlert, ShieldCheck } from "lucide-react";
import { PayNow } from "@/components/payments/pay-now";
import { TestPhone } from "@/components/payments/test-phone";
import { PaymentBadge } from "@/components/status-badge";
import type { PayTarget } from "@/lib/actions/payments";
import { formatPhone, formatRwf } from "@/lib/format";
import { chargeState, paymentMode } from "@/lib/payments";
import { METHOD_LABEL } from "@/lib/status";
import type { Payment, Transfer } from "@/generated/prisma/client";
import { getT } from "@/i18n/server";

/** Everything the customer needs to pay one job or order, and to see where the money is */
export async function PaymentPanel({
  target,
  amount,
  payment,
  heldText,
}: {
  target: PayTarget;
  amount: number;
  payment?: Payment & { transfers: Transfer[] };
  heldText: string;
}) {
  const t = await getT();
  const asksPhone = paymentMode() === "test";
  const charge = payment?.status === "PENDING" ? chargeState(payment.transfers) : null;
  const box = "rounded-2xl border border-fg/15 p-5";

  if (payment && charge?.state === "waiting" && payment.phone && asksPhone) {
    return (
      <div className={`${box} sm:p-7`}>
        <TestPhone transferId={charge.id} amount={payment.amount} method={payment.method} phone={payment.phone} />
      </div>
    );
  }

  if (payment && payment.status !== "PENDING") {
    return (
      <div className={`${box} flex flex-wrap items-center justify-between gap-x-6 gap-y-3`}>
        <div>
          <p className="font-medium">
            {formatRwf(payment.amount)} · {METHOD_LABEL[payment.method]}
          </p>
          {payment.status === "HELD" && <p className="mt-0.5 text-sm text-fg/70">{heldText}</p>}
        </div>
        <PaymentBadge status={payment.status} />
      </div>
    );
  }

  // Staff collect the money by hand: the number is already known
  if (payment?.phone && !asksPhone) {
    return (
      <div className={`${box} flex flex-wrap items-center justify-between gap-x-6 gap-y-3`}>
        <div>
          <p className="font-medium">
            {formatRwf(payment.amount)} · {METHOD_LABEL[payment.method]} · {formatPhone(payment.phone)}
          </p>
          <p className="mt-0.5 text-sm text-fg/70">{t("We will contact you on this number to collect the payment.")}</p>
        </div>
        <PaymentBadge status={payment.status} />
        <PayNow target={target} amount={amount} label={t("Change number")} quiet asksPhone={false} />
      </div>
    );
  }

  const failed = charge?.state === "failed";
  const Icon = failed ? CircleAlert : ShieldCheck;
  return (
    <div className={`${box} flex flex-wrap items-center justify-between gap-4`}>
      <p className="flex max-w-md items-start gap-3 text-sm text-fg/75">
        <Icon className="mt-0.5 h-5 w-5 shrink-0 text-fg" strokeWidth={1.75} aria-hidden="true" />
        <span>
          <strong className="block text-base font-medium text-fg">
            {failed ? t("The payment did not go through") : t("Pay safely with KoFi")}
          </strong>
          {failed ? t("{} Nothing was paid.", t.say(charge.reason)) : t("We hold your money and only release it when you share your code.")}
        </span>
      </p>
      <PayNow
        target={target}
        amount={amount}
        label={failed ? t("Try again") : t("Pay {}", formatRwf(amount))}
        asksPhone={asksPhone}
      />
    </div>
  );
}
