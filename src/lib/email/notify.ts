import { bikeLineLabel } from "@/lib/labels";
import "server-only";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { appUrl } from "@/lib/stripe/client";
import { GOOGLE_WRITE_REVIEW_URL, shopUrl } from "@/lib/accommodations";
import { decrypt, hasAppSecret } from "@/lib/crypto";
import { formatParis } from "@/lib/format";
import { localTip } from "@/lib/localTips";
import { confirmationEmail, confirmationEmailEn, depositReminderEmail, depositReminderEmailEn, ownerNewReservationEmail, ownerReturnEmail, reviewRequestEmail, reviewRequestEmailEn, paymentLinkEmail } from "./templates";
import { advanceCents } from "@/lib/pricing";
import { bikeLabel, accessoryLabel, sizeName } from "@/lib/i18n/catalog";
import { sendEmail } from "./send";

type Kind = "confirmation" | "deposit_reminder" | "review_request";

async function load(id: string) {
  const db = createSupabaseServiceClient();
  const { data } = await db.from("reservations")
    .select(`id, number, start_at, end_at, total_cents, deposit_amount_cents, access_token_enc, gift_recipient, locale, payment_plan, advance_cents, source,
             accommodations(name, slug, mode, address, city, access_hours), customers(first_name, last_name, email, phone),
             reservation_items(quantity, unit_price_cents, frame_size, bike_types(label, code)),
             reservation_accessories(quantity, unit_price_cents, accessories(label, code))`)
    .eq("id", id).maybeSingle();
  return data as unknown as {
    id: string; number: string; start_at: string; end_at: string; total_cents: number; deposit_amount_cents: number; access_token_enc: string | null; gift_recipient: string | null; locale: string | null; payment_plan: string | null; advance_cents: number | null; source: string | null;
    accommodations: { name: string; slug: string; mode: string; address: string | null; city: string | null; access_hours: string | null }; customers: { first_name: string; last_name: string | null; email: string; phone: string | null };
    reservation_items: { quantity: number; unit_price_cents: number; frame_size: string | null; bike_types: { label: string; code: string } }[];
    reservation_accessories: { quantity: number; unit_price_cents: number; accessories: { label: string; code: string } }[];
  } | null;
}

/** Envoie l'email une seule fois par réservation et par type (clé unique en base). Réessaie si l'envoi a échoué. */
export async function notify(reservationId: string, kind: Kind): Promise<"sent" | "duplicate" | "skipped"> {
  if (!hasAppSecret()) { console.warn("Email ignoré : APP_SECRET absente."); return "skipped"; }
  const db = createSupabaseServiceClient();
  const r = await load(reservationId);
  if (!r || !r.access_token_enc) return "skipped";

  const { data: claimed } = await db.from("notifications")
    .upsert({ reservation_id: reservationId, kind }, { onConflict: "reservation_id,kind", ignoreDuplicates: true }).select("id");
  if (!claimed || claimed.length === 0) return "duplicate";

  try {
    // Client ayant réservé en anglais à la boutique : e-mails en anglais.
    const en = r.locale === "en" && r.accommodations.mode === "counter";
    const fmt = (d: string) => (en
      ? new Date(d).toLocaleString("en-GB", { timeZone: "Europe/Paris", dateStyle: "full", timeStyle: "short" })
      : formatParis(d));
    const base = {
      firstName: r.customers.first_name, number: r.number, accommodation: r.accommodations.name,
      startLabel: fmt(r.start_at), endLabel: fmt(r.end_at),
      link: `${r.accommodations.mode === "counter" ? shopUrl() : appUrl()}/r/${decrypt(r.access_token_enc)}`,
      hosted: r.accommodations.mode === "host_present",
      counter: r.accommodations.mode === "counter"
        ? { address: [r.accommodations.address, r.accommodations.city].filter(Boolean).join(", ") || null, hours: r.accommodations.access_hours }
        : undefined,
    };
    const paidAdvance = r.payment_plan === "advance" ? r.advance_cents : null;
    const enLines = () => [
      ...r.reservation_items.map((i) => ({ label: `${bikeLabel(i.bike_types.code, i.bike_types.label, "en")}${i.frame_size ? ` (size ${sizeName(i.frame_size, "en")})` : ""}`, qty: i.quantity, totalCents: i.quantity * i.unit_price_cents })),
      ...r.reservation_accessories.map((i) => ({ label: accessoryLabel(i.accessories.code, i.accessories.label, "en"), qty: i.quantity, totalCents: i.quantity * i.unit_price_cents })),
    ];
    const msg = en
      ? kind === "review_request"
        ? reviewRequestEmailEn({ firstName: base.firstName, number: base.number, googleUrl: GOOGLE_WRITE_REVIEW_URL })
        : kind === "confirmation"
        ? confirmationEmailEn({ ...base, link: `${base.link}?lang=en`, gift: r.gift_recipient ? { recipient: r.gift_recipient, link: `${base.link}/carte` } : undefined, totalCents: r.total_cents, advanceCents: paidAdvance, depositCents: r.deposit_amount_cents, lines: enLines() })
        : depositReminderEmailEn({ ...base, link: `${base.link}?lang=en`, depositCents: r.deposit_amount_cents })
      : kind === "review_request"
      ? reviewRequestEmail({ firstName: base.firstName, accommodation: base.accommodation, number: base.number, link: base.link.replace("/r/", "/avis/"), googleUrl: r.accommodations.mode === "counter" ? GOOGLE_WRITE_REVIEW_URL : undefined })
      : kind === "confirmation"
      ? confirmationEmail({
          ...base, gift: r.gift_recipient ? { recipient: r.gift_recipient, link: `${base.link}/carte` } : undefined, tip: localTip(r.accommodations.slug), totalCents: r.total_cents, advanceCents: paidAdvance, atShop: r.payment_plan === "shop", depositCents: r.deposit_amount_cents,
          lines: [
            ...r.reservation_items.map((i) => ({ label: bikeLineLabel(i.bike_types.label, i.frame_size), qty: i.quantity, totalCents: i.quantity * i.unit_price_cents })),
            ...r.reservation_accessories.map((i) => ({ label: i.accessories.label, qty: i.quantity, totalCents: i.quantity * i.unit_price_cents })),
          ],
        })
      : depositReminderEmail({ ...base, depositCents: r.deposit_amount_cents });
    if (!r.customers.email) { await db.from("notifications").delete().eq("reservation_id", reservationId).eq("kind", kind); return "skipped"; }
    const res = await sendEmail(r.customers.email, msg);
    if (res === "skipped") { await db.from("notifications").delete().eq("reservation_id", reservationId).eq("kind", kind); return "skipped"; }
    if (kind === "confirmation") await notifyOwner(r, { ...base, startLabel: formatParis(r.start_at), endLabel: formatParis(r.end_at) });
    return "sent";
  } catch (e) {
    await db.from("notifications").delete().eq("reservation_id", reservationId).eq("kind", kind); // permet un nouvel essai
    throw e;
  }
}

