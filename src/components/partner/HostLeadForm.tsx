"use client";
import { useActionState } from "react";
import { sendHostLead, type LeadState } from "@/app/hebergeurs/actions";

const input = "min-h-12 w-full rounded-xl2 border border-line bg-white px-4";

export default function HostLeadForm() {
  const [state, action, pending] = useActionState<LeadState, FormData>(sendHostLead, { status: "idle" });
  if (state.status === "ok") {
    return <p role="status" className="rounded-xl2 bg-white/80 p-4 font-medium">Merci ! Je vous rappelle très vite.</p>;
  }
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <label className="flex flex-col gap-1 text-sm font-medium">Votre nom<input name="name" required autoComplete="name" className={input} /></label>
      <label className="flex flex-col gap-1 text-sm font-medium">Votre établissement<input name="business" required className={input} /></label>
      <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">Votre téléphone<input name="phone" type="tel" required autoComplete="tel" inputMode="tel" className={input} /></label>
      <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">Un mot pour moi (facultatif)<textarea name="message" rows={2} className="rounded-xl2 border border-line bg-white px-4 py-3" /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {state.status === "error" && <p role="alert" className="text-sm font-medium text-red-800 sm:col-span-2">{state.message}</p>}
      <button type="submit" disabled={pending} className="inline-flex min-h-12 items-center justify-center rounded-pill bg-forest px-6 font-button font-bold text-white hover:opacity-90 disabled:opacity-60 sm:col-span-2 sm:w-fit">
        {pending ? "Envoi…" : "Je veux en profiter"}
      </button>
    </form>
  );
}
