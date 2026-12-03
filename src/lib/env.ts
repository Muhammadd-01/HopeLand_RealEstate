/**
 * Central environment access. Supabase mode turns on automatically when the
 * public URL + key and the server-only service key are all present;
 * otherwise the app runs in DEMO MODE with a local JSON store.
 */
export const env = {
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabaseAnonKey:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "",
  supabaseServiceKey:
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  storageBucket: process.env.SUPABASE_STORAGE_BUCKET || "media",
  sessionSecret: process.env.SESSION_SECRET || "",
  demoAdminEmail: process.env.ADMIN_EMAIL || "",
  demoAdminPassword: process.env.ADMIN_PASSWORD || "",
};

export const isSupabaseConfigured = Boolean(
  env.supabaseUrl && env.supabaseAnonKey && env.supabaseServiceKey,
);

export const dataMode: "supabase" | "demo" = isSupabaseConfigured ? "supabase" : "demo";
