import { bikeLineLabel } from "@/lib/labels";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { hashToken } from "@/lib/reservations/token";
import { declareReturn, simulateDemoPayment, startDepositAuthorization, startRentalPayment } from "./actions";
import { ReturnCamera } from "@/components/ReturnCamera";
import { isStripeConfigured } from "@/lib/stripe/client";
import { Itineraries } from "@/components/Itineraries";
import { Button } from "@/components/ui/Button";
import { isCounter, isHostPresent } from "@/lib/accommodations";
import { formatEuros, intlLocale, type Locale } from "@/lib/i18n";
import { accessoryLabel, bikeLabel, sizeName } from "@/lib/i18n/catalog";
import { advanceCents } from "@/lib/pricing";

export const metadata = { title: "Ma réservation – Chez Léon", robots: { index: false, follow: false } };
const ACCESS_OPENS_BEFORE_MS = 60 * 60 * 1000;

export default async function ReservationPage({
  params, searchParams,
}: { params: Promise<{ token: string }>; searchParams: Promise<{ paid?: string; deposit?: string; error?: string; retour?: string }> }) {
  const { token } = await params;
  const { paid, deposit: depositParam, error: errorParam, retour } = await searchParams;
  const db = createSupabaseServiceClient();
  await db.rpc("release_expired_holds");

  const { data: r } = await db
    .from("reservations")
    .select(`id, number, status, handed_over_at, start_at, end_at, billed_days, total_cents, discount_cents, promo_code, gift_card_cents, gift_recipient, deposit_amount_cents, deposit_status, is_demo, locale, payment_plan, advance_cents, balance_paid_at,
             accommodations(name, slug, address, city, mode, latitude, longitude, access_hours, access_instructions),
             reservation_items(quantity, unit_price_cents, frame_size, bike_types(label, code)),
             reservation_accessories(quantity, unit_price_cents, accessories(label, code))`)
    .eq("access_token_hash", hashToken(token))
    .maybeSingle();
  if (!r) notFound();

  const { data: grant } = await db.from("access_grants").select("code, simulated, valid_from, valid_until").eq("reservation_id", r.id).maybeSingle();
  const [{ count: photoCount }, { count: bikeCount }] = await Promise.all([
    db.from("reservation_return_photos").select("id", { count: "exact", head: true }).eq("reservation_id", r.id),
    db.from("reservation_bike_assignments").select("id", { count: "exact", head: true }).eq("reservation_id", r.id).eq("active", true),
  ]);
  const now = Date.now();
  const depositOk = r.deposit_status === "authorized";
  const codeVisible = !!grant && depositOk && ["confirmed", "ready"].includes(r.status) && now >= new Date(grant.valid_from).getTime() - ACCESS_OPENS_BEFORE_MS && now <= new Date(grant.valid_until).getTime();
  const acc = r.accommodations as unknown as { name: string; slug: string; address: string | null; city: string | null; mode: string; latitude: number | null; longitude: number | null; access_hours: string | null; access_instructions: string | null };
  const counter = isCounter(acc);
  const hosted = isHostPresent(acc);
  const selfService = !counter && !hosted;
  const demo = process.env.NEXT_PUBLIC_DEMO_MODE === "true" && r.is_demo;
  const live = !demo && isStripeConfigured();
  const depositOpensAt = new Date(r.start_at).getTime() - 24 * 3600 * 1000;
  // Langue : celle choisie à la réservation (boutique seulement).
  const locale: Locale = counter && r.locale === "en" ? "en" : "fr";
  const en = locale === "en";
  const L = (fr: string, english: string) => (en ? english : fr);
  const euros = (c: number) => formatEuros(c, locale);
  const formatParis = (d: string | Date) => new Date(d).toLocaleString(intlLocale(locale), { timeZone: "Europe/Paris", dateStyle: "full", timeStyle: "short" });
  // Boutique : choix entre paiement complet et acompte de 30 % (le reste au retrait).
  const advanceOffer = counter ? advanceCents(r.total_cents) : null;
  const paidAdvance = r.payment_plan === "advance" && r.advance_cents ? r.advance_cents : null;
  const atShop = r.payment_plan === "shop";
  const balanceDue = atShop ? (r.balance_paid_at ? 0 : r.total_cents) : paidAdvance && !r.balance_paid_at ? r.total_cents - paidAdvance : 0;
  // Réservation prise par téléphone avec lien de paiement : les vélos sont gardés plus longtemps.
  const { data: hold } = r.status === "pending_payment"
    ? await db.from("availability_holds").select("expires_at").eq("reservation_id", r.id).order("expires_at").limit(1).maybeSingle()
    : { data: null };
  const longHold = hold && new Date(hold.expires_at).getTime() - now > 2 * 3600 * 1000;
  const errorMessages: Record<string, string> = en ? {
    too_early: "The deposit can be authorised in the 24 hours before pick-up.",
    not_payable: "This action is no longer possible for this booking.",
    total_mismatch: "There was a problem with the amount. Please contact us.",
    not_found: "Booking not found.",
  } : {
    too_early: "La caution s'autorise dans les 24 h avant le retrait.",
    not_payable: "Cette action n'est plus possible pour cette réservation.",
    total_mismatch: "Une erreur de montant est survenue. Contactez-nous.",
    not_found: "Réservation introuvable.",
  };

  return (
    <>
    <SiteHeader variant={counter ? "shop" : "stay"} locale={counter ? locale : undefined} />
    <main className="mx-auto flex max-w-none flex-col gap-5 p-6 md:px-12">
      <h1 className="text-5xl font-bold text-forest">{L("Réservation", "Booking")} {r.number}</h1>

      <section className="rounded-xl2 bg-white p-4">
        <p className="font-medium">{acc.name}</p>
        <p>{L("Du", "From")} {formatParis(r.start_at)}</p>
        <p>{L("Au", "To")} {formatParis(r.end_at)}</p>
      </section>

      <section className="rounded-xl2 bg-white p-4">
        <ul className="flex flex-col gap-1">
          {(r.reservation_items as unknown as { quantity: number; unit_price_cents: number; frame_size: string | null; bike_types: { label: string; code: string } }[]).map((i, k) => (
            <li key={k} className="flex justify-between"><span>{i.quantity} × {en ? `${bikeLabel(i.bike_types.code, i.bike_types.label, "en")}${i.frame_size ? ` (size ${sizeName(i.frame_size, "en")})` : ""}` : bikeLineLabel(i.bike_types.label, i.frame_size)}</span><span>{euros(i.quantity * i.unit_price_cents)}</span></li>
          ))}
          {(r.reservation_accessories as unknown as { quantity: number; unit_price_cents: number; accessories: { label: string; code: string } }[]).map((i, k) => (
            <li key={`a${k}`} className="flex justify-between"><span>{i.quantity} × {accessoryLabel(i.accessories.code, i.accessories.label, locale)}</span><span>{euros(i.quantity * i.unit_price_cents)}</span></li>
          ))}
          {(r.discount_cents ?? 0) > 0 && (
            <li className="flex justify-between text-forest"><span>Code {r.promo_code}</span><span>−{euros(r.discount_cents)}</span></li>
          )}
          {(r.gift_card_cents ?? 0) > 0 && (
            <li className="flex justify-between text-forest"><span>{L("Carte cadeau", "Gift card")}</span><span>−{euros(r.gift_card_cents)}</span></li>
          )}
          <li className="flex justify-between border-t border-line pt-2 font-semibold"><span>Total</span><span>{euros(r.total_cents)}</span></li>
          {atShop && (
            <li className="flex justify-between font-semibold"><span>{r.balance_paid_at ? L("Réglé à la boutique", "Paid at the shop") : L("À régler à la boutique, au retrait", "To pay at the shop on pick-up")}</span><span>{euros(r.total_cents)}</span></li>
          )}
          {paidAdvance && (
            <>
              <li className="flex justify-between text-sm text-forest"><span>{L("Acompte payé en ligne", "Deposit paid online")}</span><span>{euros(paidAdvance)}</span></li>
              <li className="flex justify-between font-semibold"><span>{r.balance_paid_at ? L("Solde réglé à la boutique", "Balance paid at the shop") : L("Reste à régler à la boutique", "Left to pay at the shop")}</span><span>{euros(r.total_cents - paidAdvance)}</span></li>
            </>
          )}
          <li className="flex justify-between text-sm"><span>{L("Caution (empreinte bancaire, non débitée)", "Deposit (card pre-authorisation, not charged)")}</span><span>{euros(r.deposit_amount_cents)}</span></li>
        </ul>
      </section>

      {errorParam && errorMessages[errorParam] && <p role="alert" className="rounded-xl2 bg-red-50 p-3 text-red-800">{errorMessages[errorParam]}</p>}
      {(paid || depositParam) && !(r.status === "ready" || depositOk) && <p role="status" className="rounded-xl2 bg-sage/30 p-3">{L("Merci ! Nous confirmons votre opération avec la banque, rechargez cette page dans un instant.", "Thank you! We’re confirming with your bank: reload this page in a moment.")}</p>}

      {r.status === "pending_payment" && (
        <section className="flex flex-col gap-3 rounded-xl2 bg-accent/30 p-4">
          <p>{longHold && hold
            ? (en ? `Your bikes are set aside until ${formatParis(hold.expires_at)}. Complete the payment to confirm.` : `Vos vélos sont mis de côté jusqu’au ${formatParis(hold.expires_at)}. Finalisez le paiement pour confirmer.`)
            : L("Vos vélos sont bloqués quelques minutes. Finalisez le paiement pour confirmer.", "Your bikes are held for a few minutes. Complete the payment to confirm.")}</p>
          {demo ? (
            <form action={simulateDemoPayment.bind(null, token)}>
              <p className="mb-2 text-sm font-semibold">MODE DÉMONSTRATION : aucun vrai paiement ni caution.</p>
              <Button type="submit">Simuler le paiement et la caution</Button>
            </form>
          ) : live && advanceOffer ? (
            <div className="grid gap-3 md:grid-cols-2">
              <form action={startRentalPayment.bind(null, token)} className="flex flex-col gap-2 rounded-xl2 border-2 border-forest bg-white p-4">
                <input type="hidden" name="plan" value="advance" />
                <p className="text-sm font-semibold uppercase tracking-wide text-forest">{L("Réserver avec un acompte", "Book with a deposit")}</p>
                <p className="text-3xl font-bold">{euros(advanceOffer)} <span className="text-base font-normal">{L("aujourd’hui", "today")}</span></p>
                <p className="text-sm">{en ? `Then ${euros(r.total_cents - advanceOffer)} at the shop when you pick up your bikes (card or cash).` : `Puis ${euros(r.total_cents - advanceOffer)} à la boutique, au retrait des vélos (carte ou espèces).`}</p>
                <p className="text-xs text-charcoal/70">{L("Acompte de 30 %, non remboursable en cas d’annulation.", "30% deposit, non-refundable if you cancel.")}</p>
                <Button type="submit" className="mt-auto">{en ? `Pay ${euros(advanceOffer)} now` : `Payer ${euros(advanceOffer)} maintenant`}</Button>
              </form>
              <form action={startRentalPayment.bind(null, token)} className="flex flex-col gap-2 rounded-xl2 bg-white p-4">
                <input type="hidden" name="plan" value="full" />
                <p className="text-sm font-semibold uppercase tracking-wide text-forest">{L("Tout régler maintenant", "Pay everything now")}</p>
                <p className="text-3xl font-bold">{euros(r.total_cents)}</p>
                <p className="text-sm">{L("Rien à payer sur place : vous arrivez, vous partez en balade.", "Nothing to pay on the day: just turn up and ride off.")}</p>
                <p className="text-xs text-charcoal/70">{L("Annulation selon nos conditions de location.", "Cancellation as per our rental terms.")}</p>
                <Button type="submit" variant="secondary" className="mt-auto">{en ? `Pay ${euros(r.total_cents)} by card` : `Payer ${euros(r.total_cents)} par carte`}</Button>
              </form>
            </div>
          ) : live ? (
            <form action={startRentalPayment.bind(null, token)}>
              <Button type="submit">{en ? `Pay ${euros(r.total_cents)} by card` : `Payer ${euros(r.total_cents)} par carte`}</Button>
            </form>
          ) : (
            <p className="text-sm">{L("Le paiement en ligne sera disponible prochainement.", "Online payment will be available soon.")}</p>
          )}
        </section>
      )}

      {r.gift_recipient && ["confirmed", "ready", "in_progress"].includes(r.status) && (
        <section className="flex flex-col gap-2 rounded-xl2 bg-accent/30 p-4">
          <h2 className="text-lg font-semibold">{en ? `It’s a gift for ${r.gift_recipient}` : `C’est un cadeau pour ${r.gift_recipient}`}</h2>
          <p className="text-sm">{L("La carte cadeau à imprimer reprend la date et les vélos. Glissez-la sous le sapin !", "The printable gift card shows the date and the bikes. Pop it under the tree!")}</p>
          <a href={`/r/${token}/carte`} className="w-fit rounded-full bg-accent px-5 py-2.5 font-button font-bold text-charcoal">{L("Imprimer la carte cadeau", "Print the gift card")}</a>
        </section>
      )}

      {r.status === "cancelled" && <p role="alert" className="rounded-xl2 bg-red-50 p-3 text-red-800">{L("Cette réservation a expiré faute de paiement. Vous pouvez refaire une réservation.", "This booking expired because it wasn’t paid. You can make a new booking.")}</p>}

      {live && !atShop && ["confirmed"].includes(r.status) && !depositOk && (
        <section className="flex flex-col gap-3 rounded-xl2 bg-accent/30 p-4">
          <h2 className="text-lg font-semibold">{en ? "Deposit:" : "Caution :"} {euros(r.deposit_amount_cents)}</h2>
          <p className="text-sm">{L("Il s’agit d’une empreinte bancaire : rien n’est débité, et elle est libérée à la restitution du matériel en bon état.", "This is a card pre-authorisation: nothing is charged, and it is released when the equipment is returned in good condition.")}</p>
          {Date.now() >= depositOpensAt ? (
            <form action={startDepositAuthorization.bind(null, token)}><Button type="submit">{L("Autoriser la caution", "Authorise the deposit")}</Button></form>
          ) : (
            <p>{en ? `You can authorise it from ${formatParis(new Date(depositOpensAt))}. Do it before coming to the shop: pick-up will be quicker.` : `Vous pourrez l’autoriser à partir du ${formatParis(new Date(depositOpensAt))}. ${counter ? "Autorisez-la avant de venir à la boutique : le retrait sera plus rapide." : "C’est elle qui débloque l’affichage du code d’accès."}`}</p>
          )}
        </section>
      )}

      {counter && ["confirmed", "ready", "in_progress"].includes(r.status) && (
        <section className="flex flex-col gap-2 rounded-xl2 bg-white p-4">
          <h2 className="text-lg font-semibold">{L("Retrait à la boutique", "Pick-up at the shop")}</h2>
          {acc.address && <p>{acc.address}{acc.city ? `, ${acc.city}` : ""}</p>}
          {acc.access_hours && !en && <p>Horaires : {acc.access_hours}</p>}
          {acc.access_instructions && <p>{en ? "Your bikes will be ready when you arrive, with helmets and locks. Any questions? Call +33 6 44 80 71 89." : acc.access_instructions}</p>}
          {en
            ? <p>Just give your booking number <strong>{r.number}</strong>. Please bring the bikes back to the shop by {formatParis(r.end_at)}.</p>
            : <p>Présentez simplement votre numéro de réservation <strong>{r.number}</strong>. Retour des vélos à la boutique au plus tard le {formatParis(r.end_at)}.</p>}
          {balanceDue > 0 && <p className="font-semibold">{atShop ? (en ? `To pay on pick-up: ${euros(balanceDue)} (card or cash), plus the deposit at the shop.` : `À régler au retrait : ${euros(balanceDue)} (carte ou espèces). La caution se fait à la boutique.`) : en ? `Left to pay on pick-up: ${euros(balanceDue)} (card or cash).` : `Reste à régler au retrait : ${euros(balanceDue)} (carte ou espèces).`}</p>}
        </section>
      )}
      {hosted && ["confirmed", "ready", "in_progress"].includes(r.status) && (
        <section className="flex flex-col gap-2 rounded-xl2 bg-white p-4">
          <h2 className="text-lg font-semibold">{r.handed_over_at ? "Vos vélos vous ont été remis" : "Retrait chez votre hébergeur"}</h2>
          <p><strong>{acc.name}</strong>{acc.address ? ` · ${acc.address}${acc.city ? `, ${acc.city}` : ""}` : ""}</p>
          {acc.access_hours && <p>Horaires : {acc.access_hours}</p>}
          {acc.access_instructions && <p>{acc.access_instructions}</p>}
          {r.handed_over_at ? (
            <p>Remis le {formatParis(r.handed_over_at)}. Rendez les vélos à votre hébergeur au plus tard le {formatParis(r.end_at)}. Il confirmera le retour et votre caution sera libérée une fois les vélos contrôlés.</p>
          ) : (
            <p>Présentez simplement votre numéro de réservation <strong>{r.number}</strong> à votre hébergeur : il vous remet les vélos en main propre à partir du {formatParis(r.start_at)}. Retour des vélos auprès de lui au plus tard le {formatParis(r.end_at)}.</p>
          )}
        </section>
      )}
      {selfService && (r.status === "confirmed" || r.status === "ready") && (
        <section className="flex flex-col gap-2 rounded-xl2 bg-white p-4">
          <h2 className="text-lg font-semibold">Accès aux vélos</h2>
          {acc.access_hours && <p>Horaires d'accès : {acc.access_hours}</p>}
          {acc.access_instructions && <p>{acc.access_instructions}</p>}
          {codeVisible && grant ? (
            <>
              <p className="text-3xl font-bold tracking-widest">{grant.code}</p>
              {grant.simulated && <p className="text-sm font-semibold text-red-800">CODE FICTIF DE DÉMONSTRATION : il n'ouvre aucun cadenas réel.</p>}
            </>
          ) : (
            <p>{depositOk ? "Votre code s'affichera ici 1 h avant le début de la location." : "Votre code s'affichera ici une fois la caution autorisée, 1 h avant le début de la location."}</p>
          )}
        </section>
      )}
      {selfService && ["confirmed", "ready", "in_progress"].includes(r.status) && now >= new Date(r.start_at).getTime() && (
        <section className="flex flex-col gap-2 rounded-xl2 bg-white p-4">
          <h2 className="text-lg font-semibold">Rendre le vélo</h2>
          {errorParam === "photos" && <p role="alert" className="rounded-xl2 bg-red-50 p-3 text-red-800">Il manque des photos : une par vélo et une de la boîte à clés.</p>}
          {errorParam === "attest" && <p role="alert" className="rounded-xl2 bg-red-50 p-3 text-red-800">Cochez la case de confirmation pour terminer.</p>}
          <ReturnCamera token={token} reservationNumber={r.number} bikes={Math.max(1, bikeCount ?? 1)} initialCount={photoCount ?? 0} declare={declareReturn.bind(null, token)} />
        </section>
      )}
      {r.status === "return_declared" && (
        <section className="rounded-xl2 bg-sage/30 p-4">
          <h2 className="text-lg font-semibold">Restitution enregistrée</h2>
          <p>{retour ? "Merci !" : ""} {hosted ? "Votre hébergeur a confirmé le retour des vélos." : "Vos photos ont bien été reçues."} Nous contrôlons les vélos et libérons votre caution dans les meilleurs délais.</p>
        </section>
      )}
    {!["draft", "pending_payment", "cancelled"].includes(r.status) && (
        <Itineraries slug={acc.slug} latitude={acc.latitude} longitude={acc.longitude} unlocked locale={locale} />
      )}
    </main>
    </>
  );
}
