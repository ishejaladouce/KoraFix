import { inputClass } from "@/components/ui/form";

/** "13,000" -> 13000 */
export const digitsOf = (value: string) => Number(value.replace(/\D/g, ""));

/** Adds the commas while typing */
export function PriceInput({
  id,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      id={id}
      inputMode="numeric"
      placeholder={placeholder}
      value={value}
      onChange={(event) => {
        const digits = event.target.value.replace(/\D/g, "").slice(0, 8);
        onChange(digits ? Number(digits).toLocaleString("en-US") : "");
      }}
      className={inputClass}
    />
  );
}
