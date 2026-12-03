import { NextResponse } from "next/server";
import { db } from "@/lib/data";
import { newsletterSchema } from "@/lib/validation/public";
import { guardSubmission, serverError, type ApiResult } from "@/lib/api/guard";

export async function POST(request: Request) {
  const guarded = await guardSubmission(request, newsletterSchema, "newsletter", 5);
  if ("response" in guarded) return guarded.response;
  try {
    const settings = await db.getSettings();
    if (!settings.newsletterEnabled)
      return NextResponse.json<ApiResult>({ ok: false, error: "validation" }, { status: 403 });
    const { created } = await db.subscribeNewsletter(guarded.data.email, guarded.data.locale);
    return NextResponse.json<ApiResult>({ ok: true, created }, { status: created ? 201 : 200 });
  } catch (err) {
    return serverError(err);
  }
}
