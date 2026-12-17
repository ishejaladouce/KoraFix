"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { applyAsPartner } from "@/lib/actions/applications";
import { AREAS } from "@/lib/types";
import { DELIVERY_TIMES } from "@/lib/validation";

const field =
  "mt-2 w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-base outline-none focus:border-ink/50";

export function PartnerForm() {
  const [shopName, setShopName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [address, setAddress] = useState("");
  const [deliversTo, setDeliversTo] = useState<string[]>([]);
  const [deliveryFee, setDeliveryFee] = useState("2000");
  const [deliveryTime, setDeliveryTime] = useState<string>(DELIVERY_TIMES[0]);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [saving, startSaving] = useTransition();

  const toggleArea = (area: string) =>
    setDeliversTo((list) =>
      list.includes(area) ? list.filter((item) => item !== area) : [...list, area],
    );

  if (done) {
    return (
      <div className="rounded-3xl border border-ink/10 bg-white p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12" strokeWidth={1.5} aria-hidden="true" />
        <h2 className="mt-4 text-2xl">Application received</h2>
        <p className="mt-2 text-ink/70">
          Thank you. The KoFi team will call {ownerName.split(" ")[0]} within 3 working days
          to visit {shopName} and set up your product list.
        </p>
      </div>
    );
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (shopName.trim().length < 2) return setError("Enter the shop name.");
    if (ownerName.trim().length < 3) return setError("Enter the owner's full name.");
    if (!/^7[2389]\d{7}$/.test(phone.replace(/\s+/g, "").replace(/^0/, "")))
      return setError("Enter a valid MTN or Airtel number, like 788 123 456.");
    if (!location) return setError("Choose where the shop is.");
    if (address.trim().length < 5) return setError("Add the shop's street address.");
    if (deliversTo.length === 0) return setError("Choose at least one delivery area.");

    startSaving(async () => {
      const result = await applyAsPartner({
        shopName,
        ownerName,
        phone,
        location,
        address,
        deliversTo,
        deliveryFee: Number(deliveryFee),
        deliveryTime,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setDone(true);
    });
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="grid gap-6 rounded-3xl border border-ink/10 bg-white p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="shopName" className="text-sm font-medium">
            Shop name
          </label>
          <input
            id="shopName"
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            className={field}
          />
        </div>
        <div>
          <label htmlFor="ownerName" className="text-sm font-medium">
            Owner&apos;s full name
          </label>
          <input
            id="ownerName"
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            autoComplete="name"
            className={field}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="phone" className="text-sm font-medium">
            Phone number
          </label>
          <div className="mt-2 flex items-center rounded-2xl border border-ink/15 focus-within:border-ink/50">
            <span className="border-r border-ink/10 px-4 py-3 text-ink/60">+250</span>
            <input
              id="phone"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="788 123 456"
              className="min-w-0 flex-1 bg-transparent px-4 py-3 text-base outline-none"
            />
          </div>
        </div>
        <div>
          <label htmlFor="location" className="text-sm font-medium">
            Shop area
          </label>
          <select
            id="location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={field}
          >
            <option value="">Choose the area</option>
            {AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="address" className="text-sm font-medium">
          Street address
        </label>
        <input
          id="address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="KG 11 Ave, next to the market"
          className={field}
        />
      </div>

      <fieldset>
        <legend className="text-sm font-medium">Areas you deliver to</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {AREAS.map((area) => {
            const selected = deliversTo.includes(area);
            return (
              <button
                key={area}
                type="button"
                onClick={() => toggleArea(area)}
                aria-pressed={selected}
                className={`rounded-full px-4 py-2 text-sm transition-colors ${
                  selected
                    ? "bg-ink text-white"
                    : "border border-ink/15 text-ink/70 hover:border-ink/40 hover:text-ink"
                }`}
              >
                {area}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="deliveryFee" className="text-sm font-medium">
            Delivery fee (RWF)
          </label>
          <input
            id="deliveryFee"
            type="number"
            min={0}
            step={500}
            value={deliveryFee}
            onChange={(e) => setDeliveryFee(e.target.value)}
            className={field}
          />
        </div>
        <div>
          <label htmlFor="deliveryTime" className="text-sm font-medium">
            Delivery time
          </label>
          <select
            id="deliveryTime"
            value={deliveryTime}
            onChange={(e) => setDeliveryTime(e.target.value)}
            className={field}
          >
            {DELIVERY_TIMES.map((time) => (
              <option key={time} value={time}>
                {time}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-white transition hover:bg-ink/85 disabled:opacity-60"
      >
        {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        Send application
      </button>
    </form>
  );
}