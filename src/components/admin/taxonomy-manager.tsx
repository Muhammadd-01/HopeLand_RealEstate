"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import type { Amenity, Category, Location, MediaItem } from "@/lib/data/types";
import {
  deleteAmenityAction, deleteCategoryAction, deleteLocationAction,
  saveAmenityAction, saveCategoryAction, saveLocationAction,
} from "@/app/admin/actions";
import { slugify } from "@/lib/utils/format";
import { Field, Input, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { ICON_NAMES, Icon } from "@/components/ui/icon";
import { LocalizedField } from "./localized-field";
import { EditorDialog } from "./editor-dialog";
import { AdminImage, SingleImageField } from "./image-picker";
import { Card, DeleteButton, EmptyState, Toggle } from "./ui";
import { useAdminAction } from "./use-action";

const blank = { en: "", ar: "" };

function RowActions({ onEdit, onDelete, name, pending }: { onEdit: () => void; onDelete: () => void; name: string; pending: boolean }) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <button type="button" onClick={onEdit} aria-label={`Edit ${name}`} className="grid size-8 place-items-center rounded-md text-muted hover:bg-sand hover:text-ink"><Pencil className="size-4" /></button>
      <DeleteButton compact pending={pending} label={`Delete ${name}`} confirmText={`Delete “${name}”?`} onConfirm={onDelete} />
    </div>
  );
}

/* ------------------------------ categories ------------------------------ */
export function CategoryManager({ categories, usage }: { categories: Category[]; usage: Record<string, number> }) {
  const [edit, setEdit] = useState<(Omit<Category, "id"> & { id?: string }) | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const { pending, run } = useAdminAction();
  const open = (c?: Category) => { setSlugTouched(Boolean(c)); setEdit(c ?? { slug: "", name: { ...blank }, sortOrder: categories.length + 1 }); };

  return (
    <Card title="Property categories" description="Used in filters and on every listing." actions={<Button size="sm" variant="outline" onClick={() => open()}><Plus className="size-4" />Add</Button>}>
      {categories.length === 0 ? <EmptyState title="No categories" /> : (
        <ul className="-my-2 divide-y divide-line">
          {categories.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{c.name.en} <span className="font-normal text-muted" dir="rtl">· {c.name.ar}</span></p>
                <p className="text-xs text-muted">{usage[c.id] ?? 0} listing(s) · /{c.slug}</p>
              </div>
              <RowActions name={c.name.en} pending={pending} onEdit={() => open(c)} onDelete={() => run(() => deleteCategoryAction(c.id), "Category deleted.")} />
            </li>
          ))}
        </ul>
      )}
      {edit && (
        <EditorDialog open title={edit.id ? "Edit category" : "Add category"} pending={pending} onClose={() => setEdit(null)} onSubmit={() => run(() => saveCategoryAction(edit), "Category saved.", () => setEdit(null))}>
          <LocalizedField id="cat-name" label="Name" required value={edit.name} onChange={(v) => setEdit({ ...edit, name: v, slug: slugTouched ? edit.slug : slugify(v.en) })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Slug" htmlFor="cat-slug"><Input id="cat-slug" value={edit.slug} onChange={(e) => { setSlugTouched(true); setEdit({ ...edit, slug: slugify(e.target.value) }); }} /></Field>
            <Field label="Sort order" htmlFor="cat-sort"><Input id="cat-sort" type="number" min={0} value={edit.sortOrder} onChange={(e) => setEdit({ ...edit, sortOrder: Number(e.target.value) })} /></Field>
          </div>
        </EditorDialog>
      )}
    </Card>
  );
}

