import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Repository, Upsert } from "./repository";
import type {
  Enquiry,
  NewsletterSubscriber,
  Property,
  PropertyImage,
  ViewingRequest,
  WebsiteSettings,
} from "./types";
import { DEFAULT_PAGE_SIZE } from "./query";
import { seedSettings } from "./seed";
import {
  getPublicClient,
  getServiceClient,
  getSessionClient,
} from "@/lib/supabase/server";

/* ---------------- key mapping (camelCase <-> snake_case) ---------------- */
const toSnake = (k: string) => k.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
const toCamel = (k: string) => k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());

type Row = Record<string, unknown>;
function toRow(obj: object, omit: string[] = []): Row {
  const row: Row = {};
  for (const [k, v] of Object.entries(obj)) {
    if (omit.includes(k) || v === undefined) continue;
    row[toSnake(k)] = v;
  }
  return row;
}
function fromRow<T>(row: Row): T {
  const obj: Row = {};
  for (const [k, v] of Object.entries(row)) obj[toCamel(k)] = v;
  return obj as T;
}

function check<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message);
  return result.data;
}

/* ------------------------------ properties ------------------------------ */
const PROPERTY_SELECT = "*, property_images(*), property_amenities(amenity_id)";

function mapProperty(row: Row): Property {
  const images = ((row.property_images as Row[]) ?? [])
    .map((r) => fromRow<PropertyImage & { propertyId: string }>(r))
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(({ id, url, alt, sortOrder }) => ({ id, url, alt, sortOrder }));
  const amenityIds = ((row.property_amenities as Row[]) ?? []).map(
    (r) => r.amenity_id as string,
  );
  const { property_images: _i, property_amenities: _a, ...rest } = row;
  void _i;
  void _a;
  const p = fromRow<Property>(rest);
  return { ...p, price: Number(p.price), area: Number(p.area), images, amenityIds };
}

async function adminClient(): Promise<SupabaseClient> {
  return getSessionClient();
}

/** Escape characters that have meaning inside PostgREST `or()` filters. */
const escapeFilter = (s: string) => s.replace(/[%,().*\\]/g, " ").trim();

