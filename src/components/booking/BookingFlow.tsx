"use client";
import { useEffect, useMemo, useState } from "react";
import { computeQuote, type BikeTypePricing } from "@/lib/pricing";
import { accessoryField, qtyField } from "@/lib/reservations/fields";
import { sharedFree, stockBase } from "@/lib/reservations/shared-stock";
import { normalizePromoCode, promoDiscountCents } from "@/lib/promo";
import { giftUseCents, normalizeGiftCode } from "@/lib/gift";
import { ACCESSORY_MOMENTS, BIKE_MOMENTS, SIZE_GUIDE } from "@/lib/booking/experience";

type Slot = { id: string; start: string; end: string };
type BikeType = BikeTypePricing & { id: string; code: string; label: string; sizes: string[] };
type Accessory = { id: string; code: string; label: string; daily_price_cents: number; stock: number };
type Mode = "days" | "half_day";
type Avail = { bikes: Record<string, number>; accessories: Record<string, number>; billedDays: number } | { error: string } | null;

type Props = {
  action: (fd: FormData) => void;
  slug: string;
  counter: boolean;
  today: string;
  slots: Slot[];
  initial: { mode: Mode; start: string; end: string; date: string; slot: string };
  types: BikeType[];
  accessories: Accessory[];
  rating?: { score: string; count: number; url: string };
  pickup?: { address: string; hours?: string | null };
  /** Code promo déjà rempli (lien ?code=NOEL20). */
  promoCode?: string;
  /** Code de carte cadeau déjà rempli (lien ?carte=SNOOK-…). */
  giftCode?: string;
};

const MAX = 10;
const euros = (c: number) =>
  (c / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: c % 100 === 0 ? 0 : 2 });
const day = (d: string) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const hh = (t: string) => t.replace(":00", "h").replace(":", "h");
const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86_400_000) + 1;
const keyOf = (code: string, size: string | null) => (size ? `${code}__${size}` : code);

const field = "min-h-12 w-full rounded-2xl border border-line bg-white px-4 text-charcoal focus:border-forest focus:outline-none focus:ring-2 focus:ring-sage/40";
const roundBtn = "flex h-10 w-10 flex-none items-center justify-center rounded-full border border-forest/40 text-xl text-forest transition hover:border-forest hover:bg-sage/10 active:scale-95 disabled:border-line disabled:text-line disabled:hover:bg-transparent";

function Check() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 flex-none text-sage" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 10.5l4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Counter({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center gap-3">
      <button type="button" className={roundBtn} onClick={() => onChange(value - 1)} disabled={value === 0} aria-label={`Retirer : ${label}`}>−</button>
      <span className="w-6 text-center text-lg font-bold text-forest" aria-live="polite">{value}</span>
      <button type="button" className={roundBtn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`Ajouter : ${label}`}>+</button>
    </div>
  );
}

function Scarcity({ free, loaded }: { free: number | undefined; loaded: boolean }) {
  if (!loaded || free === undefined) return null;
  if (free === 0) return <span className="rounded-full bg-[#f3ece4] px-2.5 py-0.5 text-xs font-medium text-[#8a5a2b]">Complet sur ces dates</span>;
  if (free <= 2) return <span className="rounded-full bg-accent/60 px-2.5 py-0.5 text-xs font-medium text-forest">Plus que {free} sur ces dates</span>;
  return null;
}

/**
 * Parcours de réservation façon « séjour » : on choisit d'abord la date, on ne voit que ce qui reste libre,
 * le total se met à jour en direct dans une carte récapitulative (barre fixe en bas sur téléphone).
 * Les champs envoyés sont les mêmes qu'avant : le serveur recalcule et revérifie tout.
 */
