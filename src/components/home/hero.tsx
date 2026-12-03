"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useSite } from "@/components/providers/site-provider";
import { buttonClass } from "@/components/ui/button";
import { HeroSearch } from "./hero-search";

export function Hero({ headline, subheadline, imageUrl, tagline }: { headline: string; subheadline: string; imageUrl: string; tagline: string }) {
  const { locale, dict } = useSite();
  const reduce = useReducedMotion();
  const rise = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] as const } };

  return (
    <section className="relative isolate">
      <div className="relative min-h-[38rem] overflow-hidden bg-ink sm:min-h-[42rem] lg:min-h-[43rem]">
        <motion.div
          className="absolute inset-0"
          initial={reduce ? false : { scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <Image src={imageUrl} alt="" priority fill sizes="100vw" quality={75} className="object-cover" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-ink/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-ink/25 to-transparent rtl:bg-gradient-to-l" />

        <div className="container-x relative flex min-h-[38rem] flex-col justify-end pb-36 pt-20 sm:min-h-[42rem] lg:min-h-[43rem] lg:pb-40">
          <motion.p {...rise(0.1)} className="eyebrow !text-gold">{dict.hero.eyebrow}</motion.p>
          <motion.h1 {...rise(0.2)} className="mt-5 max-w-3xl text-[2.6rem] leading-[1.02] text-white sm:text-6xl lg:text-[5rem]">
            {headline}
          </motion.h1>
          <motion.p {...rise(0.35)} className="mt-6 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
            {subheadline}
          </motion.p>
          <motion.div {...rise(0.5)} className="mt-9 flex flex-wrap gap-3">
            <Link href={`/${locale}/properties`} className={buttonClass("gold", "lg")}>
              {dict.hero.explore}
              <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
            </Link>
            <Link href={`/${locale}/contact`} className={buttonClass("light", "lg")}>
              {dict.hero.contact}
            </Link>
          </motion.div>
          {tagline && (
            <motion.p {...rise(0.65)} className="mt-10 hidden font-display text-xl italic text-white/60 md:block rtl:not-italic">
              — {tagline}
            </motion.p>
          )}
        </div>
      </div>
      <div className="container-x relative z-10 -mt-28 lg:-mt-24">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <HeroSearch />
        </motion.div>
      </div>
    </section>
  );
}
