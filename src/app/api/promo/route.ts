import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { findPromo } from "@/lib/promo/server";

/** Vérifie un code promo pour l'affichage du total. Le serveur le revérifie à la réservation. */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const db = createSupabaseServiceClient();
  const { data: acc } = await db.from("accommodations").select("id").eq("slug", u.searchParams.get("slug") ?? "").maybeSingle();
  const promo = acc ? await findPromo(u.searchParams.get("code"), acc.id) : null;
  return NextResponse.json(promo ? { ok: true, ...promo } : { ok: false }, { headers: { "Cache-Control": "no-store" } });
}
