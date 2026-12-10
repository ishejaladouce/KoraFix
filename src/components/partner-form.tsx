"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { AREAS, type Area, type MaterialCategory } from "@/lib/types";

const categories: MaterialCategory[] = ["Paint", "Plumbing", "Electrical", "Tiles"];

// MTN (78, 79) and Airtel (72, 73) numbers, without +250 or 0
const RWANDA_PHONE = /^7[2389]\d{7}$/;

const inputClass =
  "mt-2 w-full rounded-xl border border-ink/15 bg-white/60 px-4 py-3 text-sm outline-none placeholder:text-ink/30 focus:border-ink";

const chipClass = (selected: boolean) =>
  `rounded-full px-4 py-2 text-sm transition-colors ${
    selected
      ? "bg-ink text-cream"
      : "border border-ink/15 text-ink/70 hover:border-ink hover:text-ink"
  }`;

function toggle<T>(list: T[], item: T) {
  return list.includes(item) ? list.filter((value) => value !== item) : [...list, item];
}

export function PartnerForm() {
  const [shopName, setShopName] = useState("");
  const [owner, setOwner] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState<Area | "">("");
  const [deliversTo, setDeliversTo] = useState<Area[]>([]);
  const [sells, setSells] = useState<MaterialCategory[]>([]);
  const [ownDelivery, setOwnDelivery] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const number = phone.replace(/\D/g, "").replace(/^(250|0)/, "");

    if (shopName.trim().length < 2) {
      setError("Enter your shop's name.");
      return;
    }
    if (owner.trim().length < 3) {
      setError("Enter the owner's full name.");
      return;
    }
    if (!RWANDA_PHONE.test(number)) {
      setError("Enter a valid MTN or Airtel number, like 78 123 4567.");
      return;
    }
    if (!location) {
      setError("Where is your shop?");
      return;
    }
    if (deliversTo.length === 0) {
      setError("Choose at least one area you can deliver to.");
      return;
    }
    if (sells.length === 0) {
      setError("Choose what you sell.");
      return;
    }
    if (!ownDelivery) {
      setError("Tell us if you have your own delivery.");
      return;
    }

    setError("");
    // TODO (backend): save the application for the KoFi team to review
    setDone(true);
  }

  if (done) {
    return (
      <div className="rounded-2xl bg-white/60 p-6 sm:p-8">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-cream">
          <Check size={18} strokeWidth={1.5} />
        </span>
        <h2 className="mt-6 text-3xl">Thank you, {owner.split(" ")[0]}</h2>
        <p className="mt-2 text-sm text-ink/60">
          Our team will call you and visit {shopName} to set things up.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-2xl bg-white/60 p-6 sm:p-8">
      <h2 className="text-3xl">Apply as a partner</h2>

      <label htmlFor="shop-name" className="mt-8 block text-sm font-medium">
        Shop name
      </label>
      <input
        id="shop-name"
        type="text"
        placeholder="e.g. Amahoro Hardware"
        value={shopName}
        onChange={(event) => setShopName(event.target.value)}
        className={inputClass}
      />

      <label htmlFor="owner" className="mt-6 block text-sm font-medium">
        Owner&apos;s full name
      </label>
      <input
        id="owner"
        type="text"
        autoComplete="name"
        placeholder="e.g. Marie Claire Mukeshimana"
        value={owner}
        onChange={(event) => setOwner(event.target.value)}
        className={inputClass}
      />

      <label htmlFor="partner-phone" className="mt-6 block text-sm font-medium">
        Phone number
      </label>
      <div className="mt-2 flex items-center rounded-xl border border-ink/15 bg-white/60 focus-within:border-ink">
        <span className="border-r border-ink/10 px-4 text-sm text-ink/60">+250</span>
        <input
          id="partner-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="78 123 4567"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className="w-full bg-transparent px-4 py-3 text-sm outline-none placeholder:text-ink/30"
        />
      </div>

      <label htmlFor="shop-location" className="mt-6 block text-sm font-medium">
        Where is your shop?
      </label>
      <select
        id="shop-location"
        value={location}
        onChange={(event) => setLocation(event.target.value as Area | "")}
        className={inputClass}
      >
        <option value="">Choose an area</option>
        {AREAS.map((area) => (
          <option key={area} value={area}>
            {area}
          </option>
        ))}
      </select>

      <p className="mt-6 text-sm font-medium">
        You can deliver to <span className="text-ink/40">(choose all that apply)</span>
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {AREAS.map((area) => (
          <button
            key={area}
            type="button"
            onClick={() => setDeliversTo(toggle(deliversTo, area))}
            className={chipClass(deliversTo.includes(area))}
          >
            {area}
          </button>
        ))}
      </div>

      <p className="mt-6 text-sm font-medium">What do you sell?</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setSells(toggle(sells, category))}
            className={chipClass(sells.includes(category))}
          >
            {category}
          </button>
        ))}
      </div>

      <p className="mt-6 text-sm font-medium">Do you have your own delivery?</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {["Yes", "No, I need help"].map((answer) => (
          <button
            key={answer}
            type="button"
            onClick={() => setOwnDelivery(answer)}
            className={chipClass(ownDelivery === answer)}
          >
            {answer}
          </button>
        ))}
      </div>

      {error && <p className="mt-6 text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        className="mt-8 w-full rounded-full bg-ink py-3 text-sm text-cream transition-colors hover:bg-ink/85"
      >
        Send application
      </button>
      <p className="mt-3 text-center text-xs text-ink/50">
        Free to join. You only pay a small fee on orders you receive.
      </p>
    </form>
  );
}