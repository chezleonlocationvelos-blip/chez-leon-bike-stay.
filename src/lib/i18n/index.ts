/** Langues du parcours de réservation de la boutique. Le français reste la langue par défaut. */
export type Locale = "fr" | "en";
export const LOCALE_COOKIE = "cl_lang";

export function parseLocale(v: unknown): Locale | null {
  const s = String(v ?? "").toLowerCase().slice(0, 2);
  return s === "fr" || s === "en" ? s : null;
}

/** Langue préférée du navigateur : français si le français vient avant l'anglais, sinon anglais. */
export function localeFromAcceptLanguage(header: string | null | undefined): Locale {
  if (!header) return "fr";
  for (const part of header.split(",")) {
    const tag = part.trim().slice(0, 2).toLowerCase();
    if (tag === "fr") return "fr";
    if (tag && tag !== "*") return "en";
  }
  return "fr";
}

export const intlLocale = (l: Locale) => (l === "en" ? "en-GB" : "fr-FR");

export const formatEuros = (cents: number, l: Locale = "fr") =>
  (cents / 100).toLocaleString(intlLocale(l), { style: "currency", currency: "EUR", minimumFractionDigits: cents % 100 === 0 ? 0 : 2 });
