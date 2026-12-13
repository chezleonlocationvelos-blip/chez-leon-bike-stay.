/** Cartes cadeaux : règles pures, utilisées côté navigateur et serveur. */
export const GIFT_MIN_CENTS = 2000;
export const GIFT_MAX_CENTS = 30000;
export const GIFT_VALIDITY_DAYS = 365;

/** Alphabet sans caractères ambigus (pas de 0/O, 1/I/L). */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

/** Code à saisir : SNOOK-XXXX-XXXX (8 caractères aléatoires, ~40 bits). */
export function giftCodeFrom(bytes: Uint8Array): string {
  const chars = Array.from(bytes.slice(0, 8), (b) => ALPHABET[b % ALPHABET.length]).join("");
  return `SNOOK-${chars.slice(0, 4)}-${chars.slice(4, 8)}`;
}

/** « snook 7kq2 m9xa » → « SNOOK-7KQ2-M9XA ». Renvoie "" si la forme ne correspond pas. */
export function normalizeGiftCode(raw: unknown): string {
  const s = String(raw ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const m = /^SNOOK([A-Z0-9]{4})([A-Z0-9]{4})$/.exec(s);
  return m ? `SNOOK-${m[1]}-${m[2]}` : "";
}

/** Montant saisi en euros (« 45 », « 45,50 ») → centimes, ou null si hors limites. */
export function parseGiftAmount(raw: unknown): number | null {
  const n = Number(String(raw ?? "").replace(",", ".").trim());
  if (!Number.isFinite(n)) return null;
  const cents = Math.round(n * 100);
  return cents >= GIFT_MIN_CENTS && cents <= GIFT_MAX_CENTS ? cents : null;
}

/** Part de la carte utilisée pour une réservation : jamais plus que le solde ni que le reste à payer. */
export function giftUseCents(balanceCents: number, dueCents: number): number {
  return Math.max(0, Math.min(balanceCents, dueCents));
}
