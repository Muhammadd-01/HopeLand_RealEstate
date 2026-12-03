import type { Metadata } from "next";
import { tr } from "@/lib/i18n/config";
import { getSettings, pageContext } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { ListingView } from "@/components/property/listing-view";

export async function generateMetadata({ params }: PageProps<"/[lang]/sale">): Promise<Metadata> {
  const { locale, dict } = await pageContext(params);
  const s = await getSettings();
  return buildMetadata({ locale, path: "/sale", title: dict.meta.sale, description: dict.meta.saleDescription, siteName: tr(s.businessName, locale) });
}

export default async function SalePage({ params, searchParams }: PageProps<"/[lang]/sale">) {
  const { locale, dict } = await pageContext(params);
  return (
    <ListingView
      locale={locale}
      dict={dict}
      searchParams={await searchParams}
      basePath={`/${locale}/sale`}
      title={dict.listing.saleTitle}
      subtitle={dict.meta.saleDescription}
      lockedType="sale"
    />
  );
}
