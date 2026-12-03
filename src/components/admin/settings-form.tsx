"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Save, X } from "lucide-react";
import type { MediaItem, OpeningHours, WebsiteSettings } from "@/lib/data/types";
import { saveSettingsAction } from "@/app/admin/actions";
import { Field, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { LocalizedField } from "./localized-field";
import { AdminImage, ImagePickerDialog, SingleImageField } from "./image-picker";
import { Card, Toggle } from "./ui";
import { useToast } from "./toast";

type Draft = Omit<WebsiteSettings, "updatedAt">;
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const TABS = [
  ["business", "Business & contact"],
  ["hours", "Opening hours"],
  ["social", "Social links"],
  ["homepage", "Homepage"],
  ["branding", "Branding"],
  ["options", "Site options"],
] as const;
type Tab = (typeof TABS)[number][0];

const SOCIAL: [keyof WebsiteSettings["social"], string][] = [
  ["instagram", "Instagram"], ["facebook", "Facebook"], ["x", "X (Twitter)"], ["linkedin", "LinkedIn"],
  ["tiktok", "TikTok"], ["youtube", "YouTube"], ["googleMaps", "Google Maps listing"],
];

export function SettingsForm({ settings, media }: { settings: WebsiteSettings; media: MediaItem[] }) {
  const { updatedAt, ...initial } = settings;
  const [s, setS] = useState<Draft>(initial);
  const [tab, setTab] = useState<Tab>("business");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [gallery, setGallery] = useState(false);
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setS((x) => ({ ...x, [k]: v }));
  const setHours = (day: number, patch: Partial<OpeningHours>) => set("openingHours", s.openingHours.map((h) => (h.day === day ? { ...h, ...patch } : h)));
  const err = (k: string) => errors[k] ?? Object.entries(errors).find(([key]) => key.startsWith(`${k}.`))?.[1];

  function save() {
    start(async () => {
      try {
        const res = await saveSettingsAction(s);
        if (!res.ok) {
          setErrors(res.fields ?? {});
          toast("error", res.error);
          const first = Object.keys(res.fields ?? {})[0] ?? "";
          const owner: Tab = first.startsWith("openingHours") ? "hours" : first.startsWith("social") ? "social" : /^(hero|about|announcement|instagram)/.test(first) ? "homepage" : /^(logo)/.test(first) ? "branding" : "business";
          setTab(owner);
          return;
        }
        setErrors({});
        toast("success", "Settings saved — the website is updated.");
        router.refresh();
      } catch {
        toast("error", "Could not save. Check your connection and try again.");
      }
    });
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }} noValidate data-testid="settings-form">
      <div className="-mx-4 mb-5 overflow-x-auto px-4 scrollbar-none sm:mx-0 sm:px-0">
        <div role="tablist" aria-label="Settings sections" className="inline-flex min-w-full gap-1 rounded-lg border border-line bg-white p-1 sm:min-w-0">
          {TABS.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
              className={cn("whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-semibold transition-colors", tab === id ? "bg-ink text-white" : "text-muted hover:text-ink")}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === "business" && (
        <Card title="Business & contact">
          <div className="space-y-5">
            <LocalizedField id="businessName" label="Business name" required value={s.businessName} error={err("businessName")} onChange={(v) => set("businessName", v)} />
            <LocalizedField id="tagline" label="Tagline" value={s.tagline} onChange={(v) => set("tagline", v)} />
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Phone" htmlFor="phone" error={err("phone")}><Input id="phone" value={s.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
              <Field label="WhatsApp number" htmlFor="whatsapp" error={err("whatsapp")} hint="digits incl. 974"><Input id="whatsapp" inputMode="numeric" value={s.whatsapp} onChange={(e) => set("whatsapp", e.target.value.replace(/\D/g, ""))} /></Field>
              <Field label="Email" htmlFor="email" error={err("email")} hint="leave empty to hide"><Input id="email" type="email" value={s.email} onChange={(e) => set("email", e.target.value)} /></Field>
            </div>
            <LocalizedField id="address" label="Address" required value={s.address} error={err("address")} onChange={(v) => set("address", v)} />
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Plus code" htmlFor="plusCode"><Input id="plusCode" value={s.plusCode} onChange={(e) => set("plusCode", e.target.value)} /></Field>
              <Field label="Map latitude" htmlFor="lat" error={err("latitude")}><Input id="lat" type="number" step="any" value={s.latitude} onChange={(e) => set("latitude", Number(e.target.value))} /></Field>
              <Field label="Map longitude" htmlFor="lng" error={err("longitude")}><Input id="lng" type="number" step="any" value={s.longitude} onChange={(e) => set("longitude", Number(e.target.value))} /></Field>
            </div>
          </div>
        </Card>
      )}

      {tab === "hours" && (
        <Card title="Opening hours" description="Shown on the Contact page and in search-engine data.">
          <ul className="divide-y divide-line">
            {[...s.openingHours].sort((a, b) => a.day - b.day).map((h) => (
              <li key={h.day} className="grid gap-3 py-3 sm:grid-cols-[8rem_1fr] sm:items-center">
                <span className="font-semibold text-ink">{DAYS[h.day]}</span>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-[#101c2c]" checked={h.closed} onChange={(e) => setHours(h.day, { closed: e.target.checked, allDay: false })} />Closed</label>
                  <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-[#101c2c]" checked={h.allDay} disabled={h.closed} onChange={(e) => setHours(h.day, { allDay: e.target.checked })} />Open 24 hours</label>
                  {!h.closed && !h.allDay && (
                    <span className="flex items-center gap-2">
                      <Input aria-label={`${DAYS[h.day]} opens`} type="time" className="!h-9 w-32" value={h.open ?? ""} onChange={(e) => setHours(h.day, { open: e.target.value || null })} />
                      <span className="text-muted">–</span>
                      <Input aria-label={`${DAYS[h.day]} closes`} type="time" className="!h-9 w-32" value={h.close ?? ""} onChange={(e) => setHours(h.day, { close: e.target.value || null })} />
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {tab === "social" && (
        <Card title="Social links" description="Leave a field empty to hide that icon. Use full https:// links.">
          <div className="grid gap-4 sm:grid-cols-2">
            {SOCIAL.map(([key, label]) => (
              <Field key={key} label={label} htmlFor={`social-${key}`} error={err(`social.${key}`)}>
                <Input id={`social-${key}`} type="url" placeholder="https://" value={s.social[key]} onChange={(e) => set("social", { ...s.social, [key]: e.target.value })} />
              </Field>
            ))}
          </div>
        </Card>
      )}

      {tab === "homepage" && (
        <div className="space-y-6">
          <Card title="Announcement bar">
            <div className="space-y-4">
              <Toggle id="announcementEnabled" label="Show announcement bar" checked={s.announcementEnabled} onChange={(v) => set("announcementEnabled", v)} />
              <LocalizedField id="announcement" label="Announcement text" value={s.announcement} onChange={(v) => set("announcement", v)} />
            </div>
          </Card>
          <Card title="Hero">
            <div className="space-y-5">
              <LocalizedField id="heroHeadline" label="Headline" required value={s.heroHeadline} error={err("heroHeadline")} onChange={(v) => set("heroHeadline", v)} />
              <LocalizedField id="heroSubheadline" label="Sub-headline" required multiline rows={2} value={s.heroSubheadline} error={err("heroSubheadline")} onChange={(v) => set("heroSubheadline", v)} />
              <SingleImageField label="Hero image" value={s.heroImageUrl} media={media} aspect="aspect-[21/9]" onChange={(v) => set("heroImageUrl", v)} />
            </div>
          </Card>
          <Card title="About">
            <div className="space-y-5">
              <LocalizedField id="aboutIntro" label="Introduction" required multiline rows={4} value={s.aboutIntro} error={err("aboutIntro")} onChange={(v) => set("aboutIntro", v)} />
              <LocalizedField id="aboutApproach" label="Our approach" required multiline rows={4} value={s.aboutApproach} error={err("aboutApproach")} onChange={(v) => set("aboutApproach", v)} />
            </div>
          </Card>
          <Card title="Instagram gallery" description="Add photos you have posted on Instagram. Until you do, the homepage shows a link to the profile instead." actions={<Button size="sm" variant="outline" onClick={() => setGallery(true)}><ImagePlus className="size-4" />Add</Button>}>
            {s.instagramGallery.length === 0 ? <p className="text-sm text-muted">No gallery images.</p> : (
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {s.instagramGallery.map((u) => (
                  <li key={u} className="relative aspect-square overflow-hidden rounded-md bg-sand">
                    <AdminImage src={u} sizes="120px" />
                    <button type="button" aria-label="Remove image" onClick={() => set("instagramGallery", s.instagramGallery.filter((x) => x !== u))} className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-white/90 text-danger"><X className="size-3.5" /></button>
                  </li>
                ))}
              </ul>
            )}
            <ImagePickerDialog open={gallery} multiple media={media} onClose={() => setGallery(false)} onSelect={(urls) => set("instagramGallery", [...s.instagramGallery, ...urls.filter((u) => !s.instagramGallery.includes(u))].slice(0, 12))} />
          </Card>
        </div>
      )}

      {tab === "branding" && (
        <Card title="Logo" description="Until a logo is uploaded, the site shows a text wordmark. A transparent PNG or SVG-like PNG around 400×120 works best.">
          <div className="max-w-sm"><SingleImageField label="Logo image" value={s.logoUrl} media={media} aspect="aspect-[10/3]" onChange={(v) => set("logoUrl", v)} /></div>
        </Card>
      )}

      {tab === "options" && (
        <Card title="Site options">
          <div className="space-y-4">
            <Toggle id="newsletterEnabled" label="Newsletter sign-up" description="Show the email sign-up form in the footer." checked={s.newsletterEnabled} onChange={(v) => set("newsletterEnabled", v)} />
            <Toggle id="showDemoLabels" label="Demo labels" description="Show ‘Demo listing’ badges on listings marked as demo data. Keep on while sample listings are published." checked={s.showDemoLabels} onChange={(v) => set("showDemoLabels", v)} />
          </div>
        </Card>
      )}

      <div className="sticky bottom-0 z-10 -mx-4 mt-6 flex items-center justify-between gap-3 border-t border-line bg-[#f4f3ef]/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-lg sm:border sm:bg-white sm:px-4">
        <p className="text-xs text-muted">Last saved {new Date(updatedAt).toLocaleString("en-GB", { timeZone: "Asia/Qatar", dateStyle: "medium", timeStyle: "short" })}</p>
        <Button type="submit" disabled={pending} data-testid="save-settings">
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}Save settings
        </Button>
      </div>
    </form>
  );
}
