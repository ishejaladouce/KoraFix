import { CircleAlert } from "lucide-react";
import { SLOT_OPTIONS } from "@/lib/validation";

export const inputClass =
  "w-full min-h-12 rounded-2xl border border-fg/15 bg-faint px-4 py-3 text-base text-fg transition placeholder:text-fg/45 hover:border-fg/35 focus:border-fg focus:ring-4 focus:ring-fg/10";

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
        {label} {optional && <span className="font-normal text-fg/60">(optional)</span>}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-sm text-fg/60">{hint}</p>}
    </div>
  );
}

export function FormError({ children, id }: { children: React.ReactNode; id?: string }) {
  if (!children) return null;
  return (
    <p
      id={id}
      role="alert"
      className="flex animate-pop items-start gap-2.5 rounded-2xl border border-fg/25 bg-soft px-4 py-3 text-sm font-medium"
    >
      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

export const choiceClass = (active: boolean) =>
  `cursor-pointer rounded-2xl border text-center transition has-focus-visible:ring-4 has-focus-visible:ring-fg/15 ${
    active ? "border-fg bg-fg text-bg" : "border-fg/15 bg-faint hover:border-fg/40"
  }`;

/** Filter and multi-select chips */
export const chipClass = (active: boolean) =>
  `inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 py-2 text-sm transition ${
    active
      ? "border-fg bg-fg text-bg"
      : "border-fg/15 bg-transparent text-fg/70 hover:border-fg/40 hover:text-fg"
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
              <span className={`block text-xs ${active ? "text-bg/75" : "text-fg/60"}`}>
                {item.time}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
