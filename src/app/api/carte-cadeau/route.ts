import { NextResponse } from "next/server";
import { findGiftCard } from "@/lib/gift/server";

/** Vérifie une carte cadeau pour afficher le solde. Le serveur revérifie tout à la réservation. */
export async function GET(req: Request) {
  const g = await findGiftCard(new URL(req.url).searchParams.get("code"));
  return NextResponse.json(g ? { ok: true, code: g.code, balance_cents: g.balance_cents } : { ok: false }, { headers: { "Cache-Control": "no-store" } });
}
