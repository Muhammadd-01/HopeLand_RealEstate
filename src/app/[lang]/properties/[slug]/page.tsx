import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bath, BedDouble, Car, Check, ChevronRight, Info, MapPin, Maximize, Sofa } from "lucide-react";
import { db } from "@/lib/data";
import { format, tr } from "@/lib/i18n/config";
import { getAmenities, getCategories, getLocations, getSettings, pageContext } from "@/lib/site";
import { buildMetadata, absoluteUrl, JsonLd, listingJsonLd } from "@/lib/seo";
import { formatNumber, formatPrice, priceSuffix } from "@/lib/utils/format";
import { mapsEmbedUrl, whatsappUrl } from "@/lib/utils/links";
import { Gallery } from "@/components/property/gallery";
import { FavouriteButton } from "@/components/property/favourite-button";
import { ShareButton } from "@/components/property/share-button";
import { PropertyCard } from "@/components/property/property-card";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { ViewingForm } from "@/components/forms/viewing-form";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { Reveal } from "@/components/ui/reveal";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/layout/whatsapp-icon";

type Props = PageProps<"/[lang]/properties/[slug]">;

async function load(params: Props["params"]) {
  const { locale, dict } = await pageContext(params);
  const { slug } = await params;
  const property = await db.getPropertyBySlug(slug);
  if (!property) notFound();
  return { locale, dict, property };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, property: p } = await load(params);
  const s = await getSettings();
  return buildMetadata({
    locale,
    path: `/properties/${p.slug}`,
    title: `${tr(p.title, locale)} · ${formatPrice(p.price, locale)}`,
    description: tr(p.summary, locale),
    image: p.images[0]?.url,
    siteName: tr(s.businessName, locale),
  });
}

