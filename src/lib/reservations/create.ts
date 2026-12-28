import "server-only";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { computeQuote, type BikeTypePricing } from "@/lib/pricing";
import { resolvePeriod, type PeriodInput } from "@/lib/availability/period";
import { DEFAULT_DAY, DEFAULT_SLOTS, type HalfDaySlot } from "@/lib/availability/slots";
import { generateAccessToken } from "./token";
import { encrypt, hasAppSecret } from "@/lib/crypto";
import { stockBase, stockUnits } from "./shared-stock";
import { loadCatalog } from "./catalog";
import { findPromo } from "@/lib/promo/server";
import { promoDiscountCents } from "@/lib/promo";
import { findGiftCard } from "@/lib/gift/server";
import { giftUseCents } from "@/lib/gift";
import { notify } from "@/lib/email/notify";

/** Réservations qui occupent encore leur matériel (pour le stock d'accessoires). */
const HOLDING = ["pending_payment", "pending_deposit", "confirmed", "access_preparing", "ready", "in_progress", "return_declared"];

export type CreateResult =
  | { ok: true; token: string; reservationId: string; toPay: number }
  | { ok: false; error: "NOT_FOUND" | "PAST" | "TOO_LONG" | "EMPTY" | "NO_BIKES" | "NO_PANNIERS" | "CONFLICT" | "RATE_LIMIT" | "PROMO" | "GIFT_CARD" | "SERVER" };

type Args = {
  slug: string;
  period: PeriodInput;
  /** Lignes vélo : type (code), taille (null = indifférente) et quantité. */
  lines: { code: string; size: string | null; quantity: number }[];
  /** Accessoires payants : quantité par code d'accessoire. */
  accessories: Record<string, number>;
  customer: { first_name: string; last_name: string; email: string; phone: string };
  /** Code promo saisi (facultatif) : revérifié ici, jamais cru sur parole. */
  promoCode?: string;
  /** Carte cadeau Chez Léon à utiliser (facultatif). */
  giftCode?: string;
  /** Balade offerte : prénom de la personne qui la reçoit (une carte à imprimer est envoyée). */
  giftRecipient?: string;
  /** Langue du client, pour les e-mails et la page de réservation. */
  locale?: "fr" | "en";
  /** Réservation saisie par le gérant (téléphone) : pas de limite anti-abus, blocage plus long pour le lien de paiement. */
  admin?: { holdMinutes: number; customSlot?: HalfDaySlot };
};

