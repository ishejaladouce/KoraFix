"use client";

import { useSyncExternalStore } from "react";
import { Check } from "lucide-react";

let message: { id: number; text: string } | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function show(next: typeof message) {
  message = next;
  listeners.forEach((listener) => listener());
}

/** A short "it worked" message at the bottom of the screen */
export function toast(text: string) {
  clearTimeout(timer);
  show({ id: Date.now(), text });
  timer = setTimeout(() => show(null), 5000);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function Toaster() {
  const current = useSyncExternalStore(
    subscribe,
    () => message,
    () => null,
  );
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-6 z-[60] flex justify-center"
    >
      {current && (
        <p
          key={current.id}
          className="flex max-w-md animate-rise items-center gap-3 rounded-full bg-ink py-3 pr-6 pl-3 text-sm font-medium text-white shadow-lift ring-1 ring-white/20"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-beige text-ink">
            <Check className="h-4 w-4" aria-hidden="true" />
          </span>
          {current.text}
        </p>
      )}
    </div>
  );
}
