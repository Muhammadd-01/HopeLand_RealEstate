import type { Paginated, Property, PropertyQuery } from "./types";

export const DEFAULT_PAGE_SIZE = 9;

/** Lower-cases and strips Arabic diacritics so keyword search is forgiving. */
export function normalise(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[ً-ٰٟ̀-ͯ]/g, "")
    .trim();
}

export function matchesQuery(
  p: Property,
  q: PropertyQuery,
  lookups: { categoryId?: string; locationId?: string },
): boolean {
  if (!q.includeUnpublished && !p.published) return false;
  if (q.ids && !q.ids.includes(p.id)) return false;
  if (q.excludeId && p.id === q.excludeId) return false;
  if (q.listingType && p.listingType !== q.listingType) return false;
  if (q.category && p.categoryId !== lookups.categoryId) return false;
  if (q.location && p.locationId !== lookups.locationId) return false;
  if (q.minPrice != null && p.price < q.minPrice) return false;
  if (q.maxPrice != null && p.price > q.maxPrice) return false;
  if (q.bedrooms != null && p.bedrooms < q.bedrooms) return false;
  if (q.bathrooms != null && p.bathrooms < q.bathrooms) return false;
  if (q.minArea != null && p.area < q.minArea) return false;
  if (q.maxArea != null && p.area > q.maxArea) return false;
  if (q.featured && !p.featured) return false;
  if (q.keyword) {
    const needle = normalise(q.keyword);
    const haystack = normalise(
      [
        p.reference,
        p.title.en,
        p.title.ar,
        p.summary.en,
        p.summary.ar,
        p.address.en,
        p.address.ar,
      ].join(" "),
    );
    if (!needle.split(/\s+/).every((word) => haystack.includes(word)))
      return false;
  }
  return true;
}

export function sortProperties(items: Property[], sort: PropertyQuery["sort"]) {
  const sorted = [...items];
  switch (sort) {
    case "price_asc":
      return sorted.sort((a, b) => a.price - b.price);
    case "price_desc":
      return sorted.sort((a, b) => b.price - a.price);
    default:
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}

export function paginate<T>(
  items: T[],
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
): Paginated<T> {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), pageCount);
  return {
    items: items.slice((safePage - 1) * pageSize, safePage * pageSize),
    total,
    page: safePage,
    pageSize,
    pageCount,
  };
}
