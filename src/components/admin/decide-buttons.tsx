"use client";

import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm";
import { FormError } from "@/components/ui/form";
import { useAction } from "@/components/use-action";
import {
  approveFundi,
  approveShop,
  markFeePaid,
  movePayment,
  rejectFundi,
  rejectShop,
  sendPayment,
} from "@/lib/actions/admin";
import type { PaymentStatus } from "@/generated/prisma/enums";
import { useT } from "@/i18n/client";

/** Approve or reject a fundi or shop */
export function DecideButtons({
  kind,
  id,
  name,
  rejected,
}: {
  kind: "fundi" | "shop";
  id: string;
  name: string;
  rejected: boolean;
}) {
  const t = useT();
  const { pending, error, run } = useAction();
  const approve = kind === "fundi" ? approveFundi : approveShop;
  const reject = kind === "fundi" ? rejectFundi : rejectShop;

  return (
    <div className="grid justify-items-end gap-2 lg:justify-items-start">
      <div className="flex flex-wrap justify-end gap-2 lg:justify-start">
        <Button
          size="sm"
          variant={rejected ? "outline" : "primary"}
          pending={pending}
          onClick={() =>
            run(
              () => approve(id),
              () => toast(t("{} is approved and can log in", name)),
            )
          }
        >
          {rejected ? t("Approve after all") : t("Approve")}
        </Button>
        {!rejected && (
          <ConfirmButton
            label={t("Reject")}
            question={t("Reject?")}
            confirmLabel={t("Yes")}
            pending={pending}
            onConfirm={() => run(() => reject(id), () => toast(t("{} was rejected", name)))}
          />
        )}
      </div>
      <FormError>{error}</FormError>
    </div>
  );
}

/** The next step for a payment */
export function PaymentButtons({
  id,
  status,
  closed,
  finished,
  canSend,
}: {
  id: string;
  status: PaymentStatus;
  closed: boolean;
  finished: boolean;
  canSend: boolean; // KoFi can send the money itself
}) {
  const t = useT();
  const { pending, error, run } = useAction();

  return (
    <div className="grid justify-items-end gap-2 lg:justify-items-start">
      {canSend && status === "HELD" && (finished || closed) && (
        <Button
          size="sm"
          pending={pending}
          onClick={() =>
            run(
              () => sendPayment(id, finished ? "PAYOUT" : "REFUND"),
              () => toast(finished ? t("The payout is sent") : t("The customer has their money back")),
            )
          }
        >
          {finished ? t("Send payout") : t("Refund customer")}
        </Button>
      )}
      {status === "PENDING" && !closed && (
        <ConfirmButton
          label={t("Money received")}
          question={t("Did it arrive?")}
          confirmLabel={t("Yes")}
          variant={canSend ? "ghost" : "outline"}
          pending={pending}
          onConfirm={() =>
            run(() => movePayment(id, "received"), () => toast(t("KoFi now holds this payment")))
          }
        />
      )}
      {status === "HELD" && finished && (
        <ConfirmButton
          label={t("Mark as paid out")}
          question={t("Money sent?")}
          confirmLabel={t("Yes")}
          variant={canSend ? "ghost" : "outline"}
          pending={pending}
          onConfirm={() => run(() => movePayment(id, "release"), () => toast(t("Marked as paid out")))}
        />
      )}
      {status === "HELD" && closed && (
        <ConfirmButton
          label={t("Mark as refunded")}
          question={t("Money sent back?")}
          confirmLabel={t("Yes")}
          variant={canSend ? "ghost" : "outline"}
          pending={pending}
          onConfirm={() => run(() => movePayment(id, "refund"), () => toast(t("Marked as refunded")))}
        />
      )}
      <FormError>{error}</FormError>
    </div>
  );
}

/** Staff record a monthly fee that was paid to KoFi directly */
export function FeeButton({ id, name }: { id: string; name: string }) {
  const t = useT();
  const { pending, error, run } = useAction();
  return (
    <div className="grid justify-items-end gap-1 lg:justify-items-start">
      <ConfirmButton
        label={t("Mark fee as paid")}
        question={t("Fee received?")}
        confirmLabel={t("Yes")}
        variant="outline"
        pending={pending}
        onConfirm={() => run(() => markFeePaid(id), () => toast(t("{} can take jobs for one more month", name)))}
      />
      <FormError>{error}</FormError>
    </div>
  );
}
