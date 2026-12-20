"use client";

import { useSyncExternalStore } from "react";
import { Bell, Check, X } from "lucide-react";
import { useT } from "@/i18n/client";

type Message = { id: number; text: string; next?: string; news?: boolean };

let message: Message | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let lastToast = 0;
const listeners = new Set<() => void>();

function show(next: Message | null, seconds = 0) {
  clearTimeout(timer);
  message = next;
  listeners.forEach((listener) => listener());
  if (next) timer = setTimeout(() => show(null), seconds * 1000);
}

/** A short "it worked" message at the bottom of the screen. "next" says what happens after it. */
export function toast(text: string, next?: string) {
  lastToast = Date.now();
  show({ id: lastToast, text, next }, next ? 8 : 5);
}

/** News about a job, order or payment. A message about the person's own click goes first. */
export function announce(text: string, next: string) {
  if (Date.now() - lastToast < 2000) return;
  show({ id: Date.now(), text, next, news: true }, 8);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function Toaster() {
  const t = useT();
  const current = useSyncExternalStore(
    subscribe,
    () => message,
    () => null,
  );
  const Icon = current?.news ? Bell : Check;
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6 z-[60] flex justify-center">
      {current && (
        <div
          key={current.id}
          className="pointer-events-auto flex max-w-md animate-rise items-center gap-3 rounded-2xl bg-fg py-3 pr-2 pl-3 text-sm text-bg shadow-lift ring-1 ring-bg/20"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-soft text-fg">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-medium">{current.text}</p>
            {current.next && <p className="mt-0.5 text-bg/80">{current.next}</p>}
          </div>
          <button
            type="button"
            onClick={() => show(null)}
            aria-label={t("Close this message")}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition hover:bg-bg/15"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
