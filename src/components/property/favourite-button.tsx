"use client";

import { Heart } from "lucide-react";
import { motion } from "motion/react";
import { useFavourites } from "@/components/providers/favourites-provider";
import { useSite } from "@/components/providers/site-provider";
import { cn } from "@/lib/utils/cn";

export function FavouriteButton({ id, className, withLabel }: { id: string; className?: string; withLabel?: boolean }) {
  const { has, toggle, ready } = useFavourites();
  const { dict } = useSite();
  const active = ready && has(id);
  const label = active ? dict.common.removeFavourite : dict.common.addFavourite;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(id);
      }}
      aria-pressed={active}
      aria-label={withLabel ? undefined : label}
      title={label}
      data-testid="favourite-button"
      className={cn(
        "inline-flex items-center justify-center gap-2 transition-colors",
        withLabel
          ? "h-11 rounded-[var(--radius-md)] border border-line bg-surface px-4 text-sm font-semibold text-ink hover:border-ink/30"
          : "size-10 rounded-full bg-white/92 text-ink shadow-sm backdrop-blur-sm hover:bg-white",
        className,
      )}
    >
      <motion.span animate={active ? { scale: [1, 1.25, 1] } : { scale: 1 }} transition={{ duration: 0.3 }} className="grid place-items-center">
        <Heart aria-hidden className={cn("size-[1.1rem]", active ? "fill-danger text-danger" : "")} strokeWidth={1.8} />
      </motion.span>
      {withLabel && <span>{label}</span>}
    </button>
  );
}
