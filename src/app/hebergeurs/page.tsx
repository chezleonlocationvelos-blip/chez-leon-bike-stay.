import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { PageHero } from "@/components/PageHero";
import { SiteFooter } from "@/components/SiteFooter";
import HostSimulator from "@/components/partner/HostSimulator";
import HostLeadForm from "@/components/partner/HostLeadForm";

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

/** Carte photo plein cadre, comme sur chezleonlocation.com : image, voile sombre, petite étiquette, grand titre, texte et bouton beige. */
function PhotoCard({ image, eyebrow, title, big, text, href, cta }: { image: string; eyebrow: string; title: string; big?: string; text: string; href?: string; cta?: string }) {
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

export default function Hebergeurs() {
  return (
    <>
      <SiteHeader />
      <PageHero eyebrow="Pour les hébergeurs" title="Un revenu en plus. Zéro investissement.">
        Vos hôtes réservent un vélo en ligne, vous touchez une commission sur chaque location. Sans achat, sans abonnement, sans encaisser.
      </PageHero>
      <main className="mx-auto flex max-w-none flex-col gap-10 p-6 md:px-12">
        <div className="flex flex-wrap gap-3">
          <a href="#contact" className="inline-flex min-h-12 items-center justify-center rounded-pill bg-forest px-6 font-button font-bold text-white hover:opacity-90">Je veux en profiter</a>
          <a href="#simulateur" className="inline-flex min-h-12 items-center justify-center rounded-pill border border-forest bg-white px-6 font-button font-bold text-forest hover:bg-sage/20">Estimer mes revenus</a>
        </div>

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
            <p><strong className="text-forest">Je suis Antoine,</strong> loueur de vélos à Savonnières depuis deux ans. Je fournis et j&apos;entretiens les vélos : une activité de plus pour vos hôtes, sans rien changer à votre organisation.</p>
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
            <PhotoCard image="/photos/velo-colza.jpg" eyebrow="Gratuite · je suis présent" title="25 %" text="de chaque location pour vous. Vous remettez et reprenez les vélos en main propre." />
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
            <PhotoCard href="/demo/yourte-castanea" image="/photos/famille/chez-leon-groupe-velos.jpg" eyebrow="Un cas réel" title="Une yourte" text="Pas à pas, avec ses vélos." cta="Voir" />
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
