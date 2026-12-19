"use client";

import { useEffect, useRef } from "react";
import { startPageTranslator } from "@/i18n/page-translator";
import { createTranslator } from "@/i18n/translate";
import { setTranslate } from "@/i18n/use-translate";
import { useLanguage, useTheme } from "@/lib/preferences";

/** Shows the whole site in the chosen language. The dictionary is in src/i18n/words. */
export function Translator() {
  const language = useLanguage();
  const theme = useTheme();
  const page = useRef<ReturnType<typeof startPageTranslator> | null>(null);

  useEffect(() => {
    if (language === "en") {
      page.current?.use(null);
      setTranslate(null);
      return;
    }

    let active = true;
    const reveal = () => delete document.documentElement.dataset.translating;
    // Only downloaded by people who choose another language
    import("@/i18n/words")
      .then(({ words }) => {
        if (!active) return;
        const translate = createTranslator(words, language);
        page.current ??= startPageTranslator();
        page.current.use(translate, "translating" in document.documentElement.dataset ? reveal : undefined);
        setTranslate(translate);
      })
      .catch(reveal); // offline: the page stays in English
    return () => {
      active = false;
    };
  }, [language]);

  // The bar around the page on phones
  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "light" ? "#ffffff" : "#0a0a0a");
  }, [theme]);

  return null;
}
