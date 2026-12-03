"use client";

import { useState } from "react";
import { ExternalLink, Pencil, Plus, Star } from "lucide-react";
import type { MediaItem, Service, Testimonial } from "@/lib/data/types";
import { deleteServiceAction, deleteTestimonialAction, saveServiceAction, saveTestimonialAction } from "@/app/admin/actions";
import { slugify } from "@/lib/utils/format";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { ICON_NAMES, Icon } from "@/components/ui/icon";
import { LocalizedField, LocalizedListField, cleanList } from "./localized-field";
import { EditorDialog } from "./editor-dialog";
import { SingleImageField } from "./image-picker";
import { DeleteButton, EmptyState, StatusPill, Toggle } from "./ui";
import { useAdminAction } from "./use-action";

const blank = { en: "", ar: "" };

/* ------------------------------- services ------------------------------- */
type ServiceDraft = Omit<Service, "id"> & { id?: string };

export function ServiceManager({ services, media }: { services: Service[]; media: MediaItem[] }) {
  const [edit, setEdit] = useState<ServiceDraft | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const { pending, run } = useAdminAction();
  const open = (s?: Service) => {
    setSlugTouched(Boolean(s));
    setEdit(s ?? { slug: "", icon: "sparkles", title: { ...blank }, summary: { ...blank }, description: { ...blank }, benefits: { en: [], ar: [] }, imageUrl: "", verified: false, published: false, sortOrder: services.length + 1 });
  };

  return (
    <>
      <div className="mb-4 flex justify-end"><Button size="sm" onClick={() => open()}><Plus className="size-4" />Add service</Button></div>
      {services.length === 0 ? <EmptyState title="No services yet" /> : (
        <ul className="space-y-3">
          {services.map((s) => (
            <li key={s.id} className="flex flex-col gap-3 rounded-lg border border-line bg-white p-4 sm:flex-row sm:items-center">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold-soft text-gold-dark"><Icon name={s.icon} className="size-5" /></span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{s.title.en} <span className="font-normal text-muted" dir="rtl">· {s.title.ar}</span></p>
                <p className="line-clamp-2 text-sm text-muted">{s.summary.en}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill status={s.published ? "published" : "draft"} label={s.published ? "Published" : "Hidden"} />
                <StatusPill status={s.verified ? "closed" : "in_progress"} label={s.verified ? "Verified" : "Pending confirmation"} />
                <button type="button" onClick={() => open(s)} aria-label={`Edit ${s.title.en}`} className="grid size-8 place-items-center rounded-md text-muted hover:bg-sand hover:text-ink"><Pencil className="size-4" /></button>
                <DeleteButton compact pending={pending} label={`Delete ${s.title.en}`} confirmText={`Delete “${s.title.en}”?`} onConfirm={() => run(() => deleteServiceAction(s.id), "Service deleted.")} />
              </div>
            </li>
          ))}
        </ul>
      )}
      {edit && (
        <EditorDialog wide open title={edit.id ? "Edit service" : "Add service"} pending={pending} onClose={() => setEdit(null)}
          onSubmit={() => run(() => saveServiceAction({ ...edit, benefits: cleanList(edit.benefits) }), "Service saved.", () => setEdit(null))}>
          <LocalizedField id="svc-title" label="Title" required value={edit.title} onChange={(v) => setEdit({ ...edit, title: v, slug: slugTouched ? edit.slug : slugify(v.en) })} />
          <LocalizedField id="svc-summary" label="Summary" required multiline rows={2} value={edit.summary} onChange={(v) => setEdit({ ...edit, summary: v })} />
          <LocalizedField id="svc-desc" label="Description" required multiline rows={5} value={edit.description} onChange={(v) => setEdit({ ...edit, description: v })} />
          <LocalizedListField id="svc-benefits" label="Benefits" value={edit.benefits} onChange={(v) => setEdit({ ...edit, benefits: v })} />
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Slug" htmlFor="svc-slug"><Input id="svc-slug" value={edit.slug} onChange={(e) => { setSlugTouched(true); setEdit({ ...edit, slug: slugify(e.target.value) }); }} /></Field>
            <Field label="Icon" htmlFor="svc-icon">
              <Select id="svc-icon" value={edit.icon} onChange={(e) => setEdit({ ...edit, icon: e.target.value })}>{ICON_NAMES.map((n) => <option key={n}>{n}</option>)}</Select>
            </Field>
            <Field label="Sort order" htmlFor="svc-sort"><Input id="svc-sort" type="number" min={0} value={edit.sortOrder} onChange={(e) => setEdit({ ...edit, sortOrder: Number(e.target.value) })} /></Field>
          </div>
          <SingleImageField label="Image (optional)" value={edit.imageUrl} media={media} onChange={(v) => setEdit({ ...edit, imageUrl: v })} />
          <Toggle id="svc-published" label="Published" description="Show on the Services page and homepage." checked={edit.published} onChange={(v) => setEdit({ ...edit, published: v })} />
          <Toggle id="svc-verified" label="Confirmed by Hopeland" description="Leave off until the business confirms it offers this service — the site then shows ‘Pending confirmation’." checked={edit.verified} onChange={(v) => setEdit({ ...edit, verified: v })} />
        </EditorDialog>
      )}
    </>
  );
}

/* ----------------------------- testimonials ----------------------------- */
type TestimonialDraft = Omit<Testimonial, "id" | "createdAt"> & { id?: string };

