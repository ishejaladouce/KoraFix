/** Rwandan phone number with a fixed +250 */
export function PhoneInput({
  id,
  value,
  onChange,
  describedBy,
  autoFocus,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  describedBy?: string;
  autoFocus?: boolean;
}) {
  return (
    <div className="flex min-h-12 items-center rounded-2xl border border-ink/15 bg-white transition hover:border-ink/30 focus-within:border-ink focus-within:ring-4 focus-within:ring-beige">
      <span className="border-r border-ink/10 px-4 text-ink/70">+250</span>
      <input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder="788 123 456"
        value={value}
        autoFocus={autoFocus}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(describedBy)}
        aria-describedby={describedBy}
        className="min-w-0 flex-1 rounded-r-2xl bg-transparent px-4 py-3 text-base placeholder:text-ink/45"
      />
    </div>
  );
}
