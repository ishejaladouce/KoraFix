import Link from "next/link";
import { Loader2 } from "lucide-react";

const base =
  "group/button inline-flex items-center justify-center gap-2 rounded-full text-center font-medium transition duration-300 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40";

const variants = {
  primary: "bg-fg text-bg hover:bg-fg/85 hover:shadow-[0_0_0_5px] hover:shadow-fg/12",
  outline: "border border-fg/25 bg-transparent text-fg hover:border-fg hover:bg-fg hover:text-bg",
  ghost: "text-fg/70 hover:bg-fg/8 hover:text-fg",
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
