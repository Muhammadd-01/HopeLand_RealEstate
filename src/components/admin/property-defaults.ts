/** Shared by the server "Add property" page and the client form (no "use client" here). */
import type { Property } from "@/lib/data/types";

export type PropertyDraft = Omit<Property, "id" | "createdAt" | "updatedAt"> & { id?: string };

const empty = { en: "", ar: "" };
export const emptyProperty = (reference: string): PropertyDraft => ({
  slug: "",
  reference,
  title: { ...empty },
  summary: { ...empty },
  description: { ...empty },
  listingType: "rent",
  categoryId: "",
  locationId: "",
  address: { ...empty },
  price: 0,
  pricePeriod: "month",
  bedrooms: 0,
  bathrooms: 0,
  area: 0,
  parking: 0,
  furnished: false,
  availability: "available",
  featured: false,
  published: false,
  isDemo: false,
  features: { en: [], ar: [] },
  amenityIds: [],
  images: [],
  latitude: null,
  longitude: null,
  locationVerified: false,
});
