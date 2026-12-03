type ClassValue = string | false | null | undefined | 0;

/** Tiny className joiner (no tailwind-merge needed — we avoid conflicting utilities). */
export function cn(...classes: ClassValue[]) {
  return classes.filter(Boolean).join(" ");
}
