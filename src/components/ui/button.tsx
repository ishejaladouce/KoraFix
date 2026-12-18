import Link from "next/link";
import { Loader2 } from "lucide-react";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full text-center font-medium transition duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

const variants = {
  primary: "bg-ink text-white hover:bg-ink/85",
  outline: "border border-ink/20 bg-white text-ink hover:border-ink",
  beige: "bg-beige text-ink hover:bg-ink hover:text-white",
  light: "bg-white text-ink hover:bg-beige",
  ghost: "text-ink/70 hover:bg-ink/5 hover:text-ink",
} as const;

const sizes = {
  sm: "min-h-10 whitespace-nowrap px-4 py-2 text-sm",
  md: "min-h-12 px-6 py-3 text-sm",
  lg: "min-h-14 px-8 py-3.5 text-base",
} as const;

type Look = {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

export const buttonClass = ({ variant = "primary", size = "md" }: Look = {}, extra = "") =>
  `${base} ${variants[variant]} ${sizes[size]} ${extra}`;

type ButtonProps = Look & { pending?: boolean } & React.ComponentProps<"button">;

export function Button({
  variant,
  size,
  pending = false,
  className,
  disabled,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={buttonClass({ variant, size }, className)}
      {...props}
    >
      {pending && <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

type ButtonLinkProps = Look & React.ComponentProps<typeof Link>;

export function ButtonLink({ variant, size, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClass({ variant, size }, className as string)} {...props} />;
}