export const supabaseRepository: Repository = {
  mode: "supabase",

  async listProperties(q) {
    const client = q.includeUnpublished ? await adminClient() : getPublicClient();
    const page = Math.max(1, q.page ?? 1);
    const pageSize = q.pageSize ?? DEFAULT_PAGE_SIZE;

    let query = client.from("properties").select(PROPERTY_SELECT, { count: "exact" });
    if (!q.includeUnpublished) query = query.eq("published", true);
    if (q.ids) query = query.in("id", q.ids.length ? q.ids : ["00000000-0000-0000-0000-000000000000"]);
    if (q.excludeId) query = query.neq("id", q.excludeId);
    if (q.listingType) query = query.eq("listing_type", q.listingType);
    if (q.category) {
      const { data } = await client.from("property_categories").select("id").eq("slug", q.category).maybeSingle();
      query = query.eq("category_id", data?.id ?? "00000000-0000-0000-0000-000000000000");
    }
    if (q.location) {
      const { data } = await client.from("locations").select("id").eq("slug", q.location).maybeSingle();
      query = query.eq("location_id", data?.id ?? "00000000-0000-0000-0000-000000000000");
    }
    if (q.minPrice != null) query = query.gte("price", q.minPrice);
    if (q.maxPrice != null) query = query.lte("price", q.maxPrice);
    if (q.bedrooms != null) query = query.gte("bedrooms", q.bedrooms);
    if (q.bathrooms != null) query = query.gte("bathrooms", q.bathrooms);
    if (q.minArea != null) query = query.gte("area", q.minArea);
    if (q.maxArea != null) query = query.lte("area", q.maxArea);
    if (q.featured) query = query.eq("featured", true);
    if (q.keyword) {
      const kw = escapeFilter(q.keyword);
      if (kw)
        query = query.or(
          ["reference", "title->>en", "title->>ar", "summary->>en", "summary->>ar", "address->>en", "address->>ar"]
            .map((col) => `${col}.ilike.*${kw}*`)
            .join(","),
        );
    }
    if (q.sort === "price_asc") query = query.order("price", { ascending: true });
    else if (q.sort === "price_desc") query = query.order("price", { ascending: false });
    else query = query.order("created_at", { ascending: false });

    const from = (page - 1) * pageSize;
    const { data, error, count } = await query.range(from, from + pageSize - 1);
    if (error) throw new Error(error.message);
    const total = count ?? 0;
    return {
      items: (data ?? []).map((r) => mapProperty(r as Row)),
      total,
      page,
      pageSize,
      pageCount: Math.max(1, Math.ceil(total / pageSize)),
    };
  },

  async getPropertyBySlug(slug, includeUnpublished = false) {
    const client = includeUnpublished ? await adminClient() : getPublicClient();
    let query = client.from("properties").select(PROPERTY_SELECT).eq("slug", slug);
    if (!includeUnpublished) query = query.eq("published", true);
    const data = check(await query.maybeSingle());
    return data ? mapProperty(data as Row) : null;
  },

  async getPropertyById(id) {
    const client = await adminClient();
    const data = check(await client.from("properties").select(PROPERTY_SELECT).eq("id", id).maybeSingle());
    return data ? mapProperty(data as Row) : null;
  },

  async saveProperty(input) {
    const client = await adminClient();
    const row = toRow(input, ["images", "amenityIds", "id", "createdAt", "updatedAt"]);
    const saved = input.id
      ? check(await client.from("properties").update(row).eq("id", input.id).select("id").single())
      : check(await client.from("properties").insert(row).select("id").single());
    const id = (saved as { id: string }).id;

    // Replace child collections (simple + correct for small sets).
    check(await client.from("property_images").delete().eq("property_id", id));
    if (input.images.length)
      check(
        await client.from("property_images").insert(
          input.images.map((im, i) => ({ property_id: id, url: im.url, alt: im.alt, sort_order: i })),
        ),
      );
    check(await client.from("property_amenities").delete().eq("property_id", id));
    if (input.amenityIds.length)
      check(
        await client
          .from("property_amenities")
          .insert(input.amenityIds.map((amenity_id) => ({ property_id: id, amenity_id }))),
      );
    return (await this.getPropertyById(id))!;
  },

  async deleteProperty(id) {
    const client = await adminClient();
    check(await client.from("properties").delete().eq("id", id));
  },

  /* ----------------------------- taxonomy ----------------------------- */
  async listCategories() {
    const data = check(await getPublicClient().from("property_categories").select("*").order("sort_order"));
    return (data ?? []).map((r) => fromRow(r));
  },
  async saveCategory(input) {
    return upsert("property_categories", input);
  },
  async deleteCategory(id) {
    await remove("property_categories", id);
  },

  async listLocations() {
    const data = check(await getPublicClient().from("locations").select("*").order("sort_order"));
    return (data ?? []).map((r) => fromRow(r));
  },
  saveLocation: (input) => upsert("locations", input),
  deleteLocation: (id) => remove("locations", id),

  async listAmenities() {
    const data = check(await getPublicClient().from("amenities").select("*").order("slug"));
    return (data ?? []).map((r) => fromRow(r));
  },
  saveAmenity: (input) => upsert("amenities", input),
  deleteAmenity: (id) => remove("amenities", id),

  async listServices(includeUnpublished = false) {
    const client = includeUnpublished ? await adminClient() : getPublicClient();
    let q = client.from("services").select("*").order("sort_order");
    if (!includeUnpublished) q = q.eq("published", true);
    return (check(await q) ?? []).map((r) => fromRow(r));
  },
  saveService: (input) => upsert("services", input),
  deleteService: (id) => remove("services", id),

  async listTestimonials(includeUnapproved = false) {
    const client = includeUnapproved ? await adminClient() : getPublicClient();
    let q = client.from("testimonials").select("*").order("sort_order");
    if (!includeUnapproved) q = q.eq("approved", true);
    return (check(await q) ?? []).map((r) => fromRow(r));
  },
  saveTestimonial: (input) => upsert("testimonials", input),
  deleteTestimonial: (id) => remove("testimonials", id),

  /* ------------------------------- leads ------------------------------- */
  async createEnquiry(input) {
    const data = check(
      await getServiceClient().from("enquiries").insert(toRow(input)).select("*").single(),
    );
    return fromRow<Enquiry>(data as Row);
  },
  async listEnquiries(filter = {}) {
    const client = await adminClient();
    let q = client.from("enquiries").select("*").order("created_at", { ascending: false });
    if (filter.kind) q = q.eq("kind", filter.kind);
    if (filter.status) q = q.eq("status", filter.status);
    if (filter.search) {
      const s = escapeFilter(filter.search);
      if (s)
        q = q.or(
          ["name", "email", "phone", "subject", "message", "property_reference"].map((c) => `${c}.ilike.*${s}*`).join(","),
        );
    }
    return (check(await q) ?? []).map((r) => fromRow<Enquiry>(r as Row));
  },
  async updateEnquiry(id, patch) {
    const client = await adminClient();
    const data = check(await client.from("enquiries").update(patch).eq("id", id).select("*").single());
    return fromRow<Enquiry>(data as Row);
  },
  deleteEnquiry: (id) => remove("enquiries", id),

  async createViewingRequest(input) {
    const data = check(
      await getServiceClient().from("viewing_requests").insert(toRow(input)).select("*").single(),
    );
    return fromRow<ViewingRequest>(data as Row);
  },
  async listViewingRequests(filter = {}) {
    const client = await adminClient();
    let q = client.from("viewing_requests").select("*").order("created_at", { ascending: false });
    if (filter.status) q = q.eq("status", filter.status);
    if (filter.search) {
      const s = escapeFilter(filter.search);
      if (s)
        q = q.or(["name", "email", "phone", "property_reference", "property_title"].map((c) => `${c}.ilike.*${s}*`).join(","));
    }
    return (check(await q) ?? []).map((r) => {
      const v = fromRow<ViewingRequest>(r as Row);
      return { ...v, propertyId: v.propertyId ?? "" };
    });
  },
  async updateViewingRequest(id, patch) {
    const client = await adminClient();
    const data = check(await client.from("viewing_requests").update(patch).eq("id", id).select("*").single());
    return fromRow<ViewingRequest>(data as Row);
  },
  deleteViewingRequest: (id) => remove("viewing_requests", id),

  async subscribeNewsletter(email, locale) {
    const { error } = await getServiceClient()
      .from("newsletter_subscribers")
      .insert({ email: email.trim().toLowerCase(), locale });
    if (error?.code === "23505") return { created: false };
    if (error) throw new Error(error.message);
    return { created: true };
  },
  async listSubscribers() {
    const client = await adminClient();
    const data = check(await client.from("newsletter_subscribers").select("*").order("created_at", { ascending: false }));
    return (data ?? []).map((r) => fromRow<NewsletterSubscriber>(r as Row));
  },
  deleteSubscriber: (id) => remove("newsletter_subscribers", id),

  /* ------------------------------ settings ------------------------------ */
  async getSettings() {
    const data = check(await getPublicClient().from("website_settings").select("data, updated_at").eq("id", 1).maybeSingle());
    if (!data) return seedSettings;
    return { ...seedSettings, ...(data.data as Partial<WebsiteSettings>), updatedAt: data.updated_at as string };
  },
  async updateSettings(patch) {
    const current = await this.getSettings();
    const next = { ...current, ...patch };
    const client = await adminClient();
    check(await client.from("website_settings").upsert({ id: 1, data: next }));
    return next;
  },

  /* -------------------------------- media -------------------------------- */
  async listMedia() {
    const client = await adminClient();
    const data = check(await client.from("media").select("*").order("created_at", { ascending: false }));
    return (data ?? []).map((r) => fromRow(r as Row));
  },
  async addMedia(item) {
    const client = await adminClient();
    const data = check(await client.from("media").insert(toRow(item)).select("*").single());
    return fromRow(data as Row);
  },
  async deleteMedia(id) {
    const client = await adminClient();
    const data = check(await client.from("media").delete().eq("id", id).select("*").maybeSingle());
    return data ? fromRow(data as Row) : null;
  },

  async getStats() {
    const client = await adminClient();
    const head = (table: string) =>
      client.from(table).select("id", { count: "exact", head: true });
    const n = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;
    const [properties, published, featured, newEnquiries, newMessages, pendingViewings, subscribers] = await Promise.all([
      n(head("properties")),
      n(head("properties").eq("published", true)),
      n(head("properties").eq("featured", true)),
      n(head("enquiries").eq("kind", "property").eq("status", "new")),
      n(head("enquiries").eq("kind", "contact").eq("status", "new")),
      n(head("viewing_requests").eq("status", "pending")),
      n(head("newsletter_subscribers")),
    ]);
    return { properties, published, featured, newEnquiries, newMessages, pendingViewings, subscribers };
  },
};

async function upsert<T extends { id: string }>(table: string, input: Upsert<T>): Promise<T> {
  const client = await adminClient();
  const row = toRow(input, ["id", "createdAt", "updatedAt"]);
  const data = input.id
    ? check(await client.from(table).update(row).eq("id", input.id).select("*").single())
    : check(await client.from(table).insert(row).select("*").single());
  return fromRow<T>(data as Row);
}

async function remove(table: string, id: string) {
  const client = await adminClient();
  const { error } = await client.from(table).delete().eq("id", id);
  if (error?.code === "23503")
    throw new Error("This record is still referenced by other records.");
  if (error) throw new Error(error.message);
}
