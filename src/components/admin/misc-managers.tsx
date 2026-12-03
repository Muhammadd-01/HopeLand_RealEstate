"use client";

import { useRef, useState } from "react";
import { Copy, Download, Loader2, Upload } from "lucide-react";
import type { MediaItem, NewsletterSubscriber } from "@/lib/data/types";
import { deleteMediaAction, deleteSubscriberAction } from "@/app/admin/actions";
import { formatDate } from "@/lib/utils/format";
import { Button } from "@/components/ui/button";
import { AdminImage } from "./image-picker";
import { DeleteButton, EmptyState, td, th } from "./ui";
import { useAdminAction } from "./use-action";
import { useToast } from "./toast";
import { useRouter } from "next/navigation";

/* ------------------------------ subscribers ------------------------------ */
export function SubscriberManager({ subscribers }: { subscribers: NewsletterSubscriber[] }) {
  const { pending, run } = useAdminAction();
  const exportCsv = () => {
    const csv = ["email,language,subscribed_at", ...subscribers.map((s) => `${s.email},${s.locale},${s.createdAt}`)].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `hopeland-subscribers-${new Date().toISOString().slice(0, 10)}.csv` });
    a.click();
    URL.revokeObjectURL(url);
  };
  if (subscribers.length === 0) return <EmptyState title="No subscribers yet" body="Sign-ups from the footer newsletter form appear here." />;
  return (
    <div className="rounded-lg border border-line bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <p className="text-sm text-muted">{subscribers.length} subscriber{subscribers.length === 1 ? "" : "s"}</p>
        <Button size="sm" variant="outline" onClick={exportCsv}><Download className="size-4" />Export CSV</Button>
      </div>
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[28rem]">
          <thead className="border-b border-line bg-sand/60"><tr><th className={th}>Email</th><th className={th}>Language</th><th className={th}>Subscribed</th><th className={th}><span className="sr-only">Actions</span></th></tr></thead>
          <tbody className="divide-y divide-line">
            {subscribers.map((s) => (
              <tr key={s.id}>
                <td className={`${td} break-all`}>{s.email}</td>
                <td className={td}>{s.locale === "ar" ? "Arabic" : "English"}</td>
                <td className={`${td} whitespace-nowrap`}>{formatDate(s.createdAt, "en")}</td>
                <td className={`${td} text-right`}><DeleteButton compact pending={pending} label={`Remove ${s.email}`} confirmText={`Remove ${s.email} from the list?`} onConfirm={() => run(() => deleteSubscriberAction(s.id), "Subscriber removed.")} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* --------------------------------- media --------------------------------- */
const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export function MediaManager({ media }: { media: MediaItem[] }) {
  const { pending, run } = useAdminAction();
  const toast = useToast();
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    const body = new FormData();
    Array.from(files).forEach((f) => body.append("files", f));
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const json = (await res.json()) as { uploaded?: MediaItem[]; errors?: string[]; error?: string };
      if (json.uploaded?.length) toast("success", `Uploaded ${json.uploaded.length} file(s).`);
      json.errors?.forEach((e) => toast("error", e));
      if (json.error) toast("error", json.error);
      router.refresh();
    } catch {
      toast("error", "Upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const copy = async (url: string) => {
    const full = url.startsWith("/") ? `${window.location.origin}${url}` : url;
    try { await navigator.clipboard.writeText(full); toast("success", "Link copied."); } catch { toast("error", "Couldn't copy — select the link manually."); }
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-white px-4 py-3">
        <p className="text-sm text-muted">JPEG, PNG, WebP or AVIF, up to 8 MB each.</p>
        <input ref={fileRef} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => upload(e.target.files)} />
        <Button size="sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
          {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}Upload images
        </Button>
      </div>
      {media.length === 0 ? (
        <EmptyState title="No uploads yet" body="Demo listings use stock photography hosted on Unsplash. Images you upload are stored here." />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {media.map((m) => (
            <li key={m.id} className="overflow-hidden rounded-lg border border-line bg-white">
              <div className="relative aspect-square bg-sand"><AdminImage src={m.url} alt={m.name} sizes="(min-width:1280px) 20vw, (min-width:640px) 33vw, 50vw" /></div>
              <div className="p-2.5">
                <p className="truncate text-xs font-semibold text-ink" title={m.name}>{m.name}</p>
                <p className="text-[0.7rem] text-muted">{kb(m.size)} · {formatDate(m.createdAt, "en")}</p>
                <div className="mt-1.5 flex items-center justify-between">
                  <button type="button" onClick={() => copy(m.url)} className="inline-flex items-center gap-1 text-xs font-semibold text-gold-dark hover:text-ink"><Copy className="size-3.5" />Copy link</button>
                  <DeleteButton compact pending={pending} label={`Delete ${m.name}`} confirmText={`Delete ${m.name}? Listings or pages using it will show a missing image.`} onConfirm={() => run(() => deleteMediaAction(m.id), "Image deleted.")} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
