"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";
import { useSite } from "@/components/providers/site-provider";

export function SearchDialog() {
  const { locale, dict } = useSite();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.removeEventListener("keydown", onKey);
      cancelAnimationFrame(id);
      trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={dict.nav.search}
        aria-haspopup="dialog"
        className="grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-ink/5"
      >
        <Search className="size-[1.15rem]" strokeWidth={1.8} aria-hidden />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[70] bg-ink/55 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={dict.nav.search}
              className="mx-auto mt-24 w-[calc(100%-2rem)] max-w-2xl rounded-[var(--radius-lg)] bg-surface p-3 shadow-[var(--shadow-lift)]"
              initial={{ y: -12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <form
                role="search"
                className="flex items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = value.trim();
                  setOpen(false);
                  router.push(`/${locale}/properties${q ? `?q=${encodeURIComponent(q)}` : ""}`);
                }}
              >
                <Search aria-hidden className="ms-2 size-5 shrink-0 text-muted" />
                <label htmlFor="global-search" className="sr-only">{dict.search.keyword}</label>
                <input
                  id="global-search"
                  ref={inputRef}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder={dict.search.keywordPlaceholder}
                  className="h-12 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted/70"
                />
                <button type="submit" className="h-10 rounded-[var(--radius-md)] bg-ink px-4 text-sm font-semibold text-white hover:bg-ink-2">
                  {dict.search.submit}
                </button>
                <button type="button" onClick={() => setOpen(false)} aria-label={dict.nav.close} className="grid size-10 place-items-center rounded-full text-muted hover:bg-ink/5">
                  <X className="size-5" aria-hidden />
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
