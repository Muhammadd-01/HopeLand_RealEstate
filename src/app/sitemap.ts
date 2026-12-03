import type { MetadataRoute } from "next";
import { db } from "@/lib/data";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

const STATIC = ["", "/properties", "/rent", "/sale", "/about", "/services", "/contact", "/privacy", "/terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { items } = await db.listProperties({ pageSize: 1000 });
  const entry = (path: string, lastModified?: string, priority = 0.7): MetadataRoute.Sitemap[number] => ({
    url: absoluteUrl(`/en${path}`),
    lastModified: lastModified ? new Date(lastModified) : new Date(),
    changeFrequency: "weekly",
    priority,
    alternates: { languages: { "en-QA": absoluteUrl(`/en${path}`), "ar-QA": absoluteUrl(`/ar${path}`) } },
  });
  return [
    ...STATIC.map((p) => entry(p, undefined, p === "" ? 1 : 0.8)),
    ...items.map((p) => entry(`/properties/${p.slug}`, p.updatedAt, 0.7)),
  ];
}
