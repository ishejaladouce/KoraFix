"use client";

import { useState } from "react";
import { ChipPicker } from "@/components/join-form";
import { PhoneInput } from "@/components/phone-input";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, FormError, inputClass } from "@/components/ui/form";
import { SuccessPanel, panelClass } from "@/components/ui/panel";
import { useAction } from "@/components/use-action";
import { applyAsPartner } from "@/lib/actions/applications";
import { firstName } from "@/lib/format";
import { AREAS } from "@/lib/types";
import { DELIVERY_TIMES, toRwandaPhone } from "@/lib/validation";

const EMPTY = {
  shopName: "",
  ownerName: "",
  phone: "",
  location: "",
  address: "",
  deliversTo: [] as string[],
  deliveryFee: "2,000",
  deliveryTime: DELIVERY_TIMES[0] as string,
};

export function PartnerForm() {
  const [form, setForm] = useState(EMPTY);
  const [done, setDone] = useState(false);
  const { pending, error, setError, run } = useAction();
  const set = (change: Partial<typeof EMPTY>) => setForm({ ...form, ...change });

  if (done) {
    return (
      <SuccessPanel title="Application received" actions={<ButtonLink href="/">Back to home</ButtonLink>}>
        <p>
          Thank you, {firstName(form.ownerName)}. We will call you within 3 working days to check{" "}
          {form.shopName}. After that, log in with this phone number to add your products.
        </p>
      </SuccessPanel>
    );
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (form.shopName.trim().length < 2) return setError("Enter the shop name.");
    if (form.ownerName.trim().length < 3) return setError("Enter the owner's full name.");
    if (!toRwandaPhone(form.phone)) {
      return setError("Enter a valid MTN or Airtel number, like 788 123 456.");
    }
    if (!form.location) return setError("Choose where the shop is.");
    if (form.address.trim().length < 5) return setError("Add the shop's street address.");
    if (form.deliversTo.length === 0) return setError("Choose at least one delivery area.");

    run(
      () => applyAsPartner({ ...form, deliveryFee: Number(form.deliveryFee.replace(/\D/g, "")) }),
      () => setDone(true),
    );
  }

  return (
    <form onSubmit={submit} noValidate className={`${panelClass} grid gap-6`}>
      <h2 className="text-2xl">Tell us about your shop</h2>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="shopName" label="Shop name">
          <input
            id="shopName"
            maxLength={80}
            value={form.shopName}
            onChange={(event) => set({ shopName: event.target.value })}
            autoComplete="organization"
            className={inputClass}
          />
        </Field>
        <Field id="ownerName" label="Owner's full name">
          <input
            id="ownerName"
            maxLength={80}
            value={form.ownerName}
            onChange={(event) => set({ ownerName: event.target.value })}
            autoComplete="name"
            className={inputClass}
          />
        </Field>
        <Field id="phone" label="Phone number">
          <PhoneInput id="phone" value={form.phone} onChange={(phone) => set({ phone })} />
        </Field>
        <Field id="location" label="Shop area">
          <select
            id="location"
            value={form.location}
            onChange={(event) => set({ location: event.target.value })}
            className={inputClass}
          >
            <option value="">Choose the area</option>
            {AREAS.map((area) => (
              <option key={area} value={area}>{area}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field id="address" label="Street address">
        <input
          id="address"
          maxLength={200}
          value={form.address}
          onChange={(event) => set({ address: event.target.value })}
          placeholder="KG 11 Ave, next to the market"
          autoComplete="street-address"
          className={inputClass}
        />
      </Field>
      <ChipPicker
        legend="Where you deliver"
        options={AREAS}
        value={form.deliversTo}
        onChange={(deliversTo) => set({ deliversTo })}
      />
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="deliveryFee" label="Delivery fee (RWF)">
          <input
            id="deliveryFee"
            inputMode="numeric"
            value={form.deliveryFee}
            onChange={(event) => {
              const digits = event.target.value.replace(/\D/g, "").slice(0, 6);
              set({ deliveryFee: digits ? Number(digits).toLocaleString("en-US") : "" });
            }}
            className={inputClass}
          />
        </Field>
        <Field id="deliveryTime" label="Delivery time">
          <select
            id="deliveryTime"
            value={form.deliveryTime}
            onChange={(event) => set({ deliveryTime: event.target.value })}
            className={inputClass}
          >
            {DELIVERY_TIMES.map((time) => (
              <option key={time} value={time}>{time}</option>
            ))}
          </select>
        </Field>
      </div>
      <FormError>{error}</FormError>
      <Button type="submit" pending={pending}>
        Send application
      </Button>
    </form>
  );
}
