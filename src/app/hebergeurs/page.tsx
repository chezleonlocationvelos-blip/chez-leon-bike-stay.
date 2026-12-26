import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import HostSimulator from "@/components/partner/HostSimulator";

export const metadata: Metadata = {
  title: "Hébergeurs : proposez des vélos à vos clients – Chez Léon Bike & Stay",
  description: "Campings, gîtes, hôtels, chambres d'hôtes : proposez la location de vélos à vos clients sur la Loire à Vélo, sans achat de matériel, et touchez une commission sur chaque location.",
};

const STEPS: [string, string][] = [
  ["Vous affichez un QR code", "Nous vous le fournissons, prêt à imprimer. Votre établissement a sa propre page de réservation."],
  ["Vos clients réservent et paient en ligne", "Les dates, les prix, le paiement et la caution se passent sur la page, sans que vous encaissiez quoi que ce soit."],
  ["Vous remettez les vélos", "À l'arrivée du client, vous lui remettez les vélos en main propre, avec casque et antivol. Un clic sur « Vélos remis »."],
  ["Vous touchez votre part", "Une fois la location terminée, votre commission vous est versée automatiquement."],
];

const FAQ: [string, string][] = [
  ["Qui fournit les vélos ?", "Chez Léon. Vous n'achetez aucun vélo et vous n'avez aucun abonnement à payer."],
  ["Qui s'occupe des réparations et de l'entretien ?", "Chez Léon contrôle les vélos et les remet en état. Vous signalez simplement un problème."],
  ["Combien de temps cela me prend-il ?", "Environ un quart d'heure par location : remettre les vélos à l'arrivée, les reprendre au départ. Rien d'autre à gérer."],
  ["Et si le client ne rend pas le vélo ou l'abîme ?", "Une caution est bloquée sur sa carte avant le retrait. Elle n'est libérée qu'une fois les vélos contrôlés par Chez Léon."],
  ["Je ne suis pas là à l'arrivée ou au départ de mes clients.", "C'est la formule autonome : une boîte à clés à code, dont vous changez le code à chaque réception, avec 15 % de chaque location pour vous."],
  ["Quand cela démarre-t-il ?", "Pour la saison 2027. Vous pouvez dès maintenant parcourir une démonstration, puis nous en parler."],
];

