import { notFound } from "next/navigation";
import { bikeLineLabel } from "@/lib/labels";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { hashToken } from "@/lib/reservations/token";
import { GiftCardPrint } from "@/components/gift/GiftCardPrint";
import { SiteHeader } from "@/components/SiteHeader";
import { bikeLabel, sizeName } from "@/lib/i18n/catalog";
import { intlLocale } from "@/lib/i18n";

export const metadata = { title: "Carte cadeau – Chez Léon", robots: { index: false, follow: false } };

const PAID = ["confirmed", "ready", "in_progress", "return_declared", "completed"];
const dayIn = (en: boolean, d: string) => new Date(d).toLocaleDateString(intlLocale(en ? "en" : "fr"), { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
const hourIn = (en: boolean, d: string) => new Date(d).toLocaleTimeString(intlLocale(en ? "en" : "fr"), { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });

/** Balade offerte : la carte reprend la date et les vélos réservés. */
export default async function BookingGiftCardPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const db = createSupabaseServiceClient();
  const { data: r } = await db.from("reservations")
    .select("number, status, start_at, end_at, gift_recipient, locale, customers(first_name), reservation_items(quantity, frame_size, bike_types(label, code))")
    .eq("access_token_hash", hashToken(token)).maybeSingle();
  if (!r || !r.gift_recipient || !PAID.includes(r.status)) notFound();

  const en = r.locale === "en";
  const dayFr = (d: string) => dayIn(en, d);
  const hourFr = (d: string) => (en ? hourIn(true, d) : hourIn(false, d).replace(":", "h"));
  const items = r.reservation_items as unknown as { quantity: number; frame_size: string | null; bike_types: { label: string; code: string } }[];
  const from = (r.customers as unknown as { first_name: string }).first_name;
  const sameDay = dayFr(r.start_at) === dayFr(r.end_at);
  const when = en
    ? sameDay ? `On ${dayFr(r.start_at)}, from ${hourFr(r.start_at)} to ${hourFr(r.end_at)}` : `From ${dayFr(r.start_at)} to ${dayFr(r.end_at)}`
    : sameDay ? `Le ${dayFr(r.start_at)}, de ${hourFr(r.start_at)} à ${hourFr(r.end_at)}` : `Du ${dayFr(r.start_at)} au ${dayFr(r.end_at)}`;
  const bikeName = (i: (typeof items)[number]) => en
    ? `${bikeLabel(i.bike_types.code, i.bike_types.label, "en")}${i.frame_size ? ` (size ${sizeName(i.frame_size, "en")})` : ""}`
    : bikeLineLabel(i.bike_types.label, i.frame_size);

  return (
    <>
      <div className="print:hidden"><SiteHeader variant="shop" locale={en ? "en" : "fr"} /></div>
      <GiftCardPrint
        locale={en ? "en" : "fr"}
        recipient={r.gift_recipient}
        from={from}
        headline={en ? "A bike ride along the Loire" : "Une balade à vélo sur la Loire"}
        details={[
          when,
          items.map((i) => `${i.quantity} × ${bikeName(i)}`).join(", "),
          en ? "Helmets and locks included. See you at the Chez Léon shop in Savonnières." : "Casques et antivols offerts. Rendez-vous à la boutique Chez Léon, à Savonnières.",
        ]}
        code={{ label: en ? "Booking" : "Réservation", value: r.number }}
        footnote="Chez Léon · Rue des Saules, 37510 Savonnières · chezleonlocation.com"
      />
    </>
  );
}
