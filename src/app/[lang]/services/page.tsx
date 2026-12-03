import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Check, Info } from "lucide-react";
import { db } from "@/lib/data";
import { format, tr } from "@/lib/i18n/config";
import { getSettings, pageContext } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { whatsappUrl } from "@/lib/utils/links";
import { PageHeader } from "@/components/ui/page-header";
import { Reveal } from "@/components/ui/reveal";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/layout/whatsapp-icon";
import { cn } from "@/lib/utils/cn";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">): Promise<Metadata> {
  const { locale, dict } = await pageContext(params);
  const s = await getSettings();
  return buildMetadata({ locale, path: "/services", title: dict.meta.services, description: dict.meta.servicesDescription, siteName: tr(s.businessName, locale) });
}

export default async function ServicesPage({ params }: PageProps<"/[lang]/services">) {
  const { locale, dict } = await pageContext(params);
  const [settings, services] = await Promise.all([getSettings(), db.listServices()]);

  return (
    <>
      <PageHeader eyebrow={dict.home.servicesEyebrow} title={dict.services.title} subtitle={dict.services.subtitle} />
      <nav aria-label={dict.services.title} className="sticky top-16 z-30 border-b border-line bg-surface/95 backdrop-blur">
        <ul className="container-x scrollbar-none flex gap-1 overflow-x-auto py-2">
          {services.map((s) => (
            <li key={s.id}>
              <a href={`#${s.slug}`} className="block whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium text-ink-2 hover:bg-sand">{tr(s.title, locale)}</a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="container-x divide-y divide-line">
        {services.map((s, i) => {
          const title = tr(s.title, locale);
          const benefits = locale === "ar" && s.benefits.ar.length ? s.benefits.ar : s.benefits.en;
          return (
            <section key={s.id} id={s.slug} aria-labelledby={`${s.slug}-title`} className="grid scroll-mt-32 items-center gap-10 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24">
              <Reveal className={cn("relative aspect-[4/3] overflow-hidden rounded-[var(--radius-lg)] bg-sand-2", i % 2 === 1 && "lg:order-2")}>
                {s.imageUrl && <Image src={s.imageUrl} alt="" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" unoptimized={s.imageUrl.startsWith("/api/")} />}
              </Reveal>
              <Reveal delay={0.08}>
                <div className="flex items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-full bg-ink text-gold"><Icon name={s.icon} className="size-5" /></span>
                  {!s.verified && settings.showDemoLabels && <Badge tone="demo">{dict.common.unconfirmed}</Badge>}
                </div>
                <h2 id={`${s.slug}-title`} className="mt-5 text-[2rem] leading-tight text-ink sm:text-[2.5rem]">{title}</h2>
                <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-2">{tr(s.description, locale)}</p>
                {benefits.length > 0 && (
                  <>
                    <h3 className="mt-7 font-sans text-sm font-bold uppercase tracking-[0.12em] text-muted rtl:tracking-normal">{dict.services.benefits}</h3>
                    <ul className="mt-3 space-y-2.5">
                      {benefits.map((b) => (
                        <li key={b} className="flex items-start gap-2.5 text-ink-2">
                          <Check className="mt-1 size-4 shrink-0 text-gold-dark" strokeWidth={2.2} aria-hidden />
                          {b}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {!s.verified && settings.showDemoLabels && (
                  <p className="mt-5 flex items-center gap-2 text-xs text-muted"><Info className="size-3.5" aria-hidden />{dict.services.unconfirmedNote}</p>
                )}
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href={`/${locale}/contact?subject=${encodeURIComponent(title)}`} className={buttonClass("primary")}>{dict.services.enquire}</Link>
                  {settings.whatsapp && (
                    <a href={whatsappUrl(settings.whatsapp, format(dict.services.whatsappService, { service: title }))} target="_blank" rel="noopener noreferrer" className={buttonClass("outline")}>
                      <WhatsAppIcon className="size-4 text-[#1f8f4e]" />
                      {dict.nav.whatsapp}
                    </a>
                  )}
                </div>
              </Reveal>
            </section>
          );
        })}
      </div>
    </>
  );
}
