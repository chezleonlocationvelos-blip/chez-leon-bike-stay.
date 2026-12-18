import { notFound } from "next/navigation";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { formatEuros, intlLocale } from "@/lib/i18n";
import { GiftCardPrint } from "@/components/gift/GiftCardPrint";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = { title: "Carte cadeau – Chez Léon", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function GiftCardPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ paid?: string }> }) {
  const { token } = await params;
  const { paid } = await searchParams;
  const db = createSupabaseServiceClient();
  const { data: g } = await db.from("gift_cards")
    .select("code, amount_cents, balance_cents, recipient_name, buyer_first_name, status, expires_at, locale")
    .eq("public_token", token).maybeSingle();
  if (!g || g.status === "cancelled") notFound();
  // La carte est imprimée dans la langue choisie par l'acheteur.
  const locale = g.locale === "en" ? "en" : "fr";
  const en = locale === "en";
  const date = (d: string) => new Date(d).toLocaleDateString(intlLocale(locale), { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });

  if (g.status !== "paid") {
    return (
      <>
        <SiteHeader variant="shop" locale={locale} />
        <main className="mx-auto flex max-w-xl flex-col gap-4 p-8 text-center">
          <h1 className="font-display text-5xl font-bold text-forest">{en ? "Almost ready!" : "Presque prêt !"}</h1>
          <p>
            {paid
              ? en
                ? "Thank you! We're confirming the payment with your bank. Reload this page in a moment: the card will appear here, and you'll also receive it by email."
                : "Merci ! Nous confirmons le paiement avec la banque. Rechargez cette page dans un instant : la carte apparaîtra ici, et vous la recevrez aussi par e-mail."
              : en ? "This gift card hasn't been paid yet." : "Cette carte cadeau n'est pas encore payée."}
          </p>
        </main>
      </>
    );
  }

  return (
    <>
      <div className="print:hidden"><SiteHeader variant="shop" locale={locale} /></div>
      <GiftCardPrint
        locale={locale}
        recipient={g.recipient_name}
        from={g.buyer_first_name}
        headline={en ? `${formatEuros(g.amount_cents, "en")} of bike rides` : `${formatEuros(g.amount_cents)} de balade à vélo`}
        details={en ? [
          "Classic bikes, e-bikes, tandems: your choice.",
          "Book on chezleonlocation.com and enter this code when you book.",
          `Valid until ${date(g.expires_at!)}. Any balance left is kept for next time.`,
        ] : [
          "Vélos classiques, électriques, tandems : à vous de choisir.",
          "Réservez sur chezleonlocation.com et saisissez ce code au moment de réserver.",
          `Valable jusqu'au ${date(g.expires_at!)}. S'il reste un solde, il est gardé pour la prochaine fois.`,
        ]}
        code={{ label: en ? "Gift card code" : "Code carte cadeau", value: g.code }}
        footnote="Chez Léon · Rue des Saules, 37510 Savonnières · chezleonlocation.com"
      />
    </>
  );
}
