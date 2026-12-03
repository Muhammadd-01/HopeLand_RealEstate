"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import type { Property } from "@/lib/data/types";
import { useFavourites } from "@/components/providers/favourites-provider";
import { useSite } from "@/components/providers/site-provider";
import { buttonClass, Button } from "@/components/ui/button";
import { PropertyCard, PropertyCardSkeleton } from "./property-card";

export function FavouritesList() {
  const { ids, ready, clear } = useFavourites();
  const { locale, dict } = useSite();
  const key = ids.join(",");
  const [fetched, setFetched] = useState<{ key: string; items: Property[] | null; error: boolean } | null>(null);

  useEffect(() => {
    if (!ready || !key) return;
    const controller = new AbortController();
    fetch(`/api/properties?ids=${encodeURIComponent(key)}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((json: { items: Property[] }) => {
        // Keep the order the user saved them in.
        const order = key.split(",");
        setFetched({ key, items: [...json.items].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)), error: false });
      })
      .catch((e: Error) => {
        if (e.name !== "AbortError") setFetched({ key, items: null, error: true });
      });
    return () => controller.abort();
  }, [key, ready]);

  // Derived: no saved ids -> empty list; otherwise use the response for the current key.
  const current = fetched && fetched.key === key ? fetched : null;
  const items: Property[] | null = !key ? [] : (current?.items ?? (fetched?.items ?? null));
  const error = Boolean(current?.error);

  if (error)
    return (
      <div role="alert" className="rounded-[var(--radius-lg)] border border-line bg-surface p-10 text-center">
        <p className="text-ink">{dict.common.error}</p>
        <Button className="mt-4" variant="outline" onClick={() => window.location.reload()}>{dict.common.retry}</Button>
      </div>
    );

  if (!ready || items === null)
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label={dict.common.loading}>
        {[0, 1, 2].map((i) => <PropertyCardSkeleton key={i} />)}
      </div>
    );

  const visible = items.filter((p) => ids.includes(p.id));
  if (!visible.length)
    return (
      <div className="rounded-[var(--radius-lg)] border border-dashed border-line bg-surface px-6 py-16 text-center" data-testid="favourites-empty">
        <Heart className="mx-auto size-10 text-gold-dark" strokeWidth={1.3} aria-hidden />
        <h2 className="mt-4 text-2xl text-ink">{dict.favourites.emptyTitle}</h2>
        <p className="mx-auto mt-2 max-w-sm text-muted">{dict.favourites.emptyBody}</p>
        <Link href={`/${locale}/properties`} className={buttonClass("primary", "md", "mt-6")}>{dict.favourites.browse}</Link>
      </div>
    );

  return (
    <>
      <div className="mb-6 flex justify-end">
        <Button variant="ghost" size="sm" onClick={clear}>{dict.favourites.clear}</Button>
      </div>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="favourites-grid">
        {visible.map((p) => <li key={p.id}><PropertyCard property={p} /></li>)}
      </ul>
    </>
  );
}
