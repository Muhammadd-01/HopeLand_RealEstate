import type { Locale, Property } from "@/lib/data/types";

const intlLocale = (locale: Locale) => (locale === "ar" ? "ar-QA" : "en-QA");

/** QAR currency, no decimals: "QAR 11,500" / "١١٬٥٠٠ ر.ق." */
export function formatPrice(value: number, locale: Locale) {
  return new Intl.NumberFormat(intlLocale(locale), {
    style: "currency",
    currency: "QAR",
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Compact price for tight UI: "QAR 6.85M" / "6.85 مليون ر.ق".
 * Hand-rolled because Intl compact notation differs between Node's ICU and
 * browsers ("3.00K" vs "3K"), which causes hydration mismatches.
 */
export function formatPriceCompact(value: number, locale: Locale) {
  const [n, unitEn, unitAr] =
    value >= 1_000_000 ? [value / 1_000_000, "M", " مليون"] : value >= 1_000 ? [value / 1_000, "K", " ألف"] : [value, "", ""];
  const num = new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits: 2 }).format(Number(n.toFixed(2)));
  return locale === "ar" ? `${num}${unitAr} ر.ق` : `QAR ${num}${unitEn}`;
}

export function formatNumber(value: number, locale: Locale) {
  return new Intl.NumberFormat(intlLocale(locale)).format(value);
}

export function formatDate(
  iso: string,
  locale: Locale,
  options: Intl.DateTimeFormatOptions = { dateStyle: "medium" },
) {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    ...options,
    timeZone: "Asia/Qatar",
  }).format(new Date(iso));
}

export function formatMonthYear(iso: string, locale: Locale) {
  return formatDate(iso, locale, { month: "short", year: "numeric" });
}

/** "10:00" -> "10:00 AM" (or Arabic equivalent). "24:00" -> midnight. */
export function formatTime(hhmm: string, locale: Locale) {
  const [h, m] = hhmm.split(":").map(Number);
  const date = new Date(Date.UTC(2000, 0, 1, h % 24, m));
  return new Intl.DateTimeFormat(intlLocale(locale), {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(date);
}

export function priceSuffix(
  p: Pick<Property, "listingType" | "pricePeriod">,
  dict: { perMonth: string; perYear: string },
) {
  if (p.listingType !== "rent") return "";
  return p.pricePeriod === "year" ? dict.perYear : dict.perMonth;
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