export default function Hebergeurs() {
  return (
    <>
      <div className="mx-auto max-w-none"><SiteHeader /></div>
      <main className="mx-auto flex max-w-none flex-col gap-10 p-6 md:px-12">
        <figure className="overflow-hidden rounded-xl2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/velos-chez-leon.jpg" alt="Deux vélos Chez Léon posés contre un muret en pierre, au bord d'un canal en Touraine" width={1400} height={783} className="h-56 w-full object-cover sm:h-72" />
        </figure>

        <header>
          <p className="mb-2 text-sm font-bold uppercase tracking-wide text-forest">Pour les hébergeurs</p>
          <h1 className="text-5xl font-bold text-forest md:text-6xl">Proposez des vélos à vos clients</h1>
          <p className="mt-3 max-w-2xl text-lg">
            Sur la Loire à Vélo, vos hôtes cherchent un vélo. Avec Chez Léon Bike &amp; Stay, vous leur en proposez sans acheter de matériel, sans abonnement
            et sans encaisser : ils réservent et paient en ligne, et vous touchez une commission sur chaque location.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/demo/partner" className="inline-flex min-h-12 items-center justify-center rounded-pill bg-forest px-6 font-button font-bold text-white hover:bg-forest/90">Voir l&apos;espace hébergeur</Link>
            <a href="#simulateur" className="inline-flex min-h-12 items-center justify-center rounded-pill border border-forest/30 bg-accent px-6 font-button font-bold text-charcoal hover:bg-[#dfc89f]">Estimer mes revenus</a>
          </div>
        </header>

        <section aria-labelledby="comment" className="flex flex-col gap-4">
          <h2 id="comment" className="font-display text-4xl font-bold text-forest">Comment ça marche</h2>
          <ol className="flex flex-col gap-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="flex items-center gap-3 rounded-xl2 border border-line bg-white p-4">
                <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest font-bold text-white">{i + 1}</span>
                <span><strong>{title}.</strong> {text}</span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="formules" className="flex flex-col gap-4">
          <h2 id="formules" className="font-display text-4xl font-bold text-forest">Deux formules</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl2 border border-line bg-white p-5">
              <p className="text-sm font-bold uppercase tracking-wide text-forest">Gratuite</p>
              <p className="font-display text-3xl font-bold text-forest">Je suis présent</p>
              <p className="mt-2 text-4xl font-bold">25 %</p>
              <p className="text-sm">de chaque location pour vous</p>
              <p className="mt-3 text-sm">Vous remettez et reprenez les vélos en main propre. Aucun matériel à acheter.</p>
            </div>
            <div className="rounded-xl2 border border-line bg-white p-5">
              <p className="text-sm font-bold uppercase tracking-wide text-forest">Autonome</p>
              <p className="font-display text-3xl font-bold text-forest">Boîte à clés</p>
              <p className="mt-2 text-4xl font-bold">15 %</p>
              <p className="text-sm">de chaque location pour vous</p>
              <p className="mt-3 text-sm">Pour les arrivées et départs sans personne : le client récupère les clés dans une boîte à code, que vous changez à chaque réception.</p>
            </div>
          </div>
          <p className="rounded-xl2 bg-sage/20 p-4 text-sm">
            Exemple : un client loue 2 vélos pendant 3 jours, soit 114 €. En formule gratuite, vous touchez 28,50 €. En formule autonome, 17,10 €.
          </p>
        </section>

        <section id="simulateur" aria-labelledby="simu" className="scroll-mt-24 flex flex-col gap-4">
          <h2 id="simu" className="font-display text-4xl font-bold text-forest">Estimez ce que cela peut rapporter</h2>
          <HostSimulator />
        </section>

        <section aria-labelledby="demos" className="flex flex-col gap-4">
          <h2 id="demos" className="font-display text-4xl font-bold text-forest">Découvrez-le vous-même</h2>
          <p>Des démonstrations avec des données fictives, sans mot de passe : vous ne pouvez rien casser.</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <Link href="/demo/partner" className="rounded-xl2 border border-line bg-white p-5 hover:bg-sage/20">
              <span className="font-display text-3xl font-bold text-forest">Votre espace</span>
              <span className="mt-1 block text-sm">Commission, jauge, QR code, vélos et réservations d&apos;un camping d&apos;exemple.</span>
            </Link>
            <Link href="/h/demo-camping-cher" className="rounded-xl2 border border-line bg-white p-5 hover:bg-sage/20">
              <span className="font-display text-3xl font-bold text-forest">Vos clients</span>
              <span className="mt-1 block text-sm">La page de réservation qu&apos;ouvre le vacancier en scannant le QR code.</span>
            </Link>
            <Link href="/demo/yourte-castanea" className="rounded-xl2 border border-line bg-white p-5 hover:bg-sage/20">
              <span className="font-display text-3xl font-bold text-forest">Un cas réel</span>
              <span className="mt-1 block text-sm">L&apos;exemple d&apos;une yourte avec ses vélos classiques, pas à pas.</span>
            </Link>
          </div>
        </section>

        <section aria-labelledby="faq" className="flex flex-col gap-3">
          <h2 id="faq" className="font-display text-4xl font-bold text-forest">Vos questions</h2>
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
            <p>Une question, une idée ? Je vous réponds rapidement et sans engagement. Le service démarre pour la saison 2027.</p>
            <p className="mt-3 text-sm">
              <a className="font-bold underline" href="mailto:chezleonlocationvelos@gmail.com">chezleonlocationvelos@gmail.com</a>
              {" · "}<a className="underline" href="tel:+33644807189">06 44 80 71 89</a>
            </p>
            <p className="mt-1 text-sm">Antoine, Chez Léon – location de vélos à Savonnières.</p>
          </div>
        </section>
      </main>
    </>
  );
}
