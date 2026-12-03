import type {
  Amenity,
  Category,
  Enquiry,
  EnquiryKind,
  EnquiryStatus,
  Location,
  MediaItem,
  NewsletterSubscriber,
  Paginated,
  Property,
  PropertyQuery,
  Service,
  Testimonial,
  ViewingRequest,
  ViewingStatus,
  WebsiteSettings,
} from "./types";

/** Input for create-or-update: omit `id` to create. */
export type Upsert<T extends { id: string }> = Omit<
  T,
  "id" | "createdAt" | "updatedAt"
> & { id?: string };

export type NewEnquiry = Omit<
  Enquiry,
  "id" | "status" | "notes" | "createdAt" | "updatedAt"
>;
export type NewViewingRequest = Omit<
  ViewingRequest,
  "id" | "status" | "notes" | "createdAt" | "updatedAt"
>;

export interface EnquiryFilter {
  kind?: EnquiryKind;
  status?: EnquiryStatus;
  search?: string;
}
export interface ViewingFilter {
  status?: ViewingStatus;
  search?: string;
}

export interface DashboardStats {
  properties: number;
  published: number;
  featured: number;
  newEnquiries: number;
  newMessages: number;
  pendingViewings: number;
  subscribers: number;
}

export interface Repository {
  readonly mode: "demo" | "supabase";

  listProperties(query: PropertyQuery): Promise<Paginated<Property>>;
  getPropertyBySlug(slug: string, includeUnpublished?: boolean): Promise<Property | null>;
  getPropertyById(id: string): Promise<Property | null>;
  saveProperty(input: Upsert<Property>): Promise<Property>;
  deleteProperty(id: string): Promise<void>;

  listCategories(): Promise<Category[]>;
  saveCategory(input: Upsert<Category>): Promise<Category>;
  deleteCategory(id: string): Promise<void>;

  listLocations(): Promise<Location[]>;
  saveLocation(input: Upsert<Location>): Promise<Location>;
  deleteLocation(id: string): Promise<void>;

  listAmenities(): Promise<Amenity[]>;
  saveAmenity(input: Upsert<Amenity>): Promise<Amenity>;
  deleteAmenity(id: string): Promise<void>;

  listServices(includeUnpublished?: boolean): Promise<Service[]>;
  saveService(input: Upsert<Service>): Promise<Service>;
  deleteService(id: string): Promise<void>;

  listTestimonials(includeUnapproved?: boolean): Promise<Testimonial[]>;
  saveTestimonial(input: Upsert<Testimonial>): Promise<Testimonial>;
  deleteTestimonial(id: string): Promise<void>;

  createEnquiry(input: NewEnquiry): Promise<Enquiry>;
  listEnquiries(filter?: EnquiryFilter): Promise<Enquiry[]>;
  updateEnquiry(id: string, patch: { status?: EnquiryStatus; notes?: string }): Promise<Enquiry>;
  deleteEnquiry(id: string): Promise<void>;

  createViewingRequest(input: NewViewingRequest): Promise<ViewingRequest>;
  listViewingRequests(filter?: ViewingFilter): Promise<ViewingRequest[]>;
  updateViewingRequest(id: string, patch: { status?: ViewingStatus; notes?: string }): Promise<ViewingRequest>;
  deleteViewingRequest(id: string): Promise<void>;

  subscribeNewsletter(email: string, locale: NewsletterSubscriber["locale"]): Promise<{ created: boolean }>;
  listSubscribers(): Promise<NewsletterSubscriber[]>;
  deleteSubscriber(id: string): Promise<void>;

  getSettings(): Promise<WebsiteSettings>;
  updateSettings(patch: Partial<WebsiteSettings>): Promise<WebsiteSettings>;

  listMedia(): Promise<MediaItem[]>;
  addMedia(item: Omit<MediaItem, "id" | "createdAt">): Promise<MediaItem>;
  deleteMedia(id: string): Promise<MediaItem | null>;

  getStats(): Promise<DashboardStats>;
}
