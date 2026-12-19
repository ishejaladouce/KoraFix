"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Languages, Moon, Sun } from "lucide-react";
import { LANGUAGES, setLanguage, setTheme, useLanguage, useTheme } from "@/lib/preferences";

const THEMES = [
  { value: "dark", label: "Dark", icon: Moon },
  { value: "light", label: "Light", icon: Sun },
] as const;

const title = "px-3 pb-2 text-xs font-medium tracking-[0.18em] text-muted uppercase";

/** Language, and dark or light. The same menu in the header and in the admin area. */
export function PreferencesMenu({
  className = "rounded-full px-3",
  panelClassName = "right-0 mt-3",
  wide = false,
}: {
  className?: string;
  panelClassName?: string;
  wide?: boolean; // shows the word "Preferences" next to the icon
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const language = useLanguage();
  const theme = useTheme();

  // Close on outside click or Esc
  useEffect(() => {
    if (!open) return;
    function onClick(event: MouseEvent) {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      ref.current?.querySelector("button")?.focus();
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={wide ? undefined : "Preferences: language, dark or light"}
        className={`flex min-h-11 items-center gap-2 text-sm text-fg/80 transition-colors hover:bg-fg/10 hover:text-fg ${className}`}
      >
        <Languages size={18} strokeWidth={1.5} aria-hidden="true" />
        {wide && <span>Preferences</span>}
        <span translate="no" aria-hidden="true" className={`text-xs font-medium uppercase ${wide ? "ml-auto" : ""}`}>
          {language}
        </span>
      </button>

      {open && (
        <div
          role="group"
          aria-label="Preferences"
          className={`absolute z-50 w-60 animate-pop rounded-2xl border border-fg/15 bg-surface p-1.5 pt-4 text-fg shadow-lift ${panelClassName}`}
        >
          <p className={title}>Language</p>
          <ul>
            {LANGUAGES.map(({ code, name }) => (
              <li key={code}>
                <button
                  type="button"
                  lang={code}
                  translate="no"
                  aria-pressed={language === code}
                  onClick={() => setLanguage(code)}
                  className={`flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left text-sm transition-colors hover:bg-soft ${
                    language === code ? "font-medium" : "text-fg/75"
                  }`}
                >
                  {name}
                  {language === code && <Check size={16} aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ul>
          <p className={`${title} mt-2 border-t border-fg/10 pt-4`}>Look</p>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-soft p-1">
            {THEMES.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                aria-pressed={theme === value}
                onClick={() => setTheme(value)}
                className={`flex min-h-10 items-center justify-center gap-2 rounded-lg text-sm transition-colors ${
                  theme === value ? "bg-fg font-medium text-bg" : "text-fg/75 hover:text-fg"
                }`}
              >
                <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
