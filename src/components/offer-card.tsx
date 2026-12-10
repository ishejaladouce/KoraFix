"use client";

import { useState } from "react";
import { Lock, MapPin } from "lucide-react";
import { formatRwf } from "@/data/services";
import type { Job } from "@/lib/types";
import { SendQuoteForm } from "@/components/send-quote-form";

type State = "open" | "quoting" | "accepted" | "quoted" | "declined";

export function OfferCard({ job }: { job: Job }) {
  const [state, setState] = useState<State>("open");

  const messages: Partial<Record<State, string>> = {
    accepted: "Job accepted. You will get the customer's address and phone by SMS.",
    quoted: "Quote sent. We will tell you if the customer chooses you.",
    declined: "Declined. We will offer it to another fundi.",
  };

  if (messages[state]) {
    return (
      <div className="rounded-2xl border border-ink/10 p-6 text-sm text-ink/60">
        <span className="font-medium text-ink">{job.title}</span> · {messages[state]}
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white/60 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-taupe">
            {job.kind === "quick_fix" ? "Quick fix" : "Quote request"}
          </p>
          <h3 className="mt-2 text-2xl">{job.title}</h3>
          <p className="mt-1 flex items-center gap-1 text-sm text-ink/60">
            <MapPin size={14} strokeWidth={1.5} />
            {job.area} · {job.date} · {job.slot}
          </p>
        </div>
        {job.price && <p className="font-serif text-2xl">{formatRwf(job.price)}</p>}
      </div>

      {job.note && <p className="mt-4 text-sm text-ink/70">“{job.note}”</p>}

      <p className="mt-4 flex items-center gap-1.5 text-xs text-ink/50">
        <Lock size={12} strokeWidth={1.5} />
        Exact address and phone are shared after you accept.
      </p>

      {state === "quoting" ? (
        <SendQuoteForm onSent={() => setState("quoted")} onCancel={() => setState("open")} />
      ) : (
        <div className="mt-6 flex flex-wrap gap-3">
          {/* TODO (backend): save the fundi's answer */}
          <button
            type="button"
            onClick={() => setState(job.kind === "quick_fix" ? "accepted" : "quoting")}
            className="rounded-full bg-ink px-6 py-3 text-sm text-cream transition-colors hover:bg-ink/85"
          >
            {job.kind === "quick_fix" ? "Accept job" : "Send a quote"}
          </button>
          <button
            type="button"
            onClick={() => setState("declined")}
            className="rounded-full border border-ink/15 px-6 py-3 text-sm transition-colors hover:border-ink"
          >
            Decline
          </button>
        </div>
      )}
    </div>
  );
}