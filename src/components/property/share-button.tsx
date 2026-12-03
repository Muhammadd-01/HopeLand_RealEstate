"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { useSite } from "@/components/providers/site-provider";
import { buttonClass } from "@/components/ui/button";

export function ShareButton({ title, url }: { title: string; url: string }) {
  const { dict } = useSite();
  const [copied, setCopied] = useState(false);

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt(dict.common.share, url);
    }
  }

  return (
    <button type="button" onClick={share} className={buttonClass("outline", "md")}>
      {copied ? <Check className="size-4 text-success" aria-hidden /> : <Share2 className="size-4" aria-hidden />}
      <span aria-live="polite">{copied ? dict.common.copied : dict.common.share}</span>
    </button>
  );
}
