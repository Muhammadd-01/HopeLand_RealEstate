"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LayoutGrid, List } from "lucide-react";
import { useSite } from "@/components/providers/site-provider";
import { cn } from "@/lib/utils/cn";

export function ListingToolbar({ total, sort, view }: { total: number; sort: string; view: "grid" | "list" }) {
  const { dict, locale } = useSite();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  const update = (key: string, value: string, resetPage = false) => {
    const params = new URLSearchParams(window.location.search);
    if (value) params.set(key, value);
    else params.delete(key);
    if (resetPage) params.delete("page");
    const qs = params.toString();
    startTransition(() => router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false }));
  };

  const count =
    total === 1
      ? dict.listing.resultsOne
      : dict.listing.results.replace("{count}", new Intl.NumberFormat(locale === "ar" ? "ar-QA" : "en-QA").format(total));

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
      <p className="text-sm text-muted" aria-live="polite" data-testid="result-count">
        <span className={cn("font-semibold text-ink transition-opacity", pending && "opacity-50")}>{count}</span>
      </p>
      <div className="flex items-center gap-2">
        <label htmlFor="sort" className="text-sm text-muted max-sm:sr-only">{dict.listing.sortBy}</label>
        <div className="relative">
          <select
            id="sort"
            value={sort}
            onChange={(e) => update("sort", e.target.value === "newest" ? "" : e.target.value, true)}
            className="h-10 appearance-none rounded-[var(--radius-md)] border border-line bg-surface pe-8 ps-3 text-sm font-medium text-ink focus:border-gold focus:outline-none"
          >
            <option value="newest">{dict.listing.sortNewest}</option>
            <option value="price_asc">{dict.listing.sortPriceAsc}</option>
            <option value="price_desc">{dict.listing.sortPriceDesc}</option>
          </select>
          <svg aria-hidden viewBox="0 0 20 20" className="pointer-events-none absolute end-2.5 top-1/2 size-4 -translate-y-1/2 text-muted"><path d="M5 7.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </div>
        <div className="flex rounded-[var(--radius-md)] border border-line bg-surface p-0.5" role="group" aria-label={`${dict.listing.grid} / ${dict.listing.list}`}>
          {(["grid", "list"] as const).map((v) => {
            const Icon = v === "grid" ? LayoutGrid : List;
            return (
              <button
                key={v}
                type="button"
                onClick={() => update("view", v === "grid" ? "" : v)}
                aria-pressed={view === v}
                aria-label={v === "grid" ? dict.listing.grid : dict.listing.list}
                title={v === "grid" ? dict.listing.grid : dict.listing.list}
                className={cn("grid size-9 place-items-center rounded-[var(--radius-sm)] transition-colors", view === v ? "bg-ink text-white" : "text-muted hover:text-ink")}
              >
                <Icon className="size-4" aria-hidden />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
