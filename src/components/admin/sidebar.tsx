"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2, CalendarClock, ExternalLink, FolderTree, Image as ImageIcon, Inbox, LayoutDashboard, LogOut,
  Mail, MapPin, Menu, MessageSquareQuote, Plus, Settings, Sparkles, Users, X,
} from "lucide-react";
import { logoutAction } from "@/app/admin/actions";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils/cn";

type Counts = { newEnquiries: number; newMessages: number; pendingViewings: number };
type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }>; exact?: boolean; badge?: number };

const groups = (c: Counts): { label: string; items: NavItem[] }[] => [
  { label: "", items: [{ href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true }] },
  {
    label: "Listings",
    items: [
      { href: "/admin/properties", label: "Properties", icon: Building2, exact: true },
      { href: "/admin/properties/new", label: "Add Property", icon: Plus, exact: true },
      { href: "/admin/categories", label: "Categories & Amenities", icon: FolderTree },
      { href: "/admin/locations", label: "Locations", icon: MapPin },
    ],
  },
  {
    label: "Leads",
    items: [
      { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, badge: c.newEnquiries },
      { href: "/admin/viewings", label: "Viewing Requests", icon: CalendarClock, badge: c.pendingViewings },
      { href: "/admin/messages", label: "Customer Messages", icon: Mail, badge: c.newMessages },
      { href: "/admin/subscribers", label: "Newsletter", icon: Users },
    ],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/services", label: "Services", icon: Sparkles },
      { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
      { href: "/admin/media", label: "Media Library", icon: ImageIcon },
      { href: "/admin/settings", label: "Website Settings", icon: Settings },
    ],
  },
];

export function AdminSidebar({ admin, counts, mode }: { admin: { email: string; name: string }; counts: Counts; mode: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname]);

  const active = (href: string, exact?: boolean) =>
    exact ? pathname === href || (href === "/admin/properties" && /^\/admin\/properties\/(?!new)[^/]+$/.test(pathname)) : pathname.startsWith(href);

  const nav = (
    <nav aria-label="Admin" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {groups(counts).map((g) => (
        <div key={g.label || "main"}>
          {g.label && <p className="mb-1.5 px-3 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-white/40">{g.label}</p>}
          <ul className="space-y-0.5">
            {g.items.map((item) => {
              const on = active(item.href, item.exact);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      on ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white",
                    )}
                  >
                    <item.icon className={cn("size-4", on && "text-gold")} />
                    <span className="flex-1">{item.label}</span>
                    {item.badge ? (
                      <span className="rounded-full bg-gold px-1.5 text-[0.7rem] font-bold leading-5 text-ink">{item.badge}</span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const footer = (
    <div className="border-t border-white/10 p-4">
      <p className="truncate text-sm font-semibold text-white">{admin.name}</p>
      <p className="truncate text-xs text-white/50">{admin.email}</p>
      <p className="mt-2 inline-flex rounded bg-white/10 px-1.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-wide text-gold">{mode} mode</p>
      <div className="mt-3 flex gap-2">
        <a href="/en" target="_blank" className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-white/15 py-2 text-xs font-semibold text-white/80 hover:bg-white/5">
          <ExternalLink className="size-3.5" /> View site
        </a>
        <form action={logoutAction} className="flex-1">
          <button type="submit" className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-white/15 py-2 text-xs font-semibold text-white/80 hover:bg-white/5" data-testid="logout">
            <LogOut className="size-3.5" /> Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-white px-4 lg:hidden">
        <Logo name="Hopeland Real Estate" className="scale-90 origin-left" />
        <button type="button" onClick={() => setOpen(true)} aria-label="Open admin menu" aria-expanded={open} className="grid size-10 place-items-center rounded-md hover:bg-sand">
          <Menu className="size-5" />
        </button>
      </div>
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-ink lg:flex">
        <div className="flex h-16 items-center border-b border-white/10 px-5"><Logo name="Hopeland Real Estate" light /></div>
        {nav}
        {footer}
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] animate-fade-in flex-col bg-ink">
            <div className="flex h-14 items-center justify-between border-b border-white/10 px-4">
              <Logo name="Hopeland Real Estate" light />
              <button type="button" onClick={() => setOpen(false)} aria-label="Close admin menu" className="grid size-9 place-items-center rounded-md text-white hover:bg-white/10"><X className="size-5" /></button>
            </div>
            {nav}
            {footer}
          </aside>
        </div>
      )}
    </>
  );
}
