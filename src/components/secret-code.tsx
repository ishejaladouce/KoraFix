import { KeyRound } from "lucide-react";

/** The 4-digit code the customer gives when they are happy */
export function SecretCode({ label, code, children }: { label: string; code: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-beige p-5 sm:flex-row sm:items-center sm:gap-6">
      <div className="shrink-0">
        <p className="flex items-center gap-1.5 text-sm text-ink/75">
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          {label}
        </p>
        <p className="mt-1 font-heading text-4xl font-semibold tracking-[0.2em] tabular-nums">{code}</p>
      </div>
      <p className="max-w-sm text-sm leading-relaxed text-ink/75">{children}</p>
    </div>
  );
}
