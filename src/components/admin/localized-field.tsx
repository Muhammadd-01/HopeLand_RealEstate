"use client";

import type { LocalizedList, LocalizedText } from "@/lib/data/types";
import { Input, Label, Textarea } from "@/components/ui/field";
import { Plus, X } from "lucide-react";

/** Paired English / Arabic inputs. Arabic input is RTL with Arabic font. */
export function LocalizedField({
  id,
  label,
  value,
  onChange,
  multiline,
  rows = 3,
  error,
  required,
}: {
  id: string;
  label: string;
  value: LocalizedText;
  onChange: (v: LocalizedText) => void;
  multiline?: boolean;
  rows?: number;
  error?: string;
  required?: boolean;
}) {
  const Cmp = multiline ? Textarea : Input;
  return (
    <fieldset>
      <legend className="mb-1.5 text-[0.8rem] font-semibold text-ink-2">
        {label} {required && <span className="text-danger">*</span>}
      </legend>
      <div className="grid gap-2 md:grid-cols-2">
        <div>
          <Label htmlFor={`${id}-en`} className="sr-only">{label} (English)</Label>
          <div className="relative">
            <span className="pointer-events-none absolute right-2 top-2 z-10 rounded bg-sand-2 px-1.5 text-[0.65rem] font-bold text-muted">EN</span>
            <Cmp id={`${id}-en`} value={value.en} rows={multiline ? rows : undefined} aria-invalid={Boolean(error)} onChange={(e) => onChange({ ...value, en: e.target.value })} className="pr-10" />
          </div>
        </div>
        <div>
          <Label htmlFor={`${id}-ar`} className="sr-only">{label} (Arabic)</Label>
          <div className="relative">
            <span className="pointer-events-none absolute left-2 top-2 z-10 rounded bg-sand-2 px-1.5 text-[0.65rem] font-bold text-muted">AR</span>
            <Cmp id={`${id}-ar`} dir="rtl" lang="ar" value={value.ar} rows={multiline ? rows : undefined} onChange={(e) => onChange({ ...value, ar: e.target.value })} className="pl-10 font-arabic" style={{ fontFamily: "var(--font-arabic)" }} />
          </div>
        </div>
      </div>
      {error && <p className="mt-1 text-xs font-medium text-danger">{error}</p>}
    </fieldset>
  );
}

/** Editable bilingual list (features, benefits). */
export function LocalizedListField({ id, label, value, onChange }: { id: string; label: string; value: LocalizedList; onChange: (v: LocalizedList) => void }) {
  const rows = Math.max(value.en.length, value.ar.length);
  const set = (lang: "en" | "ar", i: number, v: string) => {
    const next = { en: [...value.en], ar: [...value.ar] };
    while (next[lang].length <= i) next[lang].push("");
    next[lang][i] = v;
    onChange(next);
  };
  const remove = (i: number) => onChange({ en: value.en.filter((_, j) => j !== i), ar: value.ar.filter((_, j) => j !== i) });
  return (
    <fieldset>
      <legend className="mb-1.5 text-[0.8rem] font-semibold text-ink-2">{label}</legend>
      <div className="space-y-2">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
            <Input aria-label={`${label} ${i + 1} (English)`} id={`${id}-${i}-en`} value={value.en[i] ?? ""} onChange={(e) => set("en", i, e.target.value)} />
            <Input aria-label={`${label} ${i + 1} (Arabic)`} id={`${id}-${i}-ar`} dir="rtl" value={value.ar[i] ?? ""} onChange={(e) => set("ar", i, e.target.value)} style={{ fontFamily: "var(--font-arabic)" }} />
            <button type="button" onClick={() => remove(i)} aria-label={`Remove item ${i + 1}`} className="grid size-11 place-items-center rounded-md text-muted hover:bg-sand hover:text-danger">
              <X className="size-4" />
            </button>
          </div>
        ))}
        <button type="button" onClick={() => onChange({ en: [...value.en, ""], ar: [...value.ar, ""] })} className="inline-flex items-center gap-1 text-sm font-semibold text-gold-dark hover:text-ink">
          <Plus className="size-4" /> Add item
        </button>
      </div>
    </fieldset>
  );
}

export const cleanList = (l: LocalizedList): LocalizedList => {
  const pairs = l.en.map((en, i) => [en.trim(), (l.ar[i] ?? "").trim()] as const).filter(([en, ar]) => en || ar);
  return { en: pairs.map(([en]) => en), ar: pairs.map(([, ar]) => ar) };
};
