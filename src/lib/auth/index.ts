import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { env, isSupabaseConfigured } from "@/lib/env";
import { getSessionClient } from "@/lib/supabase/server";
import { clientIp, rateLimit, resetRateLimit } from "@/lib/rate-limit";
import {
  createToken,
  DEMO_SESSION_COOKIE,
  safeEqual,
  SESSION_TTL_SECONDS,
  verifyToken,
} from "./token";

export interface AdminUser {
  email: string;
  name: string;
  role: "admin";
}

/** Returns the signed-in administrator, or null. Never trusts the client. */
export async function getAdmin(): Promise<AdminUser | null> {
  if (isSupabaseConfigured) {
    const supabase = await getSessionClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return null;
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, full_name, email")
      .eq("id", data.user.id)
      .maybeSingle();
    if (profile?.role !== "admin") return null;
    return {
      email: profile.email ?? data.user.email ?? "",
      name: profile.full_name || data.user.email || "Admin",
      role: "admin",
    };
  }
  const token = (await cookies()).get(DEMO_SESSION_COOKIE)?.value;
  const payload = verifyToken(token, env.sessionSecret);
  return payload ? { email: payload.email, name: "Administrator", role: "admin" } : null;
}

/** Use at the top of every admin page and server action. */
export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export type SignInResult = { ok: true } | { ok: false; error: string };

export async function signIn(email: string, password: string): Promise<SignInResult> {
  const ip = clientIp(await headers());
  const limited = rateLimit(`login:${ip}`, 8, 15 * 60_000);
  if (!limited.ok)
    return { ok: false, error: `Too many attempts. Try again in ${Math.ceil(limited.retryAfter / 60)} minutes.` };

  if (isSupabaseConfigured) {
    const supabase = await getSessionClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error: "Invalid email or password." };
    if (!(await getAdmin())) {
      await supabase.auth.signOut();
      return { ok: false, error: "This account does not have administrator access." };
    }
    resetRateLimit(`login:${ip}`);
    return { ok: true };
  }

  if (!env.sessionSecret || !env.demoAdminEmail || !env.demoAdminPassword)
    return {
      ok: false,
      error: "Demo admin is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD and SESSION_SECRET in .env.local.",
    };
  const emailOk = safeEqual(email.trim().toLowerCase(), env.demoAdminEmail.toLowerCase());
  const passwordOk = safeEqual(password, env.demoAdminPassword);
  if (!emailOk || !passwordOk) return { ok: false, error: "Invalid email or password." };

  (await cookies()).set(DEMO_SESSION_COOKIE, createToken(env.demoAdminEmail, env.sessionSecret), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  resetRateLimit(`login:${ip}`);
  return { ok: true };
}

export async function signOut() {
  if (isSupabaseConfigured) {
    const supabase = await getSessionClient();
    await supabase.auth.signOut();
  }
  (await cookies()).delete(DEMO_SESSION_COOKIE);
}
