import type { Locale, LocalizedText } from "@/lib/data/types";

export const locales = ["en", "ar"] as const satisfies readonly Locale[];
export const defaultLocale: Locale = "en";

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

export const dirOf = (locale: Locale) => (locale === "ar" ? "rtl" : "ltr");
export const htmlLang = (locale: Locale) => (locale === "ar" ? "ar-QA" : "en-QA");

/** Pick the localized string, falling back to English when Arabic is blank. */
export function tr(text: LocalizedText | undefined | null, locale: Locale) {
  if (!text) return "";
  return (locale === "ar" ? text.ar : text.en) || text.en || "";
}

/** "Showing {count} homes" + {count: 3} -> "Showing 3 homes" */
export function format(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
}

/** Prefix an internal path with the locale. */
export const localePath = (locale: Locale, path = "") =>
  `/${locale}${path === "/" ? "" : path}`;
