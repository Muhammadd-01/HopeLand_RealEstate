"use client";

import { MotionConfig } from "motion/react";

import { createContext, useContext } from "react";
import type { Category, Locale, Location } from "@/lib/data/types";
import type { Dictionary } from "@/lib/i18n/get-dictionary";

export interface SiteInfo {
  name: string;
  phone: string;
  whatsapp: string;
  email: string;
  instagram: string;
  showDemoLabels: boolean;
  siteUrl: string;
}

interface SiteContextValue {
  locale: Locale;
  dict: Dictionary;
  site: SiteInfo;
  taxonomy: { categories: Category[]; locations: Location[] };
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({
  value,
  children,
}: {
  value: SiteContextValue;
  children: React.ReactNode;
}) {
  // reducedMotion="user": transforms are skipped for users who prefer reduced motion,
  // decided by the motion library at animation time — so SSR and hydration match.
  return (
    <SiteContext.Provider value={value}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used inside <SiteProvider>");
  return ctx;
}
