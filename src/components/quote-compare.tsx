"use client";

import { useState } from "react";
import Link from "next/link";
import { BadgeCheck, Check, Star } from "lucide-react";
import { formatRwf } from "@/data/services";
import type { Fundi, Quote } from "@/lib/types";

type Offer = {
  quote: Quote;
  fundi: Fundi;
};

export function QuoteCompare({ offers }: { offers: Offer[] }) {
  const [chosenId, setChosenId] = useState<string | null>(null);
  const chosen = offers.find((offer) => offer.quote.id === chosenId);

  if (chosen) {
    return (
      <div className="mt-6 rounded-2xl bg-white/60 p-6 sm:p-8">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-cream">
          <Check size={18} strokeWidth={1.5} />
        </span>
        <h3 className="mt-4 text-2xl">You chose {chosen.fundi.name}</h3>
        <p className="mt-2 text-sm text-ink/60">
          We let them know. Next, buy the materials they listed so everything is
          ready on the day.
        </p>

        <ul className="mt-4 space-y-1 text-sm text-ink/70">
          {chosen.quote.materials.map((material) => (
            <li key={material.name}>
              {material.name} — {material.quantity}
            </li>
          ))}
        </ul>

        <Link
          href="/materials"
          className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-sm text-cream transition-colors hover:bg-ink/85"
        >
          Buy materials
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6 grid gap-4 md:grid-cols-2">
      {offers.map(({ quote, fundi }) => (
        <div key={quote.id} className="flex flex-col justify-between rounded-2xl bg-white/60 p-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-1.5 font-medium">
                  {fundi.name}
                  {fundi.verified && (
                    <BadgeCheck size={16} strokeWidth={1.5} className="text-taupe" aria-label="Verified" />
                  )}
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-ink/50">
                  <Star size={12} strokeWidth={1.5} className="fill-ink text-ink" />
                  {fundi.rating.toFixed(1)} · {fundi.jobsDone} jobs
                  {fundi.workType === "team" && ` · Team of ${fundi.teamSize}`}
                </p>
              </div>
              <div className="text-right">
                <p className="font-serif text-2xl">{formatRwf(quote.amount)}</p>
                <p className="text-xs text-ink/50">{quote.days} days · labour</p>
              </div>
            </div>

            <p className="mt-4 text-sm text-ink/70">“{quote.message}”</p>

            <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.2em] text-taupe">
              Materials needed
            </p>
            <ul className="mt-2 space-y-1 text-sm text-ink/60">
              {quote.materials.map((material) => (
                <li key={material.name}>
                  {material.name} — {material.quantity}
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => setChosenId(quote.id)} // TODO (backend): accept the quote
            className="mt-6 w-full rounded-full bg-ink py-3 text-sm text-cream transition-colors hover:bg-ink/85"
          >
            Choose this offer
          </button>
        </div>
      ))}
    </div>
  );
}