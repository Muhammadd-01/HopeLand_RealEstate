import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/data";
import { tr } from "@/lib/i18n/config";
import { getSettings, pageContext } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/page-header";
import { Reveal } from "@/components/ui/reveal";
import { buttonClass } from "@/components/ui/button";
import { Testimonials } from "@/components/home/sections";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { locale, dict } = await pageContext(params);
  const s = await getSettings();
  return buildMetadata({ locale, path: "/about", title: dict.meta.about, description: dict.meta.aboutDescription, siteName: tr(s.businessName, locale) });
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { locale, dict } = await pageContext(params);
  const [settings, testimonials, services] = await Promise.all([getSettings(), db.listTestimonials(), db.listServices()]);
  const reviewsUrl = testimonials.find((t) => t.source === "google")?.sourceUrl;

  return (
    <>
      <PageHeader eyebrow={tr(settings.tagline, locale)} title={dict.about.title} subtitle={dict.about.subtitle} image={settings.heroImageUrl} />

      <section className="container-x grid gap-12 py-20 lg:grid-cols-2 lg:gap-20 lg:py-28">
        <Reveal>
          <p className="eyebrow">{dict.about.introTitle}</p>
          <p className="mt-4 font-display text-[1.9rem] leading-snug text-ink sm:text-[2.2rem]">{tr(settings.aboutIntro, locale)}</p>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="eyebrow">{dict.about.approachTitle}</p>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-2">{tr(settings.aboutApproach, locale)}</p>
          <h2 className="mt-10 text-2xl text-ink">{dict.about.customerTitle}</h2>
          <p className="mt-3 leading-relaxed text-muted">{dict.about.customerBody}</p>
        </Reveal>
      </section>

      <section className="bg-surface py-20 lg:py-24">
        <div className="container-x grid gap-6 md:grid-cols-2">
          {[
            { t: dict.about.missionTitle, b: dict.about.mission },
            { t: dict.about.visionTitle, b: dict.about.vision },
          ].map((x, i) => (
            <Reveal key={x.t} delay={i * 0.08} className="rounded-[var(--radius-lg)] border border-line bg-sand p-8 lg:p-10">
              <p className="eyebrow">{x.t}</p>
              <p className="mt-4 font-display text-2xl leading-snug text-ink sm:text-[1.7rem]">{x.b}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x grid items-center gap-12 py-20 lg:grid-cols-[1fr_1.1fr] lg:py-28">
        <Reveal className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-lg)]">
          <Image src={services[1]?.imageUrl || settings.heroImageUrl} alt="" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="text-[2rem] text-ink sm:text-[2.5rem]">{dict.about.valuesTitle}</h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2">
            {dict.about.values.map((v, i) => (
              <li key={v.title} className="border-t border-line pt-5">
                <span className="font-display text-2xl text-gold-dark">0{i + 1}</span>
                <h3 className="mt-2 font-sans text-lg font-bold text-ink rtl:font-arabic">{v.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{v.body}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <Testimonials testimonials={testimonials} locale={locale} dict={dict} title={dict.about.reviewsTitle} sourceUrl={reviewsUrl} />

      <section className="container-x py-20 text-center lg:py-24">
        <h2 className="text-[2rem] text-ink sm:text-[2.6rem]">{dict.about.ctaTitle}</h2>
        <p className="mx-auto mt-3 max-w-md text-muted">{dict.about.ctaBody}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={`/${locale}/properties`} className={buttonClass("primary", "lg")}>{dict.home.ctaExplore}</Link>
          <Link href={`/${locale}/contact`} className={buttonClass("outline", "lg")}>{dict.home.ctaContact}</Link>
        </div>
      </section>
    </>
  );
}
