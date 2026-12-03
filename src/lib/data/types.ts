/**
 * Domain model shared by both data stores (local demo JSON store and Supabase).
 * Bilingual text is stored as `{ en, ar }` objects — in PostgreSQL these are
 * JSONB columns with a check constraint requiring an `en` key.
 */

export type Locale = "en" | "ar";
export type LocalizedText = { en: string; ar: string };
export type LocalizedList = { en: string[]; ar: string[] };

export type ListingType = "sale" | "rent";
export type PricePeriod = "month" | "year" | null;
export type Availability = "available" | "reserved" | "rented" | "sold";

export interface PropertyImage {
  id: string;
  url: string;
  alt: LocalizedText;
  sortOrder: number;
}

export interface Property {
  id: string;
  slug: string;
  reference: string;
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  listingType: ListingType;
  categoryId: string;
  locationId: string;
  address: LocalizedText;
  price: number;
  pricePeriod: PricePeriod;
  bedrooms: number;
  bathrooms: number;
  area: number;
  parking: number;
  furnished: boolean;
  availability: Availability;
  featured: boolean;
  published: boolean;
  /** Invented listing used for the pitch demo — never real inventory. */
  isDemo: boolean;
  features: LocalizedList;
  amenityIds: string[];
  images: PropertyImage[];
  latitude: number | null;
  longitude: number | null;
  /** True only when coordinates were confirmed by the business. */
  locationVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: LocalizedText;
  sortOrder: number;
}

export interface Location {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  imageUrl: string;
  featured: boolean;
  sortOrder: number;
}

export interface Amenity {
  id: string;
  slug: string;
  name: LocalizedText;
  icon: string;
}

export interface Service {
  id: string;
  slug: string;
  icon: string;
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  benefits: LocalizedList;
  imageUrl: string;
  /** Confirmed by public evidence or by the business. Unverified services show a label. */
  verified: boolean;
  published: boolean;
  sortOrder: number;
}

export type TestimonialSource = "google" | "client";

export interface Testimonial {
  id: string;
  authorName: string;
  authorMeta: string;
  text: string;
  rating: number;
  /** ISO date (approximate when the source only gave a relative date). */
  reviewDate: string | null;
  dateApproximate: boolean;
  source: TestimonialSource;
  sourceUrl: string;
  ownerReply: string;
  approved: boolean;
  sortOrder: number;
  createdAt: string;
}

export type EnquiryKind = "property" | "contact";
export type EnquiryStatus = "new" | "in_progress" | "closed" | "spam";

export interface Enquiry {
  id: string;
  kind: EnquiryKind;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  propertyId: string | null;
  propertyReference: string | null;
  propertyTitle: string | null;
  locale: Locale;
  status: EnquiryStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type ViewingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface ViewingRequest {
  id: string;
  propertyId: string;
  propertyReference: string;
  propertyTitle: string;
  name: string;
  email: string;
  phone: string;
  preferredDate: string;
  preferredTime: string;
  message: string;
  locale: Locale;
  status: ViewingStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  locale: Locale;
  createdAt: string;
}

export interface MediaItem {
  id: string;
  url: string;
  name: string;
  size: number;
  contentType: string;
  createdAt: string;
}

export interface OpeningHours {
  /** 0 = Sunday … 6 = Saturday */
  day: number;
  open: string | null;
  close: string | null;
  allDay: boolean;
  closed: boolean;
}

export interface SocialLinks {
  instagram: string;
  facebook: string;
  x: string;
  linkedin: string;
  tiktok: string;
  youtube: string;
  googleMaps: string;
}

export interface WebsiteSettings {
  businessName: LocalizedText;
  tagline: LocalizedText;
  logoUrl: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: LocalizedText;
  plusCode: string;
  latitude: number;
  longitude: number;
  openingHours: OpeningHours[];
  social: SocialLinks;
  announcement: LocalizedText;
  announcementEnabled: boolean;
  heroHeadline: LocalizedText;
  heroSubheadline: LocalizedText;
  heroImageUrl: string;
  aboutIntro: LocalizedText;
  aboutApproach: LocalizedText;
  instagramGallery: string[];
  newsletterEnabled: boolean;
  showDemoLabels: boolean;
  updatedAt: string;
}

export type PropertySort = "newest" | "price_asc" | "price_desc";

export interface PropertyQuery {
  keyword?: string;
  location?: string;
  category?: string;
  listingType?: ListingType;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  minArea?: number;
  maxArea?: number;
  featured?: boolean;
  ids?: string[];
  excludeId?: string;
  sort?: PropertySort;
  page?: number;
  pageSize?: number;
  includeUnpublished?: boolean;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}

export interface DatabaseShape {
  properties: Property[];
  categories: Category[];
  locations: Location[];
  amenities: Amenity[];
  services: Service[];
  testimonials: Testimonial[];
  enquiries: Enquiry[];
  viewingRequests: ViewingRequest[];
  newsletterSubscribers: NewsletterSubscriber[];
  media: MediaItem[];
  settings: WebsiteSettings;
}
