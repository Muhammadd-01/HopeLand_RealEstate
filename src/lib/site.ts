import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { db } from "@/lib/data";
import type { Locale } from "@/lib/data/types";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";

/** Request-scoped (React cache) loaders shared by layouts, pages and metadata. */
export const getSettings = cache(() => db.getSettings());
export const getCategories = cache(() => db.listCategories());
export const getLocations = cache(() => db.listLocations());
export const getAmenities = cache(() => db.listAmenities());

export async function resolveLocale(params: Promise<{ lang: string }>): Promise<Locale> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return lang;
}

export async function pageContext(params: Promise<{ lang: string }>) {
  const locale = await resolveLocale(params);
  return { locale, dict: getDictionary(locale) };
}
