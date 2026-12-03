import Link from "next/link";
import { Clock, MapPin, Phone } from "lucide-react";
import { Instagram } from "@/components/layout/instagram-icon";
import type { Category, Locale, WebsiteSettings } from "@/lib/data/types";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { tr } from "@/lib/i18n/config";
import { telUrl, whatsappUrl } from "@/lib/utils/links";
import { Logo } from "@/components/ui/logo";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { WhatsAppIcon } from "./whatsapp-icon";

export function Footer({
  settings,
  categories,
  locale,
  dict,
}: {
  settings: WebsiteSettings;
  categories: Category[];
  locale: Locale;
  dict: Dictionary;
}) {
  const name = tr(settings.businessName, locale);
  const L = (p: string) => `/${locale}${p}`;
  const explore = [
    { href: L(""), label: dict.nav.home },
    { href: L("/properties"), label: dict.nav.properties },
    { href: L("/rent"), label: dict.nav.rent },
    { href: L("/sale"), label: dict.nav.sale },
    { href: L("/about"), label: dict.nav.about },
    { href: L("/services"), label: dict.nav.services },
    { href: L("/contact"), label: dict.nav.contact },
  ];
  const linkCls = "text-white/65 transition-colors hover:text-gold";

  return (
    <footer className="bg-ink text-white">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:py-20">
        <div className="lg:col-span-4">
          <Logo name={name} logoUrl={settings.logoUrl} light />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">{tr(settings.aboutIntro, locale)}</p>
          <p className="mt-4 font-display text-lg italic text-gold rtl:not-italic">“{tr(settings.tagline, locale)}”</p>
          <div className="mt-6 flex gap-2">
            {settings.social.instagram && (
              <a href={settings.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid size-10 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-gold hover:text-gold">
                <Instagram className="size-4" aria-hidden />
              </a>
            )}
            {settings.whatsapp && (
              <a href={whatsappUrl(settings.whatsapp, dict.whatsapp.general)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid size-10 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-gold hover:text-gold">
                <WhatsAppIcon className="size-4" />
              </a>
            )}
            {settings.social.googleMaps && (
              <a href={settings.social.googleMaps} target="_blank" rel="noopener noreferrer" aria-label={dict.footer.findUs} className="grid size-10 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-gold hover:text-gold">
                <MapPin className="size-4" aria-hidden />
              </a>
            )}
          </div>
        </div>

        <nav aria-label={dict.footer.explore} className="lg:col-span-2">
          <h2 className="eyebrow mb-5 !text-gold">{dict.footer.explore}</h2>
          <ul className="space-y-2.5 text-sm">
            {explore.map((l) => (
              <li key={l.href}><Link href={l.href} className={linkCls}>{l.label}</Link></li>
            ))}
          </ul>
        </nav>

        <nav aria-label={dict.footer.categories} className="lg:col-span-2">
          <h2 className="eyebrow mb-5 !text-gold">{dict.footer.categories}</h2>
          <ul className="space-y-2.5 text-sm">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={L(`/properties?category=${c.slug}`)} className={linkCls}>{tr(c.name, locale)}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-2 lg:col-span-4">
          <h2 className="eyebrow mb-5 !text-gold">{dict.footer.contact}</h2>
          <ul className="space-y-3 text-sm text-white/75">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
              <a href={settings.social.googleMaps} target="_blank" rel="noopener noreferrer" className="hover:text-gold">{tr(settings.address, locale)}</a>
            </li>
            {settings.phone && (
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                <a href={telUrl(settings.phone)} className="ltr-nums hover:text-gold">{settings.phone}</a>
              </li>
            )}
            <li className="flex gap-3">
              <Clock className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
              <Link href={L("/contact#hours")} className="hover:text-gold">{dict.contact.hours}</Link>
            </li>
          </ul>
          {settings.newsletterEnabled && (
            <div className="mt-8">
              <h3 className="font-display text-xl text-white">{dict.footer.newsletterTitle}</h3>
              <p className="mb-3 mt-1 text-sm text-white/60">{dict.footer.newsletterBody}</p>
              <NewsletterForm />
            </div>
          )}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {name}. {dict.footer.rights}</p>
          {settings.showDemoLabels && <p>{dict.footer.demoNote} {dict.footer.photoCredit}</p>}
          <div className="flex gap-5">
            <Link href={L("/privacy")} className="hover:text-gold">{dict.footer.privacy}</Link>
            <Link href={L("/terms")} className="hover:text-gold">{dict.footer.terms}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
