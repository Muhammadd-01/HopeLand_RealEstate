"use client";

import { useSite } from "@/components/providers/site-provider";
import { whatsappUrl } from "@/lib/utils/links";
import { WhatsAppIcon } from "./whatsapp-icon";

export function WhatsAppFab() {
  const { site, dict } = useSite();
  if (!site.whatsapp) return null;
  return (
    <a
      href={whatsappUrl(site.whatsapp, dict.whatsapp.general)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={dict.whatsapp.floating}
      title={dict.whatsapp.floating}
      className="fixed bottom-5 end-5 z-40 grid size-14 place-items-center rounded-full bg-[#1f8f4e] text-white shadow-[var(--shadow-lift)] transition-transform duration-200 hover:scale-105 hover:bg-[#187540] print:hidden"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