export function TestimonialManager({ testimonials }: { testimonials: Testimonial[] }) {
  const [edit, setEdit] = useState<TestimonialDraft | null>(null);
  const { pending, run } = useAdminAction();
  const open = (t?: Testimonial) => {
    if (t) { const { createdAt: _c, ...rest } = t; void _c; setEdit(rest); return; }
    setEdit({ authorName: "", authorMeta: "", text: "", rating: 5, reviewDate: null, dateApproximate: false, source: "client", sourceUrl: "", ownerReply: "", approved: false, sortOrder: testimonials.length + 1 });
  };

  return (
    <>
      <p className="mb-4 rounded-lg border border-line bg-white px-4 py-3 text-sm text-muted">
        Only add <strong className="text-ink">genuine</strong> reviews with the reviewer’s permission. Google reviews should be copied exactly and link back to the source.
      </p>
      <div className="mb-4 flex justify-end"><Button size="sm" onClick={() => open()}><Plus className="size-4" />Add testimonial</Button></div>
      {testimonials.length === 0 ? <EmptyState title="No testimonials" body="The homepage hides the reviews section until one is approved." /> : (
        <ul className="grid gap-4 md:grid-cols-2">
          {testimonials.map((t) => (
            <li key={t.id} className="flex flex-col rounded-lg border border-line bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{t.authorName}</p>
                  <p className="text-xs text-muted">{t.source === "google" ? "Google review" : "Client"}{t.authorMeta && ` · ${t.authorMeta}`}{t.reviewDate && ` · ${t.dateApproximate ? "~" : ""}${t.reviewDate.slice(0, 7)}`}</p>
                </div>
                <span className="flex shrink-0 text-gold" aria-label={`${t.rating} of 5 stars`}>{Array.from({ length: t.rating }, (_, i) => <Star key={i} className="size-3.5 fill-current" />)}</span>
              </div>
              <p className="mt-2 line-clamp-4 flex-1 text-sm text-ink-2">“{t.text}”</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <StatusPill status={t.approved ? "published" : "draft"} label={t.approved ? "Shown on site" : "Hidden"} />
                {t.sourceUrl && <a href={t.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-gold-dark">Source <ExternalLink className="size-3" /></a>}
                <span className="ml-auto flex items-center gap-1">
                  <button type="button" onClick={() => open(t)} aria-label={`Edit review by ${t.authorName}`} className="grid size-8 place-items-center rounded-md text-muted hover:bg-sand hover:text-ink"><Pencil className="size-4" /></button>
                  <DeleteButton compact pending={pending} label={`Delete review by ${t.authorName}`} confirmText={`Delete the review by ${t.authorName}?`} onConfirm={() => run(() => deleteTestimonialAction(t.id), "Testimonial deleted.")} />
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
      {edit && (
        <EditorDialog wide open title={edit.id ? "Edit testimonial" : "Add testimonial"} pending={pending} onClose={() => setEdit(null)} onSubmit={() => run(() => saveTestimonialAction(edit), "Testimonial saved.", () => setEdit(null))}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Reviewer name" htmlFor="t-name"><Input id="t-name" value={edit.authorName} onChange={(e) => setEdit({ ...edit, authorName: e.target.value })} /></Field>
            <Field label="Detail" htmlFor="t-meta" hint="optional, e.g. Tenant"><Input id="t-meta" value={edit.authorMeta} onChange={(e) => setEdit({ ...edit, authorMeta: e.target.value })} /></Field>
          </div>
          <Field label="Review text" htmlFor="t-text"><Textarea id="t-text" rows={4} value={edit.text} onChange={(e) => setEdit({ ...edit, text: e.target.value })} /></Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Rating" htmlFor="t-rating">
              <Select id="t-rating" value={edit.rating} onChange={(e) => setEdit({ ...edit, rating: Number(e.target.value) })}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>)}</Select>
            </Field>
            <Field label="Source" htmlFor="t-source">
              <Select id="t-source" value={edit.source} onChange={(e) => setEdit({ ...edit, source: e.target.value as Testimonial["source"] })}><option value="client">Client (direct)</option><option value="google">Google review</option></Select>
            </Field>
            <Field label="Review date" htmlFor="t-date" hint="optional"><Input id="t-date" type="date" value={edit.reviewDate ?? ""} onChange={(e) => setEdit({ ...edit, reviewDate: e.target.value || null })} /></Field>
          </div>
          <Field label="Source link" htmlFor="t-url" hint="https://, optional"><Input id="t-url" type="url" value={edit.sourceUrl} onChange={(e) => setEdit({ ...edit, sourceUrl: e.target.value })} /></Field>
          <Field label="Owner reply" htmlFor="t-reply" hint="optional"><Textarea id="t-reply" rows={2} className="min-h-20" value={edit.ownerReply} onChange={(e) => setEdit({ ...edit, ownerReply: e.target.value })} /></Field>
          <Toggle id="t-approx" label="Date is approximate" description="e.g. Google shows ‘6 months ago’." checked={edit.dateApproximate} onChange={(v) => setEdit({ ...edit, dateApproximate: v })} />
          <Toggle id="t-approved" label="Show on website" checked={edit.approved} onChange={(v) => setEdit({ ...edit, approved: v })} />
        </EditorDialog>
      )}
    </>
  );
}
