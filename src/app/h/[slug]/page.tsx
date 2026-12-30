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
import { bookingDict } from "@/lib/i18n/booking";
import { getLocale } from "@/lib/i18n/server";
import { ACCOMMODATION_GALLERY, ACCOMMODATION_PHOTOS, DEFAULT_ACCOMMODATION_PHOTO } from "@/lib/photos";

const input = "min-h-12 rounded-xl2 border border-line bg-white px-4";

export async function generateMetadata({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { slug } = await params;
  const lang = (await searchParams).lang;
  const t = bookingDict(await getLocale(lang));
  return slug === SHOP_SLUG
    ? {
        title: t.metaTitle, description: t.metaDescription,
        alternates: {
          // Adresse de référence : la racine du site de réservation (la version anglaise a la sienne).
          canonical: lang === "en" ? "https://reserver.chezleonlocation.com/?lang=en" : "https://reserver.chezleonlocation.com/",
          languages: { fr: "https://reserver.chezleonlocation.com/", en: "https://reserver.chezleonlocation.com/?lang=en", "x-default": "https://reserver.chezleonlocation.com/" },
        },
      }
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
  // Anglais : seulement à la boutique (les hébergements Bike & Stay restent en français pour l'instant).
  const locale = counter ? await getLocale(sp.lang) : "fr";
  const t = bookingDict(locale);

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
    <SiteHeader variant={counter ? "shop" : "stay"} locale={counter ? locale : undefined} />
    <section
      className="bg-sage bg-cover bg-center"
      style={photo ? { backgroundImage: `linear-gradient(180deg, rgba(47,61,25,0.10) 0%, rgba(47,61,25,0.72) 100%), url(${photo})` } : undefined}
    >
      <div className={`mx-auto flex max-w-none flex-col justify-end px-6 md:px-12 pb-8 md:pb-12 ${photo ? "pt-28 md:pt-48" : "pt-14 md:pt-24"}`}>
        <h1 className="text-6xl font-bold leading-[0.95] text-white md:text-8xl">{counter ? t.heroShop : t.heroStay}</h1>
        <p className="mt-3 max-w-xl text-lg text-white/95">
          {counter
            ? t.heroShopSub
            : `${acc.name}${acc.city ? `, ${acc.city}` : ""}`}
        </p>
        {counter && (
          <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-white/90 px-4 py-1.5 text-sm text-forest backdrop-blur hover:bg-white">
            <span aria-hidden="true" className="tracking-widest text-sage">★★★★★</span>
            <span><strong>{GOOGLE_RATING.score}</strong> · {t.googleReviews(GOOGLE_RATING.count)}</span>
          </a>
        )}
      </div>
    </section>
    <main className="mx-auto flex max-w-none flex-col gap-10 px-6 md:px-12 py-10">
      {gallery.length > 0 && <ImageCarousel images={gallery} locale={locale} />}
      {error && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-red-800">{t.errors[error] ?? t.errors.server}</p>}

      <BookingFlow
        action={submit}
        slug={slug}
        counter={counter}
        today={today}
        slots={slots}
        initial={initial}
        promoCode={sp.code}
        giftCode={sp.carte}
        locale={locale}
        types={catalog.types}
        accessories={catalog.accessories}
        rating={counter ? { ...GOOGLE_RATING, url: GOOGLE_REVIEWS_URL } : undefined}
        pickup={counter && acc.address ? { address: acc.address.split(",")[0] } : undefined}
      />

      {counter && acc.access_instructions && (
        <p className="rounded-2xl bg-white p-4 text-sm text-charcoal">{locale === "en" ? "Your bikes will be ready when you arrive, with helmets and locks. Any questions? Call +33 6 44 80 71 89." : acc.access_instructions}</p>
      )}
      <TodayBanner accommodationId={acc.id} latitude={acc.latitude} longitude={acc.longitude} locale={locale} />
      <AccommodationReviews accommodationId={acc.id} locale={locale} />
      <Itineraries slug={slug} latitude={acc.latitude} longitude={acc.longitude} locale={locale} />
    </main>
    </>
  );
}
