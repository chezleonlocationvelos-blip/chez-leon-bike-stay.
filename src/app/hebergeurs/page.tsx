import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { PageHero } from "@/components/PageHero";
import { SiteFooter } from "@/components/SiteFooter";
import HostSimulator from "@/components/partner/HostSimulator";
import { PhotoCard } from "@/components/PhotoCard";
import HostLeadForm from "@/components/partner/HostLeadForm";

export const metadata: Metadata = {
  title: "Gîtes, chambres d'hôtes, petits hôtels : des vélos pour vos hôtes – Chez Léon Bike & Stay",
  description: "Gîtes, chambres d'hôtes, petits hôtels, hébergements insolites : proposez des vélos à vos hôtes sur la Loire à Vélo, sans achat de matériel, et touchez une commission sur chaque location.",
};

const STEPS: [string, string][] = [
  ["Un QR code", "Vous l'affichez chez vous. Nous le fournissons."],
  ["Vos clients réservent", "Ils paient en ligne. Vous n'encaissez rien."],
  ["Vos hôtes partent à vélo", "Vous leur confiez les vélos à l'arrivée, ou ils les prennent seuls grâce à un code si vous n'êtes pas là. Casque et antivol inclus."],
  ["Vous touchez votre part", "Versée automatiquement."],
];

const FAQ: [string, string][] = [
  ["Mon hébergement est petit, est-ce adapté ?", "Oui, c'est fait pour ça. Quelques vélos suffisent, installés chez vous, sans gestion en plus."],
  ["Qui fournit et entretient les vélos ?", "Chez Léon : vélos, casques, antivols, entretien et réparations. Vous n'achetez rien."],
  ["Et si un vélo est abîmé ou non rendu ?", "Une caution est bloquée sur la carte du client. C’est moi qui contrôle les vélos et qui la libère : vous n’avez rien à gérer."],
  ["Je ne suis pas là à l'arrivée ou au départ.", "Formule autonome : un cadenas à code ou une boîte à clés à code, changé à chaque réception. 15 % pour vous."],
  ["Quand cela démarre-t-il ?", "Pour la saison 2027."],
];

