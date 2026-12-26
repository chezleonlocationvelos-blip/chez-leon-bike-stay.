/** Bandeau photo en haut des pages, repris de l'accueil : photo de fond, voile vert, grand titre blanc. */
export function PageHero({ eyebrow, title, children, image = "/photos/velo-colza.jpg" }: { eyebrow?: string; title: string; children?: React.ReactNode; image?: string }) {
  return (
    <section className="bg-sage bg-cover bg-center" style={{ backgroundImage: `linear-gradient(180deg, rgba(47,61,25,0.2) 0%, rgba(47,61,25,0.78) 100%), url(${image})` }}>
      <div className="mx-auto flex max-w-none flex-col px-6 pb-8 pt-28 md:px-12 md:pb-14 md:pt-48">
        {eyebrow && <p className="mb-2 text-sm font-bold uppercase tracking-wide text-white/90">{eyebrow}</p>}
        <h1 className="max-w-3xl text-6xl font-bold leading-[0.95] text-white md:text-8xl">{title}</h1>
        {children && <div className="mt-3 max-w-2xl text-lg text-white">{children}</div>}
      </div>
    </section>
  );
}
