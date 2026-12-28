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
  ["Je ne suis pas là à l'arrivée ou au départ de mes clients.", "C'est la formule autonome : un cadenas à code ou une boîte à clés à code, dont vous changez le code à chaque réception, avec 15 % de chaque location pour vous."],
  ["Quand cela démarre-t-il ?", "Pour la saison 2027. Vous pouvez dès maintenant parcourir une démonstration, puis nous en parler."],
];

export default function Hebergeurs() {
  return (
    <>
      <SiteHeader />
      <PageHero eyebrow="Pour les hébergeurs" title="Proposez des vélos à vos clients">
        Sur la Loire à Vélo, vos hôtes cherchent un vélo. Avec Chez Léon Bike &amp; Stay, vous leur en proposez sans acheter de matériel, sans abonnement et sans encaisser : ils réservent et paient en ligne, et vous touchez une commission sur chaque location.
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
          <p className="mt-4 font-medium">Et tout est inclus :</p>
          <ul className="mt-1 grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
            {["Les vélos, casques et antivols fournis par Chez Léon", "Votre page de réservation et votre QR code prêt à imprimer", "Le paiement, la caution et les remboursements gérés pour vous", "L'entretien et la réparation des vélos", "Votre espace hébergeur et le suivi de vos commissions", "Un guide de prise en main pour vous et vos clients"].map((t) => (
              <li key={t} className="flex gap-2"><span aria-hidden="true" className="font-bold text-forest">✓</span><span>{t}</span></li>
            ))}
          </ul>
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
              <p className="mt-3 text-sm">Vous remettez et reprenez les vélos en main propre. Aucun matériel à acheter.</p>
            </div>
            <div className="rounded-xl2 border border-line bg-white p-5">
              <p className="text-sm font-bold uppercase tracking-wide text-forest">Autonome</p>
              <p className="font-display text-3xl font-bold text-forest">Cadenas ou boîte à clés</p>
              <p className="mt-2 text-4xl font-bold">15 %</p>
              <p className="text-sm">de chaque location pour vous</p>
              <p className="mt-3 text-sm">Pour les arrivées et départs sans personne : le client ouvre un cadenas à code ou récupère la clé dans une boîte à code, et vous changez le code à chaque réception.</p>
            </div>
          </div>
          <p className="rounded-xl2 bg-sage/20 p-4 text-sm">
            Exemple : un client loue 2 vélos pendant 3 jours, soit 114 €. En formule gratuite, vous touchez 28,50 €. En formule autonome, 17,10 €.
          </p>
        </section>

        <section id="simulateur" aria-labelledby="simu" className="scroll-mt-24 flex flex-col gap-4">
          <h2 id="simu" className="font-display text-5xl font-bold text-forest md:text-6xl">Estimez ce que cela peut rapporter</h2>
          <HostSimulator />
        </section>

        </div>

        <section aria-labelledby="demos" className="flex flex-col gap-4">
          <h2 id="demos" className="font-display text-5xl font-bold text-forest md:text-6xl">Découvrez-le vous-même</h2>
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
            <p>Une question, une idée ? Je vous réponds rapidement et sans engagement. Le service démarre pour la saison 2027.</p>
            <p className="mt-3 text-sm">
              <a className="font-bold underline" href="mailto:chezleonlocationvelos@gmail.com">chezleonlocationvelos@gmail.com</a>
              {" · "}<a className="underline" href="tel:+33644807189">06 44 80 71 89</a>
            </p>
            <p className="mt-1 text-sm">Antoine, Chez Léon – location de vélos à Savonnières.</p>
          </div>
        </section>
        <SiteFooter />
      </main>
    </>
  );
}
