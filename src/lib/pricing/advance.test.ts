import { describe, expect, it } from "vitest";
import { advanceCents } from "./index";

describe("acompte boutique", () => {
  it("30 % arrondi à l'euro supérieur", () => {
    expect(advanceCents(3800)).toBe(1200);
    expect(advanceCents(10000)).toBe(3000);
    expect(advanceCents(1900)).toBe(600);
  });
  it("pas d'acompte sous 10 €", () => {
    expect(advanceCents(900)).toBeNull();
  });
});
