import type { Metadata } from "next";
import { tr } from "@/lib/i18n/config";
import { getSettings, pageContext } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { ListingView } from "@/components/property/listing-view";

export async function generateMetadata({ params }: PageProps<"/[lang]/rent">): Promise<Metadata> {
  const { locale, dict } = await pageContext(params);
  const s = await getSettings();
  return buildMetadata({ locale, path: "/rent", title: dict.meta.rent, description: dict.meta.rentDescription, siteName: tr(s.businessName, locale) });
}

export default async function RentPage({ params, searchParams }: PageProps<"/[lang]/rent">) {
  const { locale, dict } = await pageContext(params);
  return (
    <ListingView
      locale={locale}
      dict={dict}
      searchParams={await searchParams}
      basePath={`/${locale}/rent`}
      title={dict.listing.rentTitle}
      subtitle={dict.meta.rentDescription}
      lockedType="rent"
    />
  );
}