export async function createReservation(a: Args): Promise<CreateResult> {
  const db = createSupabaseServiceClient();

  const { data: acc } = await db.from("accommodations").select("id, is_active").eq("slug", a.slug).maybeSingle();
  if (!acc || !acc.is_active) return { ok: false, error: "NOT_FOUND" };

  // Paramètres administrables (avec valeurs par défaut sûres)
  const { data: settings } = await db.from("application_settings").select("key, value").in("key", ["half_day_slots", "rental_day_rule", "hold_duration_minutes"]);
  const s = Object.fromEntries((settings ?? []).map((r) => [r.key, r.value]));
  const baseSlots: HalfDaySlot[] = Array.isArray(s.half_day_slots) ? s.half_day_slots : DEFAULT_SLOTS;
  const slots = a.admin?.customSlot ? [...baseSlots, a.admin.customSlot] : baseSlots;
  const day = s.rental_day_rule?.pickup_time && s.rental_day_rule?.return_time ? s.rental_day_rule : DEFAULT_DAY;
  const holdMinutes = a.admin ? a.admin.holdMinutes : typeof s.hold_duration_minutes === "number" ? s.hold_duration_minutes : 35;

  let period;
  try {
    period = resolvePeriod(a.period, new Date(), slots, day);
  } catch (e) {
    const m = e instanceof Error ? e.message : "";
    return { ok: false, error: m === "TOO_LONG" ? "TOO_LONG" : "PAST" };
  }

  // Prix et offre lus en base : le navigateur n'envoie jamais de montant, et ne peut demander que ce qui existe ici.
  const catalog = await loadCatalog(acc.id);
  const wanted = a.lines.filter((l) => l.quantity > 0);
  if (wanted.length === 0) return { ok: false, error: "EMPTY" };
  const bikeLines = [];
  for (const l of wanted) {
    const t = catalog.types.find((x) => x.code === l.code);
    if (!t) return { ok: false, error: "NO_BIKES" };
    if (t.sizes.length > 0 ? !l.size || !t.sizes.includes(l.size) : l.size !== null) return { ok: false, error: "NO_BIKES" };
    bikeLines.push({ type: t, size: l.size, quantity: l.quantity });
  }

  const accLines: { accessory: (typeof catalog.accessories)[number]; quantity: number }[] = [];
  for (const [code, quantity] of Object.entries(a.accessories)) {
    if (quantity <= 0) continue;
    const acc2 = catalog.accessories.find((x) => x.code === code);
    if (!acc2) return { ok: false, error: "NO_PANNIERS" };
    accLines.push({ accessory: acc2, quantity });
  }
  if (accLines.length > 0) {
    // Stock d'accessoires : on retire ce qui est déjà réservé sur une période qui chevauche.
    // Une paire de sacoches et une sacoche seule puisent dans le même stock (voir shared-stock).
    const pool = catalog.accessories.filter((x) => accLines.some((l) => stockBase(l.accessory.code) === stockBase(x.code)));
    const { data: busy } = await db.from("reservation_accessories")
      .select("accessory_id, quantity, reservations!inner(accommodation_id, status, start_at, end_at)")
      .in("accessory_id", pool.map((x) => x.id))
      .eq("reservations.accommodation_id", acc.id)
      .in("reservations.status", HOLDING)
      .lt("reservations.start_at", period.end.toISOString())
      .gt("reservations.end_at", period.start.toISOString());
    const taken: Record<string, number> = {};
    for (const b of (busy ?? []) as { accessory_id: string; quantity: number }[]) {
      const c = pool.find((x) => x.id === b.accessory_id)?.code;
      if (c) taken[c] = (taken[c] ?? 0) + b.quantity;
    }
    for (const l of accLines) taken[l.accessory.code] = (taken[l.accessory.code] ?? 0) + l.quantity;
    const baseStock = Object.fromEntries(pool.map((x) => [x.code, x.stock]));
    // Tout doit tenir : il ne reste jamais « moins que zéro » unité de base.
    for (const l of accLines) {
      const b = stockBase(l.accessory.code);
      const units = Object.entries(taken).filter(([c]) => stockBase(c) === b).reduce((n, [c, q]) => n + q * stockUnits(c), 0);
      if (units > (baseStock[b] ?? 0)) return { ok: false, error: "NO_PANNIERS" };
    }
  }

  const quote = computeQuote({
    duration: period.duration,
    bikes: bikeLines.map((l) => ({ pricing: l.type as BikeTypePricing, quantity: l.quantity })),
    accessories: accLines.map((l) => ({ daily_price_cents: l.accessory.daily_price_cents, quantity: l.quantity })),
  });

  // Code promo : remise sur la location seulement (la caution ne change pas).
  let promo = null;
  if (a.promoCode) {
    promo = await findPromo(a.promoCode, acc.id);
    if (!promo) return { ok: false, error: "PROMO" };
  }
  const discount = promo ? promoDiscountCents(quote.total_cents, promo.percent_off) : 0;

  // Carte cadeau : couvre tout ou partie du reste à payer (le solde est débité au paiement).
  let gift = null;
  if (a.giftCode) {
    gift = await findGiftCard(a.giftCode);
    if (!gift) return { ok: false, error: "GIFT_CARD" };
  }
  const giftCents = gift ? giftUseCents(gift.balance_cents, quote.total_cents - discount) : 0;
  const toPay = quote.total_cents - discount - giftCents;

  const items = bikeLines.map((l) => ({
    bike_type_id: l.type.id,
    frame_size: l.size,
    quantity: l.quantity,
    unit_price_cents: computeQuote({ duration: period.duration, bikes: [{ pricing: l.type as BikeTypePricing, quantity: 1 }] }).bikes_cents,
  }));
  const accessories = accLines.map((l) => ({
    accessory_id: l.accessory.id, quantity: l.quantity, unit_price_cents: l.accessory.daily_price_cents * period.billedDays,
  }));

  // Limitation d'abus : peu de réservations non payées par email, et plafond global par hébergement.
  const since = new Date(Date.now() - 30 * 60 * 1000).toISOString();
  const [{ count: byEmail }, { count: byAcc }] = await Promise.all([
    db.from("reservations").select("id, customers!inner(email)", { count: "exact", head: true })
      .eq("status", "pending_payment").gt("created_at", since).eq("customers.email", a.customer.email.toLowerCase()),
    db.from("reservations").select("id", { count: "exact", head: true })
      .eq("status", "pending_payment").gt("created_at", since).eq("accommodation_id", acc.id),
  ]);
  if (!a.admin && ((byEmail ?? 0) >= 3 || (byAcc ?? 0) >= 30)) return { ok: false, error: "RATE_LIMIT" };

  const { token, hash } = generateAccessToken();
  const { data: reservationId, error } = await db.rpc("create_reservation_draft", {
    p_accommodation_id: acc.id,
    p_start: period.start.toISOString(),
    p_end: period.end.toISOString(),
    p_billed_days: period.billedDays,
    p_items: items,
    p_accessories: accessories,
    p_customer: a.customer,
    p_total_cents: toPay,
    p_deposit_cents: quote.deposit_cents,
    p_token_hash: hash,
    p_hold_minutes: holdMinutes,
    p_is_demo: process.env.NEXT_PUBLIC_DEMO_MODE === "true",
  });

  if (error) {
    if (error.message.includes("NOT_ENOUGH_BIKES")) return { ok: false, error: "NO_BIKES" };
    if (error.code === "23P01") return { ok: false, error: "CONFLICT" }; // course concurrente : le client peut réessayer
    return { ok: false, error: "SERVER" };
  }
  const extra = {
    ...(promo ? { discount_cents: discount, promo_code: promo.code } : {}),
    ...(gift ? { gift_card_id: gift.id, gift_card_cents: giftCents } : {}),
    ...(a.giftRecipient ? { gift_recipient: a.giftRecipient } : {}),
    ...(a.locale === "en" ? { locale: "en" } : {}),
    ...(a.admin ? { source: "admin" } : {}),
  };
  if (Object.keys(extra).length > 0 && typeof reservationId === "string") {
    const { error: e2 } = await db.from("reservations").update(extra).eq("id", reservationId);
    if (e2) return { ok: false, error: "SERVER" }; // le brouillon expirera tout seul
  }
  // Copie chiffrée du lien pour les emails de confirmation et de rappel (le navigateur ne la voit jamais).
  if (hasAppSecret() && typeof reservationId === "string") {
    await db.from("reservations").update({ access_token_enc: encrypt(token) }).eq("id", reservationId);
  }
  // Tout est réglé par la carte cadeau : rien à payer en ligne, la réservation est confirmée tout de suite.
  if (toPay === 0 && typeof reservationId === "string") {
    const { error: e3 } = await db.rpc("confirm_without_payment", { p_reservation: reservationId });
    if (e3) return { ok: false, error: e3.message.includes("GIFT_INSUFFICIENT") ? "GIFT_CARD" : "SERVER" };
    try { await notify(reservationId, "confirmation"); } catch (e) { console.error("email confirmation", e instanceof Error ? e.message : e); }
  }
  return { ok: true, token, reservationId: reservationId as string, toPay };
}
