import Link from "next/link";
import { SearchX } from "lucide-react";
import { db } from "@/lib/data";
import type { ListingType, Locale } from "@/lib/data/types";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { parsePropertySearch, type RawSearchParams } from "@/lib/search-params";
import { PropertyFilters } from "./property-filters";
import { ListingToolbar } from "./listing-toolbar";
import { Pagination } from "./pagination";
import { PropertyCard } from "./property-card";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

/** Server-rendered listing shared by /properties, /rent and /sale. */
export async function ListingView({
  dict,
  searchParams,
  basePath,
  title,
  subtitle,
  lockedType,
}: {
  locale: Locale;
  dict: Dictionary;
  searchParams: RawSearchParams;
  basePath: string;
  title: string;
  subtitle: string;
  lockedType?: ListingType;
}) {
  const { query, view } = parsePropertySearch(searchParams, { listingType: lockedType });
  const result = await db.listProperties(query);

  return (
    <>
      <section className="border-b border-line bg-surface">
        <div className="container-x py-12 lg:py-16">
          <p className="eyebrow">{dict.nav.properties}</p>
          <h1 className="mt-3 text-[2.4rem] leading-tight text-ink sm:text-5xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-muted">{subtitle}</p>
        </div>
      </section>
      <div className="container-x grid gap-8 py-10 lg:grid-cols-[19rem_1fr] lg:py-14">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <PropertyFilters query={query} lockedType={lockedType} />
        </aside>
        <div className="min-w-0">
          <ListingToolbar total={result.total} sort={query.sort ?? "newest"} view={view} />
          {result.items.length === 0 ? (
            <div className="mt-10 rounded-[var(--radius-lg)] border border-dashed border-line bg-surface px-6 py-16 text-center" data-testid="empty-results">
              <SearchX className="mx-auto size-10 text-gold-dark" strokeWidth={1.4} aria-hidden />
              <h2 className="mt-4 text-2xl text-ink">{dict.listing.emptyTitle}</h2>
              <p className="mx-auto mt-2 max-w-md text-muted">{dict.listing.emptyBody}</p>
              <Link href={basePath} className={buttonClass("primary", "md", "mt-6")}>{dict.listing.reset}</Link>
            </div>
          ) : (
            <ul className={cn("mt-6 grid gap-6", view === "list" ? "grid-cols-1" : "sm:grid-cols-2 2xl:grid-cols-3")}>
              {result.items.map((p, i) => (
                <li key={p.id} className="animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
                  <PropertyCard property={p} layout={view} priority={i < 2} />
                </li>
              ))}
            </ul>
          )}
          <Pagination page={result.page} pageCount={result.pageCount} basePath={basePath} searchParams={searchParams} dict={dict} />
        </div>
      </div>
    </>
  );
}
