import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, CalendarClock, Inbox, Mail, Star, Users, Eye } from "lucide-react";
import { db } from "@/lib/data";
import { dataMode } from "@/lib/env";
import { formatDate } from "@/lib/utils/format";
import { AdminHeader, Card, StatusPill } from "@/components/admin/ui";
import { LinkButton } from "@/components/ui/button";

export const metadata: Metadata = { title: "Overview" };

export default async function OverviewPage() {
  const [stats, enquiries, viewings] = await Promise.all([db.getStats(), db.listEnquiries(), db.listViewingRequests()]);
  const tiles = [
    { label: "Properties", value: stats.properties, sub: `${stats.published} published`, icon: Building2, href: "/admin/properties" },
    { label: "Featured", value: stats.featured, sub: "shown on homepage", icon: Star, href: "/admin/properties" },
    { label: "New enquiries", value: stats.newEnquiries, sub: "property enquiries", icon: Inbox, href: "/admin/enquiries" },
    { label: "Pending viewings", value: stats.pendingViewings, sub: "awaiting confirmation", icon: CalendarClock, href: "/admin/viewings" },
    { label: "New messages", value: stats.newMessages, sub: "contact form", icon: Mail, href: "/admin/messages" },
    { label: "Subscribers", value: stats.subscribers, sub: "newsletter", icon: Users, href: "/admin/subscribers" },
  ];

  return (
    <>
      <AdminHeader
        title="Overview"
        description="A snapshot of listings and incoming leads."
        actions={<LinkButton href="/admin/properties/new" size="sm">Add property</LinkButton>}
      />
      {dataMode === "demo" && (
        <p className="mb-6 rounded-lg border border-[#e9cf94] bg-[#fffaf0] px-4 py-3 text-sm text-[#7a5a14]">
          <strong>Demo mode.</strong> Data is saved to <code>.data/db.json</code> on this machine. Connect Supabase (see DEPLOYMENT.md) for a hosted database, authentication and file storage.
        </p>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className="group rounded-lg border border-line bg-white p-5 transition-shadow hover:shadow-[var(--shadow-soft)]">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted">{t.label}</span>
              <t.icon className="size-4 text-gold-dark" />
            </div>
            <p className="mt-2 font-sans text-3xl font-bold text-ink" data-testid={`stat-${t.label.toLowerCase().replace(/ /g, "-")}`}>{t.value}</p>
            <p className="mt-0.5 text-xs text-muted">{t.sub}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Latest enquiries & messages" actions={<Link href="/admin/enquiries" className="inline-flex items-center gap-1 text-sm font-semibold text-gold-dark">View all <ArrowRight className="size-3.5" /></Link>}>
          {enquiries.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">No enquiries yet. Submissions from the website appear here.</p>
          ) : (
            <ul className="-my-2 divide-y divide-line">
              {enquiries.slice(0, 6).map((e) => (
                <li key={e.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{e.name}</p>
                    <p className="truncate text-xs text-muted">{e.kind === "property" ? `Re: ${e.propertyTitle ?? e.propertyReference ?? "property"}` : e.subject || "Contact message"}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <StatusPill status={e.status} />
                    <p className="mt-1 text-[0.7rem] text-muted">{formatDate(e.createdAt, "en", { dateStyle: "medium", timeStyle: "short" })}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Latest viewing requests" actions={<Link href="/admin/viewings" className="inline-flex items-center gap-1 text-sm font-semibold text-gold-dark">View all <ArrowRight className="size-3.5" /></Link>}>
          {viewings.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">No viewing requests yet.</p>
          ) : (
            <ul className="-my-2 divide-y divide-line">
              {viewings.slice(0, 6).map((v) => (
                <li key={v.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{v.name}</p>
                    <p className="truncate text-xs text-muted">{v.propertyTitle} · {v.preferredDate} {v.preferredTime}</p>
                  </div>
                  <StatusPill status={v.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <p className="mt-6 flex items-center gap-1.5 text-xs text-muted"><Eye className="size-3.5" /> Changes you save are published to the public website immediately.</p>
    </>
  );
}
