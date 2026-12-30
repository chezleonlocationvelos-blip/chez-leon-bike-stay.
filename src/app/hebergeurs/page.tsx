import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { PageHero } from "@/components/PageHero";
import { SiteFooter } from "@/components/SiteFooter";
import HostSimulator from "@/components/partner/HostSimulator";

export const metadata: Metadata = {
  title: "Hébergeurs : proposez des vélos à vos clients – Chez Léon Bike & Stay",
  description: "Campings, gîtes, hôtels, chambres d'hôtes : proposez la location de vélos à vos clients sur la Loire à Vélo, sans achat de matériel, et touchez une commission sur chaque location.",
};

const STEPS: [string, string][] = [
  ["Un QR code", "Vous l'affichez chez vous. Nous le fournissons."],
  ["Vos clients réservent", "Ils paient en ligne. Vous n'encaissez rien."],
  ["Vous remettez les vélos", "En main propre, à l'arrivée."],
  ["Vous touchez votre part", "Versée automatiquement."],
];

const FAQ: [string, string][] = [
  ["Qui fournit et entretient les vélos ?", "Chez Léon : vélos, casques, antivols, entretien et réparations. Vous n'achetez rien."],
  ["Et si un vélo est abîmé ou non rendu ?", "Une caution est bloquée sur la carte du client. Elle n'est libérée qu'après contrôle des vélos."],
  ["Je ne suis pas là à l'arrivée ou au départ.", "Formule autonome : un cadenas à code ou une boîte à clés à code, changé à chaque réception. 15 % pour vous."],
  ["Quand cela démarre-t-il ?", "Pour la saison 2027."],
];

