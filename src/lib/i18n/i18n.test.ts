import { describe, expect, it } from "vitest";
import { localeFromAcceptLanguage, parseLocale } from "./index";

describe("langue", () => {
  it("lit le paramètre", () => {
    expect(parseLocale("en")).toBe("en");
    expect(parseLocale("EN-gb")).toBe("en");
    expect(parseLocale("de")).toBeNull();
  });
  it("suit le navigateur", () => {
    expect(localeFromAcceptLanguage("fr-FR,fr;q=0.9,en;q=0.8")).toBe("fr");
    expect(localeFromAcceptLanguage("en-US,en;q=0.9")).toBe("en");
    expect(localeFromAcceptLanguage("de-DE,de;q=0.9")).toBe("en");
    expect(localeFromAcceptLanguage(null)).toBe("fr");
  });
});
