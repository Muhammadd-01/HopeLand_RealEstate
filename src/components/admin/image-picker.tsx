"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Check, ImagePlus, Link2, Loader2, Upload, X } from "lucide-react";
import type { MediaItem } from "@/lib/data/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { cn } from "@/lib/utils/cn";
import { useToast } from "./toast";
import { isAllowedImageUrl } from "@/lib/validation/admin";

const isLocalUpload = (src: string) => src.startsWith("/api/");

export function AdminImage({ src, alt = "", className, sizes = "200px" }: { src: string; alt?: string; className?: string; sizes?: string }) {
  return <Image src={src} alt={alt} fill sizes={sizes} className={cn("object-cover", className)} unoptimized={isLocalUpload(src)} />;
}

/** Upload, pick from the media library, or paste an https URL. */
export function ImagePickerDialog({
  open,
  onClose,
  onSelect,
  media: initialMedia,
  multiple,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (urls: string[]) => void;
  media: MediaItem[];
  multiple?: boolean;
}) {
  const [media, setMedia] = useState(initialMedia);
  const [selected, setSelected] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [url, setUrl] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  if (!open) return null;

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    const body = new FormData();
    Array.from(files).forEach((f) => body.append("files", f));
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const json = (await res.json()) as { uploaded?: MediaItem[]; errors?: string[]; error?: string };
      if (json.uploaded?.length) {
        setMedia((m) => [...json.uploaded!, ...m]);
        setSelected((s) => (multiple ? [...json.uploaded!.map((u) => u.url), ...s] : [json.uploaded![0].url]));
        toast("success", `Uploaded ${json.uploaded.length} image${json.uploaded.length > 1 ? "s" : ""}.`);
      }
      json.errors?.forEach((e) => toast("error", e));
      if (json.error) toast("error", json.error);
    } catch {
      toast("error", "Upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const toggle = (u: string) =>
    setSelected((s) => (s.includes(u) ? s.filter((x) => x !== u) : multiple ? [...s, u] : [u]));

  const confirm = () => {
    onSelect(selected);
    setSelected([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-ink/50 p-4" role="dialog" aria-modal="true" aria-label="Choose images" onClick={onClose}>
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg bg-white shadow-[var(--shadow-lift)]" onClick={(e) => e.stopPropagation()}>
        <header className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 className="font-sans text-base font-bold text-ink">{multiple ? "Choose images" : "Choose an image"}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full hover:bg-sand">
            <X className="size-5" />
          </button>
        </header>
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple={multiple} className="hidden" onChange={(e) => upload(e.target.files)} data-testid="upload-input" />
          <Button size="sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
            {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
            Upload from device
          </Button>
          <span className="text-xs text-muted">JPEG, PNG, WebP or AVIF · max 8 MB</span>
          <form
            className="ml-auto flex w-full gap-2 sm:w-auto"
            onSubmit={(e) => {
              e.preventDefault();
              if (!url || !isAllowedImageUrl(url)) return toast("error", "Only images.unsplash.com or Supabase Storage URLs are allowed — or upload the file.");
              setSelected((s) => (multiple ? [...s, url] : [url]));
              setUrl("");
            }}
          >
            <Input aria-label="Image URL" placeholder="https://…" value={url} onChange={(e) => setUrl(e.target.value)} className="!h-9 sm:w-64" />
            <Button size="sm" variant="outline" type="submit"><Link2 className="size-4" />Add URL</Button>
          </form>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {selected.filter((s) => !media.some((m) => m.url === s)).length > 0 && (
            <p className="mb-3 text-xs text-muted">{selected.filter((s) => !media.some((m) => m.url === s)).length} external URL(s) selected.</p>
          )}
          {media.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted">The media library is empty. Upload images to get started.</p>
          ) : (
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {media.map((m) => {
                const on = selected.includes(m.url);
                return (
                  <li key={m.id}>
                    <button type="button" onClick={() => toggle(m.url)} aria-pressed={on} className={cn("relative block aspect-square w-full overflow-hidden rounded-md ring-offset-2 transition", on ? "ring-2 ring-gold" : "hover:opacity-90")}>
                      <AdminImage src={m.url} alt={m.name} />
                      {on && <span className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-gold text-ink"><Check className="size-4" /></span>}
                    </button>
                    <p className="mt-1 truncate text-[0.7rem] text-muted">{m.name}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <footer className="flex items-center justify-between border-t border-line px-5 py-3">
          <span className="text-sm text-muted">{selected.length} selected</span>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
            <Button size="sm" onClick={confirm} disabled={!selected.length} data-testid="picker-confirm">Use selected</Button>
          </div>
        </footer>
      </div>
    </div>
  );
}

export function SingleImageField({ label, value, onChange, media, aspect = "aspect-[16/9]" }: { label: string; value: string; onChange: (v: string) => void; media: MediaItem[]; aspect?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <p className="mb-1.5 text-[0.8rem] font-semibold text-ink-2">{label}</p>
      <div className={cn("relative overflow-hidden rounded-md border border-line bg-sand", aspect)}>
        {value ? <AdminImage src={value} sizes="400px" /> : <div className="grid size-full place-items-center text-muted"><ImagePlus className="size-6" /></div>}
      </div>
      <div className="mt-2 flex gap-2">
        <Button size="sm" variant="outline" onClick={() => setOpen(true)}>{value ? "Change" : "Choose image"}</Button>
        {value && <Button size="sm" variant="ghost" onClick={() => onChange("")}>Remove</Button>}
      </div>
      <ImagePickerDialog open={open} onClose={() => setOpen(false)} media={media} onSelect={(u) => u[0] && onChange(u[0])} />
    </div>
  );
}
