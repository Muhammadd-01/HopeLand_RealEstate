import Link from "next/link";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "gold" | "outline" | "ghost" | "light" | "whatsapp";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] font-semibold tracking-[0.01em] transition-[background-color,color,border-color,box-shadow,transform] duration-200 ease-[var(--ease-out-soft)] disabled:pointer-events-none disabled:opacity-60 active:translate-y-px whitespace-nowrap";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-white hover:bg-ink-2 shadow-[var(--shadow-soft)]",
  gold: "bg-gold text-ink hover:bg-gold-dark hover:text-white shadow-[var(--shadow-soft)]",
  outline: "border border-ink/15 bg-surface text-ink hover:border-ink/40 hover:bg-sand",
  ghost: "text-ink hover:bg-ink/5",
  light: "border border-white/40 text-white hover:bg-white hover:text-ink backdrop-blur-[2px]",
  whatsapp: "bg-[#1f8f4e] text-white hover:bg-[#187540] shadow-[var(--shadow-soft)]",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-[0.95rem]",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  // `cn` doesn't merge conflicting utilities, so a responsive "hidden …:inline-flex"
  // override must replace the base display instead of competing with it.
  const b = className && /(^|\s)hidden(\s|$)/.test(className) ? base.replace("inline-flex ", "") : base;
  return cn(b, variants[variant], sizes[size], className);
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />;
}

type LinkButtonProps = React.ComponentProps<typeof Link> & { variant?: Variant; size?: Size };

export function LinkButton({ variant, size, className, ...props }: LinkButtonProps) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}

type ExternalProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: Variant; size?: Size };

export function ExternalButton({ variant, size, className, ...props }: ExternalProps) {
  return (
    <a
      target="_blank"
      rel="noopener noreferrer"
      className={buttonClass(variant, size, className)}
      {...props}
    />
  );
}
