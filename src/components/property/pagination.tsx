import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { buildSearch, type RawSearchParams } from "@/lib/search-params";
import { cn } from "@/lib/utils/cn";

export function Pagination({
  page,
  pageCount,
  basePath,
  searchParams,
  dict,
}: {
  page: number;
  pageCount: number;
  basePath: string;
  searchParams: RawSearchParams;
  dict: Dictionary;
}) {
  if (pageCount <= 1) return null;
  const href = (p: number) => `${basePath}${buildSearch(searchParams, { page: p === 1 ? undefined : p })}`;
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === pageCount || Math.abs(p - page) <= 1,
  );
  const item = "grid h-10 min-w-10 place-items-center rounded-[var(--radius-md)] border px-3 text-sm font-semibold transition-colors";

  return (
    <nav aria-label={dict.listing.pagination} className="mt-12 flex items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev" className={cn(item, "border-line bg-surface hover:border-ink/30")} aria-label={dict.listing.previous}>
          <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
        </Link>
      ) : (
        <span className={cn(item, "border-line text-muted/50")} aria-hidden><ChevronLeft className="size-4 rtl:rotate-180" /></span>
      )}
      {pages.map((p, i) => (
        <span key={p} className="contents">
          {i > 0 && p - pages[i - 1] > 1 && <span className="px-1 text-muted" aria-hidden>…</span>}
          <Link
            href={href(p)}
            aria-current={p === page ? "page" : undefined}
            className={cn(item, p === page ? "border-ink bg-ink text-white" : "border-line bg-surface hover:border-ink/30")}
          >
            {p}
          </Link>
        </span>
      ))}
      {page < pageCount ? (
        <Link href={href(page + 1)} rel="next" className={cn(item, "border-line bg-surface hover:border-ink/30")} aria-label={dict.listing.next}>
          <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
        </Link>
      ) : (
        <span className={cn(item, "border-line text-muted/50")} aria-hidden><ChevronRight className="size-4 rtl:rotate-180" /></span>
      )}
    </nav>
  );
}
