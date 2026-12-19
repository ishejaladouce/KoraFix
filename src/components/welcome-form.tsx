"use client";

import { useState } from "react";
import { UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FormError, inputClass } from "@/components/ui/form";
import { IconTile } from "@/components/ui/layout";
import { panelClass } from "@/components/ui/panel";
import { useAction } from "@/components/use-action";
import { useT } from "@/i18n/client";
import { updateName } from "@/lib/actions/jobs";

export function WelcomeForm({ next, name }: { next: string; name?: string }) {
  const t = useT();
  const [leaving, setLeaving] = useState(false);
  const { pending, error, run } = useAction();

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const typed = String(new FormData(event.currentTarget).get("name") ?? "");
        run(
          () => updateName(typed),
          () => {
            setLeaving(true);
            window.location.replace(next); // a full load, so the menu shows the name too
          },
        );
      }}
      className={`${panelClass} animate-rise`}
    >
      <IconTile icon={UserRound} className="h-14 w-14" />
      <h1 className="mt-6 text-3xl">{t("Complete your profile")}</h1>
      <p className="mt-3 leading-relaxed text-fg/70">
        {t("What is your name? Fundis and shops see it when you book or order.")}
      </p>
      <div className="mt-7 grid gap-5">
        <Field id="full-name" label={t("Full name")}>
          <input
            id="full-name"
            name="name"
            defaultValue={name}
            autoComplete="name"
            autoFocus
            maxLength={60}
            className={inputClass}
          />
        </Field>
        <FormError>{error}</FormError>
        <Button type="submit" pending={pending || leaving}>
          {t("Continue")}
        </Button>
      </div>
    </form>
  );
}
