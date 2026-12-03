import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { periodSchema } from "@/lib/reservations/schema";
import { resolvePeriod } from "@/lib/availability/period";
import { DEFAULT_DAY, DEFAULT_SLOTS } from "@/lib/availability/slots";
import { freeStock } from "@/lib/availability/free";

export const dynamic = "force-dynamic";

/** Stock libre d'un point de location sur une période (lecture seule, sans donnée client). */
export async function GET(req: NextRequest) {
  const q = Object.fromEntries(req.nextUrl.searchParams);
  const period = periodSchema.safeParse(
    q.mode === "half_day" ? { mode: "half_day", date: q.date, slot: q.slot } : { mode: "days", start_date: q.start_date, end_date: q.end_date },
  );
  if (!period.success || !q.slug) return NextResponse.json({ error: "period" }, { status: 400 });

  const db = createSupabaseServiceClient();
  const [{ data: acc }, { data: settings }] = await Promise.all([
    db.from("accommodations").select("id, is_active").eq("slug", q.slug).maybeSingle(),
    db.from("application_settings").select("key, value").in("key", ["half_day_slots", "rental_day_rule"]),
  ]);
  if (!acc?.is_active) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const s = Object.fromEntries((settings ?? []).map((r) => [r.key, r.value]));
  const slots = Array.isArray(s.half_day_slots) ? s.half_day_slots : DEFAULT_SLOTS;
  const day = s.rental_day_rule?.pickup_time && s.rental_day_rule?.return_time ? s.rental_day_rule : DEFAULT_DAY;

  let r;
  try {
    r = resolvePeriod(period.data, new Date(), slots, day);
  } catch (e) {
    const m = e instanceof Error ? e.message : "";
    return NextResponse.json({ error: m === "TOO_LONG" ? "too_long" : "past" }, { status: 200 });
  }
  const stock = await freeStock(acc.id, r.start, r.end);
  return NextResponse.json({ ...stock, billedDays: r.billedDays }, { headers: { "Cache-Control": "no-store" } });
}
