import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { Repository, Upsert } from "./repository";
import type { DatabaseShape, Property } from "./types";
import { createSeedDatabase } from "./seed";
import { matchesQuery, paginate, sortProperties } from "./query";

/**
 * DEMO MODE store: a JSON document persisted to `.data/db.json`
 * (override with DEMO_DATA_DIR). Used automatically when Supabase
 * environment variables are not configured, so the full site — including
 * admin CRUD and form submissions — is testable without any paid service.
 *
 * Writes are serialised through a promise queue and written atomically
 * (temp file + rename) so concurrent requests can't corrupt the file.
 */
export const DATA_DIR =
  process.env.DEMO_DATA_DIR || path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "db.json");

let cache: DatabaseShape | null = null;
/** mtime of db.json when `cache` was read/written. Next.js may load this module
 *  more than once (route handlers and pages are bundled separately), so each
 *  copy re-reads the file whenever another copy has written to it. */
let cacheMtime = 0;
let queue: Promise<unknown> = Promise.resolve();

async function fileMtime() {
  try {
    return (await fs.stat(DB_FILE)).mtimeMs;
  } catch {
    return 0;
  }
}

async function load(): Promise<DatabaseShape> {
  const mtime = await fileMtime();
  if (cache && (mtime === 0 || mtime <= cacheMtime)) return cache;
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const seed = createSeedDatabase();
    const parsed = JSON.parse(raw) as Partial<DatabaseShape>;
    // Merge so new collections/settings fields added later get defaults.
    cache = {
      ...seed,
      ...parsed,
      settings: { ...seed.settings, ...(parsed.settings ?? {}) },
    } as DatabaseShape;
    cacheMtime = mtime;
  } catch {
    cache = createSeedDatabase();
    // On read-only hosts (e.g. Vercel) the seed can't be written to disk.
    // Keep serving it from memory so public pages still render.
    await persist(cache).catch((e) => console.warn("[demo store] could not persist seed:", (e as Error).message));
  }
  return cache;
}

async function persist(db: DatabaseShape) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, DB_FILE);
  cacheMtime = await fileMtime();
}

function mutate<T>(fn: (db: DatabaseShape) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const db = await load();
    const result = await fn(db);
    await persist(db);
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}

const now = () => new Date().toISOString();

type Keyed = { id: string };
type CollectionKey = {
  [K in keyof DatabaseShape]: DatabaseShape[K] extends Keyed[] ? K : never;
}[keyof DatabaseShape];

function upsertInto<K extends CollectionKey>(
  key: K,
  input: Upsert<DatabaseShape[K][number]>,
  timestamps: { created?: boolean; updated?: boolean } = {},
) {
  type Item = DatabaseShape[K][number];
  return mutate((db) => {
    const list = db[key] as Item[];
    const stamp = now();
    if (input.id) {
      const index = list.findIndex((x) => x.id === input.id);
      if (index === -1) throw new Error("Record not found");
      const updated = {
        ...list[index],
        ...input,
        ...(timestamps.updated ? { updatedAt: stamp } : {}),
      } as Item;
      list[index] = updated;
      return updated;
    }
    const created = {
      ...input,
      id: randomUUID(),
      ...(timestamps.created ? { createdAt: stamp } : {}),
      ...(timestamps.updated ? { updatedAt: stamp } : {}),
    } as Item;
    list.push(created);
    return created;
  });
}

function removeFrom<K extends CollectionKey>(key: K, id: string) {
  return mutate((db) => {
    const list = db[key] as Keyed[];
    const index = list.findIndex((x) => x.id === id);
    if (index === -1) return null;
    const [removed] = list.splice(index, 1);
    return removed as DatabaseShape[K][number];
  });
}

const bySort = <T extends { sortOrder: number }>(a: T, b: T) =>
  a.sortOrder - b.sortOrder;

function contains(haystack: string[], needle?: string) {
  if (!needle) return true;
  const n = needle.toLowerCase();
  return haystack.some((h) => h?.toLowerCase().includes(n));
}

