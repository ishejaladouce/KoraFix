import { CircleAlert } from "lucide-react";
import { SLOT_OPTIONS } from "@/lib/validation";

export const inputClass =
  "w-full min-h-12 rounded-2xl border border-ink/15 bg-white px-4 py-3 text-base text-ink transition placeholder:text-ink/45 hover:border-ink/30 focus:border-ink focus:ring-4 focus:ring-beige";

/** A label, its input and an optional hint */
export function Field({
  id,
  label,
  optional,
  hint,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label} {optional && <span className="font-normal text-ink/60">(optional)</span>}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-sm text-ink/60">{hint}</p>}
    </div>
  );
}

export function FormError({ children, id }: { children: React.ReactNode; id?: string }) {
  if (!children) return null;
  return (
    <p
      id={id}
      role="alert"
      className="flex animate-pop items-start gap-2.5 rounded-2xl bg-beige px-4 py-3 text-sm font-medium"
    >
      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

export const choiceClass = (active: boolean) =>
  `cursor-pointer rounded-2xl border text-center transition has-focus-visible:ring-4 has-focus-visible:ring-beige ${
    active ? "border-ink bg-ink text-white" : "border-ink/15 bg-white hover:border-ink/40"
  }`;

/** Filter and multi-select chips */
export const chipClass = (active: boolean) =>
  `inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 py-2 text-sm transition ${
    active
      ? "border-ink bg-ink text-white"
      : "border-ink/15 bg-white text-ink/70 hover:border-ink/40 hover:text-ink"
  }`;

export function SlotPicker({
  name,
  legend = "Time of day",
  value,
  onChange,
}: {
  name: string;
  legend?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="grid grid-cols-3 gap-2">
        {SLOT_OPTIONS.map((item) => {
          const active = value === item.value;
          return (
            <label key={item.value} className={`${choiceClass(active)} px-1 py-3`}>
              <input
                type="radio"
                name={name}
                value={item.value}
                checked={active}
                onChange={() => onChange(item.value)}
                className="sr-only"
              />
              <span className="block text-sm font-medium">{item.label}</span>
              <span className={`block text-xs ${active ? "text-white/75" : "text-ink/60"}`}>
                {item.time}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
