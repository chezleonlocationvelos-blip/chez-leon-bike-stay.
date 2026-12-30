import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { formatParis } from "@/lib/format";

export default async function DemandesPage() {
  const { data } = await createSupabaseServiceClient().from("host_leads").select("id, created_at, name, business, phone, message").order("created_at", { ascending: false }).limit(100);
  return (
    <main className="flex flex-col gap-4">
      <h1 className="font-display text-5xl font-bold text-forest">Demandes d&apos;hébergeurs</h1>
      {(data ?? []).length === 0 && <p>Aucune demande pour le moment.</p>}
      <ul className="flex flex-col gap-3">
        {(data ?? []).map((l) => (
          <li key={l.id} className="rounded-xl2 border border-line bg-white p-4">
            <p className="font-medium">{l.business} · {l.name}</p>
            <p><a className="underline" href={`tel:${l.phone}`}>{l.phone}</a> <span className="text-sm text-charcoal/70">· reçue le {formatParis(l.created_at)}</span></p>
            {l.message && <p className="mt-1 text-sm">{l.message}</p>}
          </li>
        ))}
      </ul>
    </main>
  );
}
