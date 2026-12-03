"use client";

import Image from "next/image";
import Link from "next/link";
import { Bath, BedDouble, MapPin, Maximize } from "lucide-react";
import type { Property } from "@/lib/data/types";
import { useSite } from "@/components/providers/site-provider";
import { Badge } from "@/components/ui/badge";
import { tr } from "@/lib/i18n/config";
import { formatNumber, formatPrice, priceSuffix } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import { FavouriteButton } from "./favourite-button";

export function PropertyCard({
  property: p,
  layout = "grid",
  priority = false,
}: {
  property: Property;
  layout?: "grid" | "list";
  priority?: boolean;
}) {
  const { locale, dict, site, taxonomy } = useSite();
  const category = taxonomy.categories.find((c) => c.id === p.categoryId);
  const location = taxonomy.locations.find((l) => l.id === p.locationId);
  const href = `/${locale}/properties/${p.slug}`;
  const cover = p.images[0];
  const second = p.images[1];
  const list = layout === "list";

  return (
    <article
      data-testid="property-card"
      className={cn(
        "group relative flex overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface transition-[box-shadow,border-color,transform] duration-300 ease-[var(--ease-out-soft)] hover:-translate-y-0.5 hover:border-ink/10 hover:shadow-[var(--shadow-lift)]",
        list ? "flex-col sm:flex-row" : "flex-col",
      )}
    >
      <div className={cn("relative overflow-hidden bg-sand-2", list ? "aspect-[4/3] sm:aspect-auto sm:w-[42%] sm:shrink-0" : "aspect-[4/3]")}>
        {cover && (
          <Image
            src={cover.url}
            alt={tr(cover.alt, locale) || tr(p.title, locale)}
            fill
            priority={priority}
            sizes={list ? "(min-width: 640px) 40vw, 100vw" : "(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw"}
            className="object-cover transition-[transform,opacity] duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
          />
        )}
        {second && (
          <Image
            src={second.url}
            alt=""
            aria-hidden
            fill
            sizes="400px"
            className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 max-md:hidden"
          />
        )}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-ink/35 to-transparent" />
        <div className="absolute start-3 top-3 flex flex-wrap gap-1.5">
          <Badge tone={p.listingType === "rent" ? "ink" : "gold"}>
            {p.listingType === "rent" ? dict.common.forRent : dict.common.forSale}
          </Badge>
          {p.featured && <Badge tone="light">{dict.common.featured}</Badge>}
          {p.availability !== "available" && <Badge tone="light">{dict.availability[p.availability]}</Badge>}
        </div>
        <FavouriteButton id={p.id} className="absolute end-3 top-3 z-10" />
        {p.isDemo && site.showDemoLabels && (
          <Badge tone="demo" className="absolute bottom-3 start-3">{dict.common.demoListing}</Badge>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3 text-[0.78rem] text-muted">
          <span className="font-medium uppercase tracking-[0.1em] rtl:tracking-normal">{category ? tr(category.name, locale) : ""}</span>
          <span className="ltr-nums">{p.reference}</span>
        </div>
        <h3 className="mt-2 text-[1.4rem] leading-snug text-ink">
          <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {tr(p.title, locale)}
          </Link>
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
          <MapPin aria-hidden className="size-3.5 shrink-0 text-gold-dark" />
          <span className="truncate">{tr(p.address, locale) || (location ? tr(location.name, locale) : "")}</span>
        </p>
        {list && <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">{tr(p.summary, locale)}</p>}

        <dl className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4 text-[0.82rem] text-ink-2">
          {p.bedrooms > 0 && (
            <div className="flex items-center gap-1.5">
              <BedDouble aria-hidden className="size-4 text-muted" strokeWidth={1.6} />
              <dt className="sr-only">{dict.common.bedrooms}</dt>
              <dd>{formatNumber(p.bedrooms, locale)} {dict.common.beds}</dd>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <Bath aria-hidden className="size-4 text-muted" strokeWidth={1.6} />
            <dt className="sr-only">{dict.common.bathrooms}</dt>
            <dd>{formatNumber(p.bathrooms, locale)} {dict.common.baths}</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <Maximize aria-hidden className="size-4 text-muted" strokeWidth={1.6} />
            <dt className="sr-only">{dict.common.area}</dt>
            <dd>{formatNumber(p.area, locale)} {dict.common.sqm}</dd>
          </div>
        </dl>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <p className="text-ink">
            <span className="text-[1.25rem] font-bold tracking-tight">{formatPrice(p.price, locale)}</span>
            <span className="ms-1 text-sm text-muted">{priceSuffix(p, dict.common)}</span>
          </p>
          <span className="relative z-0 text-sm font-semibold text-gold-dark transition-colors group-hover:text-ink" aria-hidden>
            {dict.common.viewDetails} <span className="inline-block transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5">→</span>
          </span>
        </div>
      </div>
    </article>
  );
}

export function PropertyCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface">
      <div className="skeleton aspect-[4/3]" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="skeleton h-6 w-3/4 rounded" />
        <div className="skeleton h-4 w-1/2 rounded" />
        <div className="skeleton mt-6 h-6 w-2/5 rounded" />
      </div>
    </div>
  );
}
