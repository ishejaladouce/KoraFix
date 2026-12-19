/** Only follow links that stay on this website: "/quote" is fine, "https://other.com" is not */
export function safePath(next: string | null | undefined): string | null {
  if (!next?.startsWith("/")) return null;
  try {
    const url = new URL(next, "https://kofi.local");
    return url.origin === "https://kofi.local" ? url.pathname + url.search + url.hash : null;
  } catch {
    return null;
  }
}