/** Alerte au gérant (OWNER_EMAIL, par défaut reservationschezleon@gmail.com). Un échec ne doit jamais bloquer l'email du client. */
async function notifyOwner(
  r: NonNullable<Awaited<ReturnType<typeof load>>>,
  base: { number: string; accommodation: string; startLabel: string; endLabel: string; firstName: string; link: string },
) {
  try {
    const to = process.env.OWNER_EMAIL || "reservationschezleon@gmail.com";
    const msg = ownerNewReservationEmail({
      ...base,
      customerName: `${r.customers.first_name} ${r.customers.last_name ?? ""}`.trim(),
      customerEmail: r.customers.email, customerPhone: r.customers.phone ?? "téléphone non renseigné",
      totalCents: r.total_cents, depositCents: r.deposit_amount_cents, advanceCents: r.payment_plan === "advance" ? r.advance_cents : null,
      lines: [
        ...r.reservation_items.map((i) => ({ label: bikeLineLabel(i.bike_types.label, i.frame_size), qty: i.quantity, totalCents: i.quantity * i.unit_price_cents })),
        ...r.reservation_accessories.map((i) => ({ label: i.accessories.label, qty: i.quantity, totalCents: i.quantity * i.unit_price_cents })),
      ],
      adminLink: `${appUrl()}/admin/reservations/${r.id}`,
    });
    await sendEmail(to, msg);
  } catch (e) {
    console.error("Alerte gérant non envoyée", e);
  }
}

/** Alerte au gérant quand un client déclare son retour (une seule fois par réservation). */
export async function notifyOwnerReturn(reservationId: string): Promise<"sent" | "duplicate" | "skipped"> {
  const db = createSupabaseServiceClient();
  const { data: claimed } = await db.from("notifications")
    .upsert({ reservation_id: reservationId, kind: "return_declared" }, { onConflict: "reservation_id,kind", ignoreDuplicates: true }).select("id");
  if (!claimed || claimed.length === 0) return "duplicate";
  try {
    const { data: r } = await db.from("reservations")
      .select("id, number, return_attested_at, accommodations(name), customers(first_name, last_name, phone)").eq("id", reservationId).maybeSingle();
    if (!r) throw new Error("reservation introuvable");
    const { count } = await db.from("reservation_return_photos").select("id", { count: "exact", head: true }).eq("reservation_id", reservationId).eq("kind", "bike");
    const acc = r.accommodations as unknown as { name: string };
    const c = r.customers as unknown as { first_name: string; last_name: string | null; phone: string | null };
    const msg = ownerReturnEmail({
      number: r.number, accommodation: acc.name,
      customerName: `${c.first_name} ${c.last_name ?? ""}`.trim(), customerPhone: c.phone ?? "téléphone non renseigné",
      bikePhotos: count ?? 0, attestedLabel: formatParis(r.return_attested_at ?? new Date()),
      adminLink: `${appUrl()}/admin/reservations/${r.id}`,
    });
    const res = await sendEmail(process.env.OWNER_EMAIL || "reservationschezleon@gmail.com", msg);
    if (res === "skipped") { await db.from("notifications").delete().eq("reservation_id", reservationId).eq("kind", "return_declared"); return "skipped"; }
    return "sent";
  } catch (e) {
    await db.from("notifications").delete().eq("reservation_id", reservationId).eq("kind", "return_declared");
    throw e;
  }
}

/** Envoie au client le lien de paiement d'une réservation prise par téléphone. */
export async function sendPaymentLink(reservationId: string, token: string, untilIso: string): Promise<"sent" | "skipped"> {
  const r = await load(reservationId);
  if (!r || !r.customers.email) return "skipped";
  const link = `${r.accommodations.mode === "counter" ? shopUrl() : appUrl()}/r/${token}`;
  const msg = paymentLinkEmail({
    firstName: r.customers.first_name, number: r.number, accommodation: r.accommodations.name,
    startLabel: formatParis(r.start_at), endLabel: formatParis(r.end_at), link, untilLabel: formatParis(untilIso),
    counter: r.accommodations.mode === "counter" ? { address: [r.accommodations.address, r.accommodations.city].filter(Boolean).join(", ") || null, hours: r.accommodations.access_hours } : undefined,
    totalCents: r.total_cents, advanceCents: r.accommodations.mode === "counter" ? advanceCents(r.total_cents) : null,
  });
  const res = await sendEmail(r.customers.email, msg);
  return res === "skipped" ? "skipped" : "sent";
}
