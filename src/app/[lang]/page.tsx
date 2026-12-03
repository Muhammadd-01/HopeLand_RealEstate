import type { Metadata } from "next";
import { db } from "@/lib/data";
import { tr } from "@/lib/i18n/config";
import { getLocations, getSettings, pageContext } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { Hero } from "@/components/home/hero";
import {
  AboutPreview,
  CtaSection,
  FeaturedProperties,
  InstagramSection,
  LocationsSection,
  ServicesSection,
  Testimonials,
  WhyChooseUs,
} from "@/components/home/sections";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { locale, dict } = await pageContext(params);
  const settings = await getSettings();
  const name = tr(settings.businessName, locale);
  return {
    ...buildMetadata({ locale, path: "", title: `${name} — ${dict.meta.home}`, description: dict.meta.defaultDescription, image: settings.heroImageUrl, siteName: name }),
    title: { absolute: `${name} — ${dict.meta.home}` },
  };
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { locale, dict } = await pageContext(params);
  const [settings, locations, featured, all, services, testimonials] = await Promise.all([
    getSettings(),
    getLocations(),
    db.listProperties({ featured: true, pageSize: 6 }),
    db.listProperties({ pageSize: 500 }),
    db.listServices(),
    db.listTestimonials(),
  ]);
  const counts: Record<string, number> = {};
  for (const p of all.items) counts[p.locationId] = (counts[p.locationId] ?? 0) + 1;
  const featuredItems = featured.items.length ? featured.items : all.items.slice(0, 6);
  const reviewsUrl = testimonials.find((t) => t.source === "google")?.sourceUrl;

  return (
    <>
      <Hero
        headline={tr(settings.heroHeadline, locale)}
        subheadline={tr(settings.heroSubheadline, locale)}
        imageUrl={settings.heroImageUrl}
        tagline={tr(settings.tagline, locale)}
      />
      <FeaturedProperties properties={featuredItems} locale={locale} dict={dict} />
      <AboutPreview settings={settings} locale={locale} dict={dict} image={services[0]?.imageUrl || settings.heroImageUrl} />
      <ServicesSection services={services} locale={locale} dict={dict} showDemo={settings.showDemoLabels} />
      <WhyChooseUs locale={locale} dict={dict} />
      <LocationsSection locations={locations} counts={counts} locale={locale} dict={dict} />
      <Testimonials testimonials={testimonials} locale={locale} dict={dict} sourceUrl={reviewsUrl} />
      <InstagramSection settings={settings} locale={locale} dict={dict} />
      <CtaSection locale={locale} dict={dict} image={featuredItems[1]?.images[0]?.url ?? settings.heroImageUrl} />
    </>
  );
}
