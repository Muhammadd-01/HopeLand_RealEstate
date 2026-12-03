"use client";

import { useMemo, useState } from "react";
import { Mail, Phone, Search } from "lucide-react";
import type { Enquiry, ViewingRequest } from "@/lib/data/types";
import { deleteEnquiryAction, deleteViewingAction, updateEnquiryAction, updateViewingAction } from "@/app/admin/actions";
import { formatDate } from "@/lib/utils/format";
import { whatsappUrl } from "@/lib/utils/links";
import { Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/layout/whatsapp-icon";
import { EditorDialog } from "./editor-dialog";
import { DeleteButton, EmptyState, StatusPill } from "./ui";
import { useAdminAction } from "./use-action";

type Lead =
  | ({ type: "enquiry" } & Enquiry)
  | ({ type: "viewing" } & ViewingRequest);

const ENQUIRY_STATUS = [["new", "New"], ["in_progress", "In progress"], ["closed", "Closed"], ["spam", "Spam"]] as const;
const VIEWING_STATUS = [["pending", "Pending"], ["confirmed", "Confirmed"], ["completed", "Completed"], ["cancelled", "Cancelled"]] as const;
const when = (iso: string) => formatDate(iso, "en", { dateStyle: "medium", timeStyle: "short" });

export function LeadsManager({ enquiries, viewings, kind }: { enquiries?: Enquiry[]; viewings?: ViewingRequest[]; kind: "property" | "contact" | "viewing" }) {
  const leads: Lead[] = useMemo(
    () => (kind === "viewing" ? (viewings ?? []).map((v) => ({ type: "viewing" as const, ...v })) : (enquiries ?? []).map((e) => ({ type: "enquiry" as const, ...e }))),
    [enquiries, viewings, kind],
  );
  const statuses = kind === "viewing" ? VIEWING_STATUS : ENQUIRY_STATUS;
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState<Lead | null>(null);
  const [draft, setDraft] = useState({ status: "", notes: "" });
  const { pending, run } = useAdminAction();

  const rows = leads.filter((l) => {
    const term = q.trim().toLowerCase();
    const hay = [l.name, l.email, l.phone, l.message, l.type === "enquiry" ? l.subject : "", l.propertyTitle ?? "", l.propertyReference ?? ""].join(" ").toLowerCase();
    return (!term || hay.includes(term)) && (!status || l.status === status);
  });

  const show = (l: Lead) => { setOpen(l); setDraft({ status: l.status, notes: l.notes }); };
  const save = () => {
    if (!open) return;
    const input = { id: open.id, ...draft };
    run<unknown>(() => (open.type === "viewing" ? updateViewingAction(input) : updateEnquiryAction(input)), "Lead updated.", () => setOpen(null));
  };
  const remove = (l: Lead) => run(() => (l.type === "viewing" ? deleteViewingAction(l.id) : deleteEnquiryAction(l.id)), "Deleted.", () => setOpen(null));
  const label = (s: string) => statuses.find(([v]) => v === s)?.[1] ?? s;

  if (leads.length === 0)
    return <EmptyState title="Nothing here yet" body="Submissions from the website will appear here as soon as they arrive." />;

  return (
    <>
      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_12rem]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input aria-label="Search" placeholder="Search name, email, phone, property…" value={q} onChange={(e) => setQ(e.target.value)} className="!h-10 bg-white pl-9" />
        </div>
        <Select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className="!h-10 bg-white">
          <option value="">All statuses ({leads.length})</option>
          {statuses.map(([v, l]) => <option key={v} value={v}>{l} ({leads.filter((x) => x.status === v).length})</option>)}
        </Select>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-lg border border-line bg-white px-4 py-12 text-center text-sm text-muted">No results for these filters.</p>
      ) : (
        <ul className="overflow-hidden rounded-lg border border-line bg-white" data-testid="lead-list">
          {rows.map((l) => (
            <li key={l.id} className="border-b border-line last:border-0">
              <button type="button" onClick={() => show(l)} className="grid w-full gap-1 px-4 py-3 text-left transition-colors hover:bg-sand/50 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_auto] md:items-center md:gap-4">
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-ink">{l.name}</span>
                  <span className="block truncate text-xs text-muted">{l.email}</span>
                </span>
                <span className="min-w-0 text-sm text-ink-2">
                  {l.type === "viewing" ? (
                    <span className="block truncate"><strong className="font-semibold">{l.preferredDate}</strong> · {l.preferredTime} — {l.propertyTitle}</span>
                  ) : l.kind === "property" ? (
                    <span className="block truncate">Re: {l.propertyTitle ?? "property"} {l.propertyReference && <span className="text-muted">({l.propertyReference})</span>}</span>
                  ) : (
                    <span className="block truncate font-medium">{l.subject || "No subject"}</span>
                  )}
                  <span className="block truncate text-xs text-muted">{l.message || "—"}</span>
                </span>
                <span className="flex items-center gap-3 md:flex-col md:items-end md:gap-1">
                  <StatusPill status={l.status} label={label(l.status)} />
                  <span className="text-[0.7rem] text-muted">{when(l.createdAt)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {open && (
        <EditorDialog wide open title={open.type === "viewing" ? "Viewing request" : open.kind === "property" ? "Property enquiry" : "Customer message"} pending={pending} submitLabel="Save changes" onClose={() => setOpen(null)} onSubmit={save}>
          <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            <div><dt className="text-xs text-muted">Name</dt><dd className="font-semibold text-ink">{open.name}</dd></div>
            <div><dt className="text-xs text-muted">Received</dt><dd className="text-ink">{when(open.createdAt)} · {open.locale === "ar" ? "Arabic site" : "English site"}</dd></div>
            <div><dt className="text-xs text-muted">Email</dt><dd className="break-all"><a className="text-gold-dark hover:text-ink" href={`mailto:${open.email}`}>{open.email}</a></dd></div>
            <div><dt className="text-xs text-muted">Phone</dt><dd>{open.phone ? <a className="ltr-nums text-gold-dark hover:text-ink" href={`tel:${open.phone.replace(/\s/g, "")}`}>{open.phone}</a> : "—"}</dd></div>
            {open.type === "viewing" && <div><dt className="text-xs text-muted">Preferred slot</dt><dd className="font-semibold text-ink">{open.preferredDate} · {open.preferredTime}</dd></div>}
            {(open.type === "viewing" || open.kind === "property") && (
              <div><dt className="text-xs text-muted">Property</dt><dd className="text-ink">{open.propertyTitle} {open.propertyReference && <span className="text-muted">({open.propertyReference})</span>}</dd></div>
            )}
            {open.type === "enquiry" && open.subject && <div className="sm:col-span-2"><dt className="text-xs text-muted">Subject</dt><dd className="text-ink">{open.subject}</dd></div>}
            <div className="sm:col-span-2"><dt className="text-xs text-muted">Message</dt><dd className="whitespace-pre-wrap rounded-md bg-sand px-3 py-2 text-ink">{open.message || "—"}</dd></div>
          </dl>
          <div className="flex flex-wrap gap-2">
            <a href={`mailto:${open.email}`} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line px-3 text-sm font-semibold hover:bg-sand"><Mail className="size-4" />Email</a>
            {open.phone && <a href={`tel:${open.phone.replace(/\s/g, "")}`} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line px-3 text-sm font-semibold hover:bg-sand"><Phone className="size-4" />Call</a>}
            {open.phone && (
              <a href={whatsappUrl(open.phone.replace(/\D/g, ""), `Hello ${open.name}, this is Hopeland Real Estate following up on your request.`)} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#1f8f4e] px-3 text-sm font-semibold text-white hover:bg-[#187540]"><WhatsAppIcon className="size-4" />WhatsApp</a>
            )}
          </div>
          <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-[12rem_1fr]">
            <div>
              <label htmlFor="lead-status" className="mb-1.5 block text-[0.8rem] font-semibold text-ink-2">Status</label>
              <Select id="lead-status" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
                {statuses.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </Select>
            </div>
            <div>
              <label htmlFor="lead-notes" className="mb-1.5 block text-[0.8rem] font-semibold text-ink-2">Internal notes</label>
              <Textarea id="lead-notes" rows={3} className="min-h-24" placeholder="Visible to admins only" value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-between border-t border-line pt-3">
            <DeleteButton pending={pending} label="Delete" confirmText={`Delete this ${open.type === "viewing" ? "viewing request" : "message"} from ${open.name}? This cannot be undone.`} onConfirm={() => remove(open)} />
            {open.type === "enquiry" && open.status !== "spam" && (
              <Button size="sm" variant="ghost" onClick={() => setDraft({ ...draft, status: "spam" })}>Mark as spam</Button>
            )}
          </div>
        </EditorDialog>
      )}
    </>
  );
}
