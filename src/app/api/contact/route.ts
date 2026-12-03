import { NextResponse } from "next/server";
import { db } from "@/lib/data";
import { contactSchema } from "@/lib/validation/public";
import { guardSubmission, serverError, type ApiResult } from "@/lib/api/guard";

export async function POST(request: Request) {
  const guarded = await guardSubmission(request, contactSchema, "contact");
  if ("response" in guarded) return guarded.response;
  const { name, email, phone, subject, message, locale } = guarded.data;
  try {
    const saved = await db.createEnquiry({
      kind: "contact",
      name,
      email,
      phone,
      subject,
      message,
      locale,
      propertyId: null,
      propertyReference: null,
      propertyTitle: null,
    });
    return NextResponse.json<ApiResult>({ ok: true, id: saved.id }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
