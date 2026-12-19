/** On/off switch with its state written next to it */
export function Switch({
  on,
  label,
  text,
  disabled,
  onToggle,
}: {
  on: boolean;
  label: string;
  text: string;
  disabled?: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className="flex min-h-10 items-center gap-3 text-sm disabled:opacity-60"
    >
      <span className={`relative h-7 w-12 rounded-full transition-colors ${on ? "bg-fg" : "bg-fg/30"}`}>
        <span
          className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-bg transition-transform ${on ? "translate-x-5" : ""}`}
        />
      </span>
      <span className="min-w-22 text-left whitespace-nowrap">{text}</span>
    </button>
  );
}
