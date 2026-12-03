"use client";

import { usePathname, useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import { useSite } from "@/components/providers/site-provider";
import { cn } from "@/lib/utils/cn";

/** Swaps the locale segment while keeping the current page and query string. */
export function LanguageSwitcher({ className, light }: { className?: string; light?: boolean }) {
  const { locale, dict } = useSite();
  const pathname = usePathname();
  const router = useRouter();
  const target = locale === "en" ? "ar" : "en";

  const href = () => {
    const rest = pathname.replace(/^\/(en|ar)(?=\/|$)/, "");
    return `/${target}${rest}${typeof window !== "undefined" ? window.location.search : ""}`;
  };

  return (
    <a
      href={`/${target}`}
      lang={target}
      hrefLang={target}
      aria-label={dict.nav.languageLabel}
      onClick={(e) => {
        e.preventDefault();
        router.push(href());
      }}
      className={cn(
        "inline-flex items-center gap-1.5 text-sm font-semibold transition-colors",
        light ? "text-white/85 hover:text-white" : "text-ink-2 hover:text-gold-dark",
        target === "ar" ? "font-arabic" : "font-sans",
        className,
      )}
    >
      <Languages aria-hidden className="size-4" strokeWidth={1.7} />
      {dict.nav.language}
    </a>
  );
}
