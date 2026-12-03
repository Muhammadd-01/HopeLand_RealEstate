"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, Pencil, Search } from "lucide-react";
import type { Category, Location, Property } from "@/lib/data/types";
import { deletePropertyAction, togglePropertyFlagAction } from "@/app/admin/actions";
import { formatPrice } from "@/lib/utils/format";
import { Input, Select } from "@/components/ui/field";
import { LinkButton } from "@/components/ui/button";
import { AdminImage } from "./image-picker";
import { DeleteButton, EmptyState, StatusPill, td, th } from "./ui";
import { useAdminAction } from "./use-action";

export function PropertyTable({ properties, categories, locations }: { properties: Property[]; categories: Category[]; locations: Location[] }) {
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [loc, setLoc] = useState("");
  const { pending, run } = useAdminAction();
  const catName = (id: string) => categories.find((c) => c.id === id)?.name.en ?? "—";
  const locName = (id: string) => locations.find((l) => l.id === id)?.name.en ?? "—";

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return properties.filter(
      (p) =>
        (!term || [p.title.en, p.title.ar, p.reference, p.slug].some((s) => s.toLowerCase().includes(term))) &&
        (!type || p.listingType === type) &&
        (!loc || p.locationId === loc) &&
        (!status || (status === "published" ? p.published : status === "draft" ? !p.published : status === "featured" ? p.featured : p.availability === status)),
    );
  }, [properties, q, type, status, loc]);

  if (properties.length === 0)
    return <EmptyState title="No properties yet" body="Add your first listing to show it on the website." action={<LinkButton href="/admin/properties/new" size="sm">Add property</LinkButton>} />;

  return (
    <div className="rounded-lg border border-line bg-white">
      <div className="grid gap-2 border-b border-line p-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input aria-label="Search properties" placeholder="Search title or reference…" value={q} onChange={(e) => setQ(e.target.value)} className="!h-10 pl-9" />
        </div>
        <Select aria-label="Filter by type" value={type} onChange={(e) => setType(e.target.value)} className="!h-10">
          <option value="">Sale & rent</option>
          <option value="sale">For sale</option>
          <option value="rent">For rent</option>
        </Select>
        <Select aria-label="Filter by location" value={loc} onChange={(e) => setLoc(e.target.value)} className="!h-10">
          <option value="">All locations</option>
          {locations.map((l) => <option key={l.id} value={l.id}>{l.name.en}</option>)}
        </Select>
        <Select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className="!h-10">
          <option value="">Any status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="featured">Featured</option>
          <option value="available">Available</option>
          <option value="reserved">Reserved</option>
          <option value="rented">Rented</option>
          <option value="sold">Sold</option>
        </Select>
      </div>
      {rows.length === 0 ? (
        <p className="px-4 py-12 text-center text-sm text-muted">No properties match these filters.</p>
      ) : (
        <>
        {/* Phones: stacked cards so every control is reachable without sideways scrolling. */}
        <ul className="divide-y divide-line md:hidden">
          {rows.map((p) => (
            <li key={p.id} className="p-3" data-testid="property-card-admin">
              <div className="flex gap-3">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-sand">
                  {p.images[0] && <AdminImage src={p.images[0].url} sizes="64px" />}
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/properties/${p.id}`} className="line-clamp-2 text-sm font-semibold text-ink">{p.title.en}</Link>
                  <p className="truncate text-xs text-muted">{p.reference} · {locName(p.locationId)}{p.isDemo && " · DEMO"}</p>
                  <p className="mt-0.5 text-sm font-semibold text-ink">{formatPrice(p.price, "en")}{p.listingType === "rent" && <span className="text-xs font-normal text-muted"> /{p.pricePeriod === "year" ? "yr" : "mo"}</span>}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-4 text-xs font-semibold text-ink-2">
                  <span className="flex items-center gap-1.5"><FlagSwitch label={`Publish ${p.title.en}`} checked={p.published} disabled={pending} onChange={(v) => run(() => togglePropertyFlagAction(p.id, "published", v), v ? "Property published." : "Property moved to drafts.")} />Live</span>
                  <span className="flex items-center gap-1.5"><FlagSwitch label={`Feature ${p.title.en}`} checked={p.featured} disabled={pending} onChange={(v) => run(() => togglePropertyFlagAction(p.id, "featured", v), v ? "Added to featured." : "Removed from featured.")} />Featured</span>
                </div>
                <div className="flex items-center gap-1">
                  <Link href={`/admin/properties/${p.id}`} className="grid size-8 place-items-center rounded-md text-muted hover:bg-sand hover:text-ink" aria-label={`Edit ${p.title.en}`}><Pencil className="size-4" /></Link>
                  <DeleteButton compact pending={pending} label={`Delete ${p.title.en}`} confirmText={`Delete “${p.title.en}”? This cannot be undone.`} onConfirm={() => run(() => deletePropertyAction(p.id), "Property deleted.")} />
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="relative hidden overflow-x-auto md:block">
          <table className="w-full min-w-[48rem]">
            <thead className="border-b border-line bg-sand/60">
              <tr>
                <th className={th}>Property</th>
                <th className={th}>Price</th>
                <th className={th}>Status</th>
                <th className={th}>Published</th>
                <th className={th}>Featured</th>
                <th className={`${th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((p) => (
                <tr key={p.id} className="hover:bg-sand/40" data-testid="property-row">
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-sand">
                        {p.images[0] && <AdminImage src={p.images[0].url} sizes="56px" />}
                      </div>
                      <div className="min-w-0">
                        <Link href={`/admin/properties/${p.id}`} className="line-clamp-1 font-semibold hover:text-gold-dark">{p.title.en}</Link>
                        <p className="text-xs text-muted">
                          {p.reference} · {catName(p.categoryId)} · {locName(p.locationId)}
                          {p.isDemo && <span className="ml-1.5 rounded bg-[#fff4dc] px-1 text-[0.7rem] font-bold text-[#7a5a14]">DEMO</span>}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className={`${td} whitespace-nowrap`}>
                    {formatPrice(p.price, "en")}
                    {p.listingType === "rent" && <span className="text-xs text-muted"> /{p.pricePeriod === "year" ? "yr" : "mo"}</span>}
                    <p className="text-xs capitalize text-muted">For {p.listingType}</p>
                  </td>
                  <td className={td}><StatusPill status={p.availability === "available" ? "published" : p.availability === "reserved" ? "in_progress" : "cancelled"} label={p.availability} /></td>
                  <td className={td}>
                    <FlagSwitch label={`Publish ${p.title.en}`} checked={p.published} disabled={pending} onChange={(v) => run(() => togglePropertyFlagAction(p.id, "published", v), v ? "Property published." : "Property moved to drafts.")} />
                  </td>
                  <td className={td}>
                    <FlagSwitch label={`Feature ${p.title.en}`} checked={p.featured} disabled={pending} onChange={(v) => run(() => togglePropertyFlagAction(p.id, "featured", v), v ? "Added to featured." : "Removed from featured.")} />
                  </td>
                  <td className={`${td} text-right`}>
                    <div className="inline-flex items-center gap-1">
                      {p.published && (
                        <a href={`/en/properties/${p.slug}`} target="_blank" rel="noreferrer" className="grid size-8 place-items-center rounded-md text-muted hover:bg-sand hover:text-ink" title="View on site" aria-label="View on site"><ExternalLink className="size-4" /></a>
                      )}
                      <Link href={`/admin/properties/${p.id}`} className="grid size-8 place-items-center rounded-md text-muted hover:bg-sand hover:text-ink" title="Edit" aria-label={`Edit ${p.title.en}`}><Pencil className="size-4" /></Link>
                      <DeleteButton compact pending={pending} label={`Delete ${p.title.en}`} confirmText={`Delete “${p.title.en}”? This cannot be undone.`} onConfirm={() => run(() => deletePropertyAction(p.id), "Property deleted.")} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
    </div>
  );
}

function FlagSwitch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition-colors disabled:opacity-60 ${checked ? "bg-ink" : "bg-line"}`}
    >
      <span className={`absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : ""}`} />
    </button>
  );
}
