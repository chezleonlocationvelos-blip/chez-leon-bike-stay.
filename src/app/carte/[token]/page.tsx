import { notFound } from "next/navigation";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { euros } from "@/lib/format";
import { GiftCardPrint } from "@/components/gift/GiftCardPrint";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = { title: "Carte cadeau – Chez Léon", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const dateFr = (d: string) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });

export default async function GiftCardPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ paid?: string }> }) {
  const { token } = await params;
  const { paid } = await searchParams;
  const db = createSupabaseServiceClient();
  const { data: g } = await db.from("gift_cards")
    .select("code, amount_cents, balance_cents, recipient_name, buyer_first_name, status, expires_at")
    .eq("public_token", token).maybeSingle();
  if (!g || g.status === "cancelled") notFound();

  if (g.status !== "paid") {
    return (
      <>
        <SiteHeader variant="shop" />
        <main className="mx-auto flex max-w-xl flex-col gap-4 p-8 text-center">
          <h1 className="font-display text-5xl font-bold text-forest">Presque prêt !</h1>
          <p>{paid ? "Merci ! Nous confirmons le paiement avec la banque. Rechargez cette page dans un instant : la carte apparaîtra ici, et vous la recevrez aussi par e-mail." : "Cette carte cadeau n'est pas encore payée."}</p>
        </main>
      </>
    );
  }

  return (
    <>
      <div className="print:hidden"><SiteHeader variant="shop" /></div>
      <GiftCardPrint
        recipient={g.recipient_name}
        from={g.buyer_first_name}
        headline={`${euros(g.amount_cents)} de balade à vélo`}
        details={[
          "Vélos classiques, électriques, tandems : à vous de choisir.",
          "Réservez sur chezleonlocation.com et saisissez ce code au moment de réserver.",
          `Valable jusqu'au ${dateFr(g.expires_at!)}. S'il reste un solde, il est gardé pour la prochaine fois.`,
        ]}
        code={{ label: "Code carte cadeau", value: g.code }}
        footnote="Chez Léon · Rue des Saules, 37510 Savonnières · chezleonlocation.com"
      />
    </>
  );
}
