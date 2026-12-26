import Link from "next/link";
import { Reviews } from "@/components/Reviews";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PHOTOS } from "@/lib/photos";
import { PartnersSection } from "@/components/PartnersSection";

export const metadata = {
  title: "Chez Léon Bike & Stay – location de vélos dans votre hébergement en Touraine",
  description: "Louez un vélo depuis votre hébergement en Touraine : scannez le QR code, réservez, payez, récupérez votre vélo auprès de votre hébergeur.",
};

const steps = [
  { n: "1", title: "Scannez", text: "Le QR code est affiché dans votre hébergement." },
  { n: "2", title: "Réservez", text: "Choisissez vos dates et vos vélos, et payez en ligne depuis votre téléphone." },
  { n: "3", title: "Partez", text: "Votre hébergeur vous remet le vélo en main propre, et vous le rendez à la fin du séjour. Casque et antivol inclus." },
];

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <section
        className="bg-sage bg-cover bg-center"
        style={{ backgroundImage: `linear-gradient(180deg, rgba(47,61,25,0.2) 0%, rgba(47,61,25,0.78) 100%), url(${PHOTOS.veloColza})` }}
      >
        <div className="mx-auto flex max-w-none flex-col px-6 md:px-12 pb-8 pt-40 md:pb-14 md:pt-64">
          <h1 className="max-w-3xl text-6xl font-bold leading-[0.95] text-white md:text-8xl">Des vélos pour explorer la Touraine</h1>
          <p className="mt-3 max-w-2xl text-lg text-white">
            Chez Léon Bike &amp; Stay : la location de vélos directement depuis votre hébergement, sur l'itinéraire de la Loire à Vélo.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href="#hebergements" className="inline-flex min-h-12 items-center justify-center rounded-pill border border-forest/30 bg-accent px-6 font-button font-bold text-charcoal hover:bg-[#dfc89f]">Trouver mon hébergement</a>
            <a href="#comment" className="inline-flex min-h-12 items-center justify-center rounded-pill border border-white/70 px-6 font-button font-bold text-white hover:bg-white/15">Comment ça marche</a>
          </div>
        </div>
      </section>

      <main className="mx-auto flex max-w-none flex-col gap-10 p-6 md:px-12 md:gap-14">
        <PartnersSection />

        <section id="comment" className="scroll-mt-24">
          <h2 className="mb-3 font-display text-5xl font-bold text-forest md:text-6xl">Comment ça marche</h2>
          <ol className="grid gap-3 md:grid-cols-3">
            {steps.map((s) => (
              <li key={s.n} className="rounded-xl2 border border-line bg-white p-5 transition hover:shadow-md">
                <div className="mb-2 flex items-center gap-3">
                  <span aria-hidden="true" className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-sage font-display text-2xl font-bold text-white">{s.n}</span>
                  <p className="font-display text-3xl font-bold leading-none text-forest">{s.title}</p>
                </div>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm">Une caution par empreinte bancaire est demandée avant le retrait : rien n'est débité.</p>
        </section>

        <div className="grid gap-6 md:grid-cols-2">
        <section className="overflow-hidden rounded-xl2 border border-line bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTOS.velosChezLeon} alt="Deux vélos Chez Léon appuyés à un muret au bord d'un canal" className="h-44 w-full object-cover md:h-56" />
          <p className="p-4 text-sm">Des vélos prêts à partir, classiques ou à assistance électrique.</p>
        </section>

        <section className="overflow-hidden rounded-xl2 border border-line bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTOS.savonnieres} alt="Panneau d'entrée de Savonnières, au bord du Cher" className="h-44 w-full object-cover md:h-56" />
          <p className="p-4 text-sm">Chez Léon est installé à Savonnières, en Touraine, au cœur du Val de Loire.</p>
        </section>

        </div>

        <section className="grid items-center gap-6 md:grid-cols-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/famille/chez-leon-balade-famille.jpg" alt="Deux cyclistes sur la Loire à Vélo, l'une d'elles fait un grand coucou" className="h-72 w-full rounded-xl2 object-cover md:h-96" />
          <div>
            <h2 className="font-display text-5xl font-bold text-forest md:text-6xl">Un accueil de famille</h2>
            <p className="mt-3">
              Chez Léon, c'est Antoine, qui a lancé l'aventure à 19 ans dans le garage de ses grands-parents, à Savonnières.
              Ici, on prépare les vélos avec soin et on aime que vous repartiez avec le sourire.
            </p>
            <div className="mt-4 flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/snookie/snookie.png" alt="Snookie, la mascotte de Chez Léon, dans un panier de vélo" width={72} height={72} className="h-[72px] w-[72px] object-contain" />
              <p className="text-sm">Et Snookie, notre mascotte, veille sur les balades.</p>
            </div>
          </div>
        </section>

        <Reviews />

        <section id="hebergeurs" className="scroll-mt-24 rounded-xl2 bg-accent p-5 text-charcoal">
          <h2 className="font-display text-5xl font-bold md:text-6xl">Vous accueillez des voyageurs ?</h2>
          <p className="mt-2 text-sm">
            Campings, gîtes, hôtels, chambres d'hôtes : proposez des vélos à vos clients sans rien gérer, ni réservation, ni encaissement.
            Votre établissement a sa propre page et son QR code.
          </p>
          <p className="mt-3"><Link href="/hebergeurs" className="inline-flex min-h-11 items-center rounded-pill bg-forest px-5 font-button font-bold text-white hover:bg-forest/90">Découvrir le service</Link></p>
          <p className="mt-3 text-sm">
            <a className="font-bold underline" href="mailto:chezleonlocationvelos@gmail.com">chezleonlocationvelos@gmail.com</a>
            {" · "}<a className="underline" href="tel:+33644807189">06 44 80 71 89</a>
          </p>
        </section>

        <section className="flex justify-center">
          <a href="https://chezleonlocation.com" className="inline-flex min-h-12 items-center justify-center rounded-pill border border-forest/30 bg-accent px-6 font-button font-bold text-charcoal hover:bg-[#dfc89f]">
            Découvrir Chez Léon
          </a>
        </section>

        <SiteFooter />
      </main>
    </>
  );
}
