import "server-only";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { sharedFree } from "@/lib/reservations/shared-stock";

/** Réservations qui occupent encore leur matériel. */
const HOLDING = ["pending_payment", "pending_deposit", "confirmed", "access_preparing", "ready", "in_progress", "return_declared"];

/** Clé de stock d'un vélo : « classic__M », ou « classic » sans taille. */
export const stockKey = (code: string, size: string | null) => (size ? `${code}__${size}` : code);

export type FreeStock = { bikes: Record<string, number>; accessories: Record<string, number> };

/**
 * Ce qui reste libre à un point de location sur une période : vélos par type et taille,
 * accessoires par code. Même règle que la réservation (vélo « disponible » sans affectation qui chevauche).
 * Sert uniquement à guider le client : la réservation revérifie tout au moment de valider.
 */
export async function freeStock(accommodationId: string, start: Date, end: Date): Promise<FreeStock> {
  const db = createSupabaseServiceClient();
  const [{ data: bikes }, { data: stock }] = await Promise.all([
    db.from("bikes").select("id, frame_size, bike_types(code)").eq("accommodation_id", accommodationId).eq("status", "available"),
    db.from("accommodation_accessories").select("stock, accessory_id, accessories(code)").eq("accommodation_id", accommodationId).gt("stock", 0),
  ]);
  const fleet = (bikes ?? []) as unknown as { id: string; frame_size: string | null; bike_types: { code: string } | null }[];

  const range = `[${start.toISOString()},${end.toISOString()})`;
  const { data: busy } = fleet.length
    ? await db.from("reservation_bike_assignments").select("bike_id").eq("active", true)
        .in("bike_id", fleet.map((b) => b.id)).overlaps("period", range)
    : { data: [] };
  const taken = new Set(((busy ?? []) as { bike_id: string }[]).map((b) => b.bike_id));

  const free: Record<string, number> = {};
  for (const b of fleet) {
    if (!b.bike_types || taken.has(b.id)) continue;
    for (const k of new Set([stockKey(b.bike_types.code, b.frame_size), b.bike_types.code])) free[k] = (free[k] ?? 0) + 1;
  }

  const rows = (stock ?? []) as unknown as { stock: number; accessory_id: string; accessories: { code: string } | null }[];
  const known = rows.filter((r) => r.accessories);
  let accessories: Record<string, number> = {};
  if (known.length) {
    const { data: used } = await db.from("reservation_accessories")
      .select("accessory_id, quantity, reservations!inner(accommodation_id, status, start_at, end_at)")
      .in("accessory_id", known.map((r) => r.accessory_id))
      .eq("reservations.accommodation_id", accommodationId)
      .in("reservations.status", HOLDING)
      .lt("reservations.start_at", end.toISOString())
      .gt("reservations.end_at", start.toISOString());
    const codeOf = new Map(known.map((r) => [r.accessory_id, r.accessories!.code]));
    const taken: Record<string, number> = {};
    for (const u of (used ?? []) as { accessory_id: string; quantity: number }[]) {
      const c = codeOf.get(u.accessory_id);
      if (c) taken[c] = (taken[c] ?? 0) + u.quantity;
    }
    const baseStock = Object.fromEntries(known.map((r) => [r.accessories!.code, r.stock]));
    // Une paire de sacoches puise dans le stock des sacoches : même calcul que la réservation.
    accessories = sharedFree(known.map((r) => r.accessories!.code), baseStock, taken);
  }
  return { bikes: free, accessories };
}
