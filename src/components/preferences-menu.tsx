"use client";

import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { useT } from "@/i18n/client";
import { LANGUAGES } from "@/i18n/languages";
import { saveLanguage, setTheme, useTheme } from "@/lib/preferences";

/** EN · RW · FR. The same switcher in the header, the phone menu, the footer and the admin area. */
export function LanguageSwitch({ className = "" }: { className?: string }) {
  const t = useT();
  return (
    <div role="group" aria-label={t("Language")} translate="no" className={`flex items-center text-xs ${className}`}>
      {LANGUAGES.map(({ code, name }, index) => {
        const active = t.language === code;
        return (
          <span key={code} className="flex items-center">
            {index > 0 && (
              <span aria-hidden="true" className="text-fg/40">
                ·
              </span>
            )}
            <button
              type="button"
              lang={code}
              aria-label={name}
              title={name}
              aria-pressed={active}
              onClick={() => !active && saveLanguage(code)}
              className={`flex min-h-11 items-center rounded-full px-2 tracking-wide uppercase transition-colors ${
                active ? "font-semibold text-fg underline decoration-2 underline-offset-[5px]" : "text-fg/65 hover:text-fg"
              }`}
            >
              {code}
            </button>
          </span>
        );
      })}
    </div>
  );
}

/** Dark or light */
export function ThemeToggle() {
  const t = useT();
  const theme = useTheme();

  // The bar around the page on phones
  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "light" ? "#f4f4f4" : "#0a0a0a");
  }, [theme]);

  return (
    <button
      type="button"
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
      aria-label={theme === "light" ? t("Switch to dark") : t("Switch to light")}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-fg/80 transition-colors hover:bg-fg/10 hover:text-fg"
    >
      {theme === "light" ? (
        <Moon size={18} strokeWidth={1.5} aria-hidden="true" />
      ) : (
        <Sun size={18} strokeWidth={1.5} aria-hidden="true" />
      )}
    </button>
  );
}
