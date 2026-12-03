import { z } from "zod";

/** Server-side validation for every admin mutation (never trust the form). */
const text = (max = 200) => z.string().trim().max(max);
const localized = (max = 200, requiredEn = true) =>
  z.object({ en: requiredEn ? text(max).min(1, "English text is required") : text(max), ar: text(max) });
const localizedList = z.object({ en: z.array(text(200)).max(30), ar: z.array(text(200)).max(30) });
const slug = z.string().trim().min(2).max(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens");
const url = z.string().trim().max(1000).refine((v) => v === "" || v.startsWith("/") || /^https:\/\//.test(v), "Use an https:// URL or an uploaded file");
const id = z.string().min(1).optional();

/**
 * Image URLs must be uploads ("/api/media/…") or come from hosts configured
 * in next.config images.remotePatterns — otherwise next/image would reject them.
 * Kept as an allowlist so the image optimiser is never an open proxy.
 */
export function isAllowedImageUrl(v: string) {
  if (v === "" || v.startsWith("/api/media/")) return true;
  try {
    const u = new URL(v);
    if (u.protocol !== "https:") return false;
    const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : "";
    return u.hostname === "images.unsplash.com" || (supabaseHost !== "" && u.hostname === supabaseHost);
  } catch {
    return false;
  }
}
const imageUrl = z.string().trim().max(1000).refine(isAllowedImageUrl, "Upload the image, or use an images.unsplash.com / Supabase Storage URL");

export const propertySchema = z
  .object({
    id,
    slug,
    reference: text(30).min(2),
    title: localized(160),
    summary: localized(300),
    description: localized(8000),
    listingType: z.enum(["sale", "rent"]),
    categoryId: z.string().min(1, "Choose a category"),
    locationId: z.string().min(1, "Choose a location"),
    address: localized(200),
    price: z.coerce.number().min(0).max(1_000_000_000),
    pricePeriod: z.enum(["month", "year"]).nullable(),
    bedrooms: z.coerce.number().int().min(0).max(50),
    bathrooms: z.coerce.number().int().min(0).max(50),
    area: z.coerce.number().min(0).max(1_000_000),
    parking: z.coerce.number().int().min(0).max(100),
    furnished: z.boolean(),
    availability: z.enum(["available", "reserved", "rented", "sold"]),
    featured: z.boolean(),
    published: z.boolean(),
    isDemo: z.boolean(),
    features: localizedList,
    amenityIds: z.array(z.string()).max(50),
    images: z
      .array(z.object({ id: z.string(), url: imageUrl.refine((v) => v !== "", "Image URL required"), alt: localized(200, false), sortOrder: z.number() }))
      .max(40),
    latitude: z.coerce.number().min(-90).max(90).nullable(),
    longitude: z.coerce.number().min(-180).max(180).nullable(),
    locationVerified: z.boolean(),
  })
  .transform((p) => ({ ...p, pricePeriod: p.listingType === "rent" ? (p.pricePeriod ?? "month") : null }));

export const categorySchema = z.object({ id, slug, name: localized(80), sortOrder: z.coerce.number().int().min(0).max(999) });

export const locationSchema = z.object({
  id,
  slug,
  name: localized(80),
  description: localized(400, false),
  imageUrl: imageUrl,
  featured: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(999),
});

export const amenitySchema = z.object({ id, slug, name: localized(80), icon: text(40).min(1) });

export const serviceSchema = z.object({
  id,
  slug,
  icon: text(40).min(1),
  title: localized(120),
  summary: localized(300),
  description: localized(4000),
  benefits: localizedList,
  imageUrl: imageUrl,
  verified: z.boolean(),
  published: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(999),
});

export const testimonialSchema = z.object({
  id,
  authorName: text(120).min(1),
  authorMeta: text(120),
  text: text(4000).min(1),
  rating: z.coerce.number().int().min(1).max(5),
  reviewDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  dateApproximate: z.boolean(),
  source: z.enum(["google", "client"]),
  sourceUrl: url,
  ownerReply: text(1000),
  approved: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(999),
});

const hours = z.object({
  day: z.number().int().min(0).max(6),
  open: z.string().regex(/^\d{2}:\d{2}$/).nullable(),
  close: z.string().regex(/^\d{2}:\d{2}$/).nullable(),
  allDay: z.boolean(),
  closed: z.boolean(),
});

export const settingsSchema = z.object({
  businessName: localized(120),
  tagline: localized(200, false),
  logoUrl: imageUrl,
  phone: text(30),
  whatsapp: z.string().trim().regex(/^\d{0,15}$/, "Digits only, including country code (e.g. 97474746368)"),
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email")]),
  address: localized(200),
  plusCode: text(60),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  openingHours: z.array(hours).length(7),
  social: z.object({
    instagram: url,
    facebook: url,
    x: url,
    linkedin: url,
    tiktok: url,
    youtube: url,
    googleMaps: url,
  }),
  announcement: localized(240, false),
  announcementEnabled: z.boolean(),
  heroHeadline: localized(160),
  heroSubheadline: localized(400),
  heroImageUrl: imageUrl,
  aboutIntro: localized(1200),
  aboutApproach: localized(2000),
  instagramGallery: z.array(imageUrl).max(12),
  newsletterEnabled: z.boolean(),
  showDemoLabels: z.boolean(),
});

export const leadUpdateSchema = z.object({
  id: z.string().min(1),
  status: z.string().optional(),
  notes: z.string().max(4000).optional(),
});
