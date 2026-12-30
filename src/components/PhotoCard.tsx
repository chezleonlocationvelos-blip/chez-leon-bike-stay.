import Link from "next/link";

/** Carte photo plein cadre, comme sur chezleonlocation.com : image, voile sombre, petite étiquette, grand titre, texte et bouton beige. */
export function PhotoCard({ image, eyebrow, title, big, text, href, cta }: { image: string; eyebrow: string; title: string; big?: string; text: string; href?: string; cta?: string }) {
  const body = (
    <div className="flex min-h-[22rem] flex-col justify-end gap-2 p-6 text-white">
      <p className="text-xs font-bold uppercase tracking-wide text-accent">{eyebrow}</p>
      <h3 className="font-display text-5xl font-bold leading-none">{title}</h3>
      {big && <p className="font-display text-6xl font-bold leading-none text-accent">{big}</p>}
      <p className="text-sm text-white/95">{text}</p>
      {cta && <span className="mt-2 inline-flex min-h-11 w-fit items-center rounded-pill bg-accent px-5 font-button font-bold text-charcoal">{cta}</span>}
    </div>
  );
  const style = { backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.05) 25%, rgba(20,26,10,0.88) 100%), url(${image})` };
  const cls = "overflow-hidden rounded-3xl bg-sage bg-cover bg-center";
  return href ? <Link href={href} style={style} className={`${cls} block transition hover:shadow-lg`}>{body}</Link> : <div style={style} className={cls}>{body}</div>;
}
