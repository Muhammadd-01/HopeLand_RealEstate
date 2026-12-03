"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import { useSite } from "@/components/providers/site-provider";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { contactSchema, type ContactInput } from "@/lib/validation/public";
import { ErrorBanner, SuccessPanel } from "./form-status";
import { Honeypot, useLeadSubmit } from "./use-lead-submit";

export function ContactForm({ defaultSubject = "" }: { defaultSubject?: string }) {
  const { locale, dict } = useSite();
  const form = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", phone: "", subject: defaultSubject, message: "", locale },
  });
  const { register, handleSubmit, formState, setError, reset: resetForm } = form;
  const { errors, isSubmitting } = formState;
  const lead = useLeadSubmit<ContactInput>("/api/contact", dict, setError);

  if (lead.status === "success")
    return (
      <SuccessPanel
        title={dict.forms.successTitle}
        body={dict.forms.successBody}
        action={
          <Button variant="outline" size="sm" onClick={() => { resetForm(); lead.reset(); }}>
            {dict.forms.sendAnother}
          </Button>
        }
      />
    );

  const aria = (name: keyof ContactInput) => ({
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `c-${name}-error` : undefined,
  });

  return (
    <form onSubmit={handleSubmit(lead.submit)} noValidate className="relative grid gap-4 sm:grid-cols-2" data-testid="contact-form">
      <Honeypot inputRef={lead.honeypot} />
      <Field label={dict.forms.name} htmlFor="c-name" error={lead.errorText(errors.name?.message)}>
        <Input id="c-name" autoComplete="name" {...register("name")} {...aria("name")} />
      </Field>
      <Field label={dict.forms.email} htmlFor="c-email" error={lead.errorText(errors.email?.message)}>
        <Input id="c-email" type="email" autoComplete="email" dir="ltr" {...register("email")} {...aria("email")} />
      </Field>
      <Field label={dict.forms.phone} htmlFor="c-phone" error={lead.errorText(errors.phone?.message)}>
        <Input id="c-phone" type="tel" autoComplete="tel" dir="ltr" placeholder="+974" {...register("phone")} {...aria("phone")} />
      </Field>
      <Field label={dict.forms.subject} htmlFor="c-subject" error={lead.errorText(errors.subject?.message)}>
        <Input id="c-subject" {...register("subject")} {...aria("subject")} />
      </Field>
      <Field label={dict.forms.message} htmlFor="c-message" error={lead.errorText(errors.message?.message)} className="sm:col-span-2">
        <Textarea id="c-message" rows={5} {...register("message")} {...aria("message")} />
      </Field>
      <div className="sm:col-span-2">
        {lead.status === "error" && <ErrorBanner>{lead.message}</ErrorBanner>}
      </div>
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">{dict.forms.privacyNote}</p>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4 rtl:-scale-x-100" aria-hidden />}
          {isSubmitting ? dict.forms.sending : dict.forms.submit}
        </Button>
      </div>
    </form>
  );
}
