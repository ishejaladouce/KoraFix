"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormError, inputClass } from "@/components/ui/form";
import { useAction } from "@/components/use-action";
import { updateName } from "@/lib/actions/jobs";
import { authClient } from "@/lib/auth-client";
import { hasRealName } from "@/lib/format";
import { useT } from "@/i18n/client";

export function EditName({ name }: { name: string }) {
  const t = useT();
  const [value, setValue] = useState(hasRealName(name) ? name : "");
  const [saved, setSaved] = useState(false);
  const { refetch } = authClient.useSession();
  const { pending, error, run } = useAction();

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        run(
          () => updateName(value),
          () => {
            setSaved(true);
            refetch();
          },
        );
      }}
      className="grid gap-3"
    >
      <Field id="account-name" label={t("Your name")} hint={t("Your fundi sees this name.")}>
        <input
          id="account-name"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setSaved(false);
          }}
          autoComplete="name"
          className={inputClass}
        />
      </Field>
      <FormError>{error}</FormError>
      <div className="flex items-center gap-3">
        <Button type="submit" variant="outline" size="sm" pending={pending} disabled={value.trim() === name}>
          {t("Save name")}
        </Button>
        <span role="status" className="text-sm text-fg/70">
          {saved && t("Saved")}
        </span>
      </div>
    </form>
  );
}
