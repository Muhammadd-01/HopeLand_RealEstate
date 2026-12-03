import { NextResponse } from "next/server";
import { db } from "@/lib/data";
import { viewingSchema } from "@/lib/validation/public";
import { guardSubmission, serverError, type ApiResult } from "@/lib/api/guard";

export async function POST(request: Request) {
  const guarded = await guardSubmission(request, viewingSchema, "viewing");
  if ("response" in guarded) return guarded.response;
  const d = guarded.data;
  try {
    const property = await db.getPropertyById(d.propertyId);
    if (!property || !property.published)
      return NextResponse.json<ApiResult>(
        { ok: false, error: "validation", fields: { propertyId: "required" } },
        { status: 422 },
      );
    const saved = await db.createViewingRequest({
      propertyId: property.id,
      propertyReference: property.reference,
      propertyTitle: property.title.en,
      name: d.name,
      email: d.email,
      phone: d.phone,
      preferredDate: d.preferredDate,
      preferredTime: d.preferredTime,
      message: d.message ?? "",
      locale: d.locale,
    });
    return NextResponse.json<ApiResult>({ ok: true, id: saved.id }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
