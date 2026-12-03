import type { Metadata } from "next";
import { tr } from "@/lib/i18n/config";
import { getSettings, pageContext } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { ListingView } from "@/components/property/listing-view";

export async function generateMetadata({ params }: PageProps<"/[lang]/properties">): Promise<Metadata> {
  const { locale, dict } = await pageContext(params);
  const s = await getSettings();
  return buildMetadata({ locale, path: "/properties", title: dict.meta.properties, description: dict.meta.propertiesDescription, siteName: tr(s.businessName, locale) });
}

export default async function PropertiesPage({ params, searchParams }: PageProps<"/[lang]/properties">) {
  const { locale, dict } = await pageContext(params);
  return (
    <ListingView
      locale={locale}
      dict={dict}
      searchParams={await searchParams}
      basePath={`/${locale}/properties`}
      title={dict.listing.title}
      subtitle={dict.listing.subtitle}
    />
  );
}