export default function Hebergeurs() {
  return (
    <>
      <SiteHeader />
      <PageHero eyebrow="Gîtes, chambres d'hôtes, petits hôtels" title="Un revenu en plus. Zéro investissement.">
        Vous accueillez, je m'occupe des vélos. Vos hôtes réservent en ligne, vous touchez une commission sur chaque location. Sans achat, sans abonnement, sans encaisser.
      </PageHero>
      <main className="mx-auto flex max-w-none flex-col gap-10 p-6 md:px-12">
        <div className="flex flex-wrap gap-3">
          <a href="#contact" className="inline-flex min-h-12 items-center justify-center rounded-pill bg-forest px-6 font-button font-bold text-white hover:opacity-90">Je veux en profiter</a>
          <a href="#simulateur" className="inline-flex min-h-12 items-center justify-center rounded-pill border border-forest bg-white px-6 font-button font-bold text-forest hover:bg-sage/20">Estimer mes revenus</a>
        </div>

        <section aria-labelledby="pour-qui" className="flex flex-col gap-3">
          <h2 id="pour-qui" className="font-display text-4xl font-bold text-forest md:text-5xl">Fait pour les petits hébergements</h2>
          <ul className="flex flex-wrap gap-2">
            {["Gîtes", "Chambres d'hôtes", "Cabanes, yourtes et insolites", "Petits hôtels de charme", "Campings à la ferme"].map((t) => (
              <li key={t} className="rounded-pill border border-forest bg-white px-4 py-2 font-medium text-forest">{t}</li>
            ))}
          </ul>
          <p>Pas besoin de place ni de personnel en plus : quelques vélos chez vous, et vos hôtes partent explorer la Loire à Vélo.</p>
        </section>

        <section aria-labelledby="zero" className="rounded-3xl bg-accent p-5 text-charcoal">
          <h2 id="zero" className="font-display text-4xl font-bold md:text-5xl">Formule gratuite : 0 € pour vous</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-3">
            {[["0 €", "d'abonnement"], ["0 €", "de matériel à acheter"], ["0 €", "d'installation"]].map(([n, t]) => (
              <li key={t} className="rounded-3xl bg-white/70 p-4 text-center">
                <p className="font-display text-5xl font-bold text-forest">{n}</p>
                <p className="text-sm">{t}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 font-medium">Vélos, casques, antivols, paiement, caution et entretien : tout est inclus.</p>
        </section>

        <section aria-labelledby="exemple" className="grid items-center gap-5 md:grid-cols-2">
          <div className="rounded-3xl border border-line bg-white p-6">
            <h2 id="exemple" className="font-display text-4xl font-bold text-forest md:text-5xl">Un exemple concret</h2>
            <p className="mt-3">Un client loue 2 vélos pendant 3 jours : 114 €.</p>
            <p className="mt-1 font-display text-5xl font-bold text-forest">28,50 € pour vous</p>
            <p className="mt-2 text-sm">Sans avoir rien avancé, rien encaissé, rien acheté.</p>
          </div>
          <div className="flex flex-col gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/photos/velos-chez-leon.jpg" alt="Les vélos Chez Léon" width={1400} height={783} loading="lazy" className="h-48 w-full rounded-3xl object-cover sm:h-56" />
            <p><strong className="text-forest">Je suis Antoine,</strong> loueur de vélos à Savonnières depuis deux ans. Je fournis et j&apos;entretiens les vélos : une activité de plus pour vos hôtes, sans rien changer à votre façon d&apos;accueillir.</p>
          </div>
        </section>

        <section aria-labelledby="comment" className="flex flex-col gap-4">
          <h2 id="comment" className="font-display text-5xl font-bold text-forest md:text-6xl">Comment ça marche</h2>
          <ol className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="flex flex-col gap-2 rounded-3xl border border-line bg-white p-5 transition hover:shadow-md">
                <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest font-bold text-white">{i + 1}</span>
                <span><strong className="text-forest">{title}.</strong> {text}</span>
              </li>
            ))}
          </ol>
        </section>

        <section id="contact" aria-labelledby="contact-t" className="scroll-mt-24 grid gap-5 rounded-3xl bg-accent p-5 text-charcoal sm:grid-cols-[110px_1fr]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/snookie/snookie.png" alt="Snookie, la mascotte de Chez Léon, avec son casque de vélo" width={680} height={880} loading="lazy" className="mx-auto hidden h-32 w-auto sm:block" />
          <div>
            <h2 id="contact-t" className="mb-2 font-display text-4xl font-bold">Intéressé ? Je vous rappelle.</h2>
            <p className="mb-3">Sans engagement. Le service démarre pour la saison 2027.</p>
            <HostLeadForm />
            <p className="mt-3 text-sm">
              Ou directement : <a className="font-bold underline" href="tel:+33644807189">06 44 80 71 89</a>
              {" · "}<a className="underline" href="mailto:chezleonlocationvelos@gmail.com">chezleonlocationvelos@gmail.com</a>
            </p>
          </div>
        </section>

        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
        <section aria-labelledby="formules" className="flex flex-col gap-4">
          <h2 id="formules" className="font-display text-5xl font-bold text-forest md:text-6xl">Deux formules</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <PhotoCard image="/photos/velo-colza.jpg" eyebrow="Gratuite · je suis présent" title="25 %" text="de chaque location pour vous. Vous êtes là : vous confiez les vélos à vos hôtes à leur arrivée et vous les reprenez à leur départ." />
            <PhotoCard image="/photos/savonnieres.jpg" eyebrow="Autonome · cadenas ou boîte à clés" title="15 %" text="de chaque location pour vous. Pour les arrivées sans personne : le client ouvre avec un code." />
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
          <div className="grid gap-4 sm:grid-cols-3">
            <PhotoCard href="/demo/partner" image="/photos/velos-chez-leon.jpg" eyebrow="Pour vous" title="Votre espace" text="Commissions et réservations." cta="Voir" />
            <PhotoCard href="/h/demo-camping-cher" image="/photos/famille/chez-leon-balade-chemin.jpg" eyebrow="Pour vos clients" title="Leur page" text="Ce que voit le vacancier." cta="Voir" />
            <PhotoCard href="/demo/yourte-castanea" image="/photos/famille/chez-leon-groupe-velos.jpg" eyebrow="Démo" title="Exemple de yourte" text="Réservations fictives, pas à pas." cta="Voir" />
          </div>
        </section>

        <section aria-labelledby="faq" className="grid gap-3 lg:grid-cols-2 lg:items-start">
          <h2 id="faq" className="font-display lg:col-span-2 text-5xl font-bold text-forest md:text-6xl">Vos questions</h2>
          {FAQ.map(([q, a]) => (
            <details key={q} className="rounded-3xl border border-line bg-white p-4">
              <summary className="cursor-pointer font-medium text-forest">{q}</summary>
              <p className="mt-2 text-sm">{a}</p>
            </details>
          ))}
        </section>

        
        <SiteFooter />
      </main>
    </>
  );
}