export default function Hebergeurs() {
  return (
    <>
      <SiteHeader />
      <PageHero eyebrow="Pour les hébergeurs" title="Proposez des vélos à vos clients">
        Sans achat, sans abonnement, sans encaisser. Vos hôtes réservent en ligne et vous touchez une commission sur chaque location.
      </PageHero>
      <main className="mx-auto flex max-w-none flex-col gap-10 p-6 md:px-12">
        <div className="flex flex-wrap gap-3">
          <Link href="/demo/partner" className="inline-flex min-h-12 items-center justify-center rounded-pill border border-forest/30 bg-accent px-6 font-button font-bold text-charcoal hover:bg-[#dfc89f]">Voir l&apos;espace hébergeur</Link>
          <a href="#simulateur" className="inline-flex min-h-12 items-center justify-center rounded-pill border border-forest bg-white px-6 font-button font-bold text-forest hover:bg-sage/20">Estimer mes revenus</a>
        </div>

        <section aria-labelledby="zero" className="rounded-xl2 bg-accent p-5 text-charcoal">
          <h2 id="zero" className="font-display text-4xl font-bold md:text-5xl">Formule gratuite : 0 € pour vous</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-3">
            {[["0 €", "d'abonnement"], ["0 €", "de matériel à acheter"], ["0 €", "d'installation"]].map(([n, t]) => (
              <li key={t} className="rounded-xl2 bg-white/70 p-4 text-center">
                <p className="font-display text-5xl font-bold text-forest">{n}</p>
                <p className="text-sm">{t}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 font-medium">Vélos, casques, antivols, paiement, caution et entretien : tout est inclus.</p>
        </section>

        <section aria-labelledby="comment" className="flex flex-col gap-4">
          <h2 id="comment" className="font-display text-5xl font-bold text-forest md:text-6xl">Comment ça marche</h2>
          <ol className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="flex flex-col gap-2 rounded-xl2 border border-line bg-white p-5 transition hover:shadow-md">
                <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest font-bold text-white">{i + 1}</span>
                <span><strong className="text-forest">{title}.</strong> {text}</span>
              </li>
            ))}
          </ol>
        </section>

        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
        <section aria-labelledby="formules" className="flex flex-col gap-4">
          <h2 id="formules" className="font-display text-5xl font-bold text-forest md:text-6xl">Deux formules</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl2 border border-line bg-white p-5">
              <p className="text-sm font-bold uppercase tracking-wide text-forest">Gratuite</p>
              <p className="font-display text-3xl font-bold text-forest">Je suis présent</p>
              <p className="mt-2 text-4xl font-bold">25 %</p>
              <p className="text-sm">de chaque location pour vous</p>
              <p className="mt-3 text-sm">Vous remettez et reprenez les vélos en main propre.</p>
            </div>
            <div className="rounded-xl2 border border-line bg-white p-5">
              <p className="text-sm font-bold uppercase tracking-wide text-forest">Autonome</p>
              <p className="font-display text-3xl font-bold text-forest">Cadenas ou boîte à clés</p>
              <p className="mt-2 text-4xl font-bold">15 %</p>
              <p className="text-sm">de chaque location pour vous</p>
              <p className="mt-3 text-sm">Pour les arrivées sans personne : le client ouvre avec un code.</p>
            </div>
          </div>
          
        </section>

        <section id="simulateur" aria-labelledby="simu" className="scroll-mt-24 flex flex-col gap-4">
          <h2 id="simu" className="font-display text-5xl font-bold text-forest md:text-6xl">Estimez vos revenus</h2>
          <HostSimulator />
        </section>

        </div>

        <section aria-labelledby="demos" className="flex flex-col gap-4">
          <h2 id="demos" className="font-display text-5xl font-bold text-forest md:text-6xl">Découvrez-le vous-même</h2>
          <p>Données fictives, sans mot de passe.</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <Link href="/demo/partner" className="rounded-xl2 border border-line bg-white p-5 hover:bg-sage/20">
              <span className="font-display text-3xl font-bold text-forest">Votre espace</span>
              <span className="mt-1 block text-sm">Commissions et réservations.</span>
            </Link>
            <Link href="/h/demo-camping-cher" className="rounded-xl2 border border-line bg-white p-5 hover:bg-sage/20">
              <span className="font-display text-3xl font-bold text-forest">Vos clients</span>
              <span className="mt-1 block text-sm">Ce que voit le vacancier.</span>
            </Link>
            <Link href="/demo/yourte-castanea" className="rounded-xl2 border border-line bg-white p-5 hover:bg-sage/20">
              <span className="font-display text-3xl font-bold text-forest">Un cas réel</span>
              <span className="mt-1 block text-sm">Une yourte, pas à pas.</span>
            </Link>
          </div>
        </section>

        <section aria-labelledby="faq" className="grid gap-3 lg:grid-cols-2 lg:items-start">
          <h2 id="faq" className="font-display lg:col-span-2 text-5xl font-bold text-forest md:text-6xl">Vos questions</h2>
          {FAQ.map(([q, a]) => (
            <details key={q} className="rounded-xl2 border border-line bg-white p-4">
              <summary className="cursor-pointer font-medium text-forest">{q}</summary>
              <p className="mt-2 text-sm">{a}</p>
            </details>
          ))}
        </section>

        <section aria-labelledby="contact" className="grid items-center gap-5 rounded-xl2 bg-accent p-5 text-charcoal sm:grid-cols-[110px_1fr]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/snookie/snookie.png" alt="Snookie, la mascotte de Chez Léon, avec son casque de vélo" width={680} height={880} loading="lazy" className="mx-auto h-32 w-auto" />
          <div>
            <h2 id="contact" className="mb-2 font-display text-3xl font-bold">Parlons-en</h2>
            <p>Une question ? Je réponds vite, sans engagement.</p>
            <p className="mt-3 text-sm">
              <a className="font-bold underline" href="mailto:chezleonlocationvelos@gmail.com">chezleonlocationvelos@gmail.com</a>
              {" · "}<a className="underline" href="tel:+33644807189">06 44 80 71 89</a>
            </p>
          </div>
        </section>
        <SiteFooter />
      </main>
    </>
  );
}
