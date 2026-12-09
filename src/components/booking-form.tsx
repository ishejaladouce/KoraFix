"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";

const timeSlots = [
  { id: "Morning", hours: "8:00 – 12:00" },
  { id: "Afternoon", hours: "12:00 – 16:00" },
  { id: "Evening", hours: "16:00 – 18:00" },
];

const inputClass =
  "mt-2 w-full rounded-xl border border-ink/15 bg-white/60 px-4 py-3 text-sm outline-none placeholder:text-ink/30 focus:border-ink";

function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

type Props = {
  serviceTitle: string;
  price: string;
};

export function BookingForm({ serviceTitle, price }: Props) {
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!date || date < todayString()) {
      setError("Choose a date from today onwards.");
      return;
    }
    if (!slot) {
      setError("Choose a time of day.");
      return;
    }
    if (area.trim().length < 2) {
      setError("Tell us your area, like Kimironko.");
      return;
    }

    setError("");
    // TODO (backend): save the booking and notify a fundi
    setDone(true);
  }

  if (done) {
    return (
      <div className="rounded-2xl bg-white/60 p-6 sm:p-8">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-cream">
          <Check size={18} strokeWidth={1.5} />
        </span>
        <h2 className="mt-6 text-3xl">Request received</h2>
        <p className="mt-2 text-sm text-ink/60">
          We will send you an SMS when your fundi is confirmed.
        </p>

        <dl className="mt-8 space-y-3 border-t border-ink/10 pt-6 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-ink/60">Service</dt>
            <dd className="text-right font-medium">{serviceTitle}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink/60">Date</dt>
            <dd className="text-right font-medium">{date}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink/60">Time</dt>
            <dd className="text-right font-medium">{slot}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink/60">Area</dt>
            <dd className="text-right font-medium">{area}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink/60">Price</dt>
            <dd className="text-right font-medium">{price}</dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/materials"
            className="rounded-full bg-ink px-6 py-3 text-sm text-cream transition-colors hover:bg-ink/85"
          >
            Need materials?
          </Link>
          <Link
            href="/"
            className="rounded-full border border-ink/20 px-6 py-3 text-sm transition-colors hover:border-ink"
          >
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl bg-white/60 p-6 sm:p-8"
    >
      <h2 className="text-3xl">Book this fix</h2>

      <label htmlFor="date" className="mt-8 block text-sm font-medium">
        Date
      </label>
      <input
        id="date"
        type="date"
        value={date}
        onChange={(event) => setDate(event.target.value)}
        className={inputClass}
      />

      <p className="mt-6 text-sm font-medium">Time of day</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {timeSlots.map((timeSlot) => (
          <button
            key={timeSlot.id}
            type="button"
            onClick={() => setSlot(timeSlot.id)}
            className={`rounded-xl px-2 py-3 text-center transition-colors ${
              slot === timeSlot.id
                ? "bg-ink text-cream"
                : "border border-ink/15 hover:border-ink"
            }`}
          >
            <span className="block text-sm">{timeSlot.id}</span>
            <span
              className={`block text-[11px] ${
                slot === timeSlot.id ? "text-cream/60" : "text-ink/50"
              }`}
            >
              {timeSlot.hours}
            </span>
          </button>
        ))}
      </div>

      <label htmlFor="area" className="mt-6 block text-sm font-medium">
        Area
      </label>
      <input
        id="area"
        type="text"
        placeholder="e.g. Kimironko"
        value={area}
        onChange={(event) => setArea(event.target.value)}
        className={inputClass}
      />

      <label htmlFor="address" className="mt-6 block text-sm font-medium">
        Street or house details <span className="text-ink/40">(optional)</span>
      </label>
      <input
        id="address"
        type="text"
        placeholder="e.g. KG 11 Ave, blue gate"
        value={address}
        onChange={(event) => setAddress(event.target.value)}
        className={inputClass}
      />

      <label htmlFor="note" className="mt-6 block text-sm font-medium">
        Note for the fundi <span className="text-ink/40">(optional)</span>
      </label>
      <textarea
        id="note"
        rows={3}
        placeholder="e.g. The kitchen tap drips all night."
        value={note}
        onChange={(event) => setNote(event.target.value)}
        className={`${inputClass} resize-none`}
      />

      {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        className="mt-8 w-full rounded-full bg-ink py-3 text-sm text-cream transition-colors hover:bg-ink/85"
      >
        Request booking · {price}
      </button>
      <p className="mt-3 text-center text-xs text-ink/50">
        No payment needed yet.
      </p>
    </form>
  );
}