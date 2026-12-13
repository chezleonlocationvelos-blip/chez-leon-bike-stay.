"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { normalizePromoCode, promoDiscountCents } from "@/lib/promo";
import { GIFT_MAX_CENTS, GIFT_MIN_CENTS, parseGiftAmount } from "@/lib/gift";

const field = "min-h-12 w-full rounded-2xl border border-line bg-white px-4 text-charcoal focus:border-forest focus:outline-none focus:ring-2 focus:ring-sage/40";
const euros = (c: number) => (c / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: c % 100 === 0 ? 0 : 2 });
const IDEAS = [3000, 5000, 8000, 12000];

export function GiftCardForm({ action, promoCode }: { action: (fd: FormData) => void; promoCode?: string }) {
  const [amount, setAmount] = useState("50");
  const [promoInput, setPromoInput] = useState(normalizePromoCode(promoCode));
  const [promo, setPromo] = useState<{ code: string; percent_off: number } | null>(null);
  const [promoState, setPromoState] = useState<"idle" | "checking" | "ok" | "bad">("idle");

  useEffect(() => {
    const code = normalizePromoCode(promoInput);
    if (!code) { setPromo(null); setPromoState("idle"); return; }
    const ctrl = new AbortController();
    setPromoState("checking");
    const t = setTimeout(() => {
      fetch(`/api/promo?${new URLSearchParams({ slug: "boutique-savonnieres", code })}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((j) => { if (j.ok) { setPromo(j); setPromoState("ok"); } else { setPromo(null); setPromoState("bad"); } })
        .catch(() => {});
    }, 350);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [promoInput]);

  const cents = parseGiftAmount(amount);
  const discount = cents && promo ? promoDiscountCents(cents, promo.percent_off) : 0;
  const price = cents ? cents - discount : null;

  return (
    <form action={action} className="flex flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-12">
      <div aria-hidden="true" className="absolute left-[-9999px]"><label>Ne pas remplir<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="flex flex-col gap-8">
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-4xl font-bold text-forest">1. Combien offrir ?</h2>
          <div className="flex flex-wrap gap-2">
            {IDEAS.map((c) => (
              <button key={c} type="button" onClick={() => setAmount(String(c / 100))}
                className={`min-h-11 rounded-full border px-5 font-bold transition ${parseGiftAmount(amount) === c ? "border-forest bg-forest text-white" : "border-line bg-white text-forest hover:border-forest/50"}`}>
                {euros(c)}
              </button>
            ))}
          </div>
          <label className="flex max-w-xs flex-col gap-1 text-sm text-charcoal">Ou le montant de votre choix (en €)
            <input name="amount" inputMode="decimal" required value={amount} onChange={(e) => setAmount(e.target.value)} className={field} />
          </label>
          <p className="text-sm text-charcoal/70">De {euros(GIFT_MIN_CENTS)} à {euros(GIFT_MAX_CENTS)}.</p>
          {!cents && amount.trim() !== "" && <p className="text-sm text-[#8a5a2b]">Choisissez un montant entre {euros(GIFT_MIN_CENTS)} et {euros(GIFT_MAX_CENTS)}.</p>}
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="font-display text-4xl font-bold text-forest">2. Pour qui ?</h2>
          <label className="flex flex-col gap-1 text-sm text-charcoal">Prénom de la personne qui reçoit la carte
            <input name="recipient_name" required maxLength={60} placeholder="ex. Mamie Josette" className={field} />
          </label>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="font-display text-4xl font-bold text-forest">3. De la part de</h2>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-sm text-charcoal">Prénom<input name="first_name" required maxLength={80} autoComplete="given-name" className={field} /></label>
            <label className="flex flex-col gap-1 text-sm text-charcoal">Nom<input name="last_name" required maxLength={80} autoComplete="family-name" className={field} /></label>
          </div>
          <label className="flex flex-col gap-1 text-sm text-charcoal">E-mail (pour recevoir la carte à imprimer)<input type="email" name="email" required autoComplete="email" className={field} /></label>
          <label className="flex items-start gap-2 text-sm text-charcoal">
            <input type="checkbox" name="accept_terms" required className="mt-0.5 h-5 w-5 accent-forest" />
            <span>J&apos;accepte les <a href="/conditions" target="_blank" className="underline">conditions</a> et la <a href="/confidentialite" target="_blank" className="underline">politique de confidentialité</a>. La carte est valable 1 an ; s&apos;il reste un solde après une balade, il est gardé.</span>
          </label>
        </section>
      </div>

      <aside className="lg:sticky lg:top-24">
        <div className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-6 shadow-[0_6px_24px_rgba(47,61,25,0.10)]">
          <div className="text-xs font-bold uppercase tracking-wide text-charcoal/60">Votre carte cadeau</div>
          <ul className="flex flex-col gap-1.5 text-sm text-charcoal">
            <li className="flex justify-between"><span>Carte cadeau</span><span>{cents ? euros(cents) : "…"}</span></li>
            {discount > 0 && promo && <li className="flex justify-between font-medium text-forest"><span>Code {promo.code} (−{promo.percent_off} %)</span><span>−{euros(discount)}</span></li>}
            <li className="mt-2 flex justify-between border-t border-line pt-3 text-base font-bold text-forest"><span>À payer</span><span>{price !== null ? euros(price) : "…"}</span></li>
          </ul>
          <div className="flex flex-col gap-1">
            <label htmlFor="promo_code" className="text-xs font-bold uppercase tracking-wide text-charcoal/60">Code promo</label>
            <input id="promo_code" name="promo_code" value={promoInput} onChange={(e) => setPromoInput(e.target.value)} placeholder="Facultatif"
              autoComplete="off" spellCheck={false} className="min-h-11 w-full rounded-2xl border border-line bg-white px-4 uppercase text-charcoal placeholder:normal-case focus:border-forest focus:outline-none focus:ring-2 focus:ring-sage/40" />
            <p aria-live="polite" className="min-h-4 text-xs">
              {promoState === "ok" && promo && <span className="text-forest">Code {promo.code} appliqué : la personne reçoit {cents ? euros(cents) : "le montant entier"}, vous payez {promo.percent_off} % de moins.</span>}
              {promoState === "bad" && <span className="text-[#8a5a2b]">Ce code n&apos;est pas valable.</span>}
            </p>
          </div>
          <button type="submit" disabled={!cents || promoState === "bad" || promoState === "checking"}
            className="min-h-12 w-full rounded-full bg-accent px-6 font-button text-base font-bold text-charcoal transition hover:bg-[#dfc89f] active:scale-[0.98] disabled:opacity-50">
            Payer et recevoir la carte
          </button>
          <p className="text-center text-xs text-charcoal/70">Paiement sécurisé par carte. La carte à imprimer arrive par e-mail juste après.</p>
          <div className="flex items-center gap-3 rounded-2xl bg-[#f6f1e7] p-3">
            <img src="/snookie/snookie.png" alt="" width={680} height={880} className="h-16 w-auto flex-none" />
            <p className="text-sm text-charcoal">Je m&apos;occupe de l&apos;emballage. Bon, je l&apos;ai un peu mangé.</p>
          </div>
        </div>
      </aside>
    </form>
  );
}
