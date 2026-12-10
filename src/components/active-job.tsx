"use client";

import { useState } from "react";
import { Check, MapPin, Phone } from "lucide-react";
import { formatRwf } from "@/data/services";
import type { Job, JobStatus } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge";

export function ActiveJob({ job }: { job: Job }) {
  const [status, setStatus] = useState<JobStatus>(job.status);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  function confirmCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // TODO (backend): the server checks the code, never the browser
    if (code !== job.completionCode) {
      setError("That code is not right. Ask the customer to check their KoFi account.");
      return;
    }
    setError("");
    setStatus("completed");
  }

  return (
    <div className="rounded-2xl bg-white/60 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-2xl">{job.title}</h3>
          <p className="mt-1 text-sm text-ink/60">
            {job.date} · {job.slot}
            {job.price ? ` · ${formatRwf(job.price)}` : ""}
          </p>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="mt-4 space-y-1 text-sm text-ink/70">
        <p>{job.customerName}</p>
        <p className="flex items-center gap-1.5">
          <MapPin size={14} strokeWidth={1.5} />
          {job.area}
          {job.address ? `, ${job.address}` : ""}
        </p>
        <a
          href={`tel:${job.customerPhone.replace(/\s/g, "")}`}
          className="flex items-center gap-1.5 underline-offset-4 hover:underline"
        >
          <Phone size={14} strokeWidth={1.5} />
          {job.customerPhone}
        </a>
      </div>

      {status === "assigned" && (
        <button
          type="button"
          onClick={() => setStatus("in_progress")}
          className="mt-6 rounded-full bg-ink px-6 py-3 text-sm text-cream transition-colors hover:bg-ink/85"
        >
          Start job
        </button>
      )}

      {status === "in_progress" && (
        <form onSubmit={confirmCode} noValidate className="mt-6 border-t border-ink/10 pt-6">
          <label htmlFor={`code-${job.id}`} className="text-sm font-medium">
            Finished? Ask the customer for their 4-digit code.
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id={`code-${job.id}`}
              type="text"
              inputMode="numeric"
              maxLength={4}
              placeholder="0000"
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
              className="w-32 rounded-xl border border-ink/15 bg-white/60 px-4 py-3 text-center tracking-[0.4em] outline-none placeholder:text-ink/20 focus:border-ink"
            />
            <button
              type="submit"
              className="rounded-full bg-ink px-6 py-3 text-sm text-cream transition-colors hover:bg-ink/85"
            >
              Confirm
            </button>
          </div>
          {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
        </form>
      )}

      {status === "completed" && (
        <p className="mt-6 flex items-center gap-2 text-sm">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-cream">
            <Check size={12} strokeWidth={1.5} />
          </span>
          Job complete. {job.price ? formatRwf(job.price) : "Your payment"} is on its way to your MoMo.
        </p>
      )}
    </div>
  );
}