"use client";

import { useSyncExternalStore } from "react";

// Last safety net: replaces the whole page, so it can't use our normal styles or dictionary
const TEXTS = {
  en: ["Something went wrong", "Sorry, KoFi had a problem. Please try again.", "Try again"],
  rw: ["Habaye ikibazo", "Mutwihanganire, KoFi yagize ikibazo. Ongera ugerageze.", "Ongera ugerageze"],
  fr: ["Un problème est survenu", "Désolé, KoFi a eu un problème. Veuillez réessayer.", "Réessayer"],
};

const languageOf = () =>
  (document.cookie.match(/(?:^|; )kofi-language=(en|rw|fr)/)?.[1] ?? "en") as keyof typeof TEXTS;

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  const language = useSyncExternalStore(
    () => () => {},
    languageOf,
    () => "en" as const,
  );
  const [title, text, button] = TEXTS[language];
  return (
    <html lang={language}>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#0a0a0a",
          color: "#ffffff",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
        }}
      >
        <title>{`${title} — KoFi`}</title>
        <main style={{ padding: 24, maxWidth: 420 }}>
          <h1 style={{ fontSize: 34, lineHeight: 1.15, margin: 0 }}>{title}</h1>
          <p style={{ fontSize: 18, lineHeight: 1.6 }}>{text}</p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              marginTop: 8,
              minHeight: 48,
              padding: "0 28px",
              border: 0,
              borderRadius: 999,
              background: "#ffffff",
              color: "#0a0a0a",
              font: "inherit",
              cursor: "pointer",
            }}
          >
            {button}
          </button>
        </main>
      </body>
    </html>
  );
}
