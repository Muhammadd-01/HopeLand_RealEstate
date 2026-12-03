"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useSite } from "@/components/providers/site-provider";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { enquirySchema, type EnquiryInput } from "@/lib/validation/public";
import { format } from "@/lib/i18n/config";
import { ErrorBanner, SuccessPanel } from "./form-status";
import { Honeypot, useLeadSubmit } from "./use-lead-submit";

/** Property enquiry — the property id is attached automatically; the server resolves ref + title. */
export function EnquiryForm({ propertyId, reference, title }: { propertyId: string; reference: string; title: string }) {
  const { locale, dict } = useSite();
  const { register, handleSubmit, formState, setError, reset } = useForm<EnquiryInput>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      message: format(dict.forms.enquiryDefault, { title, reference }),
      propertyId,
      locale,
    },
  });
  const { errors, isSubmitting } = formState;
  const lead = useLeadSubmit<EnquiryInput>("/api/enquiries", dict, setError);

  if (lead.status === "success")
    return (
      <SuccessPanel
        title={dict.forms.successTitle}
        body={dict.forms.successBody}
        action={<Button variant="outline" size="sm" onClick={() => { reset(); lead.reset(); }}>{dict.forms.sendAnother}</Button>}
      />
    );

  const inv = (n: keyof EnquiryInput) => ({ "aria-invalid": Boolean(errors[n]), "aria-describedby": errors[n] ? `e-${n}-error` : undefined });

  return (
    <form onSubmit={handleSubmit(lead.submit)} noValidate className="relative grid gap-3.5" data-testid="enquiry-form">
      <Honeypot inputRef={lead.honeypot} />
      <input type="hidden" {...register("propertyId")} />
      <p className="rounded-[var(--radius-md)] bg-sand px-3 py-2 text-xs text-muted">
        {dict.common.reference} <span className="ltr-nums font-semibold text-ink">{reference}</span> · {title}
      </p>
      <Field label={dict.forms.name} htmlFor="e-name" error={lead.errorText(errors.name?.message)}>
        <Input id="e-name" autoComplete="name" {...register("name")} {...inv("name")} />
      </Field>
      <Field label={dict.forms.email} htmlFor="e-email" error={lead.errorText(errors.email?.message)}>
        <Input id="e-email" type="email" autoComplete="email" dir="ltr" {...register("email")} {...inv("email")} />
      </Field>
      <Field label={dict.forms.phone} htmlFor="e-phone" error={lead.errorText(errors.phone?.message)}>
        <Input id="e-phone" type="tel" autoComplete="tel" dir="ltr" placeholder="+974" {...register("phone")} {...inv("phone")} />
      </Field>
      <Field label={dict.forms.message} htmlFor="e-message" error={lead.errorText(errors.message?.message)}>
        <Textarea id="e-message" rows={4} {...register("message")} {...inv("message")} />
      </Field>
      {lead.status === "error" && <ErrorBanner>{lead.message}</ErrorBanner>}
      <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
        {isSubmitting && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {isSubmitting ? dict.forms.sending : dict.forms.submitEnquiry}
      </Button>
    </form>
  );
}
