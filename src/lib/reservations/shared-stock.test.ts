import { describe, expect, it } from "vitest";
import { sharedFree } from "./shared-stock";

describe("stock partagé des sacoches", () => {
  it("une paire prend deux sacoches", () => {
    expect(sharedFree(["pannier", "pannier_pair"], { pannier: 12 }, {})).toEqual({ pannier: 12, pannier_pair: 6 });
    expect(sharedFree(["pannier", "pannier_pair"], { pannier: 12 }, { pannier_pair: 5, pannier: 1 })).toEqual({ pannier: 1, pannier_pair: 0 });
  });
  it("les autres accessoires gardent leur propre stock", () => {
    expect(sharedFree(["girafe"], { girafe: 1 }, { pannier: 3 })).toEqual({ girafe: 1 });
  });
});
