"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { createBooking } from "@/lib/actions/bookings";
import { AREAS } from "@/lib/types";
import { formatRwf } from "@/data/services";

const SLOTS = [
  { value: "MORNING", label: "Morning", time: "8:00–12:00" },
  { value: "AFTERNOON", label: "Afternoon", time: "12:00–16:00" },
  { value: "EVENING", label: "Evening", time: "16:00–18:00" },
];

type Props = {
  slug: string;
  title: string;
  price: number;
};

const field =
  "mt-2 w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-base outline-none focus:border-ink/50";

export function BookingForm({ slug, title, price }: Props) {
  const { data: session, isPending } = authClient.useSession();
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("MORNING");
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [saving, startSaving] = useTransition();

  if (isPending) {
    return <div className="h-[32rem] animate-pulse rounded-3xl bg-beige" />;
  }

  // Not logged in: ask to log in first, then come back here
  if (!session) {
    return (
      <aside className="h-fit rounded-3xl border border-ink/10 bg-white p-8">
        <h2 className="text-2xl">Book this fix</h2>
        <p className="mt-2 text-ink/70">
          Log in with your phone number so your fundi can reach you. It takes a minute.
        </p>
        <Link
          href={`/login?next=/services/${slug}`}
          className="mt-6 flex justify-center rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-white transition hover:bg-ink/85"
        >
          Log in to book
        </Link>
        <p className="mt-4 text-center text-sm text-ink/60">No payment needed now.</p>
      </aside>
    );
  }

  // Booking saved
  if (done) {
    return (
      <aside className="h-fit rounded-3xl border border-ink/10 bg-white p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12" strokeWidth={1.5} aria-hidden="true" />
        <h2 className="mt-4 text-2xl">Booking requested</h2>
        <p className="mt-2 text-ink/70">
          We&apos;re finding a verified fundi for <strong className="font-medium text-ink">{title}</strong>.
          You&apos;ll be asked to pay once a fundi is confirmed.
        </p>
        <div className="mt-6 grid gap-3">
          <Link
            href="/account"
            className="rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-white transition hover:bg-ink/85"
          >
            See my bookings
          </Link>
          <Link
            href="/materials"
            className="rounded-full border border-ink/20 px-6 py-3.5 text-sm font-medium transition hover:border-ink"
          >
            Need materials?
          </Link>
        </div>
      </aside>
    );
  }

  const needsName = session.user.name.startsWith("+");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (!date || new Date(`${date}T00:00:00`) < today) {
      setError("Choose today or a later date.");
      return;
    }
    if (!area) {
      setError("Choose your area.");
      return;
    }
    if (address.trim().length < 5) {
      setError("Add your street or house details so the fundi can find you.");
      return;
    }
    if (needsName && name.trim().length < 2) {
      setError("Tell us your name.");
      return;
    }

    startSaving(async () => {
      const result = await createBooking({
        slug,
        date,
        slot,
        area,
        address,
        note,
        name: needsName ? name : undefined,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setDone(true);
    });
  }

  return (
    <aside className="h-fit rounded-3xl border border-ink/10 bg-white p-8">
      <h2 className="text-2xl">Book this fix</h2>
      <p className="mt-1 text-ink/60">{formatRwf(price)} · pay after a fundi is confirmed</p>

      <form onSubmit={submit} noValidate className="mt-6 grid gap-5">
        {needsName && (
          <div>
            <label htmlFor="name" className="text-sm font-medium">
              Your name
            </label>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              className={field}
            />
          </div>
        )}

        <div>
          <label htmlFor="date" className="text-sm font-medium">
            Date
          </label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={field}
          />
        </div>

        <fieldset>
          <legend className="text-sm font-medium">Time of day</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {SLOTS.map((item) => (
              <label
                key={item.value}
                className={`cursor-pointer rounded-2xl border px-3 py-3 text-center transition-colors ${
                  slot === item.value
                    ? "border-ink bg-ink text-white"
                    : "border-ink/15 hover:border-ink/40"
                }`}
              >
                <input
                  type="radio"
                  name="slot"
                  value={item.value}
                  checked={slot === item.value}
                  onChange={() => setSlot(item.value)}
                  className="sr-only"
                />
                <span className="block text-sm font-medium">{item.label}</span>
                <span className={`block text-xs ${slot === item.value ? "text-white/70" : "text-ink/60"}`}>
                  {item.time}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="area" className="text-sm font-medium">
            Area
          </label>
          <select
            id="area"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className={field}
          >
            <option value="">Choose your area</option>
            {AREAS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="address" className="text-sm font-medium">
            Street or house details
          </label>
          <input
            id="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="KG 11 Ave, blue gate"
            autoComplete="street-address"
            className={field}
          />
        </div>

        <div>
          <label htmlFor="note" className="text-sm font-medium">
            Note for the fundi <span className="font-normal text-ink/50">(optional)</span>
          </label>
          <textarea
            id="note"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What is happening?"
            className={field}
          />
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
          Request booking · {formatRwf(price)}
        </button>
        <p className="text-center text-sm text-ink/60">No payment needed now.</p>
      </form>
    </aside>
  );
}