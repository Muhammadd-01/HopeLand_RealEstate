"use client";

import { useEffect, useRef, useState } from "react";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import type { FormErrorKey } from "@/lib/validation/public";

export type SubmitStatus = "idle" | "success" | "error";

/** POSTs a validated form, maps server field errors back onto RHF, never fakes success. */
export function useLeadSubmit<T extends FieldValues>(endpoint: string, dict: Dictionary, setError: UseFormSetError<T>) {
  // Render time is recorded after mount (a fill-time spam check on the server).
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  const honeypot = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [message, setMessage] = useState("");

  async function submit(values: T) {
    setStatus("idle");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, website: honeypot.current?.value ?? "", startedAt: startedAt.current }),
      });
      const json = await res.json().catch(() => ({ ok: false }));
      if (res.ok && json.ok) {
        setStatus("success");
        return true;
      }
      if (res.status === 429) setMessage(dict.forms.rateLimited);
      else if (json.error === "validation" && json.fields) {
        for (const [field, key] of Object.entries(json.fields as Record<string, string>)) {
          setError(field as Path<T>, { message: key });
        }
        setMessage(dict.forms.genericError);
      } else setMessage(dict.forms.genericError);
      setStatus("error");
      return false;
    } catch {
      setMessage(dict.forms.genericError);
      setStatus("error");
      return false;
    }
  }

  const reset = () => {
    startedAt.current = Date.now();
    setStatus("idle");
  };

  const errorText = (key?: string) => (key ? (dict.forms[key as FormErrorKey] ?? dict.forms.required) : undefined);

  return { submit, status, message, reset, honeypot, errorText };
}

export function Honeypot({ inputRef }: { inputRef: React.RefObject<HTMLInputElement | null> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute start-0 top-0 size-px overflow-hidden opacity-0 [clip-path:inset(50%)]">
      <label>
        Website
        <input ref={inputRef} type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}
