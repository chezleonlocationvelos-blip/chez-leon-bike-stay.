import "server-only";
import { randomBytes } from "crypto";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { shopUrl } from "@/lib/accommodations";
import { sendEmail } from "@/lib/email/send";
import { giftCardEmail, giftCardEmailEn, ownerGiftCardEmail } from "@/lib/email/templates";
import { GIFT_VALIDITY_DAYS, giftCodeFrom, normalizeGiftCode } from "./index";

export type GiftCard = { id: string; code: string; balance_cents: number; expires_at: string | null };

export const newGiftCode = () => giftCodeFrom(randomBytes(8));
export const newPublicToken = () => randomBytes(24).toString("base64url");

/** Carte payée, non expirée, avec du solde. */
export async function findGiftCard(raw: unknown, now = new Date()): Promise<GiftCard | null> {
  const code = normalizeGiftCode(raw);
  if (!code) return null;
  const db = createSupabaseServiceClient();
  const { data } = await db.from("gift_cards").select("id, code, balance_cents, expires_at, status").eq("code", code).maybeSingle();
  if (!data || data.status !== "paid" || data.balance_cents <= 0) return null;
  if (data.expires_at && now >= new Date(data.expires_at)) return null;
  return { id: data.id, code: data.code, balance_cents: data.balance_cents, expires_at: data.expires_at };
}

/** Paiement Stripe confirmé : la carte devient valable 1 an, puis on l'envoie par e-mail (une seule fois). */
export async function markGiftCardPaid(a: { giftCardId: string; amountCents: number; paymentIntentId: string | null }): Promise<string> {
  const db = createSupabaseServiceClient();
  const { data: g } = await db.from("gift_cards").select("*").eq("id", a.giftCardId).maybeSingle();
  if (!g) return "ignored";
  if (g.status === "pending") {
    if (a.amountCents !== g.price_cents) {
      await db.from("audit_logs").insert({ action: "gift_card.amount_mismatch", entity: "gift_card", entity_id: g.id, details: { paid: a.amountCents, expected: g.price_cents } });
      return "mismatch";
    }
    const now = new Date();
    await db.from("gift_cards").update({
      status: "paid", paid_at: now.toISOString(), stripe_payment_intent_id: a.paymentIntentId,
      expires_at: new Date(now.getTime() + GIFT_VALIDITY_DAYS * 86_400_000).toISOString(),
    }).eq("id", g.id).eq("status", "pending");
  }
  await sendGiftCardEmail(g.id);
  return "applied";
}

export async function sendGiftCardEmail(id: string): Promise<void> {
  const db = createSupabaseServiceClient();
  // On « réserve » l'envoi : un seul e-mail même si Stripe rejoue l'événement.
  const { data: claimed } = await db.from("gift_cards").update({ email_sent_at: new Date().toISOString() })
    .eq("id", id).eq("status", "paid").is("email_sent_at", null).select("*");
  const g = claimed?.[0];
  if (!g) return;
  const en = g.locale === "en";
  const label = (l: string) => new Date(g.expires_at).toLocaleDateString(l, { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
  const d = {
    buyerFirstName: g.buyer_first_name, recipient: g.recipient_name, amountCents: g.amount_cents, code: g.code,
    expiresLabel: label("fr-FR"),
    link: `${shopUrl()}/carte/${g.public_token}`,
  };
  try {
    const res = await sendEmail(g.buyer_email, en ? giftCardEmailEn({ ...d, expiresLabel: label("en-GB") }) : giftCardEmail(d));
    if (res === "skipped") await db.from("gift_cards").update({ email_sent_at: null }).eq("id", id);
  } catch (e) {
    await db.from("gift_cards").update({ email_sent_at: null }).eq("id", id);
    throw e;
  }
  try {
    await sendEmail(process.env.OWNER_EMAIL || "reservationschezleon@gmail.com", ownerGiftCardEmail({
      ...d, buyerName: `${g.buyer_first_name} ${g.buyer_last_name}`, buyerEmail: g.buyer_email, priceCents: g.price_cents, promo: g.promo_code,
    }));
  } catch (e) { console.error("Alerte gérant carte cadeau", e); }
}
