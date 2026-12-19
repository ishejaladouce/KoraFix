"use client";

import { toast } from "@/components/toast";
import { ConfirmButton } from "@/components/ui/confirm";
import { FormError } from "@/components/ui/form";
import { useAction } from "@/components/use-action";
import { cancelJob } from "@/lib/actions/jobs";
import { useT } from "@/i18n/client";

export function CancelJob({ jobId }: { jobId: string }) {
  const t = useT();
  const { pending, error, run } = useAction();
  return (
    <div className="grid justify-items-start gap-3">
      <ConfirmButton
        label={t("Cancel request")}
        question={t("Cancel this request?")}
        confirmLabel={t("Yes, cancel")}
        pending={pending}
        onConfirm={() => run(() => cancelJob(jobId), () => toast(t("Your request is cancelled")))}
      />
      <FormError>{error}</FormError>
    </div>
  );
}
