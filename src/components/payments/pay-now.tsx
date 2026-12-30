"use client";

import { useState } from "react";
import { PayFields } from "@/components/pay-fields";
import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form";
import { useAction } from "@/components/use-action";
import { type PayTarget, payNow } from "@/lib/actions/payments";
import { formatRwf } from "@/lib/format";
import { checkPayPhone } from "@/lib/validation";
import { useT } from "@/i18n/client";

/** The customer picks the number that will pay */
export function PayNow({
  target,
  amount,
  label,
  quiet = false,
  asksPhone,
}: {
  target: PayTarget;
  amount: number;
  label: string;
  quiet?: boolean; // a small link instead of a big button
  asksPhone: boolean; // true when a request goes to the phone, false when staff collect the money
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState("MOMO");
  const [phone, setPhone] = useState("");
  const { pending, error, setError, run } = useAction();

  if (!open) {
    return quiet ? (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="min-h-10 justify-self-start text-sm font-medium underline decoration-fg/30 underline-offset-4 hover:decoration-fg"
      >
        {label}
      </button>
    ) : (
      <Button className="justify-self-start max-sm:w-full" onClick={() => setOpen(true)}>
        {label}
      </Button>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const pay = checkPayPhone(method, phone);
        if (!pay.ok) return setError(pay.error);
        run(
          () => payNow(target, method, phone),
          () => {
            setOpen(false);
            // With a request on the phone, the page itself shows the next step
            if (!asksPhone) toast(t("Number saved"), t("KoFi contacts you to collect the payment."));
          },
        );
      }}
      className="grid w-full max-w-md animate-pop gap-4"
    >
      <p className="font-medium">{t("Which number will pay {}?", formatRwf(amount))}</p>
      <PayFields
        idPrefix={`pay-${"jobId" in target ? target.jobId : "orderId" in target ? target.orderId : "fee"}`}
        method={method}
        phone={phone}
        onMethod={setMethod}
        onPhone={setPhone}
      />
      <FormError>{error}</FormError>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" pending={pending}>
          {asksPhone ? t("Send request") : t("Confirm number")}
        </Button>
        <Button variant="ghost" disabled={pending} onClick={() => setOpen(false)}>
          {t("Not now")}
        </Button>
      </div>
    </form>
  );
}
