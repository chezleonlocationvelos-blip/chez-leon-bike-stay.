"use server";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email/send";
import { esc } from "@/lib/email/templates";

export type LeadState = { status: "idle" | "ok" | "error"; message?: string };

const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);

/** Reçoit une demande d'hébergeur : enregistrée en base, puis signalée par email si l'envoi est configuré. */
export async function sendHostLead(_prev: LeadState, formData: FormData): Promise<LeadState> {
  if (clean(formData.get("website"), 100)) return { status: "ok" }; // champ piège : un robot l'a rempli
  const name = clean(formData.get("name"), 120);
  const business = clean(formData.get("business"), 160);
  const phone = clean(formData.get("phone"), 40);
  const message = clean(formData.get("message"), 1000);
  if (name.length < 2 || business.length < 2 || phone.replace(/\D/g, "").length < 8) {
    return { status: "error", message: "Merci d'indiquer votre nom, votre établissement et un numéro de téléphone valide." };
  }
  const { error } = await createSupabaseServiceClient().from("host_leads").insert({ name, business, phone, message: message || null });
  if (error) return { status: "error", message: "L'envoi a échoué. Écrivez-moi directement à chezleonlocationvelos@gmail.com." };
  try {
    await sendEmail(process.env.OWNER_EMAIL || "reservationschezleon@gmail.com", {
      subject: `Nouvelle demande d'hébergeur : ${business}`,
      html: `<p><strong>${esc(name)}</strong> (${esc(business)})<br>Téléphone : ${esc(phone)}</p>${message ? `<p>${esc(message)}</p>` : ""}`,
      text: `${name} (${business})\nTéléphone : ${phone}\n${message}`,
    });
  } catch (e) {
    console.warn("Email de demande hébergeur non envoyé", e);
  }
  return { status: "ok" };
}
