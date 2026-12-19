"use client";

import { Minus, Plus } from "lucide-react";
import { useT } from "@/i18n/client";

export function Quantity({
  name,
  value,
  onChange,
  wide = false,
}: {
  name: string;
  value: number;
  onChange: (value: number) => void;
  wide?: boolean;
}) {
  const t = useT();
  const button =
    "flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-fg hover:text-bg disabled:opacity-30";
  return (
    <div className={`${wide ? "flex justify-between" : "inline-flex"} items-center rounded-full bg-soft`}>
      <button type="button" aria-label={t("Remove one {}", name)} onClick={() => onChange(value - 1)} className={button}>
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span className="min-w-6 text-center text-sm font-medium tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label={t("Add one {}", name)}
        disabled={value >= 99}
        onClick={() => onChange(value + 1)}
        className={button}
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
