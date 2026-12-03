import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Quote, Star } from "lucide-react";
import { Instagram } from "@/components/layout/instagram-icon";
import type { Locale, Location, Property, Service, Testimonial, WebsiteSettings } from "@/lib/data/types";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { format, tr } from "@/lib/i18n/config";
import { formatMonthYear, formatNumber } from "@/lib/utils/format";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { PropertyCard } from "@/components/property/property-card";

type Base = { locale: Locale; dict: Dictionary };

export function FeaturedProperties({ properties, locale, dict }: Base & { properties: Property[] }) {
  if (!properties.length) return null;
  return (
    <section className="container-x pb-20 pt-20 lg:pb-28 lg:pt-24" aria-labelledby="featured-title">
      <Reveal>
        <SectionHeading
          eyebrow={dict.home.featuredEyebrow}
          title={dict.home.featuredTitle}
          subtitle={dict.home.featuredSubtitle}
          action={
            <Link href={`/${locale}/properties`} className={buttonClass("outline")}>
              {dict.home.viewAll}
              <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
            </Link>
          }
        />
      </Reveal>
      <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {properties.map((p, i) => (
          <Reveal as="li" key={p.id} delay={(i % 3) * 0.08}>
            <PropertyCard property={p} />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

export function AboutPreview({ settings, locale, dict, image }: Base & { settings: WebsiteSettings; image: string }) {
  return (
    <section className="bg-surface py-20 lg:py-28" aria-labelledby="about-preview-title">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-lg)] sm:aspect-[5/4] lg:aspect-[4/5]">
            <Image src={image} alt="" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
          </div>
          <div className="absolute -bottom-6 end-4 max-w-[17rem] rounded-[var(--radius-lg)] bg-ink p-6 text-white shadow-[var(--shadow-lift)] sm:end-[-1.5rem]">
            <Quote className="size-6 text-gold rtl:-scale-x-100" aria-hidden />
            <p className="mt-2 font-display text-xl leading-snug">{tr(settings.tagline, locale)}</p>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="eyebrow">{dict.home.aboutEyebrow}</p>
          <h2 id="about-preview-title" className="mt-3 text-[2rem] leading-[1.1] text-ink sm:text-[2.6rem]">{dict.home.aboutTitle}</h2>
          <p className="mt-6 text-[1.05rem] leading-relaxed text-ink-2">{tr(settings.aboutIntro, locale)}</p>
          <p className="mt-4 leading-relaxed text-muted">{tr(settings.aboutApproach, locale)}</p>
          <Link href={`/${locale}/about`} className={buttonClass("primary", "md", "mt-8")}>
            {dict.home.aboutCta}
            <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export function ServicesSection({ services, locale, dict, showDemo }: Base & { services: Service[]; showDemo: boolean }) {
  if (!services.length) return null;
  return (
    <section className="container-x py-20 lg:py-28" aria-labelledby="services-title">
      <Reveal>
        <SectionHeading
          eyebrow={dict.home.servicesEyebrow}
          title={dict.home.servicesTitle}
          subtitle={dict.home.servicesSubtitle}
          action={<Link href={`/${locale}/services`} className={buttonClass("outline")}>{dict.home.servicesCta}<ArrowRight className="size-4 rtl:rotate-180" aria-hidden /></Link>}
        />
      </Reveal>
      <ul className="mt-12 grid gap-px overflow-hidden rounded-[var(--radius-lg)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s, i) => (
          <Reveal as="li" key={s.id} delay={(i % 3) * 0.06} className="bg-surface">
            <Link href={`/${locale}/services#${s.slug}`} className="group flex h-full flex-col p-7 transition-colors hover:bg-sand lg:p-8">
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-12 place-items-center rounded-full bg-gold-soft text-gold-dark transition-colors group-hover:bg-ink group-hover:text-gold">
                  <Icon name={s.icon} className="size-5" />
                </span>
                {!s.verified && showDemo && <Badge tone="demo">{dict.common.unconfirmed}</Badge>}
              </div>
              <h3 className="mt-6 text-2xl text-ink">{tr(s.title, locale)}</h3>
              <p className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-muted">{tr(s.summary, locale)}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-gold-dark">
                {dict.common.readMore}
                <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100" aria-hidden />
              </span>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

export function WhyChooseUs({ dict }: Base) {
  const nums = ["01", "02", "03", "04"];
  return (
    <section className="relative overflow-hidden bg-ink py-20 text-white lg:py-28" aria-labelledby="why-title">
      <div aria-hidden className="pointer-events-none absolute -end-40 -top-40 size-[32rem] rounded-full border border-white/5" />
      <div aria-hidden className="pointer-events-none absolute -end-20 -top-20 size-[24rem] rounded-full border border-gold/10" />
      <div className="container-x relative">
        <Reveal>
          <SectionHeading light eyebrow={dict.home.whyEyebrow} title={dict.home.whyTitle} subtitle={dict.home.whySubtitle} />
        </Reveal>
        <ul className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {dict.home.why.map((item, i) => (
            <Reveal as="li" key={item.title} delay={i * 0.08} className="border-t border-white/15 pt-6">
              <span className="font-display text-4xl text-gold">{nums[i]}</span>
              <h3 className="mt-4 font-sans text-lg font-bold text-white rtl:font-arabic">{item.title}</h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-white/65">{item.body}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Bento layout: first tile is large; the remaining tiles always fill their row. */
function locationSpan(i: number, total: number) {
  if (i === 0) return "sm:col-span-2 sm:row-span-2 lg:col-span-3";
  if (i < 3) return "lg:col-span-3";
  const rest = total - 3;
  const perRow = rest % 3 === 0 ? 3 : 2;
  return perRow === 3 ? "lg:col-span-2" : "lg:col-span-3";
}

export function LocationsSection({ locations, counts, locale, dict }: Base & { locations: Location[]; counts: Record<string, number> }) {
  const featured = locations.filter((l) => l.featured);
  if (!featured.length) return null;
  return (
    <section className="container-x py-20 lg:py-28" aria-labelledby="locations-title">
      <Reveal>
        <SectionHeading eyebrow={dict.home.locationsEyebrow} title={dict.home.locationsTitle} subtitle={dict.home.locationsSubtitle} />
      </Reveal>
      <ul className="mt-12 grid auto-rows-[15rem] gap-4 sm:grid-cols-2 lg:auto-rows-[17rem] lg:grid-cols-6">
        {featured.map((l, i) => {
          const count = counts[l.id] ?? 0;
          return (
            <Reveal
              as="li"
              key={l.id}
              delay={i * 0.06}
              className={locationSpan(i, featured.length)}
            >
              <Link href={`/${locale}/properties?location=${l.slug}`} className="group relative block size-full overflow-hidden rounded-[var(--radius-lg)] bg-ink-2">
                {l.imageUrl && (
                  <Image src={l.imageUrl} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-105" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <h3 className="text-3xl text-white">{tr(l.name, locale)}</h3>
                  <p className="mt-1 line-clamp-2 max-w-md text-sm text-white/75">{tr(l.description, locale)}</p>
                  <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-gold">
                    {count ? format(dict.home.locationsCount, { count: formatNumber(count, locale) }) : dict.home.locationsNone}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
                  </p>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}

export function Stars({ rating, className = "size-4" }: { rating: number; className?: string }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${rating} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} aria-hidden className={`${className} ${n <= rating ? "fill-gold text-gold" : "text-line"}`} />
      ))}
    </span>
  );
}

export function Testimonials({ testimonials, locale, dict, title, sourceUrl }: Base & { testimonials: Testimonial[]; title?: string; sourceUrl?: string }) {
  const google = testimonials.filter((t) => t.source === "google");
  const average = testimonials.length ? testimonials.reduce((a, t) => a + t.rating, 0) / testimonials.length : 0;
  const avgText = new Intl.NumberFormat(locale === "ar" ? "ar-QA" : "en-QA", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(average);
  return (
    <section className="bg-surface py-20 lg:py-28" aria-labelledby="testimonials-title">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow={dict.home.testimonialsEyebrow}
            title={title ?? dict.home.testimonialsTitle}
            subtitle={dict.home.testimonialsSubtitle}
            action={
              google.length > 0 && sourceUrl ? (
                <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-[var(--radius-lg)] border border-line px-4 py-3 transition-colors hover:border-ink/25">
                  <span className="font-display text-4xl leading-none text-ink">{avgText}</span>
                  <span className="flex flex-col gap-1">
                    <Stars rating={Math.round(average)} />
                    <span className="text-xs text-muted">
                      {format(dict.home.reviewsSummary, { rating: avgText, count: formatNumber(testimonials.length, locale) })}
                    </span>
                  </span>
                </a>
              ) : undefined
            }
          />
        </Reveal>
        {testimonials.length === 0 ? (
          <p className="mt-12 rounded-[var(--radius-lg)] border border-dashed border-line p-10 text-center text-muted">{dict.home.testimonialsEmpty}</p>
        ) : (
          <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((t, i) => (
              <Reveal as="li" key={t.id} delay={i * 0.08}>
                <figure className="flex h-full flex-col rounded-[var(--radius-lg)] border border-line bg-sand p-7" data-testid="testimonial">
                  <div className="flex items-center justify-between">
                    <Stars rating={t.rating} />
                    {t.source === "google" && <span className="text-xs font-semibold text-muted">{dict.home.googleReview}</span>}
                  </div>
                  <blockquote className="mt-5 flex-1 text-[1.02rem] leading-relaxed text-ink" lang="en" dir="ltr">
                    <p className={locale === "ar" ? "text-end" : ""}>“{t.text}”</p>
                  </blockquote>
                  {locale === "ar" && <p className="mt-2 text-xs text-muted">{dict.home.originalLanguage}</p>}
                  {t.ownerReply && (
                    <div className="mt-5 border-s-2 border-gold ps-3 text-sm">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gold-dark rtl:tracking-normal">{dict.home.ownerReply}</p>
                      <p className="mt-1 text-muted" lang="en" dir="ltr">{t.ownerReply}</p>
                    </div>
                  )}
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                    <span className="grid size-10 place-items-center rounded-full bg-ink font-semibold text-gold" aria-hidden>
                      {t.authorName.charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-ink">{t.authorName}</span>
                      <span className="block text-xs text-muted">
                        {t.authorMeta}
                        {t.reviewDate && ` · ${formatMonthYear(t.reviewDate, locale)}${t.dateApproximate ? ` (${dict.home.approxDate})` : ""}`}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </ul>
        )}
        {sourceUrl && google.length > 0 && (
          <p className="mt-8 text-center">
            <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-gold-dark hover:text-ink">
              {dict.home.readOnGoogle}
              <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
            </a>
          </p>
        )}
      </div>
    </section>
  );
}

export function InstagramSection({ settings, locale, dict }: Base & { settings: WebsiteSettings }) {
  const url = settings.social.instagram;
  if (!url) return null;
  const handle = "@" + url.replace(/\/+$/, "").split("/").pop();
  const gallery = settings.instagramGallery.slice(0, 6);
  return (
    <section className="container-x py-20 lg:py-28" aria-labelledby="instagram-title">
      <div className="grid items-center gap-10 overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface p-8 sm:p-12 lg:grid-cols-[1fr_1.2fr]">
        <Reveal>
          <p className="eyebrow">{dict.home.instagramEyebrow}</p>
          <h2 id="instagram-title" className="mt-3 text-[2rem] leading-tight text-ink sm:text-[2.5rem]">{dict.home.instagramTitle}</h2>
          <p className="mt-4 leading-relaxed text-muted">{dict.home.instagramSubtitle}</p>
          <a href={url} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "lg", "mt-8")}>
            <Instagram className="size-4" aria-hidden />
            {dict.home.instagramCta}
            <span className="ltr-nums font-normal text-white/70">{handle}</span>
          </a>
        </Reveal>
        <Reveal delay={0.1}>
          {gallery.length ? (
            <>
              <ul className="grid grid-cols-3 gap-2">
                {gallery.map((src, i) => (
                  <li key={src + i} className="relative aspect-square overflow-hidden rounded-[var(--radius-md)] bg-sand-2">
                    <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${dict.home.instagramCta} ${i + 1}`}>
                      <Image src={src} alt="" fill sizes="200px" className="object-cover transition-transform duration-500 hover:scale-105" unoptimized={src.startsWith("/api/")} />
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted">{dict.home.instagramNote}</p>
            </>
          ) : (
            <a href={url} target="_blank" rel="noopener noreferrer" className="group relative flex aspect-[16/10] flex-col items-center justify-center overflow-hidden rounded-[var(--radius-lg)] bg-ink text-center text-white">
              <div aria-hidden className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,#fff_1px,transparent_0)] [background-size:18px_18px]" />
              <span className="relative grid size-20 place-items-center rounded-full border border-gold/40 transition-transform duration-500 group-hover:scale-105">
                <Instagram className="size-9 text-gold" strokeWidth={1.4} aria-hidden />
              </span>
              <span className="relative mt-5 font-display text-3xl ltr-nums">{handle}</span>
              <span className="relative mt-2 text-sm text-white/60">{tr(settings.tagline, locale)}</span>
            </a>
          )}
        </Reveal>
      </div>
    </section>
  );
}

export function CtaSection({ locale, dict, image }: Base & { image: string }) {
  return (
    <section className="container-x pb-20 lg:pb-28">
      <div className="relative isolate overflow-hidden rounded-[var(--radius-lg)] bg-ink px-6 py-16 text-center sm:px-12 lg:py-24">
        <Image src={image} alt="" fill sizes="100vw" className="-z-10 object-cover opacity-30" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/60 to-ink/90" />
        <Reveal>
          <h2 className="mx-auto max-w-2xl text-4xl leading-tight text-white sm:text-5xl">{dict.home.ctaTitle}</h2>
          <p className="mx-auto mt-4 max-w-lg text-white/75">{dict.home.ctaSubtitle}</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href={`/${locale}/properties`} className={buttonClass("gold", "lg")}>{dict.home.ctaExplore}</Link>
            <Link href={`/${locale}/contact`} className={buttonClass("light", "lg")}>{dict.home.ctaContact}</Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