export function BookingFlow(p: Props) {
  const [mode, setMode] = useState<Mode>(p.initial.mode);
  const [start, setStart] = useState(p.initial.start);
  const [end, setEnd] = useState(p.initial.end);
  const [date, setDate] = useState(p.initial.date);
  const [slot, setSlot] = useState(p.initial.slot);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [acc, setAcc] = useState<Record<string, number>>({});
  const [avail, setAvail] = useState<Avail>(null);
  const [promoInput, setPromoInput] = useState(normalizePromoCode(p.promoCode));
  const [promo, setPromo] = useState<{ code: string; percent_off: number } | null>(null);
  const [promoState, setPromoState] = useState<"idle" | "checking" | "ok" | "bad">("idle");

  const [isGift, setIsGift] = useState(false);
  const [giftInput, setGiftInput] = useState(p.giftCode ?? "");
  const [giftCard, setGiftCard] = useState<{ code: string; balance_cents: number } | null>(null);
  const [giftState, setGiftState] = useState<"idle" | "checking" | "ok" | "bad">("idle");

  // Vérification de la carte cadeau (solde affiché ; le serveur revérifie à la réservation).
  useEffect(() => {
    const code = normalizeGiftCode(giftInput);
    if (!giftInput.trim()) { setGiftCard(null); setGiftState("idle"); return; }
    if (!code) { setGiftCard(null); setGiftState(giftInput.replace(/[^a-z0-9]/gi, "").length >= 13 ? "bad" : "idle"); return; }
    const ctrl = new AbortController();
    setGiftState("checking");
    const t = setTimeout(() => {
      fetch(`/api/carte-cadeau?${new URLSearchParams({ code })}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((j) => { if (j.ok) { setGiftCard({ code: j.code, balance_cents: j.balance_cents }); setGiftState("ok"); } else { setGiftCard(null); setGiftState("bad"); } })
        .catch(() => {});
    }, 350);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [giftInput]);

  // Vérification du code promo (le serveur la refait à la réservation).
  useEffect(() => {
    const code = normalizePromoCode(promoInput);
    if (!code) { setPromo(null); setPromoState("idle"); return; }
    const ctrl = new AbortController();
    setPromoState("checking");
    const t = setTimeout(() => {
      fetch(`/api/promo?${new URLSearchParams({ slug: p.slug, code })}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((j) => { if (j.ok) { setPromo({ code: j.code, percent_off: j.percent_off }); setPromoState("ok"); } else { setPromo(null); setPromoState("bad"); } })
        .catch(() => {});
    }, 350);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [promoInput, p.slug]);

  // Stock libre sur la période choisie
  useEffect(() => {
    const ctrl = new AbortController();
    const q = new URLSearchParams(
      mode === "half_day" ? { slug: p.slug, mode, date, slot } : { slug: p.slug, mode, start_date: start, end_date: end },
    );
    const t = setTimeout(() => {
      fetch(`/api/disponibilites?${q}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((j) => setAvail(j))
        .catch(() => {});
    }, 200);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [p.slug, mode, start, end, date, slot]);

  const loaded = !!avail && !("error" in avail);
  const freeBike = (code: string, size: string | null) => (loaded ? (avail as { bikes: Record<string, number> }).bikes[keyOf(code, size)] ?? 0 : undefined);
  const freeAcc = (code: string) => (loaded ? (avail as { accessories: Record<string, number> }).accessories[code] ?? 0 : undefined);
  /** Maximum choisissable : une paire de sacoches et une sacoche seule partagent le même stock. */
  const accMax = (code: string, stock: number) => {
    const base = stockBase(code);
    const baseAcc = p.accessories.find((x) => x.code === base);
    if (!baseAcc || base === code && !p.accessories.some((x) => x.code !== code && stockBase(x.code) === base)) return freeAcc(code) ?? stock;
    const others = Object.fromEntries(p.accessories.filter((x) => x.code !== code && stockBase(x.code) === base).map((x) => [x.code, acc[x.code] ?? 0]));
    return sharedFree([code], { [base]: freeAcc(base) ?? baseAcc.stock }, others)[code];
  };

  // Si le stock baisse (autres dates), on ramène les quantités au possible.
  useEffect(() => {
    if (!loaded) return;
    setQty((q) => {
      const n = { ...q };
      for (const t of p.types) for (const s of t.sizes.length ? t.sizes : [null]) {
        const k = keyOf(t.code, s);
        if ((n[k] ?? 0) > (freeBike(t.code, s) ?? MAX)) n[k] = freeBike(t.code, s) ?? 0;
      }
      return n;
    });
    setAcc((a) => {
      const n = { ...a };
      for (const x of p.accessories) if ((n[x.code] ?? 0) > (freeAcc(x.code) ?? x.stock)) n[x.code] = freeAcc(x.code) ?? 0;
      return n;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [avail]);

  const nbDays = mode === "half_day" ? 1 : Math.max(1, daysBetween(start, end));
  const bikeLines = p.types.flatMap((t) =>
    (t.sizes.length ? t.sizes : [null]).map((s) => ({ t, size: s, n: qty[keyOf(t.code, s)] ?? 0 })).filter((l) => l.n > 0),
  );
  const accLines = p.accessories.map((a) => ({ a, n: acc[a.code] ?? 0 })).filter((l) => l.n > 0);
  const bikesCount = bikeLines.reduce((s, l) => s + l.n, 0);

  const quote = useMemo(() => {
    if (bikesCount === 0) return null;
    try {
      return computeQuote({
        duration: mode === "half_day" ? { kind: "half_day" } : { kind: "days", days: nbDays },
        bikes: bikeLines.map((l) => ({ pricing: l.t, quantity: l.n })),
        accessories: accLines.map((l) => ({ daily_price_cents: l.a.daily_price_cents, quantity: l.n })),
      });
    } catch { return null; }
  }, [bikeLines, accLines, mode, nbDays, bikesCount]);

  const discount = quote && promo ? promoDiscountCents(quote.total_cents, promo.percent_off) : 0;
  const giftCents = quote && giftCard ? giftUseCents(giftCard.balance_cents, quote.total_cents - discount) : 0;
  const toPay = quote ? quote.total_cents - discount - giftCents : 0;

  const lineTotal = (t: BikeType, n: number) =>
    computeQuote({ duration: mode === "half_day" ? { kind: "half_day" } : { kind: "days", days: nbDays }, bikes: [{ pricing: t, quantity: n }] }).bikes_cents;

  const slotObj = p.slots.find((s) => s.id === slot) ?? p.slots[0];
  const periodLabel = mode === "half_day"
    ? `${day(date)} · ${slotObj ? `${hh(slotObj.start)} – ${hh(slotObj.end)}` : ""}`
    : start === end ? `${day(start)} · la journée` : `${day(start)} → ${day(end)} · ${nbDays} jours`;
  const periodError = avail && "error" in avail ? (avail.error === "too_long" ? "30 jours maximum : choisissez une période plus courte." : "Ce créneau est déjà passé : choisissez une autre date.") : null;
  const minPrice = p.types.length ? Math.min(...p.types.map((t) => t.price_from_three_days_cents)) : null;

  const tab = (value: Mode, label: string, hint: string) => (
    <label className={`flex cursor-pointer flex-col rounded-2xl border px-4 py-3 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sage ${mode === value ? "border-forest bg-forest text-white" : "border-line bg-white text-forest hover:border-forest/50"}`}>
      <input type="radio" name="mode" value={value} checked={mode === value} onChange={() => setMode(value)} className="sr-only" />
      <span className="font-bold">{label}</span>
      <span className={`text-xs ${mode === value ? "text-white/80" : "text-charcoal/70"}`}>{hint}</span>
    </label>
  );

  const step = (n: number, title: string, sub?: string) => (
    <div className="flex items-start gap-3">
      <span className="mt-1 flex h-7 w-7 flex-none items-center justify-center rounded-full bg-forest text-sm font-bold text-white">{n}</span>
      <div>
        <h2 className="font-display text-4xl font-bold leading-none text-forest">{title}</h2>
        {sub && <p className="mt-1 text-sm text-charcoal/80">{sub}</p>}
      </div>
    </div>
  );

  return (
    <form action={p.action} className="flex flex-col gap-10 pb-28 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-12 lg:pb-0">
      <div aria-hidden="true" className="absolute left-[-9999px]"><label>Ne pas remplir<input name="website" tabIndex={-1} autoComplete="off" /></label></div>

      <div className="flex flex-col gap-12">
        {/* 1. Dates */}
        <section className="flex flex-col gap-4">
          {step(1, "Quand partez-vous en balade ?", p.counter ? "Départ de 9h à 12h ou de 14h à 18h30, retour jusqu'à 18h30." : undefined)}
          <div className="grid grid-cols-2 gap-3">
            {tab("days", "À la journée", "9h – 18h30")}
            {tab("half_day", "Demi-journée", "4 heures de balade")}
          </div>
          {mode === "days" ? (
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 text-sm text-charcoal">Départ
                <input type="date" name="start_date" min={p.today} value={start} required className={field}
                  onChange={(e) => { setStart(e.target.value); if (e.target.value > end) setEnd(e.target.value); }} />
              </label>
              <label className="flex flex-col gap-1 text-sm text-charcoal">Retour <span className="sr-only">(inclus)</span>
                <input type="date" name="end_date" min={start || p.today} value={end} required onChange={(e) => setEnd(e.target.value)} className={field} />
              </label>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 text-sm text-charcoal">Le
                <input type="date" name="date" min={p.today} value={date} required onChange={(e) => setDate(e.target.value)} className={field} />
              </label>
              <label className="flex flex-col gap-1 text-sm text-charcoal">Créneau
                <select name="slot" value={slot} onChange={(e) => setSlot(e.target.value)} className={field}>
                  {p.slots.map((sl) => <option key={sl.id} value={sl.id}>{hh(sl.start)} – {hh(sl.end)}</option>)}
                </select>
              </label>
            </div>
          )}
          {periodError && <p role="alert" className="rounded-2xl bg-[#f3ece4] p-3 text-sm text-[#8a5a2b]">{periodError}</p>}
        </section>

        {/* 2. Vélos */}
        <section className="flex flex-col gap-4">
          {step(2, "Qui vient rouler ?", "Un vélo par personne. Casque et antivol offerts avec chaque vélo.")}
          {p.types.length === 0 && (
            <p className="rounded-2xl bg-white p-4">Aucun vélo n'est encore proposé ici. Écrivez-nous à <a className="underline" href="mailto:chezleonlocationvelos@gmail.com">chezleonlocationvelos@gmail.com</a>, on vous répond vite.</p>
          )}
          {p.types.map((t) => {
            const sizes = t.sizes.length ? t.sizes : [null];
            const chosen = sizes.reduce((s, z) => s + (qty[keyOf(t.code, z)] ?? 0), 0);
            const allFree = sizes.reduce((s, z) => s + (freeBike(t.code, z) ?? 0), 0);
            return (
              <article key={t.id} className={`rounded-3xl border bg-white p-5 shadow-[0_1px_2px_rgba(47,61,25,0.06)] transition ${chosen > 0 ? "border-forest ring-1 ring-forest" : "border-line"}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-forest">{t.label}</h3>
                    {BIKE_MOMENTS[t.code] && <p className="text-sm text-charcoal/80">{BIKE_MOMENTS[t.code]}</p>}
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-charcoal/80">dès <strong className="text-base text-forest">{euros(t.price_from_three_days_cents)}</strong> / jour</div>
                    {loaded && allFree === 0 && <Scarcity free={0} loaded />}
                  </div>
                </div>
                <div className="mt-4 flex flex-col divide-y divide-line border-t border-line">
                  {sizes.map((z) => {
                    const k = keyOf(t.code, z);
                    const free = freeBike(t.code, z);
                    const label = z ? `Taille ${z}` : t.label;
                    return (
                      <div key={k} className="flex items-center justify-between gap-4 py-3">
                        <div className="min-w-0">
                          <div className="font-medium text-forest">{z ? `Taille ${z}` : "Nombre de vélos"}</div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-charcoal/70">
                            {z && SIZE_GUIDE[z] && <span>pour {SIZE_GUIDE[z]}</span>}
                            {free !== 0 && <Scarcity free={free} loaded={loaded} />}
                          </div>
                        </div>
                        <Counter label={`${t.label} ${label}`} value={qty[k] ?? 0} max={Math.min(MAX, free ?? MAX)}
                          onChange={(n) => setQty((q) => ({ ...q, [k]: Math.max(0, Math.min(MAX, free ?? MAX, n)) }))} />
                        <input type="hidden" name={qtyField(t.code, z)} value={qty[k] ?? 0} />
                      </div>
                    );
                  })}
                </div>
                <details className="mt-1 text-sm text-charcoal">
                  <summary className="cursor-pointer text-forest underline decoration-sage underline-offset-4">Tarifs{t.sizes.length ? " et guide des tailles" : ""}</summary>
                  <ul className="mt-2 flex flex-col gap-0.5">
                    <li>Demi-journée : {euros(t.half_day_price_cents)} · 1 jour : {euros(t.daily_price_cents)} · 2 jours : {euros(t.two_days_price_cents)}</li>
                    <li>Dès 3 jours : {euros(t.price_from_three_days_cents)} par jour</li>
                    <li>Caution : {euros(t.deposit_cents)} par vélo (empreinte bancaire, non débitée)</li>
                    {t.sizes.length > 0 && <li className="mt-1">Tailles données à titre indicatif. Dans le doute, on règle la selle ensemble sur place.</li>}
                  </ul>
                </details>
              </article>
            );
          })}
        </section>

        {/* 3. Accessoires */}
        {p.accessories.length > 0 && (
          <section className="flex flex-col gap-4">
            {step(3, "Pour que tout le monde soit du voyage", "Facultatif. Prix par jour.")}
            <div className="flex flex-col divide-y divide-line rounded-3xl border border-line bg-white px-5">
              {p.accessories.map((a) => {
                const free = freeAcc(a.code);
                const max = Math.min(MAX, accMax(a.code, a.stock));
                return (
                  <div key={a.id} className="flex items-center justify-between gap-4 py-4">
                    <div className="min-w-0">
                      <div className="font-medium text-forest">{a.label} <span className="font-normal text-charcoal/70">· {euros(a.daily_price_cents)}</span></div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-charcoal/70">
                        {ACCESSORY_MOMENTS[a.code] && <span>{ACCESSORY_MOMENTS[a.code]}</span>}
                        <Scarcity free={free} loaded={loaded} />
                      </div>
                    </div>
                    <Counter label={a.label} value={acc[a.code] ?? 0} max={max}
                      onChange={(n) => setAcc((x) => ({ ...x, [a.code]: Math.max(0, Math.min(max, n)) }))} />
                    <input type="hidden" name={accessoryField(a.code)} value={acc[a.code] ?? 0} />
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 4. Coordonnées */}
        <section id="coordonnees" className="flex scroll-mt-24 flex-col gap-4">
          {step(p.accessories.length > 0 ? 4 : 3, "À quel nom ?", p.counter ? "Pour vous envoyer la confirmation et vous accueillir par votre prénom." : "Pour vous envoyer la confirmation et le code d'accès.")}
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-sm text-charcoal">Prénom<input name="first_name" required autoComplete="given-name" className={field} /></label>
            <label className="flex flex-col gap-1 text-sm text-charcoal">Nom<input name="last_name" required autoComplete="family-name" className={field} /></label>
          </div>
          <label className="flex flex-col gap-1 text-sm text-charcoal">E-mail<input type="email" name="email" required autoComplete="email" className={field} /></label>
          <label className="flex flex-col gap-1 text-sm text-charcoal">Téléphone<input type="tel" name="phone" required autoComplete="tel" className={field} /></label>
          {p.counter && (
            <div className="flex flex-col gap-3 rounded-2xl bg-[#f6f1e7] p-4">
              <label className="flex items-start gap-2 text-sm text-charcoal">
                <input type="checkbox" name="is_gift" checked={isGift} onChange={(e) => setIsGift(e.target.checked)} className="mt-0.5 h-5 w-5 accent-forest" />
                <span><strong>C&apos;est un cadeau</strong> : vous recevrez une carte cadeau à imprimer avec la date et les vélos.</span>
              </label>
              {isGift && (
                <label className="flex flex-col gap-1 text-sm text-charcoal">Prénom de la personne qui reçoit la balade
                  <input name="gift_recipient" required maxLength={60} placeholder="ex. Papa et Maman" className={field} />
                </label>
              )}
            </div>
          )}
          <label className="flex items-start gap-2 text-sm text-charcoal">
            <input type="checkbox" name="accept_terms" required className="mt-0.5 h-5 w-5 accent-forest" />
            <span>J'accepte les <a href="/conditions" target="_blank" className="underline">conditions de location</a> et la <a href="/confidentialite" target="_blank" className="underline">politique de confidentialité</a>.</span>
          </label>
        </section>
      </div>

      {/* Carte récapitulative */}
      <aside className="lg:sticky lg:top-24">
        <div className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-6 shadow-[0_6px_24px_rgba(47,61,25,0.10)]">
          <div className="flex items-baseline justify-between gap-2">
            <div className="text-charcoal"><span className="text-2xl font-bold text-forest">{quote ? euros(toPay) : minPrice !== null ? `dès ${euros(minPrice)}` : "Votre balade"}</span>{!quote && minPrice !== null && <span className="text-sm"> / jour</span>}</div>
            {p.rating && (
              <a href={p.rating.url} target="_blank" rel="noopener noreferrer" className="text-sm text-charcoal hover:underline">
                <span aria-hidden="true" className="text-sage">★</span> <strong>{p.rating.score}</strong> · {p.rating.count} avis
              </a>
            )}
          </div>

          <div className="rounded-2xl border border-line px-4 py-3 text-sm">
            <div className="text-xs font-bold uppercase tracking-wide text-charcoal/60">Votre balade</div>
            <div className="mt-0.5 font-medium text-forest">{periodLabel}</div>
          </div>

          {bikeLines.length + accLines.length > 0 ? (
            <ul className="flex flex-col gap-1.5 text-sm text-charcoal">
              {bikeLines.map((l) => (
                <li key={keyOf(l.t.code, l.size)} className="flex justify-between gap-3">
                  <span>{l.n} × {l.t.label}{l.size ? ` (${l.size})` : ""}</span><span>{euros(lineTotal(l.t, l.n))}</span>
                </li>
              ))}
              {accLines.map((l) => (
                <li key={l.a.code} className="flex justify-between gap-3">
                  <span>{l.n} × {l.a.label}</span><span>{euros(l.a.daily_price_cents * nbDays * l.n)}</span>
                </li>
              ))}
              {quote && discount > 0 && promo && (
                <li className="flex justify-between gap-3 font-medium text-forest">
                  <span>Code {promo.code} (−{promo.percent_off} %)</span><span>−{euros(discount)}</span>
                </li>
              )}
              {quote && giftCents > 0 && (
                <li className="flex justify-between gap-3 font-medium text-forest">
                  <span>Carte cadeau</span><span>−{euros(giftCents)}</span>
                </li>
              )}
              {quote && (
                <li className="mt-2 flex justify-between gap-3 border-t border-line pt-3 text-base font-bold text-forest">
                  <span>{giftCents > 0 || discount > 0 ? "À payer" : "Total"}</span><span>{euros(toPay)}</span>
                </li>
              )}
              {quote && quote.deposit_cents > 0 && <li className="text-xs text-charcoal/70">+ caution de {euros(quote.deposit_cents)} : simple empreinte bancaire, non débitée</li>}
            </ul>
          ) : (
            <p className="text-sm text-charcoal/70">Ajoutez les vélos de votre petite équipe : le total s'affiche ici.</p>
          )}

          <div className="flex flex-col gap-1">
            <label htmlFor="promo_code" className="text-xs font-bold uppercase tracking-wide text-charcoal/60">Code promo</label>
            <input id="promo_code" name="promo_code" value={promoInput} onChange={(e) => setPromoInput(e.target.value)}
              placeholder="Facultatif" autoComplete="off" autoCapitalize="characters" spellCheck={false}
              className="min-h-11 w-full rounded-2xl border border-line bg-white px-4 uppercase text-charcoal placeholder:normal-case focus:border-forest focus:outline-none focus:ring-2 focus:ring-sage/40" />
            <p aria-live="polite" className="min-h-4 text-xs">
              {promoState === "ok" && promo && <span className="text-forest">Code {promo.code} appliqué : −{promo.percent_off} % sur la location.</span>}
              {promoState === "bad" && <span className="text-[#8a5a2b]">Ce code n'est pas valable.</span>}
            </p>
          </div>

          <details className="text-sm" open={!!p.giftCode}>
            <summary className="cursor-pointer text-forest underline decoration-sage underline-offset-4">J&apos;ai une carte cadeau</summary>
            <div className="mt-2 flex flex-col gap-1">
              <input aria-label="Code de la carte cadeau" name="gift_code" value={giftInput} onChange={(e) => setGiftInput(e.target.value)}
                placeholder="SNOOK-XXXX-XXXX" autoComplete="off" spellCheck={false}
                className="min-h-11 w-full rounded-2xl border border-line bg-white px-4 uppercase text-charcoal placeholder:normal-case focus:border-forest focus:outline-none focus:ring-2 focus:ring-sage/40" />
              <p aria-live="polite" className="min-h-4 text-xs">
                {giftState === "ok" && giftCard && <span className="text-forest">Carte valable : {euros(giftCard.balance_cents)} disponibles.{quote && giftCard.balance_cents > quote.total_cents - discount ? " Le reste sera gardé pour une prochaine balade." : ""}</span>}
                {giftState === "bad" && <span className="text-[#8a5a2b]">Cette carte n&apos;est pas valable, épuisée ou expirée.</span>}
              </p>
            </div>
          </details>

          <button type="submit" disabled={bikesCount === 0 || !!periodError || promoState === "bad" || promoState === "checking" || giftState === "bad" || giftState === "checking"}
            className="hidden min-h-12 w-full items-center justify-center rounded-full bg-accent px-6 font-button text-base font-bold text-charcoal transition hover:bg-[#dfc89f] active:scale-[0.98] disabled:opacity-50 lg:inline-flex">
            {p.counter ? "Réserver notre balade" : "Continuer"}
          </button>
          <p className="hidden text-center text-xs text-charcoal/70 lg:block">Vous vérifiez le récapitulatif avant de payer.</p>

          <ul className="flex flex-col gap-2 border-t border-line pt-4 text-sm text-charcoal">
            <li className="flex gap-2"><Check />Casque et antivol offerts, comme toujours</li>
            <li className="flex gap-2"><Check />Confirmation immédiate, vos vélos sont mis de côté</li>
            {p.counter && p.pickup && <li className="flex gap-2"><Check />Retrait {p.pickup.address}{p.pickup.hours ? `, ${p.pickup.hours}` : ""}</li>}
          </ul>

          {p.counter && (
            <div className="flex items-center gap-3 rounded-2xl bg-[#f6f1e7] p-3">
              <img src="/snookie/snookie.png" alt="" width={680} height={880} className="h-16 w-auto flex-none" />
              <p className="text-sm text-charcoal">
                Chez Léon, c'est une boutique de famille : un petit-fils et ses grands-parents vous accueillent, et vous glissent leur balade préférée du moment.
              </p>
            </div>
          )}
        </div>
      </aside>

      {/* Barre fixe sur téléphone */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div className="min-w-0 leading-tight">
            <div className="font-bold text-forest">{quote ? euros(toPay) : bikesCount === 0 ? "Choisissez vos vélos" : "…"}</div>
            <div className="truncate text-xs text-charcoal/70">{periodLabel}</div>
          </div>
          <button type="submit" disabled={bikesCount === 0 || !!periodError || promoState === "bad" || promoState === "checking" || giftState === "bad" || giftState === "checking"}
            className="min-h-12 flex-none rounded-full bg-accent px-6 font-button font-bold text-charcoal transition active:scale-[0.98] disabled:opacity-50">
            {p.counter ? "Réserver" : "Continuer"}
          </button>
        </div>
      </div>
    </form>
  );
}
