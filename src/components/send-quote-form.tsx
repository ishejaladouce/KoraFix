"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { Field, FormError, inputClass } from "@/components/ui/form";
import { useAction } from "@/components/use-action";
import { sendQuote } from "@/lib/actions/fundi";
import { useT } from "@/i18n/client";

export function SendQuoteForm({ jobId, onCancel }: { jobId: string; onCancel: () => void }) {
  const t = useT();
  const [amount, setAmount] = useState("");
  const [days, setDays] = useState("");
  const [message, setMessage] = useState("");
  const [rows, setRows] = useState([{ name: "", quantity: "" }]);
  const { pending, error, setError, run } = useAction();

  const updateRow = (index: number, change: Partial<(typeof rows)[number]>) =>
    setRows(rows.map((row, i) => (i === index ? { ...row, ...change } : row)));

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const price = Number(amount.replace(/\D/g, ""));
    if (price < 1000) return setError("Enter your price in RWF, from 1,000 upwards.");
    if (!(Number(days) >= 1)) return setError("Enter how many days you need.");
    if (message.trim().length < 10) return setError("Write a short message to the customer.");

    run(
      () => sendQuote({ jobId, amount: price, days: Number(days), message, materials: rows }),
      () => toast(t("Quote sent. We show you here if you are chosen.")),
    );
  }

  return (
    <form onSubmit={submit} noValidate className="mt-6 grid animate-pop gap-5 border-t border-fg/10 pt-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={`amount-${jobId}`} label={t("Your price for the work (RWF)")}>
          <input
            id={`amount-${jobId}`}
            inputMode="numeric"
            placeholder="60,000"
            value={amount}
            onChange={(event) => {
              const digits = event.target.value.replace(/\D/g, "").slice(0, 8);
              setAmount(digits ? Number(digits).toLocaleString("en-US") : "");
            }}
            className={inputClass}
          />
        </Field>
        <Field id={`days-${jobId}`} label={t("Days needed")}>
          <input
            id={`days-${jobId}`}
            inputMode="numeric"
            placeholder="2"
            value={days}
            onChange={(event) => setDays(event.target.value.replace(/\D/g, "").slice(0, 2))}
            className={inputClass}
          />
        </Field>
      </div>
      <Field id={`message-${jobId}`} label={t("Message to the customer")}>
        <textarea
          id={`message-${jobId}`}
          rows={3}
          maxLength={500}
          placeholder={t("I will replace all the pipes and test for leaks.")}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className={inputClass}
        />
      </Field>
      <fieldset>
        <legend className="text-sm font-medium">
          {t("Materials the customer must buy")}{" "}<span className="font-normal text-fg/65">{t("(optional)")}</span>
        </legend>
        <div className="mt-2 grid gap-2">
          {rows.map((row, index) => (
            <div key={index} className="flex gap-2">
              <input
                aria-label={t("Material {}", index + 1)}
                placeholder={t("PVC water pipe")}
                value={row.name}
                onChange={(event) => updateRow(index, { name: event.target.value })}
                className={`${inputClass} min-w-0 flex-1`}
              />
              <input
                aria-label={t("How many of material {}", index + 1)}
                placeholder={t("4 lengths")}
                value={row.quantity}
                onChange={(event) => updateRow(index, { quantity: event.target.value })}
                className={`${inputClass} max-w-28 sm:max-w-40`}
              />
              {rows.length > 1 && (
                <button
                  type="button"
                  aria-label={t("Remove material {}", index + 1)}
                  onClick={() => setRows(rows.filter((_, i) => i !== index))}
                  className="flex h-12 w-8 shrink-0 items-center justify-center text-fg/60 hover:text-fg"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
        </div>
        {rows.length < 20 && (
          <button
            type="button"
            onClick={() => setRows([...rows, { name: "", quantity: "" }])}
            className="mt-2 inline-flex min-h-10 items-center gap-1.5 text-sm font-medium"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t("Add another material")}
          </button>
        )}
      </fieldset>
      <FormError>{error}</FormError>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" pending={pending}>
          {t("Send quote")}
        </Button>
        <Button variant="ghost" disabled={pending} onClick={onCancel}>
          {t("Cancel")}
        </Button>
      </div>
    </form>
  );
}
