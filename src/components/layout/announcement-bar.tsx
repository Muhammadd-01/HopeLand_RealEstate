import { Phone, MapPin } from "lucide-react";
import type { Locale, WebsiteSettings } from "@/lib/data/types";
import { tr } from "@/lib/i18n/config";
import { telUrl } from "@/lib/utils/links";
import { LanguageSwitcher } from "./language-switcher";

export function AnnouncementBar({ settings, locale }: { settings: WebsiteSettings; locale: Locale }) {
  const message = settings.announcementEnabled ? tr(settings.announcement, locale) : "";
  return (
    <div className="bg-ink text-[0.8rem] text-white/80">
      <div className="container-x flex min-h-10 items-center justify-between gap-4 py-2">
        <p className="min-w-0 flex-1 truncate">{message}</p>
        <div className="flex shrink-0 items-center gap-5">
          <span className="hidden items-center gap-1.5 lg:inline-flex">
            <MapPin aria-hidden className="size-3.5 text-gold" />
            {tr(settings.address, locale)}
          </span>
          {settings.phone && (
            <a href={telUrl(settings.phone)} className="hidden items-center gap-1.5 hover:text-white sm:inline-flex">
              <Phone aria-hidden className="size-3.5 text-gold" />
              <span className="ltr-nums">{settings.phone}</span>
            </a>
          )}
          <LanguageSwitcher light />
        </div>
      </div>
    </div>
  );
}
