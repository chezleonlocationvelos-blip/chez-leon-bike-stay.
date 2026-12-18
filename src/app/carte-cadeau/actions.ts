"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { getStripe, isStripeConfigured } from "@/lib/stripe/client";
import { shopUrl, SHOP_SLUG } from "@/lib/accommodations";
import { normalizePromoCode, promoDiscountCents } from "@/lib/promo";
import { findPromo } from "@/lib/promo/server";
import { parseGiftAmount } from "@/lib/gift";
import { parseLocale } from "@/lib/i18n";
import { newGiftCode, newPublicToken } from "@/lib/gift/server";

const schema = z.object({
  recipient_name: z.string().trim().min(1).max(60),
  first_name: z.string().trim().min(1).max(80),
  last_name: z.string().trim().min(1).max(80),
  email: z.string().trim().toLowerCase().email().max(200),
  accept_terms: z.literal("on"),
});

export async function buyGiftCard(formData: FormData) {
  const raw = Object.fromEntries(formData);
  const locale = parseLocale(raw.locale) ?? "fr";
  const en = locale === "en";
  const back = (e: string) => redirect(`/carte-cadeau?error=${e}${en ? "&lang=en" : ""}`);
  if (String(raw.website ?? "") !== "") return back("server");
  const f = schema.safeParse(raw);
  if (!f.success) return back("form");
  const amount = parseGiftAmount(raw.amount);
  if (!amount) return back("amount");
  if (!isStripeConfigured()) return back("server");

  const db = createSupabaseServiceClient();
  const { data: acc } = await db.from("accommodations").select("id").eq("slug", SHOP_SLUG).maybeSingle();
  const promoCode = normalizePromoCode(raw.promo_code);
  const promo = promoCode && acc ? await findPromo(promoCode, acc.id) : null;
  if (promoCode && !promo) return back("promo");
  const price = amount - (promo ? promoDiscountCents(amount, promo.percent_off) : 0);

  // Limite d'abus : quelques cartes non payées par e-mail sur 30 minutes.
  const since = new Date(Date.now() - 30 * 60 * 1000).toISOString();
  const { count } = await db.from("gift_cards").select("id", { count: "exact", head: true })
    .eq("status", "pending").eq("buyer_email", f.data.email).gt("created_at", since);
  if ((count ?? 0) >= 5) return back("rate_limit");

  const token = newPublicToken();
  const { data: g, error } = await db.from("gift_cards").insert({
    code: newGiftCode(), public_token: token, amount_cents: amount, balance_cents: amount, price_cents: price,
    promo_code: promo?.code ?? null, recipient_name: f.data.recipient_name,
    buyer_first_name: f.data.first_name, buyer_last_name: f.data.last_name, buyer_email: f.data.email, locale,
  }).select("id").single();
  if (error || !g) return back("server");

  const euros = (c: number) => (c / 100).toLocaleString(en ? "en-GB" : "fr-FR", { style: "currency", currency: "EUR" });
  const meta = { kind: "gift_card", gift_card_id: g.id };
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    allowed_payment_method_types: ["card"],
    locale: en ? "en" : "fr",
    line_items: [{ quantity: 1, price_data: { currency: "eur", unit_amount: amount, product_data: { name: en ? `Chez Léon gift card, ${euros(amount)}, for ${f.data.recipient_name}` : `Carte cadeau Chez Léon de ${euros(amount)} pour ${f.data.recipient_name}` } } }],
    ...(promo && price < amount
      ? { discounts: [{ coupon: (await getStripe().coupons.create({ amount_off: amount - price, currency: "eur", duration: "once", max_redemptions: 1, name: `Code ${promo.code}` })).id }] }
      : {}),
    customer_email: f.data.email,
    metadata: meta,
    payment_intent_data: { metadata: meta },
    expires_at: Math.floor(Date.now() / 1000) + 30 * 60 + 30,
    success_url: `${shopUrl()}/carte/${token}?paid=1`,
    cancel_url: `${shopUrl()}/carte-cadeau${en ? "?lang=en" : ""}`,
  });
  await db.from("gift_cards").update({ stripe_session_id: session.id }).eq("id", g.id);
  if (!session.url) return back("server");
  redirect(session.url);
}
