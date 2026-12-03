"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { PropertyImage } from "@/lib/data/types";
import { useSite } from "@/components/providers/site-provider";
import { tr, format } from "@/lib/i18n/config";
import { cn } from "@/lib/utils/cn";

export function Gallery({ images, title }: { images: PropertyImage[]; title: string }) {
  const { locale, dict } = useSite();
  const [index, setIndex] = useState<number | null>(null);
  const [dir, setDir] = useState(1);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const count = images.length;
  const rtl = locale === "ar";

  const open = (i: number, el: HTMLElement) => {
    lastTrigger.current = el;
    setIndex(i);
  };
  const close = useCallback(() => {
    setIndex(null);
    lastTrigger.current?.focus();
  }, []);
  const go = useCallback(
    (delta: number) => {
      setDir(delta);
      setIndex((i) => (i === null ? i : (i + delta + count) % count));
    },
    [count],
  );

  useEffect(() => {
    if (index === null) return;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      // Arrow keys follow visual direction in RTL.
      if (e.key === "ArrowRight") go(rtl ? -1 : 1);
      if (e.key === "ArrowLeft") go(rtl ? 1 : -1);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [index, close, go, rtl]);

  if (!count) return <div className="aspect-[16/9] rounded-[var(--radius-lg)] bg-sand-2" />;

  const alt = (im: PropertyImage) => tr(im.alt, locale) || title;
  const thumbs = images.slice(1, 5);

  return (
    <>
      <div className={cn("grid gap-2", thumbs.length ? "md:grid-cols-4 md:grid-rows-2" : "")}>
        <button
          type="button"
          onClick={(e) => open(0, e.currentTarget)}
          aria-label={format(dict.detail.galleryOpen, { index: 1, count })}
          className={cn(
            "group relative aspect-[4/3] overflow-hidden rounded-[var(--radius-lg)] bg-sand-2 md:aspect-auto",
            thumbs.length ? "md:col-span-2 md:row-span-2 md:min-h-[30rem]" : "md:aspect-[16/9]",
          )}
        >
          <Image src={images[0].url} alt={alt(images[0])} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
          <span className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-white/92 px-3 py-1.5 text-xs font-semibold text-ink shadow-sm md:hidden">
            <Expand className="size-3.5" aria-hidden />
            {format(dict.detail.allPhotos, { count })}
          </span>
        </button>
        {thumbs.map((im, i) => (
          <button
            key={im.id}
            type="button"
            onClick={(e) => open(i + 1, e.currentTarget)}
            aria-label={format(dict.detail.galleryOpen, { index: i + 2, count })}
            className="group relative hidden overflow-hidden rounded-[var(--radius-lg)] bg-sand-2 md:block"
          >
            <Image src={im.url} alt={alt(im)} fill sizes="25vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
            {i === thumbs.length - 1 && count > 5 && (
              <span className="absolute inset-0 grid place-items-center bg-ink/45 text-sm font-semibold text-white">
                {format(dict.detail.allPhotos, { count })}
              </span>
            )}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {index !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="fixed inset-0 z-[80] flex flex-col bg-[#0b131e]/96"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            data-testid="lightbox"
          >
            <div className="flex items-center justify-between px-4 py-3 text-white">
              <p className="text-sm text-white/70 ltr-nums" aria-live="polite">
                {format(dict.detail.galleryCount, { index: index + 1, count })}
              </p>
              <button ref={closeRef} type="button" onClick={close} aria-label={dict.detail.galleryClose} className="grid size-11 place-items-center rounded-full hover:bg-white/10">
                <X className="size-6" aria-hidden />
              </button>
            </div>
            <div className="relative flex-1" onClick={close}>
              <AnimatePresence initial={false} custom={dir} mode="popLayout">
                <motion.div
                  key={index}
                  custom={dir}
                  className="absolute inset-0 mx-auto max-w-6xl px-4 pb-4 sm:px-16"
                  initial={{ opacity: 0, x: (rtl ? -dir : dir) * 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: (rtl ? dir : -dir) * 40 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragEnd={(_, info) => {
                    if (Math.abs(info.offset.x) > 60) go((info.offset.x < 0 ? 1 : -1) * (rtl ? -1 : 1));
                  }}
                >
                  <div className="relative size-full" onClick={(e) => e.stopPropagation()}>
                    <Image src={images[index].url} alt={alt(images[index])} fill sizes="100vw" quality={85} className="object-contain" />
                  </div>
                </motion.div>
              </AnimatePresence>
              {count > 1 && (
                <>
                  <button type="button" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label={dict.detail.galleryPrev} className="absolute start-2 top-1/2 z-10 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:start-4">
                    <ChevronLeft className="size-6 rtl:rotate-180" aria-hidden />
                  </button>
                  <button type="button" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label={dict.detail.galleryNext} className="absolute end-2 top-1/2 z-10 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:end-4">
                    <ChevronRight className="size-6 rtl:rotate-180" aria-hidden />
                  </button>
                </>
              )}
            </div>
            <div className="scrollbar-none flex justify-center gap-2 overflow-x-auto px-4 pb-4">
              {images.map((im, i) => (
                <button
                  key={im.id}
                  type="button"
                  onClick={() => { setDir(i > index ? 1 : -1); setIndex(i); }}
                  aria-label={format(dict.detail.galleryOpen, { index: i + 1, count })}
                  aria-current={i === index}
                  className={cn("relative h-14 w-20 shrink-0 overflow-hidden rounded-[var(--radius-sm)] transition-opacity", i === index ? "opacity-100 ring-2 ring-gold" : "opacity-50 hover:opacity-80")}
                >
                  <Image src={im.url} alt="" fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
