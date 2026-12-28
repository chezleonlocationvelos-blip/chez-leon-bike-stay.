"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth/roles";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { createReservation } from "@/lib/reservations/create";
import { MAX_PANNIERS, MAX_PER_TYPE, parseQuantity, periodSchema } from "@/lib/reservations/schema";
import { accessoryField, loadCatalog, qtyField } from "@/lib/reservations/catalog";
import { SHOP_SLUG } from "@/lib/accommodations";
import { notify, sendPaymentLink } from "@/lib/email/notify";
import { CUSTOM_SLOT_ID, fourHourSlot } from "@/lib/availability/slots";

/** Le lien de paiement garde les vélos de côté 48 h ; « à la boutique » est confirmé tout de suite. */
const LINK_HOLD_MINUTES = 48 * 60;

const manualSchema = z.object({
  first_name: z.string().trim().min(1).max(80),
  last_name: z.string().trim().max(80).optional().default(""),
  phone: z.string().trim().min(6).max(30),
  email: z.union([z.literal(""), z.string().trim().toLowerCase().email().max(200)]).optional().default(""),
  pay: z.enum(["shop", "link"]),
});

/** Réservation prise par téléphone par le gérant, avec les mêmes règles de stock et de prix que le site. */
export async function createManualReservation(formData: FormData) {
  const { userId } = await requireRole("admin");
  const raw = Object.fromEntries(formData);
  const back = (e: string) => redirect(`/admin/reservations/new?error=${e}`);

  const c = manualSchema.safeParse(raw);
  if (!c.success) return back("customer");
  if (c.data.pay === "link" && !c.data.email) return back("email_required");

  // Demi-journée sur mesure : 4 h à partir de l'heure saisie.
  const customSlot = raw.mode === "half_day" && raw.slot === CUSTOM_SLOT_ID ? fourHourSlot(String(raw.start_time ?? "")) : null;
  if (raw.mode === "half_day" && raw.slot === CUSTOM_SLOT_ID && !customSlot) return back("start_time");
  const period = periodSchema.safeParse(
    raw.mode === "half_day"
      ? { mode: "half_day", date: raw.date, slot: raw.slot }
      : { mode: "days", start_date: raw.start_date, end_date: raw.end_date || raw.start_date },
  );
  if (!period.success) return back("period");

  const db = createSupabaseServiceClient();
  const { data: acc } = await db.from("accommodations").select("id").eq("slug", SHOP_SLUG).maybeSingle();
  if (!acc) return back("not_found");
  const catalog = await loadCatalog(acc.id);
  const lines: { code: string; size: string | null; quantity: number }[] = [];
  const accessories: Record<string, number> = {};
  try {
    for (const t of catalog.types) {
      for (const size of t.sizes.length > 0 ? t.sizes : [null]) {
        const quantity = parseQuantity(formData.get(qtyField(t.code, size)), MAX_PER_TYPE);
        if (quantity > 0) lines.push({ code: t.code, size, quantity });
      }
    }
    for (const a of catalog.accessories) accessories[a.code] = parseQuantity(formData.get(accessoryField(a.code)), MAX_PANNIERS);
  } catch {
    return back("quantity");
  }

  const result = await createReservation({
    slug: SHOP_SLUG, period: period.data, lines, accessories,
    customer: { first_name: c.data.first_name, last_name: c.data.last_name || "-", email: c.data.email, phone: c.data.phone },
    admin: { holdMinutes: c.data.pay === "link" ? LINK_HOLD_MINUTES : 60, ...(customSlot ? { customSlot } : {}) },
  });
  if (!result.ok) return back(result.error.toLowerCase());

  let msg = "manual_link";
  if (result.toPay === 0) {
    msg = "manual_shop"; // déjà confirmée (carte cadeau)
  } else if (c.data.pay === "shop") {
    const { data: ok, error } = await db.rpc("confirm_at_shop", { p_reservation: result.reservationId });
    if (error || ok !== "applied") return back("server");
    try { await notify(result.reservationId, "confirmation"); } catch (e) { console.error("email confirmation", e instanceof Error ? e.message : e); }
    msg = "manual_shop";
  } else {
    const until = new Date(Date.now() + LINK_HOLD_MINUTES * 60 * 1000).toISOString();
    try {
      if ((await sendPaymentLink(result.reservationId, result.token, until)) === "skipped") msg = "manual_link_not_sent";
    } catch (e) {
      console.error("lien de paiement", e instanceof Error ? e.message : e);
      msg = "manual_link_not_sent";
    }
  }
  await db.from("audit_logs").insert({ actor_id: userId, action: "reservation.created_by_admin", entity: "reservation", entity_id: result.reservationId, details: { pay: c.data.pay } });
  redirect(`/admin/reservations/${result.reservationId}?msg=${msg}`);
}
