import type { Metadata } from "next";
import { format, tr } from "@/lib/i18n/config";
import { getSettings, pageContext } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/page-header";

export async function generateMetadata({ params }: PageProps<"/[lang]/terms">): Promise<Metadata> {
  const { locale, dict } = await pageContext(params);
  const s = await getSettings();
  return buildMetadata({ locale, path: "/terms", title: dict.meta.terms, description: dict.meta.terms, siteName: tr(s.businessName, locale) });
}

export default async function TermsPage({ params }: PageProps<"/[lang]/terms">) {
  const { dict } = await pageContext(params);
  return (
    <>
      <PageHeader title={dict.meta.terms} subtitle={format(dict.legal.lastUpdated, { date: "2026-12-03" })} />
      <div className="container-x max-w-3xl py-12 lg:py-16">
        <p className="mb-10 rounded-[var(--radius-md)] border border-[#e9cf94] bg-[#fffaf0] px-4 py-3 text-sm text-[#7a5a14]">{dict.legal.templateNotice}</p>
        <div className="space-y-9">
          {dict.legal.terms.map((s, i) => (
            <section key={s.title}>
              <h2 className="text-2xl text-ink">{i + 1}. {s.title}</h2>
              <p className="mt-3 leading-relaxed text-ink-2">{s.body}</p>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
