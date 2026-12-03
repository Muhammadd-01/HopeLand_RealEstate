import { cn } from "@/lib/utils/cn";

type Tone = "ink" | "gold" | "light" | "demo" | "success" | "muted" | "danger";

const tones: Record<Tone, string> = {
  ink: "bg-ink text-white",
  gold: "bg-gold text-ink",
  light: "bg-white/92 text-ink backdrop-blur-sm",
  demo: "bg-[#fff4dc] text-[#7a5a14] ring-1 ring-inset ring-[#e9cf94]",
  success: "bg-[#e7f3ec] text-success",
  muted: "bg-sand-2 text-muted",
  danger: "bg-[#fbeceb] text-danger",
};

export function Badge({
  tone = "ink",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2 py-1 text-[0.7rem] font-semibold uppercase leading-none tracking-[0.08em] rtl:tracking-normal rtl:text-xs",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
