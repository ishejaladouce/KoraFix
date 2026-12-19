"use client";

import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm";
import { FormError } from "@/components/ui/form";
import { useAction } from "@/components/use-action";
import { useT } from "@/i18n/client";
import { setStaff, setSuspended } from "@/lib/actions/users";
import type { Role } from "@/lib/roles";

type Props = { id: string; name: string; role: Role; suspended: boolean };

/** Suspend, let back in, or make someone KoFi staff */
export function UserButtons({ id, name, role, suspended }: Props) {
  const t = useT();
  const { pending, error, run } = useAction();

  return (
    <div className="grid justify-items-end gap-2 lg:justify-items-start">
      <div className="flex flex-wrap justify-end gap-2 lg:justify-start">
        {suspended ? (
          <Button
            size="sm"
            variant="outline"
            pending={pending}
            onClick={() => run(() => setSuspended(id, false), () => toast(t("{} can log in again", name)))}
          >
            {t("Let back in")}
          </Button>
        ) : (
          <>
            <ConfirmButton
              label={t("Suspend")}
              question={t("Suspend this person?")}
              confirmLabel={t("Yes")}
              variant="outline"
              pending={pending}
              onConfirm={() => run(() => setSuspended(id, true), () => toast(t("{} is suspended", name)))}
            />
            {role === "CUSTOMER" && (
              <ConfirmButton
                label={t("Make staff")}
                question={t("Give full admin access?")}
                confirmLabel={t("Yes")}
                pending={pending}
                onConfirm={() => run(() => setStaff(id, true), () => toast(t("{} is now KoFi staff", name)))}
              />
            )}
            {role === "ADMIN" && (
              <ConfirmButton
                label={t("Remove from staff")}
                question={t("Take away admin access?")}
                confirmLabel={t("Yes")}
                pending={pending}
                onConfirm={() => run(() => setStaff(id, false), () => toast(t("{} is a customer again", name)))}
              />
            )}
          </>
        )}
      </div>
      <FormError>{error}</FormError>
    </div>
  );
}
