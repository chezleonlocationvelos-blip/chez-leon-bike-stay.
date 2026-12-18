"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { normalizePromoCode, promoDiscountCents } from "@/lib/promo";
import { GIFT_MAX_CENTS, GIFT_MIN_CENTS, parseGiftAmount } from "@/lib/gift";

const field = "min-h-12 w-full rounded-2xl border border-line bg-white px-4 text-charcoal focus:border-forest focus:outline-none focus:ring-2 focus:ring-sage/40";
import { formatEuros, type Locale } from "@/lib/i18n";
const IDEAS = [3000, 5000, 8000, 12000];

export function GiftCardForm({ action, promoCode, locale = "fr" }: { action: (fd: FormData) => void; promoCode?: string; locale?: Locale }) {
  const en = locale === "en";
  const L = (fr: string, english: string) => (en ? english : fr);
  const euros = (c: number) => formatEuros(c, locale);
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
      <input type="hidden" name="locale" value={locale} />
      <div aria-hidden="true" className="absolute left-[-9999px]"><label>{L("Ne pas remplir", "Leave empty")}<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="flex flex-col gap-8">
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-4xl font-bold text-forest">{L("1. Combien offrir ?", "1. How much?")}</h2>
          <div className="flex flex-wrap gap-2">
            {IDEAS.map((c) => (
              <button key={c} type="button" onClick={() => setAmount(String(c / 100))}
                className={`min-h-11 rounded-full border px-5 font-bold transition ${parseGiftAmount(amount) === c ? "border-forest bg-forest text-white" : "border-line bg-white text-forest hover:border-forest/50"}`}>
                {euros(c)}
              </button>
            ))}
          </div>
          <label className="flex max-w-xs flex-col gap-1 text-sm text-charcoal">{L("Ou le montant de votre choix (en €)", "Or any amount you like (in €)")}
            <input name="amount" inputMode="decimal" required value={amount} onChange={(e) => setAmount(e.target.value)} className={field} />
          </label>
          <p className="text-sm text-charcoal/70">{en ? `From ${euros(GIFT_MIN_CENTS)} to ${euros(GIFT_MAX_CENTS)}.` : `De ${euros(GIFT_MIN_CENTS)} à ${euros(GIFT_MAX_CENTS)}.`}</p>
          {!cents && amount.trim() !== "" && <p className="text-sm text-[#8a5a2b]">{en ? `Please choose an amount between ${euros(GIFT_MIN_CENTS)} and ${euros(GIFT_MAX_CENTS)}.` : `Choisissez un montant entre ${euros(GIFT_MIN_CENTS)} et ${euros(GIFT_MAX_CENTS)}.`}</p>}
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="font-display text-4xl font-bold text-forest">{L("2. Pour qui ?", "2. Who is it for?")}</h2>
          <label className="flex flex-col gap-1 text-sm text-charcoal">{L("Prénom de la personne qui reçoit la carte", "First name of the person receiving the card")}
            <input name="recipient_name" required maxLength={60} placeholder={L("ex. Mamie Josette", "e.g. Granny Jo")} className={field} />
          </label>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="font-display text-4xl font-bold text-forest">{L("3. De la part de", "3. From")}</h2>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-sm text-charcoal">{L("Prénom", "First name")}<input name="first_name" required maxLength={80} autoComplete="given-name" className={field} /></label>
            <label className="flex flex-col gap-1 text-sm text-charcoal">{L("Nom", "Last name")}<input name="last_name" required maxLength={80} autoComplete="family-name" className={field} /></label>
          </div>
          <label className="flex flex-col gap-1 text-sm text-charcoal">{L("E-mail (pour recevoir la carte à imprimer)", "Email (to receive the printable card)")}<input type="email" name="email" required autoComplete="email" className={field} /></label>
          <label className="flex items-start gap-2 text-sm text-charcoal">
            <input type="checkbox" name="accept_terms" required className="mt-0.5 h-5 w-5 accent-forest" />
            {en
              ? <span>I accept the <a href="/conditions" target="_blank" className="underline">terms</a> and the <a href="/confidentialite" target="_blank" className="underline">privacy policy</a>. The card is valid for 1 year; any balance left after a ride is kept.</span>
              : <span>J&apos;accepte les <a href="/conditions" target="_blank" className="underline">conditions</a> et la <a href="/confidentialite" target="_blank" className="underline">politique de confidentialité</a>. La carte est valable 1 an ; s&apos;il reste un solde après une balade, il est gardé.</span>}
          </label>
        </section>
      </div>

      <aside className="lg:sticky lg:top-24">
        <div className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-6 shadow-[0_6px_24px_rgba(47,61,25,0.10)]">
          <div className="text-xs font-bold uppercase tracking-wide text-charcoal/60">{L("Votre carte cadeau", "Your gift card")}</div>
          <ul className="flex flex-col gap-1.5 text-sm text-charcoal">
            <li className="flex justify-between"><span>{L("Carte cadeau", "Gift card")}</span><span>{cents ? euros(cents) : "…"}</span></li>
            {discount > 0 && promo && <li className="flex justify-between font-medium text-forest"><span>{en ? `Code ${promo.code} (−${promo.percent_off}%)` : `Code ${promo.code} (−${promo.percent_off} %)`}</span><span>−{euros(discount)}</span></li>}
            <li className="mt-2 flex justify-between border-t border-line pt-3 text-base font-bold text-forest"><span>{L("À payer", "To pay")}</span><span>{price !== null ? euros(price) : "…"}</span></li>
          </ul>
          <div className="flex flex-col gap-1">
            <label htmlFor="promo_code" className="text-xs font-bold uppercase tracking-wide text-charcoal/60">{L("Code promo", "Promo code")}</label>
            <input id="promo_code" name="promo_code" value={promoInput} onChange={(e) => setPromoInput(e.target.value)} placeholder={L("Facultatif", "Optional")}
              autoComplete="off" spellCheck={false} className="min-h-11 w-full rounded-2xl border border-line bg-white px-4 uppercase text-charcoal placeholder:normal-case focus:border-forest focus:outline-none focus:ring-2 focus:ring-sage/40" />
            <p aria-live="polite" className="min-h-4 text-xs">
              {promoState === "ok" && promo && <span className="text-forest">{en ? `Code ${promo.code} applied: they receive ${cents ? euros(cents) : "the full amount"}, you pay ${promo.percent_off}% less.` : `Code ${promo.code} appliqué : la personne reçoit ${cents ? euros(cents) : "le montant entier"}, vous payez ${promo.percent_off} % de moins.`}</span>}
              {promoState === "bad" && <span className="text-[#8a5a2b]">{L("Ce code n’est pas valable.", "This code isn’t valid.")}</span>}
            </p>
          </div>
          <button type="submit" disabled={!cents || promoState === "bad" || promoState === "checking"}
            className="min-h-12 w-full rounded-full bg-accent px-6 font-button text-base font-bold text-charcoal transition hover:bg-[#dfc89f] active:scale-[0.98] disabled:opacity-50">
            {L("Payer et recevoir la carte", "Pay and get the card")}
          </button>
          <p className="text-center text-xs text-charcoal/70">{L("Paiement sécurisé par carte. La carte à imprimer arrive par e-mail juste après.", "Secure card payment. The printable card arrives by email right after.")}</p>
          <div className="flex items-center gap-3 rounded-2xl bg-[#f6f1e7] p-3">
            <img src="/snookie/snookie.png" alt="" width={680} height={880} className="h-16 w-auto flex-none" />
            <p className="text-sm text-charcoal">{L("Je m’occupe de l’emballage. Bon, je l’ai un peu mangé.", "I’ll take care of the wrapping. Well, I may have chewed it a bit.")}</p>
          </div>
        </div>
      </aside>
    </form>
  );
}
