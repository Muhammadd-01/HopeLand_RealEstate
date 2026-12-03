import "server-only";
import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export type ApiResult =
  | { ok: true; [key: string]: unknown }
  | { ok: false; error: "validation" | "rate_limited" | "spam" | "server"; fields?: Record<string, string> };

const MIN_FILL_MS = 2500;

/**
 * Shared pipeline for public form endpoints:
 *  1. per-IP rate limit   2. JSON parse   3. Zod validation
 *  4. honeypot + minimum fill-time spam checks.
 * Spam is answered with a generic 400 — never a fake success.
 */
export async function guardSubmission<T>(
  request: Request,
  schema: ZodType<T>,
  bucket: string,
  limit = 5,
): Promise<{ data: T } | { response: NextResponse<ApiResult> }> {
  const ip = clientIp(request.headers);
  const rl = rateLimit(`${bucket}:${ip}`, limit, 10 * 60_000);
  if (!rl.ok)
    return {
      response: NextResponse.json<ApiResult>(
        { ok: false, error: "rate_limited" },
        { status: 429, headers: { "Retry-After": String(rl.retryAfter) } },
      ),
    };

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return { response: NextResponse.json<ApiResult>({ ok: false, error: "validation" }, { status: 400 }) };
  }

  const raw = body as { website?: unknown; startedAt?: unknown };
  const honeypotFilled = typeof raw?.website === "string" && raw.website.length > 0;
  const startedAt = Number(raw?.startedAt);
  const tooFast = Number.isFinite(startedAt) && Date.now() - startedAt < MIN_FILL_MS;
  if (honeypotFilled || tooFast)
    return { response: NextResponse.json<ApiResult>({ ok: false, error: "spam" }, { status: 400 }) };

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fields[key] ??= issue.message;
    }
    return { response: NextResponse.json<ApiResult>({ ok: false, error: "validation", fields }, { status: 422 }) };
  }
  return { data: parsed.data };
}

export function serverError(err: unknown) {
  console.error("[api]", err);
  return NextResponse.json<ApiResult>({ ok: false, error: "server" }, { status: 500 });
}
