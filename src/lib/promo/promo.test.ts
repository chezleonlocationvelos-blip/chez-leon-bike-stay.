import { describe, expect, it } from "vitest";
import { normalizePromoCode, promoDiscountCents } from "./index";

describe("codes promo", () => {
  it("calcule 20 % arrondi au centime", () => {
    expect(promoDiscountCents(5000, 20)).toBe(1000);
    expect(promoDiscountCents(1999, 20)).toBe(400);
    expect(promoDiscountCents(0, 20)).toBe(0);
  });
  it("normalise la saisie", () => {
    expect(normalizePromoCode(" noel 20 ")).toBe("NOEL20");
    expect(normalizePromoCode(null)).toBe("");
  });
});
