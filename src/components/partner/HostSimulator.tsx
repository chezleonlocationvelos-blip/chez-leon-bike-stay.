"use client";

import { useId, useState } from "react";
import { euros } from "@/lib/format";

/** Journée d'un vélo classique, en centimes (même tarif que la réservation). */
const DAILY_CENTS = 1900;

const FORMULAS = [
  { code: "present", label: "Gratuite : je remets les vélos", bps: 2500 },
  { code: "autonome", label: "Autonome : boîte à clés", bps: 1500 },
] as const;

/** Simulateur grand public : combien rapporte l'accueil de vélos, selon la formule, le nombre de vélos et de jours loués. */
export default function HostSimulator() {
  const baseId = useId();
  const [formula, setFormula] = useState<(typeof FORMULAS)[number]["code"]>("present");
  const [bikes, setBikes] = useState(2);
  const [days, setDays] = useState(20);

  const bps = FORMULAS.find((f) => f.code === formula)!.bps;
  const perDay = Math.floor((DAILY_CENTS * bps) / 10000);
  const totalDays = bikes * days;
  const gross = totalDays * DAILY_CENTS;
  const yours = totalDays * perDay;

  return (
    <div className="rounded-xl2 border border-line bg-white p-5">
      <fieldset className="mb-5">
        <legend className="mb-2 font-medium">Votre formule</legend>
        <div className="flex flex-wrap gap-2">
          {FORMULAS.map((f) => (
            <label key={f.code} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-pill border px-4 ${formula === f.code ? "border-forest bg-forest text-white" : "border-line bg-white hover:bg-sage/20"}`}>
              <input type="radio" name={`${baseId}-formula`} value={f.code} checked={formula === f.code} onChange={() => setFormula(f.code)} className="sr-only" />
              <span>{f.label}</span>
              <span className="text-sm opacity-80">{f.bps / 100} %</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-5">
        <div>
          <div className="mb-1 flex items-baseline justify-between gap-3">
            <label htmlFor={`${baseId}-bikes`} className="font-medium">Vélos classiques dans votre établissement</label>
            <span className="font-bold text-forest">{bikes}</span>
          </div>
          <input id={`${baseId}-bikes`} type="range" min={1} max={10} step={1} value={bikes} onChange={(e) => setBikes(Number(e.target.value))}
            aria-valuetext={`${bikes} vélo${bikes > 1 ? "s" : ""}`} className="h-2 w-full cursor-pointer accent-forest" />
        </div>
        <div>
          <div className="mb-1 flex items-baseline justify-between gap-3">
            <label htmlFor={`${baseId}-days`} className="font-medium">Jours de location par vélo, sur la saison</label>
            <span className="font-bold text-forest">{days}</span>
          </div>
          <input id={`${baseId}-days`} type="range" min={0} max={90} step={1} value={days} onChange={(e) => setDays(Number(e.target.value))}
            aria-valuetext={`${days} jour${days > 1 ? "s" : ""}`} className="h-2 w-full cursor-pointer accent-forest" />
          <p className="mt-1 text-xs text-charcoal/70">La saison dure d&apos;avril à octobre : 20 jours, c&apos;est un vélo loué environ un jour sur dix.</p>
        </div>
      </div>

      <div className="mt-5 rounded-xl2 bg-cream p-4" aria-live="polite">
        <p className="text-sm">Ce que vous toucheriez sur la saison</p>
        <p className="text-4xl font-bold text-forest">{euros(yours)}</p>
        <p className="mt-1 text-sm text-charcoal/70">
          {euros(perDay)} par vélo et par jour de location, soit {totalDays} journée{totalDays > 1 ? "s" : ""} de location pour {euros(gross)} payés par vos clients.
        </p>
      </div>
      <p className="mt-3 text-xs text-charcoal/70">
        Estimation indicative au tarif d&apos;une journée de vélo classique ({euros(DAILY_CENTS)}), sans sacoches ni tarifs dégressifs. Ce n&apos;est pas un engagement de revenus.
      </p>
    </div>
  );
}
