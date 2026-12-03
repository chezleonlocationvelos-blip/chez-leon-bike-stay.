/**
 * Accessoires qui puisent dans le même stock : une « paire de sacoches » prend 2 sacoches.
 * Le stock est compté en unités de l'accessoire de base (ici « pannier »).
 */
const SHARED: Record<string, { base: string; units: number }> = {
  pannier_pair: { base: "pannier", units: 2 },
};

/** Accessoire de base dont le stock est utilisé. */
export const stockBase = (code: string) => SHARED[code]?.base ?? code;
/** Nombre d'unités de base consommées par un exemplaire. */
export const stockUnits = (code: string) => SHARED[code]?.units ?? 1;

/**
 * Exemplaires encore disponibles pour chaque accessoire, à partir du stock de base,
 * de ce qui est déjà réservé (par code) et, côté client, de ce qui est déjà choisi.
 */
export function sharedFree(
  codes: string[],
  baseStock: Record<string, number>,
  taken: Record<string, number>,
): Record<string, number> {
  const usedUnits: Record<string, number> = {};
  for (const [code, n] of Object.entries(taken)) {
    const b = stockBase(code);
    usedUnits[b] = (usedUnits[b] ?? 0) + n * stockUnits(code);
  }
  const out: Record<string, number> = {};
  for (const code of codes) {
    const b = stockBase(code);
    const left = Math.max(0, (baseStock[b] ?? 0) - (usedUnits[b] ?? 0));
    out[code] = Math.floor(left / stockUnits(code));
  }
  return out;
}
