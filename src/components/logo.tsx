/** The KoFi mark: a K under a small roof */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="var(--fg)" />
      <g fill="none" stroke="var(--bg)" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 26 32 12l18 14" strokeWidth="5" />
        <path d="M24 30v22M42 30 25 42l17 10" strokeWidth="6.5" />
      </g>
    </svg>
  );
}

export function Logo({ note }: { note?: string }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className="font-heading text-xl font-semibold tracking-tight">KoFi</span>
      {note && <span className="text-xs tracking-[0.18em] text-fg/65 uppercase max-sm:hidden">{note}</span>}
    </span>
  );
}
