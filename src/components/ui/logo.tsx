import Image from "next/image";
import { cn } from "@/lib/utils/cn";

/**
 * Temporary text-based logo. The real logo could not be verified, so the
 * admin can upload one under Settings → Branding (logoUrl), which replaces this.
 */
export function Logo({
  name,
  logoUrl,
  light = false,
  className,
}: {
  name: string;
  logoUrl?: string;
  light?: boolean;
  className?: string;
}) {
  if (logoUrl)
    return (
      <span className={cn("relative block h-10 w-36", className)}>
        <Image src={logoUrl} alt={name} fill sizes="144px" className="object-contain object-left rtl:object-right" unoptimized={logoUrl.startsWith("/api/")} />
      </span>
    );
  // "Hopeland | Real Estate" / "هوب لاند | العقارية"
  const words = name.trim().split(/\s+/);
  const cut = /[\u0600-\u06FF]/.test(name) ? Math.max(1, words.length - 1) : 1;
  const primary = words.slice(0, cut).join(" ");
  const secondary = words.slice(cut).join(" ");
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 40 40" aria-hidden className="size-9 shrink-0">
        <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="3" fill="none" stroke="var(--color-gold)" strokeWidth="1.5" />
        <path d="M11 29V17.5L20 11l9 6.5V29" fill="none" stroke={light ? "#fff" : "var(--color-ink)"} strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M16.5 29v-6.5h7V29" fill="none" stroke="var(--color-gold)" strokeWidth="1.7" strokeLinejoin="round" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={cn("font-display text-[1.45rem] font-semibold tracking-tight rtl:text-lg", light ? "text-white" : "text-ink")}>
          {primary}
        </span>
        <span className={cn("mt-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.28em] rtl:text-[0.7rem] rtl:tracking-normal", light ? "text-gold" : "text-gold-dark")}>
          {secondary}
        </span>
      </span>
    </span>
  );
}