/* ------------------------------ amenities ------------------------------ */
export function AmenityManager({ amenities }: { amenities: Amenity[] }) {
  const [edit, setEdit] = useState<(Omit<Amenity, "id"> & { id?: string }) | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const { pending, run } = useAdminAction();
  const open = (a?: Amenity) => { setSlugTouched(Boolean(a)); setEdit(a ?? { slug: "", name: { ...blank }, icon: "check" }); };

  return (
    <Card title="Amenities" description="Checkboxes available on the property form." actions={<Button size="sm" variant="outline" onClick={() => open()}><Plus className="size-4" />Add</Button>}>
      {amenities.length === 0 ? <EmptyState title="No amenities" /> : (
        <ul className="-my-2 divide-y divide-line">
          {amenities.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-3 py-2.5">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gold-soft text-gold-dark"><Icon name={a.icon} className="size-4" /></span>
                <p className="truncate text-sm font-semibold text-ink">{a.name.en} <span className="font-normal text-muted" dir="rtl">· {a.name.ar}</span></p>
              </div>
              <RowActions name={a.name.en} pending={pending} onEdit={() => open(a)} onDelete={() => run(() => deleteAmenityAction(a.id), "Amenity deleted.")} />
            </li>
          ))}
        </ul>
      )}
      {edit && (
        <EditorDialog open title={edit.id ? "Edit amenity" : "Add amenity"} pending={pending} onClose={() => setEdit(null)} onSubmit={() => run(() => saveAmenityAction(edit), "Amenity saved.", () => setEdit(null))}>
          <LocalizedField id="am-name" label="Name" required value={edit.name} onChange={(v) => setEdit({ ...edit, name: v, slug: slugTouched ? edit.slug : slugify(v.en) })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Slug" htmlFor="am-slug"><Input id="am-slug" value={edit.slug} onChange={(e) => { setSlugTouched(true); setEdit({ ...edit, slug: slugify(e.target.value) }); }} /></Field>
            <Field label="Icon" htmlFor="am-icon">
              <Select id="am-icon" value={edit.icon} onChange={(e) => setEdit({ ...edit, icon: e.target.value })}>
                {ICON_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}
              </Select>
            </Field>
          </div>
          <p className="flex items-center gap-2 text-sm text-muted">Preview: <Icon name={edit.icon} className="size-5 text-gold-dark" /></p>
        </EditorDialog>
      )}
    </Card>
  );
}

/* ------------------------------ locations ------------------------------ */
export function LocationManager({ locations, usage, media }: { locations: Location[]; usage: Record<string, number>; media: MediaItem[] }) {
  const [edit, setEdit] = useState<(Omit<Location, "id"> & { id?: string }) | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const { pending, run } = useAdminAction();
  const open = (l?: Location) => { setSlugTouched(Boolean(l)); setEdit(l ?? { slug: "", name: { ...blank }, description: { ...blank }, imageUrl: "", featured: true, sortOrder: locations.length + 1 }); };

  return (
    <>
      <div className="mb-4 flex justify-end"><Button size="sm" onClick={() => open()}><Plus className="size-4" />Add location</Button></div>
      {locations.length === 0 ? <EmptyState title="No locations yet" action={<Button size="sm" onClick={() => open()}>Add location</Button>} /> : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {locations.map((l) => (
            <li key={l.id} className="overflow-hidden rounded-lg border border-line bg-white">
              <div className="relative aspect-[16/9] bg-sand">{l.imageUrl && <AdminImage src={l.imageUrl} sizes="(min-width:1280px) 33vw, (min-width:640px) 50vw, 100vw" />}</div>
              <div className="flex items-start justify-between gap-2 p-4">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{l.name.en} <span className="font-normal text-muted" dir="rtl">· {l.name.ar}</span></p>
                  <p className="text-xs text-muted">{usage[l.id] ?? 0} listing(s){l.featured ? " · on homepage" : ""}</p>
                </div>
                <RowActions name={l.name.en} pending={pending} onEdit={() => open(l)} onDelete={() => run(() => deleteLocationAction(l.id), "Location deleted.")} />
              </div>
            </li>
          ))}
        </ul>
      )}
      {edit && (
        <EditorDialog wide open title={edit.id ? "Edit location" : "Add location"} pending={pending} onClose={() => setEdit(null)} onSubmit={() => run(() => saveLocationAction(edit), "Location saved.", () => setEdit(null))}>
          <LocalizedField id="loc-name" label="Name" required value={edit.name} onChange={(v) => setEdit({ ...edit, name: v, slug: slugTouched ? edit.slug : slugify(v.en) })} />
          <LocalizedField id="loc-desc" label="Short description" multiline rows={2} value={edit.description} onChange={(v) => setEdit({ ...edit, description: v })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Slug" htmlFor="loc-slug"><Input id="loc-slug" value={edit.slug} onChange={(e) => { setSlugTouched(true); setEdit({ ...edit, slug: slugify(e.target.value) }); }} /></Field>
            <Field label="Sort order" htmlFor="loc-sort"><Input id="loc-sort" type="number" min={0} value={edit.sortOrder} onChange={(e) => setEdit({ ...edit, sortOrder: Number(e.target.value) })} /></Field>
          </div>
          <SingleImageField label="Image" value={edit.imageUrl} media={media} onChange={(v) => setEdit({ ...edit, imageUrl: v })} />
          <Toggle id="loc-featured" label="Show on homepage" checked={edit.featured} onChange={(v) => setEdit({ ...edit, featured: v })} />
        </EditorDialog>
      )}
    </>
  );
}
