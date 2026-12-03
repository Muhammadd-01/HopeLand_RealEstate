"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Save, X } from "lucide-react";
import type { Amenity, Category, Location, MediaItem, Property } from "@/lib/data/types";
import { savePropertyAction } from "@/app/admin/actions";
import { slugify } from "@/lib/utils/format";
import { Field, Input, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils/cn";
import { LocalizedField, LocalizedListField, cleanList } from "./localized-field";
import { AdminImage, ImagePickerDialog } from "./image-picker";
import { Card, Toggle } from "./ui";
import { useToast } from "./toast";

export type PropertyDraft = Omit<Property, "id" | "createdAt" | "updatedAt"> & { id?: string };

const empty = { en: "", ar: "" };
export const emptyProperty = (reference: string): PropertyDraft => ({
  slug: "",
  reference,
  title: { ...empty },
  summary: { ...empty },
  description: { ...empty },
  listingType: "rent",
  categoryId: "",
  locationId: "",
  address: { ...empty },
  price: 0,
  pricePeriod: "month",
  bedrooms: 0,
  bathrooms: 0,
  area: 0,
  parking: 0,
  furnished: false,
  availability: "available",
  featured: false,
  published: false,
  isDemo: false,
  features: { en: [], ar: [] },
  amenityIds: [],
  images: [],
  latitude: null,
  longitude: null,
  locationVerified: false,
});

export function PropertyForm({
  initial,
  categories,
  locations,
  amenities,
  media,
}: {
  initial: PropertyDraft;
  categories: Category[];
  locations: Location[];
  amenities: Amenity[];
  media: MediaItem[];
}) {
  const [p, setP] = useState<PropertyDraft>(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [picker, setPicker] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();
  const isNew = !initial.id;

  const set = <K extends keyof PropertyDraft>(key: K, value: PropertyDraft[K]) => setP((s) => ({ ...s, [key]: value }));
  const num = (v: string) => (v === "" ? 0 : Number(v));
  const err = (k: string) => errors[k] ?? Object.entries(errors).find(([key]) => key.startsWith(`${k}.`))?.[1];

  function moveImage(i: number, dir: -1 | 1) {
    const imgs = [...p.images];
    const j = i + dir;
    if (j < 0 || j >= imgs.length) return;
    [imgs[i], imgs[j]] = [imgs[j], imgs[i]];
    set("images", imgs.map((img, k) => ({ ...img, sortOrder: k })));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...p,
      features: cleanList(p.features),
      images: p.images.map((img, k) => ({ ...img, sortOrder: k })),
    };
    start(async () => {
      try {
        const res = await savePropertyAction(payload);
        if (!res.ok) {
          setErrors(res.fields ?? {});
          toast("error", res.error);
          return;
        }
        setErrors({});
        toast("success", isNew ? "Property created." : "Changes saved.");
        if (isNew && res.data) router.push(`/admin/properties/${res.data.id}`);
        else router.refresh();
      } catch {
        toast("error", "Could not save. Check your connection and try again.");
      }
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-6 xl:grid-cols-[1fr_20rem]" noValidate data-testid="property-form">
      <div className="space-y-6">
        <Card title="Listing details">
          <div className="space-y-5">
            <LocalizedField
              id="title"
              label="Title"
              required
              value={p.title}
              error={err("title")}
              onChange={(v) => setP((s) => ({ ...s, title: v, slug: slugTouched ? s.slug : slugify(v.en) }))}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="URL slug" htmlFor="slug" error={err("slug")} hint="used in the page address">
                <Input id="slug" value={p.slug} onChange={(e) => { setSlugTouched(true); set("slug", slugify(e.target.value)); }} aria-invalid={Boolean(err("slug"))} />
              </Field>
              <Field label="Reference" htmlFor="reference" error={err("reference")}>
                <Input id="reference" value={p.reference} onChange={(e) => set("reference", e.target.value.toUpperCase())} />
              </Field>
            </div>
            <LocalizedField id="summary" label="Short summary" required multiline rows={2} value={p.summary} error={err("summary")} onChange={(v) => set("summary", v)} />
            <LocalizedField id="description" label="Full description" required multiline rows={7} value={p.description} error={err("description")} onChange={(v) => set("description", v)} />
          </div>
        </Card>

        <Card title="Price & specifications">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Listing type" htmlFor="listingType">
              <Select id="listingType" value={p.listingType} onChange={(e) => { const t = e.target.value as "sale" | "rent"; setP((s) => ({ ...s, listingType: t, pricePeriod: t === "rent" ? s.pricePeriod ?? "month" : null })); }}>
                <option value="rent">For rent</option>
                <option value="sale">For sale</option>
              </Select>
            </Field>
            <Field label="Price (QAR)" htmlFor="price" error={err("price")}>
              <Input id="price" type="number" min={0} inputMode="numeric" value={p.price || ""} onChange={(e) => set("price", num(e.target.value))} />
            </Field>
            {p.listingType === "rent" && (
              <Field label="Rent period" htmlFor="pricePeriod">
                <Select id="pricePeriod" value={p.pricePeriod ?? "month"} onChange={(e) => set("pricePeriod", e.target.value as "month" | "year")}>
                  <option value="month">Per month</option>
                  <option value="year">Per year</option>
                </Select>
              </Field>
            )}
            <Field label="Availability" htmlFor="availability">
              <Select id="availability" value={p.availability} onChange={(e) => set("availability", e.target.value as PropertyDraft["availability"])}>
                <option value="available">Available</option>
                <option value="reserved">Reserved</option>
                <option value="rented">Rented</option>
                <option value="sold">Sold</option>
              </Select>
            </Field>
            <Field label="Bedrooms" htmlFor="bedrooms" error={err("bedrooms")}>
              <Input id="bedrooms" type="number" min={0} value={p.bedrooms} onChange={(e) => set("bedrooms", num(e.target.value))} />
            </Field>
            <Field label="Bathrooms" htmlFor="bathrooms" error={err("bathrooms")}>
              <Input id="bathrooms" type="number" min={0} value={p.bathrooms} onChange={(e) => set("bathrooms", num(e.target.value))} />
            </Field>
            <Field label="Size (sq m)" htmlFor="area" error={err("area")}>
              <Input id="area" type="number" min={0} value={p.area || ""} onChange={(e) => set("area", num(e.target.value))} />
            </Field>
            <Field label="Parking spaces" htmlFor="parking" error={err("parking")}>
              <Input id="parking" type="number" min={0} value={p.parking} onChange={(e) => set("parking", num(e.target.value))} />
            </Field>
          </div>
          <div className="mt-4 max-w-xs">
            <Toggle id="furnished" label="Furnished" checked={p.furnished} onChange={(v) => set("furnished", v)} />
          </div>
        </Card>

        <Card title="Photos" description="The first photo is the cover image. Use the arrows to reorder." actions={<Button size="sm" variant="outline" onClick={() => setPicker(true)}><ImagePlus className="size-4" />Add photos</Button>}>
          {err("images") && <p className="mb-3 text-xs font-medium text-danger">{err("images")}</p>}
          {p.images.length === 0 ? (
            <button type="button" onClick={() => setPicker(true)} className="grid w-full place-items-center rounded-md border border-dashed border-line py-12 text-sm text-muted hover:border-gold hover:text-ink">
              <ImagePlus className="mb-2 size-6" /> Upload or choose photos
            </button>
          ) : (
            <ul className="space-y-3">
              {p.images.map((img, i) => (
                <li key={img.id} className="grid grid-cols-[6rem_1fr_auto] items-start gap-3 rounded-md border border-line p-2" data-testid="property-image">
                  <div className="relative aspect-[4/3] overflow-hidden rounded bg-sand">
                    <AdminImage src={img.url} sizes="96px" />
                    {i === 0 && <span className="absolute left-1 top-1 rounded bg-gold px-1 text-[0.6rem] font-bold text-ink">COVER</span>}
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Input aria-label={`Photo ${i + 1} description (English)`} placeholder="Alt text (English)" value={img.alt.en} className="!h-9 text-sm" onChange={(e) => set("images", p.images.map((x) => (x.id === img.id ? { ...x, alt: { ...x.alt, en: e.target.value } } : x)))} />
                    <Input aria-label={`Photo ${i + 1} description (Arabic)`} placeholder="النص البديل" dir="rtl" value={img.alt.ar} className="!h-9 text-sm" style={{ fontFamily: "var(--font-arabic)" }} onChange={(e) => set("images", p.images.map((x) => (x.id === img.id ? { ...x, alt: { ...x.alt, ar: e.target.value } } : x)))} />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => moveImage(i, -1)} className="grid size-7 place-items-center rounded hover:bg-sand disabled:opacity-30"><ArrowUp className="size-4" /></button>
                    <button type="button" aria-label="Move down" disabled={i === p.images.length - 1} onClick={() => moveImage(i, 1)} className="grid size-7 place-items-center rounded hover:bg-sand disabled:opacity-30"><ArrowDown className="size-4" /></button>
                    <button type="button" aria-label="Remove photo" onClick={() => set("images", p.images.filter((x) => x.id !== img.id))} className="grid size-7 place-items-center rounded text-danger hover:bg-[#fbeceb]"><X className="size-4" /></button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <ImagePickerDialog
            open={picker}
            multiple
            media={media}
            onClose={() => setPicker(false)}
            onSelect={(urls) =>
              set("images", [
                ...p.images,
                ...urls.filter((u) => !p.images.some((x) => x.url === u)).map((url, k) => ({ id: crypto.randomUUID(), url, alt: { en: p.title.en, ar: p.title.ar }, sortOrder: p.images.length + k })),
              ])
            }
          />
        </Card>

        <Card title="Features & amenities">
          <LocalizedListField id="features" label="Key features" value={p.features} onChange={(v) => set("features", v)} />
          <fieldset className="mt-6">
            <legend className="mb-2 text-[0.8rem] font-semibold text-ink-2">Amenities</legend>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {amenities.map((a) => {
                const on = p.amenityIds.includes(a.id);
                return (
                  <label key={a.id} className={cn("flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-sm transition-colors", on ? "border-gold bg-gold-soft/60" : "border-line hover:border-ink/25")}>
                    <input type="checkbox" className="size-4 accent-[#101c2c]" checked={on} onChange={() => set("amenityIds", on ? p.amenityIds.filter((x) => x !== a.id) : [...p.amenityIds, a.id])} />
                    <Icon name={a.icon} className="size-4 text-gold-dark" />
                    {a.name.en}
                  </label>
                );
              })}
            </div>
          </fieldset>
        </Card>

        <Card title="Location">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Category" htmlFor="categoryId" error={err("categoryId")}>
                <Select id="categoryId" value={p.categoryId} onChange={(e) => set("categoryId", e.target.value)} aria-invalid={Boolean(err("categoryId"))}>
                  <option value="">Choose…</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name.en}</option>)}
                </Select>
              </Field>
              <Field label="Area / district" htmlFor="locationId" error={err("locationId")}>
                <Select id="locationId" value={p.locationId} onChange={(e) => set("locationId", e.target.value)} aria-invalid={Boolean(err("locationId"))}>
                  <option value="">Choose…</option>
                  {locations.map((l) => <option key={l.id} value={l.id}>{l.name.en}</option>)}
                </Select>
              </Field>
            </div>
            <LocalizedField id="address" label="Address / community" required value={p.address} error={err("address")} onChange={(v) => set("address", v)} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Latitude" htmlFor="latitude" error={err("latitude")} hint="optional">
                <Input id="latitude" type="number" step="any" value={p.latitude ?? ""} onChange={(e) => set("latitude", e.target.value === "" ? null : Number(e.target.value))} />
              </Field>
              <Field label="Longitude" htmlFor="longitude" error={err("longitude")} hint="optional">
                <Input id="longitude" type="number" step="any" value={p.longitude ?? ""} onChange={(e) => set("longitude", e.target.value === "" ? null : Number(e.target.value))} />
              </Field>
            </div>
            <Toggle id="locationVerified" label="Show map on the listing" description="Only enable once the coordinates are confirmed as the property's real location." checked={p.locationVerified} onChange={(v) => set("locationVerified", v)} />
          </div>
        </Card>
      </div>

      <aside className="space-y-6 xl:sticky xl:top-6 xl:self-start">
        <Card title="Visibility">
          <div className="space-y-3">
            <Toggle id="published" label="Published" description="Visible on the public website." checked={p.published} onChange={(v) => set("published", v)} />
            <Toggle id="featured" label="Featured" description="Shown on the homepage." checked={p.featured} onChange={(v) => set("featured", v)} />
            <Toggle id="isDemo" label="Demo listing" description="Adds a ‘Demo data’ label. Turn off for real inventory." checked={p.isDemo} onChange={(v) => set("isDemo", v)} />
          </div>
        </Card>
        <div className="flex flex-col gap-2">
          <Button type="submit" size="lg" disabled={pending} data-testid="save-property">
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {isNew ? "Create property" : "Save changes"}
          </Button>
          {!isNew && p.published && (
            <a href={`/en/properties/${initial.slug}`} target="_blank" rel="noreferrer" className="text-center text-sm font-semibold text-gold-dark hover:text-ink">View on website ↗</a>
          )}
          {Object.keys(errors).length > 0 && <p className="text-center text-xs font-medium text-danger">Please fix the highlighted fields.</p>}
        </div>
      </aside>
    </form>
  );
}
