import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

/** Anonymous client for public reads — RLS limits it to published content. */
let anonClient: SupabaseClient | null = null;
export function getPublicClient() {
  anonClient ??= createClient(env.supabaseUrl, env.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return anonClient;
}

/**
 * Service-role client. Server-only; used for validated public form inserts
 * (enquiries, viewings, newsletter) so the anon key never needs insert rights.
 */
let serviceClient: SupabaseClient | null = null;
export function getServiceClient() {
  serviceClient ??= createClient(env.supabaseUrl, env.supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return serviceClient;
}

/**
 * Cookie-bound client acting as the signed-in user. Admin mutations go
 * through this client so Row Level Security (is_admin()) is enforced by
 * PostgreSQL as a second line of defence behind requireAdmin().
 */
export async function getSessionClient() {
  const cookieStore = await cookies();
  return createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component — cookies are read-only there.
          // The proxy refreshes the session on the next request.
        }
      },
    },
  });
}
