"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

type Row = { name: string; quantity: string };

type Props = {
  onSent: () => void;
  onCancel: () => void;
};

const inputClass =
  "mt-2 w-full rounded-xl border border-ink/15 bg-white/60 px-4 py-3 text-sm outline-none placeholder:text-ink/30 focus:border-ink";

export function SendQuoteForm({ onSent, onCancel }: Props) {
  const [amount, setAmount] = useState("");
  const [days, setDays] = useState("");
  const [message, setMessage] = useState("");
  const [rows, setRows] = useState<Row[]>([{ name: "", quantity: "" }]);
  const [error, setError] = useState("");

  function updateRow(index: number, field: keyof Row, value: string) {
    setRows(rows.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const price = Number(amount.replace(/\D/g, ""));

    if (!price || price < 1000) {
      setError("Enter your price for the work, in RWF.");
      return;
    }
    if (!Number(days) || Number(days) < 1) {
      setError("How many days will the work take?");
      return;
    }
    if (message.trim().length < 10) {
      setError("Write a short message to the customer.");
      return;
    }

    setError("");
    // TODO (backend): save the quote with the filled-in material rows
    onSent();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 border-t border-ink/10 pt-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="quote-amount" className="text-sm font-medium">
            Your price for the work (RWF)
          </label>
          <input
            id="quote-amount"
            type="text"
            inputMode="numeric"
            placeholder="e.g. 60000"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="quote-days" className="text-sm font-medium">
            Days needed
          </label>
          <input
            id="quote-days"
            type="number"
            min={1}
            placeholder="e.g. 2"
            value={days}
            onChange={(event) => setDays(event.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <label htmlFor="quote-message" className="mt-4 block text-sm font-medium">
        Message to the customer
      </label>
      <textarea
        id="quote-message"
        rows={2}
        placeholder="e.g. I will replace all pipes and test for leaks."
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        className={`${inputClass} resize-none`}
      />

      <p className="mt-4 text-sm font-medium">
        Materials needed <span className="text-ink/40">(the customer buys these)</span>
      </p>
      <div className="mt-2 space-y-2">
        {rows.map((row, index) => (
          <div key={index} className="flex gap-2">
            <input
              type="text"
              aria-label="Material"
              placeholder="e.g. PVC water pipe"
              value={row.name}
              onChange={(event) => updateRow(index, "name", event.target.value)}
              className="w-full rounded-xl border border-ink/15 bg-white/60 px-4 py-2.5 text-sm outline-none placeholder:text-ink/30 focus:border-ink"
            />
            <input
              type="text"
              aria-label="Quantity"
              placeholder="e.g. 4 lengths"
              value={row.quantity}
              onChange={(event) => updateRow(index, "quantity", event.target.value)}
              className="w-36 shrink-0 rounded-xl border border-ink/15 bg-white/60 px-4 py-2.5 text-sm outline-none placeholder:text-ink/30 focus:border-ink"
            />
            {rows.length > 1 && (
              <button
                type="button"
                onClick={() => setRows(rows.filter((_, i) => i !== index))}
                aria-label="Remove material"
                className="shrink-0 px-2 text-ink/40 hover:text-ink"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            )}
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setRows([...rows, { name: "", quantity: "" }])}
        className="mt-2 inline-flex items-center gap-1 text-sm text-ink/60 hover:text-ink"
      >
        <Plus size={14} strokeWidth={1.5} />
        Add material
      </button>

      {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="submit"
          className="rounded-full bg-ink px-6 py-3 text-sm text-cream transition-colors hover:bg-ink/85"
        >
          Send quote
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-ink/15 px-6 py-3 text-sm transition-colors hover:border-ink"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}