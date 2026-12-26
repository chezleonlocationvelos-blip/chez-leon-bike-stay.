import { SiteHeader } from "@/components/SiteHeader";
import { GiftCardForm } from "@/components/gift/GiftCardForm";
import { buyGiftCard } from "./actions";
import { shopUrl } from "@/lib/accommodations";
import { getLocale } from "@/lib/i18n/server";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const en = (await getLocale((await searchParams).lang)) === "en";
  return en
    ? {
        title: "Give a bike ride – Chez Léon gift card, Savonnières (Loire Valley)",
        description: "Give a Chez Léon gift card: any amount, valid for one year, for a bike ride on the Loire à Vélo trail. Printable card sent by email.",
      }
    : {
        title: "Offrir une balade à vélo – Carte cadeau Chez Léon, Savonnières",
        description: "Offrez une carte cadeau Chez Léon : le montant de votre choix, valable 1 an, pour une balade à vélo sur la Loire à Vélo. Carte à imprimer reçue par e-mail.",
      };
}

const ERRORS = {
  fr: {
    form: "Vérifiez les champs et acceptez les conditions.",
    amount: "Choisissez un montant entre 20 € et 300 €.",
    promo: "Ce code promo n'est pas valable (ou plus valable).",
    rate_limit: "Trop de tentatives. Réessayez dans quelques minutes.",
    server: "Une erreur est survenue. Réessayez dans un instant.",
  },
  en: {
    form: "Please check the fields and accept the terms.",
    amount: "Please choose an amount between €20 and €300.",
    promo: "This promo code isn't valid (or has expired).",
    rate_limit: "Too many attempts. Please try again in a few minutes.",
    server: "Something went wrong. Please try again in a moment.",
  },
} as Record<"fr" | "en", Record<string, string>>;

export default async function GiftCardShopPage({ searchParams }: { searchParams: Promise<{ error?: string; code?: string; lang?: string }> }) {
  const sp = await searchParams;
  const locale = await getLocale(sp.lang);
  const en = locale === "en";
  const errors = ERRORS[locale];
  const bookHref = `${shopUrl()}/${sp.code ? `?code=${encodeURIComponent(sp.code)}` : ""}`;
  return (
    <>
      <SiteHeader variant="shop" locale={locale} />
      <section className="bg-forest">
        <div className="mx-auto flex max-w-none flex-col px-6 md:px-12 pb-10 pt-16 md:pt-24">
          <h1 className="font-display text-6xl font-bold leading-[0.95] text-white md:text-8xl">{en ? "Give a bike ride" : "Offrir une balade à vélo"}</h1>
          <p className="mt-3 max-w-xl text-lg text-white/95">
            {en
              ? "Choose an amount and we'll send you a printable gift card. They can book their bikes whenever they like, for a whole year."
              : "Choisissez un montant, on vous envoie une carte cadeau à imprimer. La personne réserve ses vélos quand elle veut, pendant un an."}
          </p>
          <p className="mt-2 text-sm text-white/90">
            {en ? <>Already know the date? <a href={bookHref} className="underline">Book the bikes directly</a> and tick “It’s a gift”.</>
              : <>Vous connaissez déjà la date ? <a href={bookHref} className="underline">Réservez directement les vélos</a> et cochez « C&apos;est un cadeau ».</>}
          </p>
        </div>
      </section>
      <main className="mx-auto flex max-w-none flex-col gap-8 px-6 md:px-12 py-10">
        {sp.error && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-red-800">{errors[sp.error] ?? errors.server}</p>}
        <GiftCardForm action={buyGiftCard} promoCode={sp.code} locale={locale} />
      </main>
    </>
  );
}
