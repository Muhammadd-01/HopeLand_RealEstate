import { NextResponse } from "next/server";
import { db } from "@/lib/data";
import { enquirySchema } from "@/lib/validation/public";
import { guardSubmission, serverError, type ApiResult } from "@/lib/api/guard";

export async function POST(request: Request) {
  const guarded = await guardSubmission(request, enquirySchema, "enquiry");
  if ("response" in guarded) return guarded.response;
  const { name, email, phone, message, locale, propertyId } = guarded.data;
  try {
    // Property identity comes from the database, never from client-supplied text.
    const property = await db.getPropertyById(propertyId);
    if (!property || !property.published)
      return NextResponse.json<ApiResult>(
        { ok: false, error: "validation", fields: { propertyId: "required" } },
        { status: 422 },
      );
    const saved = await db.createEnquiry({
      kind: "property",
      name,
      email,
      phone,
      subject: `Property enquiry — ${property.reference}`,
      message,
      locale,
      propertyId: property.id,
      propertyReference: property.reference,
      propertyTitle: property.title.en,
    });
    return NextResponse.json<ApiResult>({ ok: true, id: saved.id }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
