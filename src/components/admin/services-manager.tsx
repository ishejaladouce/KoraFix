"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Hammer, Pencil, Plus } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { Field, FormError, inputClass } from "@/components/ui/form";
import { EmptyState, cardClass } from "@/components/ui/layout";
import { PriceInput, digitsOf } from "@/components/ui/price-input";
import { Switch } from "@/components/ui/switch";
import { useAction } from "@/components/use-action";
import { saveService, setServiceActive } from "@/lib/actions/services";
import { formatRwf } from "@/lib/format";
import type { ServiceRow } from "@/lib/queries/admin";
import { QUOTE_CATEGORIES } from "@/lib/validation";
import { useT } from "@/i18n/client";

const DURATIONS = ["About 1 hour", "1–2 hours", "2–3 hours", "Half a day", "1 day", "2 days"];

/** Create, edit, price and hide the fixed-price services */
export function ServicesManager({ services, filtered }: { services: ServiceRow[]; filtered: boolean }) {
  const t = useT();
  const [open, setOpen] = useState<string | null>(null); // "new" or a service id

  const addButton = (label: string) => (
    <Button onClick={() => setOpen("new")}>
      <Plus className="h-4 w-4" aria-hidden="true" />
      {label}
    </Button>
  );

  return (
    <div className="mt-5 grid gap-5">
      {open === "new" ? (
        <ServiceForm onClose={() => setOpen(null)} />
      ) : (
        (services.length > 0 || filtered) && <div>{addButton(t("Add a service"))}</div>
      )}

      {services.length > 0 ? (
        <ul className={`${cardClass} divide-y divide-fg/10`}>
          {services.map((service) =>
            open === service.id ? (
              <li key={service.id} className="p-3 sm:p-4">
                <ServiceForm service={service} onClose={() => setOpen(null)} />
              </li>
            ) : (
              <ServiceItem key={service.id} service={service} onEdit={() => setOpen(service.id)} />
            ),
          )}
        </ul>
      ) : filtered ? (
        <EmptyState icon={Hammer} title={t("No service matches")}>
          {t("Try another word or filter.")}
        </EmptyState>
      ) : (
        open !== "new" && (
          <EmptyState icon={Hammer} title={t("Add your first service")} action={addButton(t("Add a service"))}>
            {t("What you add here appears on the home page and on the Services page straight away.")}
          </EmptyState>
        )
      )}
    </div>
  );
}

function ServiceItem({ service, onEdit }: { service: ServiceRow; onEdit: () => void }) {
  const t = useT();
  const { pending, error, run } = useAction();
  return (
    <li className="grid gap-3 p-5 sm:px-7">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div className={`flex min-w-0 flex-1 basis-80 items-start gap-4 ${service.active ? "" : "opacity-65"}`}>
          <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-fg/20 sm:flex">
            <CategoryIcon category={service.category} />
          </span>
          <div className="min-w-0">
            <p className="font-medium wrap-break-word">
              {service.active ? (
                <Link
                  href={`/services/${service.slug}`}
                  className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
                >
                  {service.title}
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </Link>
              ) : (
                service.title
              )}
            </p>
            <p className="mt-0.5 text-sm text-fg/70">{service.description}</p>
            <p className="mt-1 text-sm text-fg/65">
              {t.say(service.category)} · {t.say(service.duration)} · {t.count(service._count.jobs, "{} booking", "{} bookings")}
            </p>
          </div>
        </div>
        <p className="font-heading text-xl font-medium tabular-nums">{formatRwf(service.price)}</p>
        <div className="flex flex-wrap items-center gap-3">
          <Switch
            on={service.active}
            label={t("{} is visible on the website", service.title)}
            text={service.active ? t("Visible") : t("Hidden")}
            disabled={pending}
            onToggle={() =>
              run(
                () => setServiceActive(service.id, !service.active),
                () => toast(service.active ? t("{} is hidden", service.title) : t("{} is on the website", service.title)),
              )
            }
          />
          <Button variant="outline" size="sm" aria-label={t("Edit {}", service.title)} onClick={onEdit}>
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            {t("Edit")}
          </Button>
        </div>
      </div>
      <FormError>{error}</FormError>
    </li>
  );
}

function ServiceForm({ service, onClose }: { service?: ServiceRow; onClose: () => void }) {
  const t = useT();
  const [form, setForm] = useState({
    title: service?.title ?? "",
    category: service?.category ?? "",
    description: service?.description ?? "",
    price: service ? service.price.toLocaleString("en-US") : "",
    duration: service?.duration ?? "",
  });
  const { pending, error, run } = useAction();
  const set = (change: Partial<typeof form>) => setForm({ ...form, ...change });

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        run(
          () => saveService({ ...form, id: service?.id, price: digitsOf(form.price) }),
          () => {
            toast(service ? t("{} is saved", form.title.trim()) : t("{} is on the website", form.title.trim()));
            onClose();
          },
        );
      }}
      className="grid animate-pop gap-5 rounded-3xl border border-fg/25 bg-surface p-5 sm:grid-cols-2 sm:p-7"
    >
      <h2 className="text-2xl sm:col-span-2">{service ? t("Edit service") : t("New service")}</h2>
      <Field id="service-title" label={t("Title")}>
        <input
          id="service-title"
          maxLength={60}
          placeholder={t("Fix a leaking tap")}
          autoFocus
          value={form.title}
          onChange={(event) => set({ title: event.target.value })}
          className={inputClass}
        />
      </Field>
      <Field id="service-category" label={t("Category")} hint={t("Fundis with this skill see the job.")}>
        <select
          id="service-category"
          value={form.category}
          onChange={(event) => set({ category: event.target.value })}
          className={inputClass}
        >
          <option value="">{t("Choose one")}</option>
          {QUOTE_CATEGORIES.map((item) => (
            <option key={item} value={item}>{t.say(item)}</option>
          ))}
        </select>
      </Field>
      <div className="sm:col-span-2">
        <Field id="service-description" label={t("Description")} hint={t("One clear sentence about what is included.")}>
          <textarea
            id="service-description"
            rows={2}
            maxLength={200}
            placeholder={t("Repair or replace a dripping tap.")}
            value={form.description}
            onChange={(event) => set({ description: event.target.value })}
            className={inputClass}
          />
        </Field>
      </div>
      <Field
        id="service-price"
        label={t("Price (RWF)")}
        hint={service ? t("Jobs that are already booked keep their old price.") : undefined}
      >
        <PriceInput id="service-price" placeholder="8,000" value={form.price} onChange={(price) => set({ price })} />
      </Field>
      <Field id="service-duration" label={t("How long does it take?")}>
        <input
          id="service-duration"
          list="service-durations"
          maxLength={40}
          placeholder={t("About 1 hour")}
          value={form.duration}
          onChange={(event) => set({ duration: event.target.value })}
          className={inputClass}
        />
        <datalist id="service-durations">
          {DURATIONS.map((item) => (
            <option key={item} value={t.say(item)} />
          ))}
        </datalist>
      </Field>
      <div className="grid gap-4 sm:col-span-2">
        <FormError>{error}</FormError>
        <div className="flex gap-2">
          <Button type="submit" pending={pending}>
            {t("Save service")}
          </Button>
          <Button variant="ghost" disabled={pending} onClick={onClose}>
            {t("Cancel")}
          </Button>
        </div>
      </div>
    </form>
  );
}
