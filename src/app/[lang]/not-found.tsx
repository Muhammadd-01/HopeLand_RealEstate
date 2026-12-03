"use client";

import Link from "next/link";
import { useSite } from "@/components/providers/site-provider";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  const { locale, dict } = useSite();
  return (
    <section className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-[7rem] leading-none text-gold">404</p>
      <h1 className="mt-4 text-4xl text-ink">{dict.notFound.title}</h1>
      <p className="mt-3 max-w-md text-muted">{dict.notFound.body}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href={`/${locale}`} className={buttonClass("primary")}>{dict.notFound.home}</Link>
        <Link href={`/${locale}/properties`} className={buttonClass("outline")}>{dict.notFound.browse}</Link>
      </div>
    </section>
  );
}
