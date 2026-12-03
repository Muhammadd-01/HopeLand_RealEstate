import {
  Archive, ArrowUpDown, Baby, BadgeDollarSign, BedSingle, Building2, Car, Check,
  ClipboardCheck, CookingPot, Dumbbell, KeyRound, MessagesSquare, Sailboat,
  ShieldCheck, Snowflake, Sparkles, Sun, Trees, Waves, Wrench, Home, type LucideIcon,
} from "lucide-react";

/** Curated icon registry — keeps the bundle small vs. importing every Lucide icon. */
export const ICONS: Record<string, LucideIcon> = {
  archive: Archive,
  "arrow-up-down": ArrowUpDown,
  baby: Baby,
  "badge-dollar-sign": BadgeDollarSign,
  "bed-single": BedSingle,
  "building-2": Building2,
  car: Car,
  check: Check,
  "clipboard-check": ClipboardCheck,
  "cooking-pot": CookingPot,
  dumbbell: Dumbbell,
  home: Home,
  "key-round": KeyRound,
  "messages-square": MessagesSquare,
  sailboat: Sailboat,
  "shield-check": ShieldCheck,
  snowflake: Snowflake,
  sparkles: Sparkles,
  sun: Sun,
  trees: Trees,
  waves: Waves,
  wrench: Wrench,
};

export const ICON_NAMES = Object.keys(ICONS);

export function Icon({ name, className }: { name: string; className?: string }) {
  const Cmp = ICONS[name] ?? Check;
  return <Cmp aria-hidden className={className} strokeWidth={1.6} />;
}
