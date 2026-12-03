"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useSite } from "@/components/providers/site-provider";
import { Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { tr } from "@/lib/i18n/config";
import { formatNumber, formatPriceCompact } from "@/lib/utils/format";
import { ALL_PRICE_STEPS, PRICE_STEPS } from "@/lib/search-params";
import { cn } from "@/lib/utils/cn";

/** Homepage search: every control maps to a /properties query parameter. */
export function HeroSearch() {
  const { locale, dict, taxonomy } = useSite();
  const router = useRouter();
  const [type, setType] = useState<"" | "rent" | "sale">("");
  const [pending, setPending] = useState(false);
  const steps = type === "rent" ? PRICE_STEPS.rent : type === "sale" ? PRICE_STEPS.sale : ALL_PRICE_STEPS;

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const params = new URLSearchParams();
    for (const [k, v] of data.entries()) if (String(v)) params.set(k, String(v));
    if (type) params.set("type", type);
    const min = Number(params.get("min") || 0);
    const max = Number(params.get("max") || 0);
    if (min && max && min > max) {
      params.set("min", String(max));
      params.set("max", String(min));
    }
    setPending(true);
    router.push(`/${locale}/properties${params.size ? `?${params}` : ""}`);
  }

  const label = "mb-1 block text-[0.7rem] font-bold uppercase tracking-[0.12em] text-muted rtl:tracking-normal rtl:text-xs";
  const select = "!h-11 !border-transparent !bg-sand hover:!border-line";

  return (
    <form
      onSubmit={onSubmit}
      role="search"
      aria-label={dict.nav.search}
      className="rounded-[var(--radius-lg)] bg-surface p-4 shadow-[var(--shadow-lift)] sm:p-5"
      data-testid="hero-search"
    >
      <div className="mb-4 flex gap-1 border-b border-line" role="radiogroup" aria-label={dict.search.purpose}>
        {([["", dict.search.both], ["rent", dict.search.rent], ["sale", dict.search.buy]] as const).map(([v, l]) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={type === v}
            onClick={() => setType(v)}
            className={cn(
              "-mb-px border-b-2 px-3 pb-3 pt-1 text-sm font-semibold transition-colors",
              type === v ? "border-gold text-ink" : "border-transparent text-muted hover:text-ink",
            )}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-[1.2fr_1.2fr_1fr_1fr_0.8fr_auto] lg:items-end">
        <div className="col-span-2 md:col-span-1">
          <label htmlFor="hs-location" className={label}>{dict.search.location}</label>
          <Select id="hs-location" name="location" defaultValue="" className={select}>
            <option value="">{dict.common.allLocations}</option>
            {taxonomy.locations.map((l) => <option key={l.id} value={l.slug}>{tr(l.name, locale)}</option>)}
          </Select>
        </div>
        <div className="col-span-2 md:col-span-1">
          <label htmlFor="hs-category" className={label}>{dict.search.type}</label>
          <Select id="hs-category" name="category" defaultValue="" className={select}>
            <option value="">{dict.common.allTypes}</option>
            {taxonomy.categories.map((c) => <option key={c.id} value={c.slug}>{tr(c.name, locale)}</option>)}
          </Select>
        </div>
        <div>
          <label htmlFor="hs-min" className={label}>{dict.search.minPrice}</label>
          <Select id="hs-min" name="min" defaultValue="" className={select}>
            <option value="">{dict.search.noMin}</option>
            {steps.map((s) => <option key={s} value={s}>{formatPriceCompact(s, locale)}</option>)}
          </Select>
        </div>
        <div>
          <label htmlFor="hs-max" className={label}>{dict.search.maxPrice}</label>
          <Select id="hs-max" name="max" defaultValue="" className={select}>
            <option value="">{dict.search.noMax}</option>
            {steps.map((s) => <option key={s} value={s}>{formatPriceCompact(s, locale)}</option>)}
          </Select>
        </div>
        <div className="col-span-2 md:col-span-1">
          <label htmlFor="hs-beds" className={label}>{dict.search.bedrooms}</label>
          <Select id="hs-beds" name="beds" defaultValue="" className={select}>
            <option value="">{dict.common.any}</option>
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{dict.search.plus.replace("{n}", formatNumber(n, locale))}</option>)}
          </Select>
        </div>
        <Button type="submit" size="lg" className="col-span-2 h-11 md:col-span-1 lg:px-6" disabled={pending}>
          <Search className="size-4" aria-hidden />
          {dict.search.submit}
        </Button>
      </div>
    </form>
  );
}
