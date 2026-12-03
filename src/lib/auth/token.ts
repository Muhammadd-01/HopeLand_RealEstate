import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Demo-mode admin session token: base64url(payload).base64url(HMAC-SHA256).
 * Stateless, tamper-evident, and verified in both the proxy and server code.
 * In Supabase mode this is not used — Supabase Auth issues the session.
 */
export const DEMO_SESSION_COOKIE = "hl_admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export interface SessionPayload {
  email: string;
  role: "admin";
  exp: number;
}

const b64 = (buf: Buffer | string) => Buffer.from(buf).toString("base64url");

function sign(data: string, secret: string) {
  return createHmac("sha256", secret).update(data).digest("base64url");
}

export function createToken(email: string, secret: string): string {
  const payload: SessionPayload = {
    email,
    role: "admin",
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const body = b64(JSON.stringify(payload));
  return `${body}.${sign(body, secret)}`;
}

export function verifyToken(
  token: string | undefined,
  secret: string,
): SessionPayload | null {
  if (!token || !secret) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  const expected = Buffer.from(sign(body, secret));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual))
    return null;
  try {
    const payload = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8"),
    ) as SessionPayload;
    if (payload.role !== "admin" || payload.exp * 1000 < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}
