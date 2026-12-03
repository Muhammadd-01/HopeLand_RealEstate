import Image from "next/image";

export function PageHeader({ eyebrow, title, subtitle, image }: { eyebrow?: string; title: string; subtitle?: string; image?: string }) {
  if (image)
    return (
      <section className="relative isolate overflow-hidden bg-ink">
        <Image src={image} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-35" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-ink/30" />
        <div className="container-x py-20 lg:py-28">
          {eyebrow && <p className="eyebrow !text-gold">{eyebrow}</p>}
          <h1 className="mt-3 max-w-3xl text-[2.6rem] leading-[1.05] text-white sm:text-6xl">{title}</h1>
          {subtitle && <p className="mt-4 max-w-2xl text-lg text-white/75">{subtitle}</p>}
        </div>
      </section>
    );
  return (
    <section className="border-b border-line bg-surface">
      <div className="container-x py-12 lg:py-16">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-3 text-[2.4rem] leading-tight text-ink sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-3 max-w-2xl text-muted">{subtitle}</p>}
      </div>
    </section>
  );
}
