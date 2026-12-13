import "server-only";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { normalizePromoCode } from "./index";

export type Promo = { code: string; percent_off: number };

/** Code valable maintenant pour ce point de location, sinon null. */
export async function findPromo(rawCode: unknown, accommodationId: string, now = new Date()): Promise<Promo | null> {
  const code = normalizePromoCode(rawCode);
  if (!code) return null;
  const db = createSupabaseServiceClient();
  const { data } = await db.from("promo_codes")
    .select("code, percent_off, valid_from, valid_until, accommodation_id, is_active")
    .eq("code", code).maybeSingle();
  if (!data || !data.is_active) return null;
  if (data.accommodation_id && data.accommodation_id !== accommodationId) return null;
  if (data.valid_from && now < new Date(data.valid_from)) return null;
  if (data.valid_until && now >= new Date(data.valid_until)) return null;
  return { code: data.code, percent_off: data.percent_off };
}
