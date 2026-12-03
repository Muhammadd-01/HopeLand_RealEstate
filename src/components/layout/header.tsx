"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Menu, Phone, X } from "lucide-react";
import { useSite } from "@/components/providers/site-provider";
import { useFavourites } from "@/components/providers/favourites-provider";
import { Logo } from "@/components/ui/logo";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { telUrl, whatsappUrl } from "@/lib/utils/links";
import { SearchDialog } from "./search-dialog";
import { LanguageSwitcher } from "./language-switcher";
import { WhatsAppIcon } from "./whatsapp-icon";

export function Header({ logoUrl }: { logoUrl: string }) {
  const { locale, dict, site } = useSite();
  const pathname = usePathname();
  const favourites = useFavourites();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  const nav = [
    { href: `/${locale}`, label: dict.nav.home, exact: true },
    { href: `/${locale}/properties`, label: dict.nav.properties, exact: true },
    { href: `/${locale}/rent`, label: dict.nav.rent },
    { href: `/${locale}/sale`, label: dict.nav.sale },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/services`, label: dict.nav.services },
    { href: `/${locale}/contact`, label: dict.nav.contact },
  ];
  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href || (href !== `/${locale}` && pathname.startsWith(`${href}/`)) : pathname.startsWith(href);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on navigation and lock body scroll while open.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const waLink = whatsappUrl(site.whatsapp, dict.whatsapp.general);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-[background-color,box-shadow,border-color] duration-300",
        scrolled
          ? "border-line/80 bg-surface/95 shadow-[0_6px_24px_-18px_rgb(16_28_44/0.45)] backdrop-blur-md"
          : "border-transparent bg-sand",
      )}
    >
      <div className={cn("container-x flex items-center justify-between gap-4 transition-[height] duration-300", scrolled ? "h-16" : "h-20")}>
        <Link href={`/${locale}`} aria-label={site.name} className="shrink-0">
          <Logo name={site.name} logoUrl={logoUrl} />
        </Link>

        <nav aria-label={dict.nav.mainNav} className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) => {
              const active = isActive(item.href, item.exact);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative rounded-[var(--radius-sm)] px-3 py-2 text-[0.9rem] font-medium transition-colors",
                      active ? "text-ink" : "text-ink-2/75 hover:text-ink",
                    )}
                  >
                    {item.label}
                    {active && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-gold"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <SearchDialog />
          <Link
            href={`/${locale}/favourites`}
            aria-label={dict.nav.favourites}
            className="relative grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-ink/5"
          >
            <Heart className="size-[1.15rem]" strokeWidth={1.8} aria-hidden />
            {favourites.ready && favourites.ids.length > 0 && (
              <span className="absolute end-1 top-1 grid min-w-4 place-items-center rounded-full bg-gold px-1 text-[0.62rem] font-bold leading-4 text-ink">
                {favourites.ids.length}
              </span>
            )}
          </Link>
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass("whatsapp", "sm", "ms-1 hidden sm:inline-flex")}
          >
            <WhatsAppIcon className="size-4" />
            {dict.nav.whatsapp}
          </a>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={dict.nav.menu}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="grid size-10 place-items-center rounded-full text-ink hover:bg-ink/5 xl:hidden"
          >
            <Menu className="size-5" aria-hidden />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-[60] bg-ink/50 xl:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label={dict.nav.mainNav}
              className="fixed inset-y-0 end-0 z-[61] flex w-[min(22rem,88vw)] flex-col bg-surface shadow-[var(--shadow-lift)] xl:hidden"
              initial={{ x: locale === "ar" ? "-100%" : "100%" }}
              animate={{ x: 0 }}
              exit={{ x: locale === "ar" ? "-100%" : "100%" }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex h-20 items-center justify-between border-b border-line px-5">
                <Logo name={site.name} logoUrl={logoUrl} />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={dict.nav.close}
                  className="grid size-10 place-items-center rounded-full hover:bg-ink/5"
                  autoFocus
                >
                  <X className="size-5" aria-hidden />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto px-3 py-4">
                <ul className="space-y-0.5">
                  {[...nav, { href: `/${locale}/favourites`, label: dict.nav.favourites, exact: true }].map((item, i) => {
                    const active = isActive(item.href, item.exact);
                    return (
                      <motion.li
                        key={item.href}
                        initial={{ opacity: 0, x: locale === "ar" ? -12 : 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.04 * i + 0.08 }}
                      >
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex h-12 items-center rounded-[var(--radius-md)] px-3 text-[1.05rem] font-medium",
                            active ? "bg-gold-soft text-ink" : "text-ink-2 hover:bg-sand",
                          )}
                        >
                          {item.label}
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>
              </nav>
              <div className="space-y-3 border-t border-line p-5">
                <a href={waLink} target="_blank" rel="noopener noreferrer" className={buttonClass("whatsapp", "md", "w-full")}>
                  <WhatsAppIcon className="size-4" />
                  {dict.common.whatsappUs}
                </a>
                {site.phone && (
                  <a href={telUrl(site.phone)} className={buttonClass("outline", "md", "w-full")}>
                    <Phone className="size-4" aria-hidden />
                    <span className="ltr-nums">{site.phone}</span>
                  </a>
                )}
                <div className="flex justify-center pt-1">
                  <LanguageSwitcher />
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
