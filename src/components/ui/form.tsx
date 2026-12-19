"use client";

import { CircleAlert } from "lucide-react";
import { choiceClass } from "@/components/ui/classes";
import { SLOT_OPTIONS } from "@/lib/validation";
import { useT } from "@/i18n/client";

export { chipClass, choiceClass, inputClass } from "@/components/ui/classes";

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
  const t = useT();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label} {optional && <span className="font-normal text-fg/60">{t("(optional)")}</span>}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-sm text-fg/60">{hint}</p>}
    </div>
  );
}

export function FormError({ children, id }: { children: React.ReactNode; id?: string }) {
  const t = useT();
  if (!children) return null;
  return (
    <p
      id={id}
      role="alert"
      className="flex animate-pop items-start gap-2.5 rounded-2xl border border-fg/25 bg-soft px-4 py-3 text-sm font-medium"
    >
      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{typeof children === "string" ? t.say(children) : children}</span>
    </p>
  );
}

export function SlotPicker({
  name,
  legend,
  value,
  onChange,
}: {
  name: string;
  legend?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const t = useT();
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{legend ?? t("Time of day")}</legend>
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
              <span className="block text-sm font-medium">{t.say(item.label)}</span>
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
