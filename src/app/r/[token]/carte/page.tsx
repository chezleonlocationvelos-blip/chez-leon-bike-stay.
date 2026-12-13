import { notFound } from "next/navigation";
import { bikeLineLabel } from "@/lib/labels";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { hashToken } from "@/lib/reservations/token";
import { GiftCardPrint } from "@/components/gift/GiftCardPrint";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = { title: "Carte cadeau – Chez Léon", robots: { index: false, follow: false } };

const PAID = ["confirmed", "ready", "in_progress", "return_declared", "completed"];
const dayFr = (d: string) => new Date(d).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
const hourFr = (d: string) => new Date(d).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" }).replace(":", "h");

/** Balade offerte : la carte reprend la date et les vélos réservés. */
export default async function BookingGiftCardPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const db = createSupabaseServiceClient();
  const { data: r } = await db.from("reservations")
    .select("number, status, start_at, end_at, gift_recipient, customers(first_name), reservation_items(quantity, frame_size, bike_types(label))")
    .eq("access_token_hash", hashToken(token)).maybeSingle();
  if (!r || !r.gift_recipient || !PAID.includes(r.status)) notFound();

  const items = r.reservation_items as unknown as { quantity: number; frame_size: string | null; bike_types: { label: string } }[];
  const from = (r.customers as unknown as { first_name: string }).first_name;
  const sameDay = dayFr(r.start_at) === dayFr(r.end_at);
  const when = sameDay
    ? `Le ${dayFr(r.start_at)}, de ${hourFr(r.start_at)} à ${hourFr(r.end_at)}`
    : `Du ${dayFr(r.start_at)} au ${dayFr(r.end_at)}`;

  return (
    <>
      <div className="print:hidden"><SiteHeader variant="shop" /></div>
      <GiftCardPrint
        recipient={r.gift_recipient}
        from={from}
        headline="Une balade à vélo sur la Loire"
        details={[
          when,
          items.map((i) => `${i.quantity} × ${bikeLineLabel(i.bike_types.label, i.frame_size)}`).join(", "),
          "Casques et antivols offerts. Rendez-vous à la boutique Chez Léon, à Savonnières.",
        ]}
        code={{ label: "Réservation", value: r.number }}
        footnote="Chez Léon · Rue des Saules, 37510 Savonnières · chezleonlocation.com"
      />
    </>
  );
}
