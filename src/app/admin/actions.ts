"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { ZodType } from "zod";
import { requireAdmin, signIn, signOut } from "@/lib/auth";
import { db } from "@/lib/data";
import { DATA_DIR } from "@/lib/data/local-store";
import { env, isSupabaseConfigured } from "@/lib/env";
import { getSessionClient } from "@/lib/supabase/server";
import type { EnquiryStatus, ViewingStatus } from "@/lib/data/types";
import {
  amenitySchema,
  categorySchema,
  leadUpdateSchema,
  locationSchema,
  propertySchema,
  serviceSchema,
  settingsSchema,
  testimonialSchema,
} from "@/lib/validation/admin";

export type ActionResult<T = unknown> = { ok: true; data?: T } | { ok: false; error: string; fields?: Record<string, string> };

/** Refresh every public page (both locales) after content changes. */
function refreshSite() {
  revalidatePath("/", "layout");
}

function fail(error: unknown): ActionResult<never> {
  const message = error instanceof Error ? error.message : "Something went wrong.";
  console.error("[admin action]", message);
  return { ok: false, error: message };
}

function validate<T>(schema: ZodType<T>, input: unknown): { data: T } | { result: ActionResult<never> } {
  const parsed = schema.safeParse(input);
  if (parsed.success) return { data: parsed.data };
  const fields: Record<string, string> = {};
  for (const issue of parsed.error.issues) fields[issue.path.join(".")] ??= issue.message;
  const first = parsed.error.issues[0];
  return {
    result: { ok: false, error: `${first.path.join(".") || "Form"}: ${first.message}`, fields },
  };
}

/** Wraps an admin mutation: auth check → validation → mutation → revalidation. */
async function mutation<S, R>(schema: ZodType<S> | null, input: unknown, run: (data: S) => Promise<R>): Promise<ActionResult<R>> {
  await requireAdmin();
  let data = input as S;
  if (schema) {
    const v = validate(schema, input);
    if ("result" in v) return v.result;
    data = v.data;
  }
  try {
    const out = await run(data);
    refreshSite();
    revalidatePath("/admin", "layout");
    return { ok: true, data: out };
  } catch (e) {
    return fail(e);
  }
}

/* ------------------------------- auth ------------------------------- */
export async function loginAction(_: unknown, formData: FormData): Promise<{ error?: string; email?: string }> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/admin");
  // Echo the email back: React resets the form after an action, and we don't
  // want users retyping it after a wrong password. (The password is never echoed.)
  if (!email || !password) return { error: "Enter your email and password.", email };
  const result = await signIn(email, password);
  if (!result.ok) return { error: result.error, email };
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logoutAction() {
  await signOut();
  redirect("/admin/login");
}

/* ----------------------------- properties ----------------------------- */
export async function savePropertyAction(input: unknown) {
  return mutation(propertySchema, input, async (data) => {
    const saved = await db.saveProperty(data);
    return { id: saved.id, slug: saved.slug };
  });
}

export async function deletePropertyAction(id: string) {
  return mutation(null, id, (pid: string) => db.deleteProperty(pid));
}

export async function togglePropertyFlagAction(id: string, flag: "published" | "featured", value: boolean) {
  return mutation(null, null, async () => {
    const p = await db.getPropertyById(id);
    if (!p) throw new Error("Property not found");
    await db.saveProperty({ ...p, [flag]: value });
  });
}

/* ------------------------------ taxonomy ------------------------------ */
export async function saveCategoryAction(input: unknown) {
  return mutation(categorySchema, input, (d) => db.saveCategory(d));
}
export async function deleteCategoryAction(id: string) {
  return mutation(null, id, (x: string) => db.deleteCategory(x));
}
export async function saveLocationAction(input: unknown) {
  return mutation(locationSchema, input, (d) => db.saveLocation(d));
}
export async function deleteLocationAction(id: string) {
  return mutation(null, id, (x: string) => db.deleteLocation(x));
}
export async function saveAmenityAction(input: unknown) {
  return mutation(amenitySchema, input, (d) => db.saveAmenity(d));
}
export async function deleteAmenityAction(id: string) {
  return mutation(null, id, (x: string) => db.deleteAmenity(x));
}

/* ------------------------------- content ------------------------------- */
export async function saveServiceAction(input: unknown) {
  return mutation(serviceSchema, input, (d) => db.saveService(d));
}
export async function deleteServiceAction(id: string) {
  return mutation(null, id, (x: string) => db.deleteService(x));
}
export async function saveTestimonialAction(input: unknown) {
  return mutation(testimonialSchema, input, (d) => db.saveTestimonial(d));
}
export async function deleteTestimonialAction(id: string) {
  return mutation(null, id, (x: string) => db.deleteTestimonial(x));
}
export async function saveSettingsAction(input: unknown) {
  return mutation(settingsSchema, input, (d) => db.updateSettings(d));
}

/* -------------------------------- leads -------------------------------- */
const ENQUIRY_STATUSES: EnquiryStatus[] = ["new", "in_progress", "closed", "spam"];
const VIEWING_STATUSES: ViewingStatus[] = ["pending", "confirmed", "completed", "cancelled"];

export async function updateEnquiryAction(input: unknown) {
  return mutation(leadUpdateSchema, input, async ({ id, status, notes }) => {
    if (status && !ENQUIRY_STATUSES.includes(status as EnquiryStatus)) throw new Error("Invalid status");
    return db.updateEnquiry(id, { status: status as EnquiryStatus | undefined, notes });
  });
}
export async function deleteEnquiryAction(id: string) {
  return mutation(null, id, (x: string) => db.deleteEnquiry(x));
}
export async function updateViewingAction(input: unknown) {
  return mutation(leadUpdateSchema, input, async ({ id, status, notes }) => {
    if (status && !VIEWING_STATUSES.includes(status as ViewingStatus)) throw new Error("Invalid status");
    return db.updateViewingRequest(id, { status: status as ViewingStatus | undefined, notes });
  });
}
export async function deleteViewingAction(id: string) {
  return mutation(null, id, (x: string) => db.deleteViewingRequest(x));
}
export async function deleteSubscriberAction(id: string) {
  return mutation(null, id, (x: string) => db.deleteSubscriber(x));
}

/* -------------------------------- media -------------------------------- */
export async function deleteMediaAction(id: string) {
  return mutation(null, id, async (x: string) => {
    const item = await db.deleteMedia(x);
    if (!item) return;
    if (isSupabaseConfigured) {
      const marker = `/object/public/${env.storageBucket}/`;
      const idx = item.url.indexOf(marker);
      if (idx !== -1) {
        const supabase = await getSessionClient();
        await supabase.storage.from(env.storageBucket).remove([item.url.slice(idx + marker.length)]);
      }
    } else if (item.url.startsWith("/api/media/")) {
      const file = path.basename(item.url);
      await fs.rm(path.join(DATA_DIR, "uploads", file), { force: true });
    }
  });
}
