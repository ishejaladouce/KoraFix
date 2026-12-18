import { Check } from "lucide-react";

/** Horizontal steps, like "Requested — Confirmed — In progress — Done" */
export function Progress({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="grid" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
      {steps.map((step, index) => {
        const done = index <= current;
        return (
          <li key={step} aria-current={index === current ? "step" : undefined} className="relative pr-2">
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute top-[0.6875rem] right-0 left-6 h-0.5 ${
                  index < current ? "bg-ink" : "bg-ink/10"
                }`}
              />
            )}
            <span
              className={`relative flex h-6 w-6 items-center justify-center rounded-full ${
                done ? "bg-ink text-white" : "border-2 border-ink/15 bg-white"
              }`}
            >
              {done && <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />}
            </span>
            <span
              className={`mt-2 block text-xs leading-tight sm:text-sm ${
                index === current ? "font-medium" : done ? "text-ink/70" : "text-ink/60"
              }`}
            >
              {step}
              <span className="sr-only">{done ? " (done)" : " (not yet)"}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
