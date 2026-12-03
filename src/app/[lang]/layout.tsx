import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, IBM_Plex_Sans_Arabic, Manrope } from "next/font/google";
import "../globals.css";
import { env } from "@/lib/env";
import { dirOf, htmlLang, tr } from "@/lib/i18n/config";
import { getCategories, getLocations, getSettings, pageContext } from "@/lib/site";
import { agentJsonLd, JsonLd } from "@/lib/seo";
import { SiteProvider } from "@/components/providers/site-provider";
import { FavouritesProvider } from "@/components/providers/favourites-provider";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { WhatsAppFab } from "@/components/layout/whatsapp-fab";

// Every page reads admin-editable data, so render per request.
export const dynamic = "force-dynamic";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});
const sans = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#101c2c",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { locale, dict } = await pageContext(params);
  const settings = await getSettings();
  const name = tr(settings.businessName, locale);
  return {
    metadataBase: new URL(env.siteUrl),
    title: { default: `${name} — ${dict.meta.home}`, template: `%s | ${name}` },
    description: dict.meta.defaultDescription,
    applicationName: name,
    formatDetection: { telephone: false },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { locale, dict } = await pageContext(params);
  const [settings, categories, locations] = await Promise.all([getSettings(), getCategories(), getLocations()]);
  const name = tr(settings.businessName, locale);

  return (
    <html lang={htmlLang(locale)} dir={dirOf(locale)} className={`${display.variable} ${sans.variable} ${arabic.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only z-[100] rounded bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4">
          {dict.nav.skip}
        </a>
        <SiteProvider
          value={{
            locale,
            dict,
            site: {
              name,
              phone: settings.phone,
              whatsapp: settings.whatsapp,
              email: settings.email,
              instagram: settings.social.instagram,
              showDemoLabels: settings.showDemoLabels,
              siteUrl: env.siteUrl,
            },
            taxonomy: { categories, locations },
          }}
        >
          <FavouritesProvider>
            <AnnouncementBar settings={settings} locale={locale} />
            <Header logoUrl={settings.logoUrl} />
            <main id="main" className="flex-1">
              {children}
            </main>
            <Footer settings={settings} categories={categories} locale={locale} dict={dict} />
            <WhatsAppFab />
          </FavouritesProvider>
        </SiteProvider>
        <JsonLd data={agentJsonLd(settings, locale)} />
      </body>
    </html>
  );
}