export default async function PropertyPage({ params }: Props) {
  const { locale, dict, property: p } = await load(params);
  const [settings, categories, locations, amenities] = await Promise.all([getSettings(), getCategories(), getLocations(), getAmenities()]);
  const category = categories.find((c) => c.id === p.categoryId);
  const location = locations.find((l) => l.id === p.locationId);
  const title = tr(p.title, locale);
  const url = absoluteUrl(`/${locale}/properties/${p.slug}`);

  // Similar: same listing type, prefer same category or location.
  const pool = await db.listProperties({ listingType: p.listingType, excludeId: p.id, pageSize: 24 });
  const similar = pool.items
    .map((x) => ({ x, score: (x.categoryId === p.categoryId ? 2 : 0) + (x.locationId === p.locationId ? 1 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((s) => s.x);

  const propertyAmenities = amenities.filter((a) => p.amenityIds.includes(a.id));
  const features = locale === "ar" && p.features.ar.length ? p.features.ar : p.features.en;
  const waMessage = format(dict.whatsapp.property, { title: p.title.en, reference: p.reference, url });

  const facts = [
    p.bedrooms > 0 && { icon: BedDouble, label: dict.common.bedrooms, value: formatNumber(p.bedrooms, locale) },
    { icon: Bath, label: dict.common.bathrooms, value: formatNumber(p.bathrooms, locale) },
    { icon: Maximize, label: dict.common.area, value: `${formatNumber(p.area, locale)} ${dict.common.sqm}` },
    p.parking > 0 && { icon: Car, label: dict.common.parking, value: formatNumber(p.parking, locale) },
    { icon: Sofa, label: dict.common.furnished, value: p.furnished ? dict.common.furnished : dict.common.unfurnished },
  ].filter(Boolean) as { icon: typeof Bath; label: string; value: string }[];

  return (
    <article>
      <div className="container-x pt-6 lg:pt-8">
        <nav aria-label={dict.detail.breadcrumbs} className="mb-5 text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link href={`/${locale}`} className="hover:text-ink">{dict.nav.home}</Link></li>
            <li aria-hidden><ChevronRight className="size-3.5 rtl:rotate-180" /></li>
            <li><Link href={`/${locale}/properties`} className="hover:text-ink">{dict.nav.properties}</Link></li>
            <li aria-hidden><ChevronRight className="size-3.5 rtl:rotate-180" /></li>
            <li aria-current="page" className="truncate text-ink">{title}</li>
          </ol>
        </nav>

        <Gallery images={p.images} title={title} />

        {p.isDemo && settings.showDemoLabels && (
          <div className="mt-5 flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[#e9cf94] bg-[#fffaf0] px-4 py-3 text-sm text-[#7a5a14]" role="note" data-testid="demo-notice">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p>{dict.detail.demoNotice}</p>
          </div>
        )}
      </div>

      <div className="container-x grid gap-10 py-10 lg:grid-cols-[1fr_24rem] lg:gap-14 lg:py-12">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={p.listingType === "rent" ? "ink" : "gold"}>{p.listingType === "rent" ? dict.common.forRent : dict.common.forSale}</Badge>
            {category && <Badge tone="muted">{tr(category.name, locale)}</Badge>}
            <Badge tone={p.availability === "available" ? "success" : "muted"}>{dict.availability[p.availability]}</Badge>
            {p.isDemo && settings.showDemoLabels && <Badge tone="demo">{dict.common.demoListing}</Badge>}
          </div>
          <h1 className="mt-4 text-[2.3rem] leading-[1.08] text-ink sm:text-5xl">{title}</h1>
          <p className="mt-3 flex items-center gap-1.5 text-muted">
            <MapPin className="size-4 text-gold-dark" aria-hidden />
            {tr(p.address, locale)}
            {location && !tr(p.address, locale).includes(tr(location.name, locale)) ? ` · ${tr(location.name, locale)}` : ""}
          </p>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-y border-line py-5">
            <p>
              <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted rtl:tracking-normal">{dict.detail.price}</span>
              <span className="text-3xl font-bold tracking-tight text-ink">{formatPrice(p.price, locale)}</span>
              <span className="ms-1.5 text-muted">{priceSuffix(p, dict.common)}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              <FavouriteButton id={p.id} withLabel />
              <ShareButton title={title} url={url} />
            </div>
          </div>

          <section aria-labelledby="overview" className="mt-10">
            <h2 id="overview" className="text-3xl text-ink">{dict.detail.overview}</h2>
            <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-lg)] border border-line bg-line sm:grid-cols-3">
              {facts.map((f) => (
                <div key={f.label} className="flex items-center gap-3 bg-surface p-4">
                  <f.icon className="size-5 shrink-0 text-gold-dark" strokeWidth={1.5} aria-hidden />
                  <div>
                    <dt className="text-xs text-muted">{f.label}</dt>
                    <dd className="font-semibold text-ink">{f.value}</dd>
                  </div>
                </div>
              ))}
              <div className="flex items-center gap-3 bg-surface p-4">
                <span className="text-xs font-bold text-gold-dark">#</span>
                <div>
                  <dt className="text-xs text-muted">{dict.common.reference}</dt>
                  <dd className="font-semibold text-ink ltr-nums">{p.reference}</dd>
                </div>
              </div>
            </dl>
          </section>

          <section aria-labelledby="description" className="mt-12">
            <h2 id="description" className="text-3xl text-ink">{dict.detail.description}</h2>
            <div className="mt-4 space-y-4 text-[1.03rem] leading-[1.8] text-ink-2">
              {tr(p.description, locale).split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}
            </div>
          </section>

          {features.length > 0 && (
            <section aria-labelledby="features" className="mt-12">
              <h2 id="features" className="text-3xl text-ink">{dict.detail.features}</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-gold-soft"><Check className="size-3 text-gold-dark" strokeWidth={2.5} aria-hidden /></span>
                    <span className="text-ink-2">{f}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {propertyAmenities.length > 0 && (
            <section aria-labelledby="amenities" className="mt-12">
              <h2 id="amenities" className="text-3xl text-ink">{dict.detail.amenities}</h2>
              <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3">
                {propertyAmenities.map((a) => (
                  <li key={a.id} className="flex items-center gap-3 rounded-[var(--radius-md)] border border-line bg-surface px-4 py-3 text-sm text-ink-2">
                    <Icon name={a.icon} className="size-5 shrink-0 text-gold-dark" />
                    {tr(a.name, locale)}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {p.latitude != null && p.longitude != null && (
            <section aria-labelledby="location" className="mt-12">
              <h2 id="location" className="text-3xl text-ink">{dict.detail.location}</h2>
              {!p.locationVerified && <p className="mt-2 text-sm text-muted">{dict.detail.approxLocation}</p>}
              <div className="mt-5 aspect-[16/9] overflow-hidden rounded-[var(--radius-lg)] border border-line bg-sand-2">
                <iframe
                  title={`${dict.detail.location} — ${title}`}
                  src={mapsEmbedUrl(p.latitude, p.longitude, locale, p.locationVerified ? 16 : 13)}
                  className="size-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </section>
          )}

          <section aria-labelledby="viewing" id="schedule-viewing" className="mt-12 rounded-[var(--radius-lg)] border border-line bg-surface p-6 sm:p-8">
            <h2 id="viewing" className="text-3xl text-ink">{dict.detail.scheduleViewing}</h2>
            <p className="mb-6 mt-2 text-muted">{dict.detail.scheduleViewingBody}</p>
            <ViewingForm propertyId={p.id} />
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[var(--radius-lg)] border border-line bg-surface p-6 shadow-[var(--shadow-soft)]" id="enquire">
            <h2 className="text-2xl text-ink">{dict.detail.contactAgent}</h2>
            <p className="mb-5 mt-1.5 text-sm text-muted">{dict.detail.contactAgentBody}</p>
            {settings.whatsapp && (
              <a href={whatsappUrl(settings.whatsapp, waMessage)} target="_blank" rel="noopener noreferrer" className={buttonClass("whatsapp", "lg", "mb-3 w-full")} data-testid="whatsapp-enquiry">
                <WhatsAppIcon className="size-5" />
                {dict.detail.whatsappEnquiry}
              </a>
            )}
            <a href="#schedule-viewing" className={buttonClass("outline", "md", "mb-5 w-full")}>{dict.detail.scheduleViewing}</a>
            <EnquiryForm propertyId={p.id} reference={p.reference} title={title} />
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="border-t border-line bg-surface py-16 lg:py-20" aria-labelledby="similar">
          <div className="container-x">
            <h2 id="similar" className="text-[2rem] text-ink sm:text-[2.5rem]">{dict.detail.similar}</h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((s, i) => (
                <Reveal as="li" key={s.id} delay={i * 0.06}><PropertyCard property={s} /></Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}
      <JsonLd data={listingJsonLd(p, locale, category ? tr(category.name, locale) : "", location ? tr(location.name, locale) : "")} />
    </article>
  );
}
