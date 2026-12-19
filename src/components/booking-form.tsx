"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, FormError, SlotPicker, inputClass } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/layout";
import { SuccessPanel, panelClass } from "@/components/ui/panel";
import { useAction } from "@/components/use-action";
import { createBooking } from "@/lib/actions/bookings";
import { authClient } from "@/lib/auth-client";
import { formatRwf, hasRealName, todayInKigali } from "@/lib/format";
import { AREAS } from "@/lib/types";
import { useT } from "@/i18n/client";

type Props = { slug: string; title: string; price: number };

export function BookingForm({ slug, title, price }: Props) {
  const t = useT();
  const { data: session, isPending, refetch } = authClient.useSession();
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("MORNING");
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);
  const { pending, error, setError, run } = useAction();

  if (isPending) return <Skeleton className="h-[32rem]" />;

  // Not logged in: ask to log in first, then come back here
  if (!session) {
    return (
      <aside className={panelClass}>
        <p className="text-sm text-fg/65">{t("Fixed price")}</p>
        <p className="mt-1 font-heading text-4xl font-semibold tracking-tight">{formatRwf(price)}</p>
        <ButtonLink href={`/login?next=/services/${slug}`} className="mt-6 w-full">
          {t("Log in to book")}
        </ButtonLink>
        <p className="mt-4 text-center text-sm text-fg/65">
          {t("You only need your phone number. No payment now.")}
        </p>
      </aside>
    );
  }

  if (done) {
    return (
      <SuccessPanel
        title={t("Booking sent")}
        actions={
          <>
            <ButtonLink href="/account">{t("Follow my booking")}</ButtonLink>
            <ButtonLink href="/materials" variant="outline">
              {t("Buy materials")}
            </ButtonLink>
            <Button variant="ghost" onClick={() => setDone(false)}>
              {t("Book it again")}
            </Button>
          </>
        }
      >
        <p>
          {t("Verified fundis in {} can now see “{}”. When one accepts, their name and number appear in your account.", area, title)}
        </p>
      </SuccessPanel>
    );
  }

  const needsName = !hasRealName(session.user.name);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (needsName && name.trim().length < 2) return setError("Tell us your name.");
    if (!date || date < todayInKigali()) return setError("Choose today or a later date.");
    if (!area) return setError("Choose your area.");
    if (address.trim().length < 5) {
      return setError("Add your street or house details so the fundi can find you.");
    }

    run(
      () => createBooking({ slug, date, slot, area, address, note, name: needsName ? name : undefined }),
      () => {
        setDone(true);
        if (needsName) refetch();
      },
    );
  }

  return (
    <aside className={panelClass}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-2xl">{t("Book this fix")}</h2>
        <p className="text-lg font-medium">{formatRwf(price)}</p>
      </div>

      <form onSubmit={submit} noValidate className="mt-6 grid gap-5">
        {needsName && (
          <Field id="name" label={t("Your name")}>
            <input
              id="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              className={inputClass}
            />
          </Field>
        )}
        <Field id="date" label={t("Which day?")}>
          <input
            id="date"
            type="date"
            min={todayInKigali()}
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className={inputClass}
          />
        </Field>
        <SlotPicker name="slot" value={slot} onChange={setSlot} />
        <Field id="area" label={t("Area")}>
          <select id="area" value={area} onChange={(event) => setArea(event.target.value)} className={inputClass}>
            <option value="">{t("Choose your area")}</option>
            {AREAS.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </Field>
        <Field id="address" label={t("Street or house details")}>
          <input
            id="address"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder={t("KG 11 Ave, blue gate")}
            autoComplete="street-address"
            className={inputClass}
          />
        </Field>
        <Field id="note" label={t("Note for the fundi")} optional>
          <textarea
            id="note"
            rows={2}
            maxLength={500}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={t("What is happening?")}
            className={inputClass}
          />
        </Field>
        <FormError>{error}</FormError>
        <Button type="submit" pending={pending}>
          {t("Book for {}", formatRwf(price))}
        </Button>
        <p className="flex items-start justify-center gap-2 text-sm text-fg/65">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {t("No payment now. You can cancel for free until a fundi accepts.")}
        </p>
      </form>
    </aside>
  );
}
