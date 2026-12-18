"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { PayFields } from "@/components/pay-fields";
import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form";
import { useAction } from "@/components/use-action";
import { payForJob } from "@/lib/actions/jobs";
import { formatRwf } from "@/lib/format";
import { checkPayPhone } from "@/lib/validation";

/** The customer picks the number that will pay for a confirmed job */
export function PayJob({ jobId, amount, change }: { jobId: string; amount: number; change?: boolean }) {
  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState("MOMO");
  const [phone, setPhone] = useState("");
  const { pending, error, setError, run } = useAction();

  if (!open) {
    return change ? (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="min-h-10 text-sm font-medium underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
      >
        Change number
      </button>
    ) : (
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink/15 p-5">
        <p className="flex max-w-md items-start gap-3 text-sm text-ink/75">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-ink" strokeWidth={1.75} aria-hidden="true" />
          <span>
            <strong className="block text-base font-medium text-ink">Pay safely with KoFi</strong>
            We hold your money and only pay the fundi when you share your code.
          </span>
        </p>
        <Button onClick={() => setOpen(true)}>Pay {formatRwf(amount)}</Button>
      </div>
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
          () => payForJob(jobId, method, phone),
          () => {
            setOpen(false);
            toast("Number saved. We will contact you to collect the payment.");
          },
        );
      }}
      className="grid w-full max-w-md animate-pop gap-4 rounded-2xl border border-ink/15 p-5"
    >
      <p className="font-medium">Which number will pay {formatRwf(amount)}?</p>
      <PayFields
        idPrefix={`pay-${jobId}`}
        method={method}
        phone={phone}
        onMethod={setMethod}
        onPhone={setPhone}
      />
      <FormError>{error}</FormError>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" pending={pending}>
          Confirm number
        </Button>
        <Button variant="ghost" disabled={pending} onClick={() => setOpen(false)}>
          Not now
        </Button>
      </div>
    </form>
  );
}
