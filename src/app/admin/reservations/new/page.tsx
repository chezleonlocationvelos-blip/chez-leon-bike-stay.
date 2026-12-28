import Link from "next/link";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { accessoryField, loadCatalog, qtyField } from "@/lib/reservations/catalog";
import { SHOP_SLUG } from "@/lib/accommodations";
import { euros } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { createManualReservation } from "./actions";

export const metadata = { title: "Ajouter une réservation – Chez Léon" };

const errors: Record<string, string> = {
  customer: "Vérifiez le prénom et le téléphone (et l’e-mail s’il est rempli).",
  email_required: "Pour envoyer un lien de paiement, il faut l’e-mail du client.",
  period: "Vérifiez les dates.",
  start_time: "Heure de départ entre 8h et 14h30 (retour au plus tard 18h30).",
  past: "Ce créneau est déjà passé.",
  too_long: "30 jours maximum.",
  quantity: "Vérifiez les quantités.",
  empty: "Ajoutez au moins un vélo.",
  no_bikes: "Plus assez de vélos libres sur ces dates (ou dans cette taille). Regardez le planning.",
  no_panniers: "Plus assez d’accessoires libres sur ces dates.",
  conflict: "Un vélo vient d’être pris sur le site : réessayez.",
  not_found: "Boutique introuvable.",
  server: "Une erreur est survenue, réessayez.",
};

const field = "w-full rounded-xl2 border border-line bg-white px-3 py-2";

export default async function NewReservation({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const db = createSupabaseServiceClient();
  const { data: acc } = await db.from("accommodations").select("id, name").eq("slug", SHOP_SLUG).maybeSingle();
  const catalog = acc ? await loadCatalog(acc.id) : { types: [], accessories: [] };
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Paris" });

  return (
    <section className="flex max-w-3xl flex-col gap-4">
      <p><Link href="/admin/reservations" className="underline">← Réservations</Link></p>
      <h1 className="text-2xl font-bold text-forest">Ajouter une réservation</h1>
      <p className="text-sm">Pour un client qui appelle : {acc?.name ?? "boutique"}. Le stock et les prix sont vérifiés comme sur le site, et les vélos sont bloqués pour les autres clients.</p>
      {error && <p role="alert" className="rounded-xl2 bg-red-50 p-3 text-red-800">{errors[error] ?? errors.server}</p>}

      <form action={createManualReservation} className="flex flex-col gap-4">
        <fieldset className="flex flex-col gap-3 rounded-xl2 bg-white p-4">
          <legend className="px-1 text-lg font-semibold">1. Quand ?</legend>
          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2"><input type="radio" name="mode" value="days" defaultChecked /> Journée(s), 9h – 18h30</label>
            <label className="flex items-center gap-2"><input type="radio" name="mode" value="half_day" /> Demi-journée</label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm">Départ (journée)<input className={field} type="date" name="start_date" min={today} defaultValue={today} /></label>
            <label className="flex flex-col gap-1 text-sm">Retour (journée, vide = même jour)<input className={field} type="date" name="end_date" min={today} /></label>
            <label className="flex flex-col gap-1 text-sm">Date (demi-journée)<input className={field} type="date" name="date" min={today} defaultValue={today} /></label>
            <label className="flex flex-col gap-1 text-sm">Créneau (demi-journée)
              <select className={field} name="slot" defaultValue="custom">
                <option value="custom">4 h à l’heure de mon choix</option>
                <option value="morning">Matin, 9h – 13h</option>
                <option value="afternoon">Après-midi, 14h30 – 18h30</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">Heure de départ (4 h à l’heure de mon choix)
              <input className={field} type="time" name="start_time" min="08:00" max="14:30" step={900} defaultValue="10:00" />
              <span className="text-xs">Retour 4 h plus tard. Ex. : 10h → 14h. Prix d’une demi-journée.</span>
            </label>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2 rounded-xl2 bg-white p-4">
          <legend className="px-1 text-lg font-semibold">2. Quels vélos ?</legend>
          {catalog.types.map((t) => (
            <div key={t.code} className="border-b border-line pb-2 last:border-0">
              <p className="font-medium">{t.label} <span className="text-sm font-normal">· {euros(t.daily_price_cents)} / jour</span></p>
              <div className="mt-1 flex flex-wrap gap-3">
                {(t.sizes.length > 0 ? t.sizes : [null]).map((size) => (
                  <label key={size ?? "u"} className="flex items-center gap-2 text-sm">
                    {size ? `Taille ${size}` : "Nombre"}
                    <input className="w-16 rounded-xl2 border border-line px-2 py-1" type="number" min={0} max={10} name={qtyField(t.code, size)} defaultValue={0} />
                  </label>
                ))}
              </div>
            </div>
          ))}
          {catalog.accessories.length > 0 && (
            <div className="pt-2">
              <p className="font-medium">Accessoires</p>
              <div className="mt-1 flex flex-wrap gap-3">
                {catalog.accessories.map((a) => (
                  <label key={a.code} className="flex items-center gap-2 text-sm">
                    {a.label} ({euros(a.daily_price_cents)})
                    <input className="w-16 rounded-xl2 border border-line px-2 py-1" type="number" min={0} max={20} name={accessoryField(a.code)} defaultValue={0} />
                  </label>
                ))}
              </div>
            </div>
          )}
        </fieldset>

        <fieldset className="grid gap-3 rounded-xl2 bg-white p-4 sm:grid-cols-2">
          <legend className="px-1 text-lg font-semibold">3. Le client</legend>
          <label className="flex flex-col gap-1 text-sm">Prénom *<input className={field} name="first_name" required maxLength={80} /></label>
          <label className="flex flex-col gap-1 text-sm">Nom<input className={field} name="last_name" maxLength={80} /></label>
          <label className="flex flex-col gap-1 text-sm">Téléphone *<input className={field} name="phone" type="tel" required minLength={6} maxLength={30} /></label>
          <label className="flex flex-col gap-1 text-sm">E-mail (pour la confirmation)<input className={field} name="email" type="email" maxLength={200} /></label>
        </fieldset>

        <fieldset className="flex flex-col gap-3 rounded-xl2 bg-white p-4">
          <legend className="px-1 text-lg font-semibold">4. Le paiement</legend>
          <label className="flex items-start gap-2"><input type="radio" name="pay" value="shop" defaultChecked className="mt-1" />
            <span><strong>Tout à la boutique</strong> : la réservation est confirmée tout de suite, le client paie au retrait (carte ou espèces). E-mail de confirmation si l’e-mail est rempli.</span></label>
          <label className="flex items-start gap-2"><input type="radio" name="pay" value="link" className="mt-1" />
            <span><strong>Lien de paiement par e-mail</strong> : le client paie en ligne l’acompte de 30 % ou la totalité. Les vélos restent de côté 48 h ; sans paiement, ils se libèrent tout seuls.</span></label>
        </fieldset>

        <Button type="submit" className="w-fit">Créer la réservation</Button>
      </form>
    </section>
  );
}
