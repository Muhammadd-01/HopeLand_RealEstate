import type { Metadata } from "next";
import { tr } from "@/lib/i18n/config";
import { getSettings, pageContext } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/page-header";
import { FavouritesList } from "@/components/property/favourites-list";

export async function generateMetadata({ params }: PageProps<"/[lang]/favourites">): Promise<Metadata> {
  const { locale, dict } = await pageContext(params);
  const s = await getSettings();
  return buildMetadata({ locale, path: "/favourites", title: dict.meta.favourites, description: dict.favourites.subtitle, siteName: tr(s.businessName, locale), noIndex: true });
}

export default async function FavouritesPage({ params }: PageProps<"/[lang]/favourites">) {
  const { dict } = await pageContext(params);
  return (
    <>
      <PageHeader title={dict.favourites.title} subtitle={dict.favourites.subtitle} />
      <div className="container-x py-12 lg:py-16">
        <FavouritesList />
      </div>
    </>
  );
}
