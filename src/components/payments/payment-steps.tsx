import { Check, CircleAlert, Loader2 } from "lucide-react";
import { paymentMode } from "@/lib/payments";
import type { PayStage } from "@/lib/next-step";
import { getT } from "@/i18n/server";

/** Which step is being done now. Everything before it is finished. */
const NOW: Record<PayStage, number> = {
  unpaid: 0, asked: 1, failed: 1, collect: 1, held: 3, sending: 3, paid: 4, refunding: 1, refunded: 3, free: 0,
};

/** The way of the money: request, approve, held by KoFi, paid out */
export async function PaymentSteps({ stage, receiver }: { stage: PayStage; receiver: "fundi" | "shop" }) {
  const t = await getT();
  const test = paymentMode() === "test";
  const last = receiver === "shop" ? t("Shop is paid") : t("Fundi is paid");
  const steps =
    stage === "refunding" || stage === "refunded"
      ? [t("You paid"), t("KoFi sends it back"), t("Refunded")]
      : [
          test ? t("Request sent") : t("Number saved"),
          test ? t("You approve") : t("You pay"),
          t("KoFi holds it"),
          last,
        ];
  const now = NOW[stage];
  const busy = stage === "asked" || stage === "sending" || stage === "refunding";

  return (
    <ol className="flex" aria-label={t("Payment steps")}>
      {steps.map((step, index) => {
        const done = index < now;
        const current = index === now;
        return (
          <li key={step} aria-current={current ? "step" : undefined} className="relative flex-1 px-1 text-center">
            {index > 0 && (
              <span
                aria-hidden="true"
                className={`absolute top-3 right-[calc(50%+1.1rem)] left-[calc(-50%+1.1rem)] h-px ${index <= now ? "bg-fg" : "bg-fg/20"}`}
              />
            )}
            <span
              className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full text-xs tabular-nums ${
                done ? "bg-fg text-bg" : current ? "border-2 border-fg" : "border border-fg/25 text-fg/65"
              }`}
            >
              {done ? (
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
              ) : current && stage === "failed" ? (
                <CircleAlert className="h-3.5 w-3.5" aria-hidden="true" />
              ) : current && busy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              ) : (
                index + 1
              )}
            </span>
            <span className={`mt-2 block text-xs leading-tight ${current ? "font-medium" : "text-fg/65"}`}>
              {step}
              <span className="sr-only"> ({done ? t("done") : t("not yet")})</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
