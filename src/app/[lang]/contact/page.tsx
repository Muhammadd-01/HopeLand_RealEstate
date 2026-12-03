import type { Metadata } from "next";
import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { Instagram } from "@/components/layout/instagram-icon";
import { tr } from "@/lib/i18n/config";
import { getSettings, pageContext } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { formatTime } from "@/lib/utils/format";
import { formatWhatsappNumber, mapsDirectionsUrl, mapsEmbedUrl, telUrl, whatsappUrl } from "@/lib/utils/links";
import { PageHeader } from "@/components/ui/page-header";
import { ContactForm } from "@/components/forms/contact-form";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/layout/whatsapp-icon";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { locale, dict } = await pageContext(params);
  const s = await getSettings();
  return buildMetadata({ locale, path: "/contact", title: dict.meta.contact, description: dict.meta.contactDescription, siteName: tr(s.businessName, locale) });
}

export default async function ContactPage({ params, searchParams }: PageProps<"/[lang]/contact">) {
  const { locale, dict } = await pageContext(params);
  const settings = await getSettings();
  const sp = await searchParams;
  const subject = typeof sp.subject === "string" ? sp.subject.slice(0, 200) : "";
  const todayIdx = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(
    new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Asia/Qatar" }).format(new Date()),
  );

  const handle = settings.social.instagram ? "@" + settings.social.instagram.replace(/\/+$/, "").split("/").pop() : "";
  const row = "flex items-start gap-4 border-b border-line py-4 last:border-0";
  const iconWrap = "grid size-10 shrink-0 place-items-center rounded-full bg-gold-soft text-gold-dark";

  return (
    <>
      <PageHeader eyebrow={dict.nav.contact} title={dict.contact.title} subtitle={dict.contact.subtitle} />
      <div className="container-x grid gap-10 py-14 lg:grid-cols-[1fr_1.15fr] lg:gap-14 lg:py-20">
        <div className="space-y-8">
          <section aria-labelledby="details" className="rounded-[var(--radius-lg)] border border-line bg-surface p-6 sm:p-8">
            <h2 id="details" className="text-2xl text-ink">{dict.contact.details}</h2>
            <ul className="mt-3">
              {settings.phone && (
                <li className={row}>
                  <span className={iconWrap}><Phone className="size-4" aria-hidden /></span>
                  <div><p className="text-xs text-muted">{dict.contact.phone}</p><a href={telUrl(settings.phone)} className="ltr-nums font-semibold text-ink hover:text-gold-dark">{settings.phone}</a></div>
                </li>
              )}
              {settings.whatsapp && (
                <li className={row}>
                  <span className={iconWrap}><WhatsAppIcon className="size-4" /></span>
                  <div><p className="text-xs text-muted">{dict.contact.whatsapp}</p><a href={whatsappUrl(settings.whatsapp, dict.whatsapp.general)} target="_blank" rel="noopener noreferrer" className="ltr-nums font-semibold text-ink hover:text-gold-dark">{formatWhatsappNumber(settings.whatsapp)}</a></div>
                </li>
              )}
              {settings.email && (
                <li className={row}>
                  <span className={iconWrap}><Mail className="size-4" aria-hidden /></span>
                  <div><p className="text-xs text-muted">{dict.contact.email}</p><a href={`mailto:${settings.email}`} className="font-semibold text-ink hover:text-gold-dark">{settings.email}</a></div>
                </li>
              )}
              {handle && (
                <li className={row}>
                  <span className={iconWrap}><Instagram className="size-4" aria-hidden /></span>
                  <div><p className="text-xs text-muted">{dict.contact.instagram}</p><a href={settings.social.instagram} target="_blank" rel="noopener noreferrer" className="ltr-nums font-semibold text-ink hover:text-gold-dark">{handle}</a></div>
                </li>
              )}
              <li className={row}>
                <span className={iconWrap}><MapPin className="size-4" aria-hidden /></span>
                <div>
                  <p className="text-xs text-muted">{dict.contact.address}</p>
                  <p className="font-semibold text-ink">{tr(settings.address, locale)}</p>
                  {settings.plusCode && <p className="ltr-nums text-sm text-muted">{settings.plusCode}</p>}
                </div>
              </li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              {settings.whatsapp && <a href={whatsappUrl(settings.whatsapp, dict.whatsapp.general)} target="_blank" rel="noopener noreferrer" className={buttonClass("whatsapp")}><WhatsAppIcon className="size-4" />{dict.common.whatsappUs}</a>}
              {settings.phone && <a href={telUrl(settings.phone)} className={buttonClass("outline")}><Phone className="size-4" aria-hidden />{dict.common.callUs}</a>}
            </div>
          </section>

          <section aria-labelledby="hours-title" id="hours" className="scroll-mt-28 rounded-[var(--radius-lg)] border border-line bg-surface p-6 sm:p-8">
            <h2 id="hours-title" className="flex items-center gap-2 text-2xl text-ink"><Clock className="size-5 text-gold-dark" aria-hidden />{dict.contact.hours}</h2>
            <table className="mt-4 w-full text-sm">
              <tbody>
                {settings.openingHours.map((h) => (
                  <tr key={h.day} className={h.day === todayIdx ? "font-semibold text-ink" : "text-ink-2"}>
                    <th scope="row" className="py-2 text-start font-medium">{dict.contact.days[h.day]}</th>
                    <td className="py-2 text-end ltr-nums">
                      {h.closed ? dict.contact.closed : h.allDay ? dict.contact.allDay : `${formatTime(h.open!, locale)} – ${formatTime(h.close!, locale)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-muted">{dict.contact.hoursSource}</p>
          </section>
        </div>

        <div className="space-y-8">
          <section aria-labelledby="form-title" className="rounded-[var(--radius-lg)] border border-line bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8">
            <h2 id="form-title" className="text-3xl text-ink">{dict.contact.formTitle}</h2>
            <p className="mb-6 mt-1.5 text-muted">{dict.contact.formSubtitle}</p>
            <ContactForm defaultSubject={subject} />
          </section>
          <section className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface">
            <div className="aspect-[16/10] bg-sand-2">
              <iframe title={dict.contact.mapTitle} src={mapsEmbedUrl(settings.latitude, settings.longitude, locale, 16)} className="size-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
            <div className="flex flex-wrap gap-2 p-4">
              <a href={mapsDirectionsUrl(settings.latitude, settings.longitude)} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "sm")}><Navigation className="size-4" aria-hidden />{dict.contact.directions}</a>
              {settings.social.googleMaps && <a href={settings.social.googleMaps} target="_blank" rel="noopener noreferrer" className={buttonClass("outline", "sm")}><MapPin className="size-4" aria-hidden />{dict.footer.findUs}</a>}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
