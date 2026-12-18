"use client";

import { toast } from "@/components/toast";
import { ConfirmButton } from "@/components/ui/confirm";
import { FormError } from "@/components/ui/form";
import { useAction } from "@/components/use-action";
import { cancelJob } from "@/lib/actions/jobs";

export function CancelJob({ jobId }: { jobId: string }) {
  const { pending, error, run } = useAction();
  return (
    <div className="grid justify-items-start gap-3">
      <ConfirmButton
        label="Cancel request"
        question="Cancel this request?"
        confirmLabel="Yes, cancel"
        pending={pending}
        onConfirm={() => run(() => cancelJob(jobId), () => toast("Your request is cancelled"))}
      />
      <FormError>{error}</FormError>
    </div>
  );
}
