import type { Metadata } from "next";
import type { Locale, Property, WebsiteSettings } from "@/lib/data/types";
import { env } from "@/lib/env";
import { htmlLang, tr } from "@/lib/i18n/config";

export function absoluteUrl(path = "") {
  return `${env.siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Page metadata with canonical + hreflang alternates, Open Graph and X cards. */
export function buildMetadata({
  locale,
  path,
  title,
  description,
  image,
  siteName,
  noIndex,
}: {
  locale: Locale;
  path: string; // without locale prefix, e.g. "/properties"
  title: string;
  description: string;
  image?: string;
  siteName: string;
  noIndex?: boolean;
}): Metadata {
  const url = absoluteUrl(`/${locale}${path}`);
  const images = image ? [{ url: image, width: 1600, height: 1067, alt: title }] : undefined;
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        "en-QA": absoluteUrl(`/en${path}`),
        "ar-QA": absoluteUrl(`/ar${path}`),
        "x-default": absoluteUrl(`/en${path}`),
      },
    },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName,
      locale: htmlLang(locale).replace("-", "_"),
      alternateLocale: locale === "en" ? "ar_QA" : "en_QA",
      images,
    },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images: image ? [image] : undefined },
    robots: noIndex ? { index: false, follow: true } : undefined,
  };
}

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Schema.org RealEstateAgent built ONLY from verified settings. */
export function agentJsonLd(settings: WebsiteSettings, locale: Locale) {
  const hours = settings.openingHours
    .filter((h) => !h.closed)
    .map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${DAY_NAMES[h.day]}`,
      opens: h.allDay ? "00:00" : h.open,
      closes: h.allDay ? "23:59" : h.close === "24:00" ? "23:59" : h.close,
    }));
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "@id": absoluteUrl("/#organization"),
    name: tr(settings.businessName, locale),
    url: absoluteUrl(`/${locale}`),
    telephone: settings.phone || undefined,
    email: settings.email || undefined,
    logo: settings.logoUrl ? absoluteUrl(settings.logoUrl) : undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: "312",
      addressLocality: "Al Wakrah",
      addressCountry: "QA",
    },
    geo: { "@type": "GeoCoordinates", latitude: settings.latitude, longitude: settings.longitude },
    hasMap: settings.social.googleMaps || undefined,
    sameAs: [settings.social.instagram, settings.social.facebook, settings.social.x, settings.social.linkedin].filter(Boolean),
    openingHoursSpecification: hours,
    areaServed: { "@type": "Country", name: "Qatar" },
  };
}

export function listingJsonLd(p: Property, locale: Locale, categoryName: string, locationName: string) {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: tr(p.title, locale),
    description: tr(p.summary, locale),
    url: absoluteUrl(`/${locale}/properties/${p.slug}`),
    image: p.images.map((i) => i.url),
    datePosted: p.createdAt,
    offers: {
      "@type": "Offer",
      price: p.price,
      priceCurrency: "QAR",
      businessFunction: p.listingType === "rent" ? "http://purl.org/goodrelations/v1#LeaseOut" : "http://purl.org/goodrelations/v1#Sell",
      availability: p.availability === "available" ? "https://schema.org/InStock" : "https://schema.org/LimitedAvailability",
      ...(p.listingType === "rent" ? { priceSpecification: { "@type": "UnitPriceSpecification", price: p.price, priceCurrency: "QAR", unitCode: p.pricePeriod === "year" ? "ANN" : "MON" } } : {}),
    },
    about: {
      "@type": "Accommodation",
      name: categoryName,
      numberOfBedrooms: p.bedrooms || undefined,
      numberOfBathroomsTotal: p.bathrooms,
      floorSize: { "@type": "QuantitativeValue", value: p.area, unitCode: "MTK" },
      address: { "@type": "PostalAddress", addressLocality: locationName, addressCountry: "QA" },
    },
  };
}

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with "<" escaped cannot break out of the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
