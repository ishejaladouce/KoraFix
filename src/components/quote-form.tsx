"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { createQuoteRequest } from "@/lib/actions/quotes";
import { AREAS } from "@/lib/types";
import { QUOTE_CATEGORIES, SLOT_OPTIONS } from "@/lib/validation";

const field =
  "mt-2 w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-base outline-none focus:border-ink/50";

export function QuoteForm() {
  const { data: session, isPending } = authClient.useSession();
  const [category, setCategory] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("MORNING");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [saving, startSaving] = useTransition();

  if (isPending) {
    return <div className="h-[36rem] animate-pulse rounded-3xl bg-beige" />;
  }

  if (!session) {
    return (
      <div className="rounded-3xl border border-ink/10 bg-white p-8">
        <h2 className="text-2xl">Log in to ask for a quote</h2>
        <p className="mt-2 text-ink/70">
          Fundis will send their prices to your account, and can call you if they
          have questions.
        </p>
        <Link
          href="/login?next=/quote"
          className="mt-6 flex justify-center rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-white transition hover:bg-ink/85"
        >
          Log in to continue
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="rounded-3xl border border-ink/10 bg-white p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12" strokeWidth={1.5} aria-hidden="true" />
        <h2 className="mt-4 text-2xl">Request sent</h2>
        <p className="mt-2 text-ink/70">
          Verified fundis near you will send their prices. You choose the one you like.
          Nothing to pay until you accept a quote.
        </p>
        <Link
          href="/account"
          className="mt-6 inline-flex rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-white transition hover:bg-ink/85"
        >
          See my requests
        </Link>
      </div>
    );
  }

  const needsName = session.user.name.startsWith("+");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (needsName && name.trim().length < 2) return setError("Tell us your name.");
    if (!category) return setError("Choose the type of work.");
    if (title.trim().length < 3) return setError("Give the job a short title.");
    if (description.trim().length < 10)
      return setError("Describe the problem in a few more words.");
    if (!area) return setError("Choose your area.");
    if (address.trim().length < 5) return setError("Add your street or house details.");
    if (!date || new Date(`${date}T00:00:00`) < today)
      return setError("Choose today or a later date.");

    startSaving(async () => {
      const result = await createQuoteRequest({
        category,
        title,
        description,
        area,
        address,
        date,
        slot,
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
    <form
      onSubmit={submit}
      noValidate
      className="grid gap-5 rounded-3xl border border-ink/10 bg-white p-8"
    >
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
        <label htmlFor="category" className="text-sm font-medium">
          Type of work
        </label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={field}
        >
          <option value="">Choose one</option>
          {QUOTE_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="title" className="text-sm font-medium">
          What do you need?
        </label>
        <input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Repaint the living room"
          maxLength={80}
          className={field}
        />
      </div>

      <div>
        <label htmlFor="description" className="text-sm font-medium">
          Describe the problem
        </label>
        <textarea
          id="description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Size of the room, what is broken, since when…"
          maxLength={1000}
          className={field}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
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
          <label htmlFor="date" className="text-sm font-medium">
            Preferred date for a visit
          </label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={field}
          />
        </div>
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

      <fieldset>
        <legend className="text-sm font-medium">Time of day</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {SLOT_OPTIONS.map((item) => (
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
              <span
                className={`block text-xs ${slot === item.value ? "text-white/70" : "text-ink/60"}`}
              >
                {item.time}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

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
        Send request
      </button>
      <p className="text-center text-sm text-ink/60">Free. No payment needed now.</p>
    </form>
  );
}