/* eslint-disable @next/next/no-img-element */
import { PrintButton } from "./PrintButton";

type Props = {
  recipient: string;
  from: string;
  /** Ce qui est offert, en une ligne : « 50 € de balade à vélo » ou « Une balade à vélo sur la Loire ». */
  headline: string;
  details: string[];
  code?: { label: string; value: string };
  footnote: string;
  locale?: "fr" | "en";
};

/** Carte cadeau à imprimer (A4, carte à découper au centre). À l'écran : la carte et un bouton « Imprimer ». */
export function GiftCardPrint(p: Props) {
  const en = p.locale === "en";
  return (
    <main className="mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 py-10 print:p-0">
      <style>{`@page { size: A4 landscape; margin: 12mm; } @media print { body { background: #fff !important; } .no-print { display: none !important; } }`}</style>
      <div className="no-print flex flex-col items-center gap-3 text-center">
        <p className="text-charcoal">{en ? "Your gift card is ready. Print it, cut it out and pop it under the tree." : "Votre carte cadeau est prête. Imprimez-la, découpez-la, et glissez-la sous le sapin."}</p>
        <PrintButton label={en ? "Print the card" : "Imprimer la carte"} />
      </div>

      <section className="relative w-full max-w-[860px] overflow-hidden rounded-[18px] border-2 border-dashed border-forest/50 bg-[#F1E6D2] p-2 print:max-w-none"
        style={{ WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" }}>
        <div className="relative grid grid-cols-[minmax(0,1fr)_210px] gap-6 rounded-[12px] bg-[#F1E6D2] px-10 pb-8 pt-8 text-charcoal sm:grid-cols-[minmax(0,1fr)_240px]">
          <div className="flex min-w-0 flex-col gap-3">
            <div className="flex items-center gap-3">
              <img src="/logo.png" alt="Chez Léon" width={56} height={56} className="h-14 w-14" />
              <span className="rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-charcoal">{en ? "Gift card" : "Carte cadeau"}</span>
            </div>
            <p className="font-display text-4xl font-bold leading-none text-forest">{en ? "For" : "Pour"} {p.recipient}</p>
            <h1 className="font-display text-6xl font-bold leading-[0.9] text-charcoal">{p.headline}</h1>
            <ul className="flex flex-col gap-1 text-base">
              {p.details.map((d) => <li key={d}>{d}</li>)}
            </ul>
            {p.code && (
              <div className="mt-1 w-fit rounded-2xl border-2 border-dashed border-charcoal/40 bg-white px-5 py-3">
                <div className="text-xs font-bold uppercase tracking-[0.1em] text-charcoal/70">{p.code.label}</div>
                <div className="font-mono text-2xl font-bold tracking-[0.12em]">{p.code.value}</div>
              </div>
            )}
            <p className="mt-2 font-display text-3xl font-bold leading-none">{en ? "From" : "De la part de"} {p.from}</p>
          </div>
          <div className="relative flex flex-col items-center justify-end">
            <div className="mb-2 rounded-2xl bg-white px-4 py-3 text-center text-sm font-bold leading-snug shadow-sm">
              {en ? "I did the wrapping myself. Have a lovely ride!" : "C’est moi qui ai fait l’emballage. Bonne balade !"}
            </div>
            <img src="/snookie/snookie.png" alt="Snookie, la mascotte de Chez Léon" width={680} height={880} className="h-auto w-[190px] sm:w-[220px]" />
          </div>
        </div>
        <div className="rounded-b-[12px] bg-charcoal px-10 py-3 text-sm font-bold text-accent">
          {p.footnote}
        </div>
      </section>
    </main>
  );
}
