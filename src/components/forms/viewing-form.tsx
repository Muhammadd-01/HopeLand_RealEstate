"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarCheck, Loader2 } from "lucide-react";
import { useSite } from "@/components/providers/site-provider";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { todayInQatar, viewingSchema, type ViewingInput } from "@/lib/validation/public";
import { ErrorBanner, SuccessPanel } from "./form-status";
import { Honeypot, useLeadSubmit } from "./use-lead-submit";

export function ViewingForm({ propertyId }: { propertyId: string }) {
  const { locale, dict } = useSite();
  const { register, handleSubmit, formState, setError, reset } = useForm<ViewingInput>({
    resolver: zodResolver(viewingSchema),
    defaultValues: { name: "", email: "", phone: "", preferredDate: "", preferredTime: "morning", message: "", propertyId, locale },
  });
  const { errors, isSubmitting } = formState;
  const lead = useLeadSubmit<ViewingInput>("/api/viewings", dict, setError);

  if (lead.status === "success")
    return (
      <SuccessPanel
        title={dict.forms.viewingSuccessTitle}
        body={dict.forms.viewingSuccessBody}
        action={<Button variant="outline" size="sm" onClick={() => { reset(); lead.reset(); }}>{dict.forms.sendAnother}</Button>}
      />
    );

  const inv = (n: keyof ViewingInput) => ({ "aria-invalid": Boolean(errors[n]), "aria-describedby": errors[n] ? `v-${n}-error` : undefined });

  return (
    <form onSubmit={handleSubmit(lead.submit)} noValidate className="relative grid gap-3.5 sm:grid-cols-2" data-testid="viewing-form">
      <Honeypot inputRef={lead.honeypot} />
      <input type="hidden" {...register("propertyId")} />
      <Field label={dict.forms.name} htmlFor="v-name" error={lead.errorText(errors.name?.message)}>
        <Input id="v-name" autoComplete="name" {...register("name")} {...inv("name")} />
      </Field>
      <Field label={dict.forms.phone} htmlFor="v-phone" error={lead.errorText(errors.phone?.message)}>
        <Input id="v-phone" type="tel" autoComplete="tel" dir="ltr" placeholder="+974" {...register("phone")} {...inv("phone")} />
      </Field>
      <Field label={dict.forms.email} htmlFor="v-email" error={lead.errorText(errors.email?.message)} className="sm:col-span-2">
        <Input id="v-email" type="email" autoComplete="email" dir="ltr" {...register("email")} {...inv("email")} />
      </Field>
      <Field label={dict.forms.preferredDate} htmlFor="v-preferredDate" error={lead.errorText(errors.preferredDate?.message)}>
        <Input id="v-preferredDate" type="date" min={todayInQatar()} {...register("preferredDate")} {...inv("preferredDate")} />
      </Field>
      <Field label={dict.forms.preferredTime} htmlFor="v-preferredTime" error={lead.errorText(errors.preferredTime?.message)}>
        <Select id="v-preferredTime" {...register("preferredTime")} {...inv("preferredTime")}>
          <option value="morning">{dict.forms.morning}</option>
          <option value="afternoon">{dict.forms.afternoon}</option>
          <option value="evening">{dict.forms.evening}</option>
        </Select>
      </Field>
      <Field label={dict.forms.message} hint={dict.forms.optional} htmlFor="v-message" error={lead.errorText(errors.message?.message)} className="sm:col-span-2">
        <Textarea id="v-message" rows={3} className="min-h-24" {...register("message")} />
      </Field>
      {lead.status === "error" && <div className="sm:col-span-2"><ErrorBanner>{lead.message}</ErrorBanner></div>}
      <Button type="submit" size="lg" variant="gold" disabled={isSubmitting} className="sm:col-span-2">
        {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <CalendarCheck className="size-4" aria-hidden />}
        {isSubmitting ? dict.forms.sending : dict.forms.submitViewing}
      </Button>
    </form>
  );
}
