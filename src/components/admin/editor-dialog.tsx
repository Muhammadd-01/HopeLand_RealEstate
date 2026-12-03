"use client";

import { useEffect } from "react";
import { Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Modal editor: full-screen sheet on phones, centred dialog from `sm` up. */
export function EditorDialog({
  open,
  title,
  onClose,
  onSubmit,
  pending,
  submitLabel = "Save",
  children,
  wide,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  onSubmit: () => void;
  pending?: boolean;
  submitLabel?: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-stretch justify-center bg-ink/50 sm:items-center sm:p-4" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-label={title}
        noValidate
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => { e.preventDefault(); onSubmit(); }}
        className={`flex w-full flex-col bg-white shadow-[var(--shadow-lift)] sm:max-h-[90vh] sm:rounded-lg ${wide ? "sm:max-w-3xl" : "sm:max-w-xl"}`}
      >
        <header className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 className="font-sans text-base font-bold text-ink">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full hover:bg-sand"><X className="size-5" /></button>
        </header>
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">{children}</div>
        <footer className="flex justify-end gap-2 border-t border-line px-5 py-3">
          <Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="submit" size="sm" disabled={pending} data-testid="dialog-save">
            {pending && <Loader2 className="size-4 animate-spin" />}
            {submitLabel}
          </Button>
        </footer>
      </form>
    </div>
  );
}
