"use client";

import { Loader2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function AdminHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-sans text-2xl font-bold tracking-tight text-ink">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, description, children, className, actions }: { title?: string; description?: string; children: React.ReactNode; className?: string; actions?: React.ReactNode }) {
  return (
    <section className={cn("min-w-0 rounded-lg border border-line bg-white", className)}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
          <div className="min-w-0">
            {title && <h2 className="font-sans text-[0.95rem] font-bold text-ink">{title}</h2>}
            {description && <p className="text-xs text-muted">{description}</p>}
          </div>
          {actions}
        </header>
      )}
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

export function Toggle({ checked, onChange, label, description, id }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string; id: string }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start justify-between gap-4 py-1">
      <span>
        <span className="block text-sm font-semibold text-ink">{label}</span>
        {description && <span className="block text-xs text-muted">{description}</span>}
      </span>
      <span className="relative mt-0.5 shrink-0">
        <input id={id} type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className="block h-6 w-11 rounded-full bg-line transition-colors peer-checked:bg-ink peer-focus-visible:ring-2 peer-focus-visible:ring-gold" />
        <span className="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

const PILL: Record<string, string> = {
  new: "bg-[#e8eefc] text-[#2a4ea3]",
  pending: "bg-[#e8eefc] text-[#2a4ea3]",
  in_progress: "bg-[#fff4dc] text-[#7a5a14]",
  confirmed: "bg-[#fff4dc] text-[#7a5a14]",
  closed: "bg-[#e7f3ec] text-success",
  completed: "bg-[#e7f3ec] text-success",
  spam: "bg-[#fbeceb] text-danger",
  cancelled: "bg-sand-2 text-muted",
  published: "bg-[#e7f3ec] text-success",
  draft: "bg-sand-2 text-muted",
};

export function StatusPill({ status, label }: { status: string; label?: string }) {
  return (
    <span className={cn("inline-flex rounded-full px-2 py-0.5 text-xs font-semibold capitalize", PILL[status] ?? "bg-sand-2 text-muted")}>
      {label ?? status.replace("_", " ")}
    </span>
  );
}

export function DeleteButton({ onConfirm, label = "Delete", confirmText, pending, compact }: { onConfirm: () => void; label?: string; confirmText: string; pending?: boolean; compact?: boolean }) {
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => window.confirm(confirmText) && onConfirm()}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-danger transition-colors hover:bg-[#fbeceb] disabled:opacity-50",
        compact ? "size-8 justify-center" : "h-9 px-3",
      )}
      aria-label={compact ? label : undefined}
      title={label}
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
      {!compact && label}
    </button>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-line bg-white px-6 py-14 text-center">
      <p className="font-semibold text-ink">{title}</p>
      {body && <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export const th = "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted";
export const td = "px-4 py-3 align-middle text-sm text-ink";
