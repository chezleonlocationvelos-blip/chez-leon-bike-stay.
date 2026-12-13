import { notFound } from "next/navigation";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { submitReservation } from "./actions";
import { todayParis } from "@/lib/format";
import { DEFAULT_SLOTS } from "@/lib/availability/slots";
import { TodayBanner } from "@/components/TodayBanner";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { loadCatalog } from "@/lib/reservations/catalog";
import { AccommodationReviews } from "@/components/AccommodationReviews";
import { ImageCarousel } from "@/components/ImageCarousel";
import { Itineraries } from "@/components/Itineraries";
import { SiteHeader } from "@/components/SiteHeader";
import { GOOGLE_RATING, GOOGLE_REVIEWS_URL, isCounter, SHOP_SLUG } from "@/lib/accommodations";
import { ACCOMMODATION_GALLERY, ACCOMMODATION_PHOTOS, DEFAULT_ACCOMMODATION_PHOTO } from "@/lib/photos";

const input = "min-h-12 rounded-xl2 border border-line bg-white px-4";
const errors: Record<string, string> = {
  customer: "Vérifiez vos coordonnées et acceptez les conditions de location.",
  period: "Dates ou créneau invalides.",
  quantity: "Quantités invalides.",
  empty: "Choisissez au moins un vélo.",
  past: "Ce créneau est passé ou trop proche de sa fin. Choisissez un autre créneau.",
  too_long: "La durée maximale de réservation est de 30 jours.",
  no_bikes: "Plus assez de vélos disponibles sur cette période. Essayez d'autres dates, ou moins de vélos.",
  no_panniers: "Un accessoire n'est plus disponible en quantité suffisante sur ces dates. Réduisez la quantité ou changez de dates.",
  rate_limit: "Trop de réservations en cours. Réessayez dans quelques minutes.",
  conflict: "Un autre client vient de réserver ces vélos. Réessayez.",
  promo: "Ce code promo n'est pas valable (ou plus valable). Retirez-le pour réserver au prix normal.",
  gift_card: "Cette carte cadeau n'est pas valable, est épuisée ou a expiré. Vérifiez le code, ou retirez-le.",
  gift_recipient: "Indiquez le prénom de la personne à qui vous offrez la balade.",
  not_found: "Hébergement introuvable.",
  server: "Une erreur est survenue. Réessayez dans un instant.",
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return slug === SHOP_SLUG
    ? { title: "Préparez votre balade à vélo – Chez Léon, Savonnières", description: "Une journée à vélo à partager sur la Loire à Vélo, entre Tours et Villandry. Vélos classiques, électriques et tandems : réservez en ligne, retrait à la boutique familiale de Savonnières." }
    : { title: "Louer un vélo – Chez Léon" };
}

const isDate = (v?: string) => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v);

export default async function AccommodationPage({
  params, searchParams,
}: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { slug } = await params;
  const sp = await searchParams;
  const error = sp.error;
  const db = createSupabaseServiceClient();
  const { data: acc } = await db.from("accommodations").select("id, name, city, address, is_active, latitude, longitude, mode, access_hours, access_instructions").eq("slug", slug).maybeSingle();
  if (!acc || !acc.is_active) notFound();

  const [catalog, { data: s }] = await Promise.all([
    loadCatalog(acc.id),
    db.from("application_settings").select("value").eq("key", "half_day_slots").maybeSingle(),
  ]);
  const slots = Array.isArray(s?.value) ? s.value : DEFAULT_SLOTS;
  const today = todayParis();
  const submit = submitReservation.bind(null, slug);
  const photo = ACCOMMODATION_PHOTOS[slug] ?? DEFAULT_ACCOMMODATION_PHOTO;
  const gallery = ACCOMMODATION_GALLERY[slug] ?? [];
  const counter = isCounter(acc);

  // Dates déjà choisies sur chezleonlocation.com (?depart=…&retour=…) : on les reprend.
  const from = [sp.depart, sp.start_date, sp.date].find((d) => isDate(d) && d! >= today) ?? today;
  const toRaw = [sp.retour, sp.end_date].find((d) => isDate(d)) ?? from;
  const initial = {
    mode: (sp.mode === "half_day" || sp.mode === "demi" ? "half_day" : "days") as "days" | "half_day",
    start: from, end: toRaw < from ? from : toRaw, date: from,
    slot: slots.some((x: { id: string }) => x.id === sp.slot) ? sp.slot! : slots[0]?.id ?? "morning",
  };

  return (
    <>
    <SiteHeader variant={counter ? "shop" : "stay"} />
    <section
      className="bg-sage bg-cover bg-center"
      style={photo ? { backgroundImage: `linear-gradient(180deg, rgba(47,61,25,0.10) 0%, rgba(47,61,25,0.72) 100%), url(${photo})` } : undefined}
    >
      <div className={`mx-auto flex max-w-6xl flex-col justify-end px-6 pb-8 md:pb-12 ${photo ? "pt-28 md:pt-48" : "pt-14 md:pt-24"}`}>
        <h1 className="text-6xl font-bold leading-[0.95] text-white md:text-8xl">{counter ? "Préparez votre balade" : "Louer un vélo"}</h1>
        <p className="mt-3 max-w-xl text-lg text-white/95">
          {counter
            ? "Une journée à vélo à partager, en famille, entre amis ou à deux, au départ de notre boutique de Savonnières."
            : `${acc.name}${acc.city ? `, ${acc.city}` : ""}`}
        </p>
        {counter && (
          <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-white/90 px-4 py-1.5 text-sm text-forest backdrop-blur hover:bg-white">
            <span aria-hidden="true" className="tracking-widest text-sage">★★★★★</span>
            <span><strong>{GOOGLE_RATING.score}</strong> · {GOOGLE_RATING.count} avis Google</span>
          </a>
        )}
      </div>
    </section>
    <main className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-10">
      {gallery.length > 0 && <ImageCarousel images={gallery} />}
      {error && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-red-800">{errors[error] ?? errors.server}</p>}

      <BookingFlow
        action={submit}
        slug={slug}
        counter={counter}
        today={today}
        slots={slots}
        initial={initial}
        promoCode={sp.code}
        giftCode={sp.carte}
        types={catalog.types}
        accessories={catalog.accessories}
        rating={counter ? { ...GOOGLE_RATING, url: GOOGLE_REVIEWS_URL } : undefined}
        pickup={counter && acc.address ? { address: acc.address.split(",")[0] } : undefined}
      />

      {counter && acc.access_instructions && (
        <p className="rounded-2xl bg-white p-4 text-sm text-charcoal">{acc.access_instructions}</p>
      )}
      <TodayBanner accommodationId={acc.id} latitude={acc.latitude} longitude={acc.longitude} />
      <AccommodationReviews accommodationId={acc.id} />
      <Itineraries slug={slug} latitude={acc.latitude} longitude={acc.longitude} />
    </main>
    </>
  );
}
