import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { euros, formatParis } from "@/lib/format";
import { reservationStatusLabels } from "@/lib/labels";

type Row = {
  id: string; number: string; status: string; start_at: string; end_at: string; total_cents: number; is_demo: boolean; payment_plan: string | null; advance_cents: number | null; balance_paid_at: string | null;
  accommodations: { name: string } | null; customers: { first_name: string; last_name: string } | null;
};

export default async function AdminReservations() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("reservations")
    .select("id, number, status, start_at, end_at, total_cents, is_demo, payment_plan, advance_cents, balance_paid_at, accommodations(name), customers(first_name, last_name)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error("Impossible de charger les réservations.");
  const rows = (data ?? []) as unknown as Row[];

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-forest">Réservations</h1>
        <Link href="/admin/reservations/new" className="rounded-pill bg-accent px-5 py-2.5 font-button font-bold text-charcoal">+ Ajouter une réservation</Link>
      </div>
      {rows.length === 0 ? <p>Aucune réservation.</p> : (
        <div className="overflow-x-auto rounded-xl2 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-sage/20">
              <tr>{["N°", "Client", "Hébergement", "Début", "Statut", "Total"].map((h) => <th key={h} scope="col" className="px-4 py-3">{h}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-sage/30">
                  <td className="px-4 py-3 font-medium"><Link className="underline" href={`/admin/reservations/${r.id}`}>{r.number}</Link>{r.is_demo && <span className="ml-2 rounded bg-accent/40 px-2 text-xs">DÉMO</span>}</td>
                  <td className="px-4 py-3">{r.customers ? `${r.customers.first_name} ${r.customers.last_name}` : "—"}</td>
                  <td className="px-4 py-3">{r.accommodations?.name}</td>
                  <td className="px-4 py-3">{formatParis(r.start_at)}</td>
                  <td className="px-4 py-3">{reservationStatusLabels[r.status] ?? r.status}</td>
                  <td className="px-4 py-3">{euros(r.total_cents)}{r.payment_plan === "advance" && r.advance_cents && !r.balance_paid_at && r.status !== "cancelled" && <span className="ml-2 rounded bg-red-50 px-2 text-xs font-semibold text-red-800">reste {euros(r.total_cents - r.advance_cents)}</span>}{r.payment_plan === "shop" && !r.balance_paid_at && r.status !== "cancelled" && <span className="ml-2 rounded bg-red-50 px-2 text-xs font-semibold text-red-800">à payer en boutique</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
