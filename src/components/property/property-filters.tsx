"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Loader2, RotateCcw, SlidersHorizontal } from "lucide-react";
import type { PropertyQuery } from "@/lib/data/types";
import { useSite } from "@/components/providers/site-provider";
import { Field, Input, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { tr } from "@/lib/i18n/config";
import { formatPrice, formatNumber } from "@/lib/utils/format";
import { ALL_PRICE_STEPS, PRICE_STEPS } from "@/lib/search-params";

/**
 * All filters live in one form and are applied together; the result is
 * written to the URL (shareable, back-button friendly) and rendered on the server.
 */
export function PropertyFilters({ query, lockedType }: { query: PropertyQuery; lockedType?: "rent" | "sale" }) {
  const { locale, dict, taxonomy } = useSite();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [type, setType] = useState<string>(lockedType ?? query.listingType ?? "");

  const steps = type === "rent" ? PRICE_STEPS.rent : type === "sale" ? PRICE_STEPS.sale : ALL_PRICE_STEPS;
  const values = (v?: number) => (v != null ? String(v) : "");

  function apply(form: HTMLFormElement) {
    const data = new FormData(form);
    const params = new URLSearchParams();
    for (const [k, v] of data.entries()) {
      const val = String(v).trim();
      if (val) params.set(k, val);
    }
    const current = new URLSearchParams(window.location.search);
    for (const keep of ["sort", "view"]) {
      const v = current.get(keep);
      if (v) params.set(keep, v);
    }
    if (lockedType) params.delete("type");
    const qs = params.toString();
    startTransition(() => router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false }));
    setMobileOpen(false);
  }

  function reset() {
    const current = new URLSearchParams(window.location.search);
    const params = new URLSearchParams();
    for (const keep of ["sort", "view"]) {
      const v = current.get(keep);
      if (v) params.set(keep, v);
    }
    if (!lockedType) setType("");
    const qs = params.toString();
    startTransition(() => router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false }));
    setMobileOpen(false);
  }

  const form = (
    <form
      key={JSON.stringify(query)}
      onSubmit={(e) => {
        e.preventDefault();
        apply(e.currentTarget);
      }}
      aria-label={dict.listing.filters}
      className="grid gap-4"
    >
      <Field label={dict.search.keyword} htmlFor="f-q">
        <Input id="f-q" name="q" type="search" defaultValue={query.keyword ?? ""} placeholder={dict.search.keywordPlaceholder} />
      </Field>
      <Field label={dict.search.location} htmlFor="f-location">
        <Select id="f-location" name="location" defaultValue={query.location ?? ""}>
          <option value="">{dict.common.allLocations}</option>
          {taxonomy.locations.map((l) => (
            <option key={l.id} value={l.slug}>{tr(l.name, locale)}</option>
          ))}
        </Select>
      </Field>
      <Field label={dict.search.type} htmlFor="f-category">
        <Select id="f-category" name="category" defaultValue={query.category ?? ""}>
          <option value="">{dict.common.allTypes}</option>
          {taxonomy.categories.map((c) => (
            <option key={c.id} value={c.slug}>{tr(c.name, locale)}</option>
          ))}
        </Select>
      </Field>
      {!lockedType && (
        <fieldset>
          <legend className="mb-1.5 block text-[0.8rem] font-semibold text-ink-2">{dict.search.purpose}</legend>
          <div className="grid grid-cols-3 gap-1 rounded-[var(--radius-md)] border border-line bg-sand p-1">
            {[
              { v: "", l: dict.common.any },
              { v: "rent", l: dict.search.rent },
              { v: "sale", l: dict.search.buy },
            ].map((o) => (
              <label key={o.v} className="cursor-pointer">
                <input type="radio" name="type" value={o.v} checked={type === o.v} onChange={() => setType(o.v)} className="peer sr-only" />
                <span className="block rounded-[var(--radius-sm)] py-2 text-center text-sm font-medium text-muted transition-colors peer-checked:bg-surface peer-checked:text-ink peer-checked:shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-gold">
                  {o.l}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Field label={dict.search.minPrice} htmlFor="f-min">
          <Select id="f-min" name="min" defaultValue={values(query.minPrice)}>
            <option value="">{dict.search.noMin}</option>
            {steps.map((s) => <option key={s} value={s}>{formatPrice(s, locale)}</option>)}
          </Select>
        </Field>
        <Field label={dict.search.maxPrice} htmlFor="f-max">
          <Select id="f-max" name="max" defaultValue={values(query.maxPrice)}>
            <option value="">{dict.search.noMax}</option>
            {steps.map((s) => <option key={s} value={s}>{formatPrice(s, locale)}</option>)}
          </Select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label={dict.search.bedrooms} htmlFor="f-beds">
          <Select id="f-beds" name="beds" defaultValue={values(query.bedrooms)}>
            <option value="">{dict.common.any}</option>
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{dict.search.plus.replace("{n}", formatNumber(n, locale))}</option>)}
          </Select>
        </Field>
        <Field label={dict.search.bathrooms} htmlFor="f-baths">
          <Select id="f-baths" name="baths" defaultValue={values(query.bathrooms)}>
            <option value="">{dict.common.any}</option>
            {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{dict.search.plus.replace("{n}", formatNumber(n, locale))}</option>)}
          </Select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label={dict.search.minArea} htmlFor="f-minArea">
          <Input id="f-minArea" name="minArea" type="number" inputMode="numeric" min={0} step={10} defaultValue={values(query.minArea)} />
        </Field>
        <Field label={dict.search.maxArea} htmlFor="f-maxArea">
          <Input id="f-maxArea" name="maxArea" type="number" inputMode="numeric" min={0} step={10} defaultValue={values(query.maxArea)} />
        </Field>
      </div>
      <div className="flex gap-2 pt-1">
        <Button type="submit" className="flex-1" disabled={pending}>
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {dict.listing.apply}
        </Button>
        <Button type="button" variant="outline" onClick={reset} aria-label={dict.listing.reset} title={dict.listing.reset}>
          <RotateCcw className="size-4" aria-hidden />
          <span className="sr-only sm:not-sr-only lg:sr-only xl:not-sr-only">{dict.listing.reset}</span>
        </Button>
      </div>
    </form>
  );

  return (
    <>
      <div className="lg:hidden">
        <Button variant="outline" className="w-full" onClick={() => setMobileOpen((v) => !v)} aria-expanded={mobileOpen} aria-controls="mobile-filters">
          <SlidersHorizontal className="size-4" aria-hidden />
          {mobileOpen ? dict.listing.hideFilters : dict.listing.showFilters}
        </Button>
        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.div
              id="mobile-filters"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-3 rounded-[var(--radius-lg)] border border-line bg-surface p-4">{form}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="hidden rounded-[var(--radius-lg)] border border-line bg-surface p-5 lg:block">
        <h2 className="mb-4 flex items-center gap-2 font-sans text-sm font-bold uppercase tracking-[0.12em] text-ink rtl:tracking-normal">
          <SlidersHorizontal className="size-4 text-gold-dark" aria-hidden />
          {dict.listing.filters}
        </h2>
        {form}
      </div>
    </>
  );
}
