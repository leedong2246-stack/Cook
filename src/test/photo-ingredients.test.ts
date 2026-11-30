import { describe, it, expect } from "vitest";
import { parseIngredientNames } from "@/lib/photo-ingredients";

describe("parseIngredientNames", () => {
  it("trims, drops empties and duplicates", () => {
    expect(parseIngredientNames('{"ingredients":[" 계란 ","우유","","계란"]}')).toEqual(["계란", "우유"]);
  });
  it("returns empty on bad output", () => {
    expect(parseIngredientNames("not json")).toEqual([]);
  });
});
