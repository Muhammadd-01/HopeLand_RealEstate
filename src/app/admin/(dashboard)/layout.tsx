import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/data";
import { dataMode } from "@/lib/env";
import { AdminSidebar } from "@/components/admin/sidebar";

/** Every dashboard page is gated here (and again inside every server action). */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const stats = await db.getStats();
  return (
    <div className="min-h-dvh">
      <AdminSidebar admin={admin} counts={stats} mode={dataMode} />
      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </main>
    </div>
  );
}
