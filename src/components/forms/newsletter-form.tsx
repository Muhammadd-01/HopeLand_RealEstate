"use client";

import { useRef, useState } from "react";
import { Loader2, Send } from "lucide-react";
import { useSite } from "@/components/providers/site-provider";
import { newsletterSchema } from "@/lib/validation/public";

type State = { status: "idle" | "loading" | "success" | "exists" | "error"; message?: string };

export function NewsletterForm() {
  const { locale, dict } = useSite();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });
  const honeypot = useRef<HTMLInputElement>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = newsletterSchema.safeParse({ email, locale, website: "" });
    if (!parsed.success) {
      setState({ status: "error", message: dict.forms.invalidEmail });
      return;
    }
    setState({ status: "loading" });
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale, website: honeypot.current?.value ?? "" }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 429) return setState({ status: "error", message: dict.forms.rateLimited });
      if (!res.ok || !json.ok) return setState({ status: "error", message: dict.forms.genericError });
      setState({ status: json.created ? "success" : "exists" });
      setEmail("");
    } catch {
      setState({ status: "error", message: dict.forms.genericError });
    }
  }

  return (
    <form onSubmit={submit} noValidate className="w-full">
      <div className="flex gap-2">
        <label htmlFor="newsletter-email" className="sr-only">{dict.forms.email}</label>
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={dict.footer.newsletterPlaceholder}
          aria-invalid={state.status === "error"}
          aria-describedby="newsletter-status"
          className="h-11 min-w-0 flex-1 rounded-[var(--radius-md)] border border-white/15 bg-white/5 px-3.5 text-sm text-white placeholder:text-white/45 focus:border-gold focus:outline-none"
        />
        <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <button
          type="submit"
          disabled={state.status === "loading"}
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-[var(--radius-md)] bg-gold px-4 text-sm font-semibold text-ink transition-colors hover:bg-gold-dark hover:text-white disabled:opacity-60"
        >
          {state.status === "loading" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4 rtl:-scale-x-100" aria-hidden />}
          <span className="hidden sm:inline">{dict.footer.subscribe}</span>
          <span className="sr-only sm:hidden">{dict.footer.subscribe}</span>
        </button>
      </div>
      <p id="newsletter-status" aria-live="polite" className="mt-2 min-h-5 text-[0.8rem]">
        {state.status === "success" && <span className="text-[#8fd3aa]">{dict.footer.subscribed}</span>}
        {state.status === "exists" && <span className="text-white/70">{dict.footer.alreadySubscribed}</span>}
        {state.status === "error" && <span className="text-[#f2a49d]">{state.message}</span>}
      </p>
    </form>
  );
}
