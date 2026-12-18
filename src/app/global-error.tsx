"use client";

// Last safety net: replaces the whole page, so it can't use our normal styles
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f4f1ea",
          color: "#111111",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
        }}
      >
        <title>Something went wrong — KoFi</title>
        <main style={{ padding: 24, maxWidth: 420 }}>
          <h1 style={{ fontSize: 34, lineHeight: 1.15, margin: 0 }}>Something went wrong</h1>
          <p style={{ fontSize: 18, lineHeight: 1.6 }}>Sorry, KoFi had a problem. Please try again.</p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              marginTop: 8,
              minHeight: 48,
              padding: "0 28px",
              border: 0,
              borderRadius: 999,
              background: "#111111",
              color: "#ffffff",
              font: "inherit",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
