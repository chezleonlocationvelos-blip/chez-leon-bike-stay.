import { describe, expect, it } from "vitest";
import { giftCodeFrom, giftUseCents, normalizeGiftCode, parseGiftAmount } from "./index";

describe("cartes cadeaux", () => {
  it("génère et relit un code", () => {
    const c = giftCodeFrom(new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7]));
    expect(c).toMatch(/^SNOOK-[2-9A-Z]{4}-[2-9A-Z]{4}$/);
    expect(normalizeGiftCode(c.toLowerCase().replace(/-/g, " "))).toBe(c);
    expect(normalizeGiftCode("NOEL20")).toBe("");
  });
  it("lit les montants", () => {
    expect(parseGiftAmount("45,50")).toBe(4550);
    expect(parseGiftAmount("10")).toBeNull();
    expect(parseGiftAmount("301")).toBeNull();
  });
  it("utilise la carte sans dépasser", () => {
    expect(giftUseCents(5000, 3600)).toBe(3600);
    expect(giftUseCents(2000, 3600)).toBe(2000);
  });
});
