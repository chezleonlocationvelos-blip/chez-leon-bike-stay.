import { SiteHeader } from "@/components/SiteHeader";
import { GiftCardForm } from "@/components/gift/GiftCardForm";
import { buyGiftCard } from "./actions";
import { shopUrl } from "@/lib/accommodations";

export const metadata = {
  title: "Offrir une balade à vélo – Carte cadeau Chez Léon, Savonnières",
  description: "Offrez une carte cadeau Chez Léon : le montant de votre choix, valable 1 an, pour une balade à vélo sur la Loire à Vélo. Carte à imprimer reçue par e-mail.",
};

const errors: Record<string, string> = {
  form: "Vérifiez les champs et acceptez les conditions.",
  amount: "Choisissez un montant entre 20 € et 300 €.",
  promo: "Ce code promo n'est pas valable (ou plus valable).",
  rate_limit: "Trop de tentatives. Réessayez dans quelques minutes.",
  server: "Une erreur est survenue. Réessayez dans un instant.",
};

export default async function GiftCardShopPage({ searchParams }: { searchParams: Promise<{ error?: string; code?: string }> }) {
  const sp = await searchParams;
  return (
    <>
      <SiteHeader variant="shop" />
      <section className="bg-forest">
        <div className="mx-auto flex max-w-6xl flex-col px-6 pb-10 pt-16 md:pt-24">
          <h1 className="font-display text-6xl font-bold leading-[0.95] text-white md:text-8xl">Offrir une balade à vélo</h1>
          <p className="mt-3 max-w-xl text-lg text-white/95">Choisissez un montant, on vous envoie une carte cadeau à imprimer. La personne réserve ses vélos quand elle veut, pendant un an.</p>
          <p className="mt-2 text-sm text-white/90">Vous connaissez déjà la date ? <a href={`${shopUrl()}/${sp.code ? `?code=${encodeURIComponent(sp.code)}` : ""}`} className="underline">Réservez directement les vélos</a> et cochez « C&apos;est un cadeau ».</p>
        </div>
      </section>
      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10">
        {sp.error && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-red-800">{errors[sp.error] ?? errors.server}</p>}
        <GiftCardForm action={buyGiftCard} promoCode={sp.code} />
      </main>
    </>
  );
}