export const localRepository: Repository = {
  mode: "demo",

  async listProperties(query) {
    const db = await load();
    const lookups = {
      categoryId: db.categories.find((c) => c.slug === query.category)?.id,
      locationId: db.locations.find((l) => l.slug === query.location)?.id,
    };
    const filtered = db.properties.filter((p) => matchesQuery(p, query, lookups));
    return paginate(
      sortProperties(filtered, query.sort),
      query.page,
      query.pageSize,
    );
  },
  async getPropertyBySlug(slug, includeUnpublished = false) {
    const db = await load();
    const p = db.properties.find((x) => x.slug === slug);
    return p && (p.published || includeUnpublished) ? p : null;
  },
  async getPropertyById(id) {
    const db = await load();
    return db.properties.find((x) => x.id === id) ?? null;
  },
  async saveProperty(input) {
    const db = await load();
    const clash = db.properties.find(
      (p) => p.slug === input.slug && p.id !== input.id,
    );
    if (clash) throw new Error("A property with this URL slug already exists.");
    const withImageIds = {
      ...input,
      images: input.images.map((im, i) => ({
        ...im,
        id: im.id || randomUUID(),
        sortOrder: i,
      })),
    };
    return upsertInto("properties", withImageIds as Upsert<Property>, {
      created: true,
      updated: true,
    });
  },
  async deleteProperty(id) {
    await removeFrom("properties", id);
  },

  async listCategories() {
    return [...(await load()).categories].sort(bySort);
  },
  saveCategory: (input) => upsertInto("categories", input),
  async deleteCategory(id) {
    const db = await load();
    if (db.properties.some((p) => p.categoryId === id))
      throw new Error("This category is used by one or more properties.");
    await removeFrom("categories", id);
  },

  async listLocations() {
    return [...(await load()).locations].sort(bySort);
  },
  saveLocation: (input) => upsertInto("locations", input),
  async deleteLocation(id) {
    const db = await load();
    if (db.properties.some((p) => p.locationId === id))
      throw new Error("This location is used by one or more properties.");
    await removeFrom("locations", id);
  },

  async listAmenities() {
    return [...(await load()).amenities].sort((a, b) =>
      a.name.en.localeCompare(b.name.en),
    );
  },
  saveAmenity: (input) => upsertInto("amenities", input),
  async deleteAmenity(id) {
    await mutate((db) => {
      db.amenities = db.amenities.filter((a) => a.id !== id);
      db.properties.forEach((p) => {
        p.amenityIds = p.amenityIds.filter((a) => a !== id);
      });
    });
  },

  async listServices(includeUnpublished = false) {
    const db = await load();
    return db.services
      .filter((s) => includeUnpublished || s.published)
      .sort(bySort);
  },
  saveService: (input) => upsertInto("services", input),
  async deleteService(id) {
    await removeFrom("services", id);
  },

  async listTestimonials(includeUnapproved = false) {
    const db = await load();
    return db.testimonials
      .filter((t) => includeUnapproved || t.approved)
      .sort(bySort);
  },
  saveTestimonial: (input) =>
    upsertInto("testimonials", input, { created: true }),
  async deleteTestimonial(id) {
    await removeFrom("testimonials", id);
  },

  createEnquiry: (input) =>
    upsertInto(
      "enquiries",
      { ...input, status: "new", notes: "" },
      { created: true, updated: true },
    ),
  async listEnquiries(filter = {}) {
    const db = await load();
    return db.enquiries
      .filter(
        (e) =>
          (!filter.kind || e.kind === filter.kind) &&
          (!filter.status || e.status === filter.status) &&
          contains(
            [e.name, e.email, e.phone, e.subject, e.message, e.propertyReference ?? ""],
            filter.search,
          ),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async updateEnquiry(id, patch) {
    const db = await load();
    const existing = db.enquiries.find((e) => e.id === id);
    if (!existing) throw new Error("Enquiry not found");
    return upsertInto("enquiries", { ...existing, ...patch }, { updated: true });
  },
  async deleteEnquiry(id) {
    await removeFrom("enquiries", id);
  },

  createViewingRequest: (input) =>
    upsertInto(
      "viewingRequests",
      { ...input, status: "pending", notes: "" },
      { created: true, updated: true },
    ),
  async listViewingRequests(filter = {}) {
    const db = await load();
    return db.viewingRequests
      .filter(
        (v) =>
          (!filter.status || v.status === filter.status) &&
          contains(
            [v.name, v.email, v.phone, v.propertyReference, v.propertyTitle],
            filter.search,
          ),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async updateViewingRequest(id, patch) {
    const db = await load();
    const existing = db.viewingRequests.find((v) => v.id === id);
    if (!existing) throw new Error("Viewing request not found");
    return upsertInto(
      "viewingRequests",
      { ...existing, ...patch },
      { updated: true },
    );
  },
  async deleteViewingRequest(id) {
    await removeFrom("viewingRequests", id);
  },

  async subscribeNewsletter(email, locale) {
    return mutate((db) => {
      const normalised = email.trim().toLowerCase();
      if (db.newsletterSubscribers.some((s) => s.email === normalised))
        return { created: false };
      db.newsletterSubscribers.push({
        id: randomUUID(),
        email: normalised,
        locale,
        createdAt: now(),
      });
      return { created: true };
    });
  },
  async listSubscribers() {
    const db = await load();
    return [...db.newsletterSubscribers].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  },
  async deleteSubscriber(id) {
    await removeFrom("newsletterSubscribers", id);
  },

  async getSettings() {
    return (await load()).settings;
  },
  updateSettings(patch) {
    return mutate((db) => {
      db.settings = { ...db.settings, ...patch, updatedAt: now() };
      return db.settings;
    });
  },

  async listMedia() {
    const db = await load();
    return [...db.media].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  addMedia: (item) => upsertInto("media", item, { created: true }),
  deleteMedia: (id) => removeFrom("media", id),

  async getStats() {
    const db = await load();
    return {
      properties: db.properties.length,
      published: db.properties.filter((p) => p.published).length,
      featured: db.properties.filter((p) => p.featured).length,
      newEnquiries: db.enquiries.filter(
        (e) => e.kind === "property" && e.status === "new",
      ).length,
      newMessages: db.enquiries.filter(
        (e) => e.kind === "contact" && e.status === "new",
      ).length,
      pendingViewings: db.viewingRequests.filter((v) => v.status === "pending")
        .length,
      subscribers: db.newsletterSubscribers.length,
    };
  },
};
