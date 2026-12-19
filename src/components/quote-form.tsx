"use client";

import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, FormError, SlotPicker, chipClass, inputClass } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/layout";
import { SuccessPanel, panelClass } from "@/components/ui/panel";
import { useAction } from "@/components/use-action";
import { createQuoteRequest } from "@/lib/actions/quotes";
import { authClient } from "@/lib/auth-client";
import { hasRealName, todayInKigali } from "@/lib/format";
import { AREAS } from "@/lib/types";
import { QUOTE_CATEGORIES } from "@/lib/validation";
import { useT } from "@/i18n/client";

const EMPTY = { category: "", title: "", description: "", area: "", address: "", date: "", slot: "MORNING" };

export function QuoteForm() {
  const t = useT();
  const { data: session, isPending, refetch } = authClient.useSession();
  const [form, setForm] = useState(EMPTY);
  const [name, setName] = useState("");
  const [done, setDone] = useState(false);
  const { pending, error, setError, run } = useAction();
  const set = (change: Partial<typeof EMPTY>) => setForm({ ...form, ...change });

  if (isPending) return <Skeleton className="h-[36rem]" />;

  if (!session) {
    return (
      <div className={panelClass}>
        <h2 className="text-2xl">{t("Log in to ask for a quote")}</h2>
        <p className="mt-3 leading-relaxed text-fg/75">
          {t("Prices from fundis arrive in your KoFi account. You only need your phone number.")}
        </p>
        <ButtonLink href="/login?next=/quote" className="mt-6 w-full">
          {t("Log in to continue")}
        </ButtonLink>
      </div>
    );
  }

  if (done) {
    return (
      <SuccessPanel
        title={t("Request sent")}
        actions={
          <>
            <ButtonLink href="/account">{t("See my requests")}</ButtonLink>
            <Button
              variant="ghost"
              onClick={() => {
                setForm(EMPTY);
                setDone(false);
              }}
            >
              {t("Ask for another quote")}
            </Button>
          </>
        }
      >
        <p>{t("Verified fundis in {} can now send you their price. You choose the one you like.", form.area)}</p>
      </SuccessPanel>
    );
  }

  const needsName = !hasRealName(session.user.name);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (needsName && name.trim().length < 2) return setError("Tell us your name.");
    if (!form.category) return setError("Choose the type of work.");
    if (form.title.trim().length < 3) return setError("Give the job a short title.");
    if (form.description.trim().length < 10) return setError("Describe the work in a few more words.");
    if (!form.area) return setError("Choose your area.");
    if (form.address.trim().length < 5) return setError("Add your street or house details.");
    if (!form.date || form.date < todayInKigali()) return setError("Choose today or a later date.");

    run(
      () => createQuoteRequest({ ...form, name: needsName ? name : undefined }),
      () => {
        setDone(true);
        if (needsName) refetch();
      },
    );
  }

  return (
    <form onSubmit={submit} noValidate className={`${panelClass} grid gap-6`}>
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
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t("Type of work")}</legend>
        <div className="flex flex-wrap gap-2">
          {QUOTE_CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={form.category === item}
              onClick={() => set({ category: item })}
              className={chipClass(form.category === item)}
            >
              {t.say(item)}
            </button>
          ))}
        </div>
      </fieldset>
      <Field id="title" label={t("What do you need?")}>
        <input
          id="title"
          value={form.title}
          onChange={(event) => set({ title: event.target.value })}
          placeholder={t("Repaint the living room")}
          maxLength={80}
          className={inputClass}
        />
      </Field>
      <Field id="description" label={t("Tell the fundis more")}>
        <textarea
          id="description"
          rows={4}
          value={form.description}
          onChange={(event) => set({ description: event.target.value })}
          placeholder={t("How big is the room? What is broken, and since when?")}
          maxLength={1000}
          className={inputClass}
        />
      </Field>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="area" label={t("Area")}>
          <select
            id="area"
            value={form.area}
            onChange={(event) => set({ area: event.target.value })}
            className={inputClass}
          >
            <option value="">{t("Choose your area")}</option>
            {AREAS.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </Field>
        <Field id="date" label={t("Best day for the work")}>
          <input
            id="date"
            type="date"
            min={todayInKigali()}
            value={form.date}
            onChange={(event) => set({ date: event.target.value })}
            className={inputClass}
          />
        </Field>
      </div>
      <Field id="address" label={t("Street or house details")} hint={t("Only the fundi you choose sees this.")}>
        <input
          id="address"
          value={form.address}
          onChange={(event) => set({ address: event.target.value })}
          placeholder={t("KG 11 Ave, blue gate")}
          autoComplete="street-address"
          className={inputClass}
        />
      </Field>
      <SlotPicker name="slot" value={form.slot} onChange={(slot) => set({ slot })} />
      <FormError>{error}</FormError>
      <Button type="submit" pending={pending}>
        {t("Send to fundis")}
      </Button>
      <p className="-mt-2 text-center text-sm text-fg/65">{t("Free. You only pay if you accept a quote.")}</p>
    </form>
  );
}
