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

import { fourHourSlot } from "@/lib/availability/slots";
describe("créneau de 4 h sur mesure", () => {
  it("calcule le retour 4 h plus tard", () => {
    expect(fourHourSlot("10:00")).toEqual({ id: "custom", start: "10:00", end: "14:00" });
    expect(fourHourSlot("14:30")?.end).toBe("18:30");
  });
  it("refuse hors des heures d'ouverture", () => {
    expect(fourHourSlot("07:30")).toBeNull();
    expect(fourHourSlot("15:00")).toBeNull();
    expect(fourHourSlot("abc")).toBeNull();
  });
});
