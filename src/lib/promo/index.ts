/** Remise d'un code promo : arrondie au centime, jamais plus que le total. Calcul pur (navigateur et serveur). */
export function promoDiscountCents(totalCents: number, percentOff: number): number {
  if (percentOff <= 0) return 0;
  return Math.min(totalCents, Math.round((totalCents * percentOff) / 100));
}

/** Normalise ce que tape le client : « noel 20 » → « NOEL20 ». */
export function normalizePromoCode(raw: unknown): string {
  return String(raw ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 30);
}
