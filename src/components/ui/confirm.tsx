"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";

/** Asks "are you sure?" in place, before something that can't be undone */
export function ConfirmButton({
  label,
  question,
  confirmLabel,
  pending,
  onConfirm,
  size = "sm",
  variant = "ghost",
}: {
  label: string;
  question: string;
  confirmLabel: string;
  pending: boolean;
  onConfirm: () => void;
  size?: "sm" | "md";
  variant?: "ghost" | "outline";
}) {
  const t = useT();
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <Button variant={variant} size={size} disabled={pending} onClick={() => setAsking(true)}>
        {label}
      </Button>
    );
  }
  return (
    <span role="group" aria-label={question} className="inline-flex animate-pop flex-wrap items-center gap-2">
      <span className="text-sm font-medium">{question}</span>
      <Button size={size} pending={pending} onClick={onConfirm} autoFocus>
        {confirmLabel}
      </Button>
      <Button variant="ghost" size={size} disabled={pending} onClick={() => setAsking(false)}>
        {t("Keep")}
      </Button>
    </span>
  );
}
