import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { dataMode, env } from "@/lib/env";
import { Logo } from "@/components/ui/logo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  if (await getAdmin()) redirect("/admin");
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "/admin";
  const demoUnconfigured = dataMode === "demo" && (!env.demoAdminEmail || !env.demoAdminPassword || !env.sessionSecret);

  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <div aria-hidden className="absolute -left-32 -top-32 size-[36rem] rounded-full border border-white/5" />
        <div aria-hidden className="absolute -bottom-40 -right-20 size-[30rem] rounded-full border border-gold/10" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo name="Hopeland Real Estate" light />
          <div>
            <p className="font-display text-5xl leading-tight text-white">Manage listings, leads and content in one place.</p>
            <p className="mt-4 max-w-md text-white/60">Properties, enquiries, viewing requests, services, reviews and website settings.</p>
          </div>
          <p className="text-xs text-white/40">Restricted area · authorised staff only</p>
        </div>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden"><Logo name="Hopeland Real Estate" /></div>
          <h1 className="font-sans text-2xl font-bold text-ink">Sign in</h1>
          <p className="mt-1 text-sm text-muted">Administrator access to the Hopeland dashboard.</p>
          {dataMode === "demo" && (
            <p className="mt-4 rounded-md border border-[#e9cf94] bg-[#fffaf0] px-3 py-2 text-xs text-[#7a5a14]">
              Demo mode: data is stored locally. Credentials come from <code>ADMIN_EMAIL</code> / <code>ADMIN_PASSWORD</code> in your environment.
              {demoUnconfigured && " These are not set yet — see README."}
            </p>
          )}
          <LoginForm next={next} />
        </div>
      </div>
    </main>
  );
}
