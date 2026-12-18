"use client";

import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm";
import { FormError } from "@/components/ui/form";
import { useAction } from "@/components/use-action";
import {
  approveFundi,
  approveShop,
  movePayment,
  rejectFundi,
  rejectShop,
} from "@/lib/actions/admin";
import type { PaymentStatus } from "@/generated/prisma/enums";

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
              () => toast(`${name} is approved and can log in`),
            )
          }
        >
          {rejected ? "Approve after all" : "Approve"}
        </Button>
        {!rejected && (
          <ConfirmButton
            label="Reject"
            question="Reject?"
            confirmLabel="Yes"
            pending={pending}
            onConfirm={() => run(() => reject(id), () => toast(`${name} was rejected`))}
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
}: {
  id: string;
  status: PaymentStatus;
  closed: boolean;
  finished: boolean;
}) {
  const { pending, error, run } = useAction();

  return (
    <div className="grid justify-items-end gap-2 lg:justify-items-start">
      {status === "PENDING" && !closed && (
        <ConfirmButton
          label="Money received"
          question="Did it arrive?"
          confirmLabel="Yes"
          variant="outline"
          pending={pending}
          onConfirm={() =>
            run(() => movePayment(id, "received"), () => toast("KoFi now holds this payment"))
          }
        />
      )}
      {status === "HELD" && finished && (
        <ConfirmButton
          label="Mark as paid out"
          question="Money sent?"
          confirmLabel="Yes"
          variant="outline"
          pending={pending}
          onConfirm={() => run(() => movePayment(id, "release"), () => toast("Marked as paid out"))}
        />
      )}
      {status === "HELD" && closed && (
        <ConfirmButton
          label="Mark as refunded"
          question="Money sent back?"
          confirmLabel="Yes"
          variant="outline"
          pending={pending}
          onConfirm={() => run(() => movePayment(id, "refund"), () => toast("Marked as refunded"))}
        />
      )}
      <FormError>{error}</FormError>
    </div>
  );
}
