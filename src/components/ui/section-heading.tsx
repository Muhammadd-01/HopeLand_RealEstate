import { cn } from "@/lib/utils/cn";

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "start",
  as: Tag = "h2",
  light = false,
  className,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "start" | "center";
  as?: "h1" | "h2";
  light?: boolean;
  className?: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
        align === "center" && "items-center text-center md:flex-col md:items-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && <p className={cn("eyebrow mb-3", light && "text-gold")}>{eyebrow}</p>}
        <Tag
          className={cn(
            "text-[2rem] leading-[1.1] sm:text-[2.5rem] lg:text-[2.85rem]",
            light ? "text-white" : "text-ink",
          )}
        >
          {title}
        </Tag>
        {subtitle && (
          <p className={cn("mt-4 text-base leading-relaxed sm:text-[1.05rem]", light ? "text-white/75" : "text-muted")}>
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
