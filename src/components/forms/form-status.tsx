"use client";

import { motion } from "motion/react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export function SuccessPanel({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[var(--radius-lg)] border border-[#cfe6d8] bg-[#f1f8f4] p-6 text-center"
      data-testid="form-success"
    >
      <CheckCircle2 className="mx-auto size-10 text-success" strokeWidth={1.5} aria-hidden />
      <h3 className="mt-3 font-sans text-lg font-bold text-ink">{title}</h3>
      <p className="mt-1 text-sm text-muted">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </motion.div>
  );
}

export function ErrorBanner({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return (
    <div role="alert" className="flex items-start gap-2 rounded-[var(--radius-md)] border border-[#f0cfcb] bg-[#fdf3f2] px-4 py-3 text-sm text-danger">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </div>
  );
}
