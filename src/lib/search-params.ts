import type { ListingType, PropertyQuery, PropertySort } from "@/lib/data/types";

export type RawSearchParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const num = (v: string) => {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};

/** URL query <-> PropertyQuery. Filters are kept in the URL so results are shareable. */
export function parsePropertySearch(sp: RawSearchParams, forced?: { listingType?: ListingType }) {
  const type = first(sp.type);
  const sort = first(sp.sort) as PropertySort;
  const query: PropertyQuery = {
    keyword: first(sp.q).trim().slice(0, 100) || undefined,
    location: first(sp.location) || undefined,
    category: first(sp.category) || undefined,
    listingType: forced?.listingType ?? (type === "rent" || type === "sale" ? type : undefined),
    minPrice: num(first(sp.min)),
    maxPrice: num(first(sp.max)),
    bedrooms: num(first(sp.beds)),
    bathrooms: num(first(sp.baths)),
    minArea: num(first(sp.minArea)),
    maxArea: num(first(sp.maxArea)),
    sort: ["newest", "price_asc", "price_desc"].includes(sort) ? sort : "newest",
    page: Math.max(1, Math.floor(num(first(sp.page)) ?? 1)),
  };
  const view: "grid" | "list" = first(sp.view) === "list" ? "list" : "grid";
  return { query, view };
}

export const FILTER_KEYS = ["q", "location", "category", "type", "min", "max", "beds", "baths", "minArea", "maxArea"] as const;

export function buildSearch(sp: RawSearchParams, patch: Record<string, string | number | undefined | null>) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    const val = first(v);
    if (val) params.set(k, val);
  }
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined || v === null || v === "") params.delete(k);
    else params.set(k, String(v));
  }
  const s = params.toString();
  return s ? `?${s}` : "";
}

export const PRICE_STEPS = {
  rent: [3000, 5000, 7500, 10000, 15000, 20000, 30000, 50000],
  sale: [500000, 1000000, 1500000, 2500000, 4000000, 6000000, 10000000],
};
export const ALL_PRICE_STEPS = [...PRICE_STEPS.rent, ...PRICE_STEPS.sale];
