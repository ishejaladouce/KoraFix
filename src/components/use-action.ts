"use client";

import { useState, useTransition } from "react";
import type { ActionResult } from "@/lib/validation";

/** Runs a server action and keeps its loading and error state */
export function useAction() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run<T extends ActionResult>(
    action: () => Promise<T>,
    onSuccess?: (result: Extract<T, { ok: true }>) => void,
  ) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.ok) onSuccess?.(result as Extract<T, { ok: true }>);
        else setError(result.error);
      } catch {
        setError("Something went wrong. Check your internet and try again.");
      }
    });
  }

  return { pending, error, setError, run };
}
