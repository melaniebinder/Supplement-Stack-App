import { describe, expect, it } from "vitest";
// @ts-expect-error: plain JS build script
import { buildKb } from "../../scripts/build-kb.mjs";
import { check } from "./check";
import { labelToProduct, matchIngredient, parseLabel } from "./label-parser";
import type { KB } from "./types";

const kb: KB = buildKb();

// A synthetic multivitamin panel in the current FDA format (not a real product).
const MULTI = `Supplement Facts
Serving Size 1 Tablet
Amount Per Serving % Daily Value
Vitamin A (as retinyl acetate and 50% as beta-carotene) 900 mcg RAE 100%
Vitamin C (as ascorbic acid) 90 mg 100%
Vitamin D3 (as cholecalciferol) 25 mcg (1,000 IU) 125%
Vitamin E (as dl-alpha tocopheryl acetate) 15 mg 100%
Thiamin (as thiamin mononitrate) 1.2 mg 100%
Vitamin B6 (as pyridoxine HCl) 2 mg 118%
Folate 680 mcg DFE (400 mcg folic acid) 170%
Vitamin B12 (as cyanocobalamin) 6 mcg 250%
Calcium (as calcium carbonate) 200 mg 15%
Iron (as ferrous fumarate) 18 mg 100%
Magnesium (as magnesium oxide) 50 mg 12%
Zinc (as zinc oxide) 11 mg 100%
Selenium (as sodium selenite) 55 mcg 100%
Copper (as cupric oxide) 0.9 mg 100%
Energy Blend 120 mg †
† Daily Value not established.
Other ingredients: microcrystalline cellulose, croscarmellose sodium.`;

const byId = (rows: ReturnType<typeof parseLabel>["rows"], id: string) => rows.filter((r) => r.ingredient === id);

describe("Supplement Facts parser", () => {
  const p = parseLabel(kb, MULTI);

  it("reads the serving size and skips headers and footers", () => {
    expect(p.servingSize).toBe("1 Tablet");
    expect(p.rows.some((r) => /other ingredients|daily value/i.test(r.raw))).toBe(false);
  });
  it("matches nutrients and keeps canonical units", () => {
    expect(byId(p.rows, "vitamin-c")[0]).toMatchObject({ amount: 90, unit: "mg" });
    expect(byId(p.rows, "iron")[0]).toMatchObject({ amount: 18, unit: "mg" });
    expect(byId(p.rows, "selenium")[0]).toMatchObject({ amount: 55, unit: "mcg" });
  });
  it("uses the first printed amount when two are given (25 mcg, not 1,000 IU)", () => {
    expect(byId(p.rows, "vitamin-d")[0]).toMatchObject({ amount: 25, unit: "mcg" });
  });
  it("doesn't let '(as calcium carbonate)'-style forms cause a wrong match", () => {
    expect(matchIngredient(kb, "Magnesium (as magnesium oxide)")?.id).toBe("magnesium");
    expect(matchIngredient(kb, "Copper (as cupric oxide)")).toBeUndefined();
    expect(matchIngredient(kb, "Zinc (as zinc oxide)")?.id).toBe("zinc");
  });
  it("splits vitamin A into preformed and beta-carotene by the printed percentage", () => {
    const a = byId(p.rows, "vitamin-a");
    expect(a.map((r) => [r.form, r.amount])).toEqual([["preformed", 450], ["beta-carotene", 450]]);
  });
  it("keeps folate in DFE for the folic-acid upper limit", () => {
    expect(byId(p.rows, "folate")[0]).toMatchObject({ amount: 680, unit: "mcg DFE" });
  });
  it("shows nutrients we don't cover and proprietary blends instead of dropping them", () => {
    expect(p.rows.filter((r) => r.status === "unmatched").map((r) => r.name)).toEqual(["Thiamin (as thiamin mononitrate)", "Copper (as cupric oxide)"]);
    expect(p.rows.find((r) => r.status === "blend")?.name).toBe("Energy Blend");
  });

  it("converts IU for vitamins D, E and A", () => {
    const q = parseLabel(kb, "Vitamin D 5,000 IU\nVitamin E (as d-alpha tocopherol) 400 IU\nVitamin A (as beta-carotene) 5000 IU");
    expect(byId(q.rows, "vitamin-d")[0].amount).toBe(125);
    expect(byId(q.rows, "vitamin-e")[0].amount).toBeCloseTo(268, 0);
    expect(byId(q.rows, "vitamin-a")[0]).toMatchObject({ form: "beta-carotene", amount: 750 });
  });
  it("handles single-ingredient labels, grams, and OCR spacing", () => {
    const q = parseLabel(kb, "Supplement Facts\nServing Size 1 Scoop (30 g)\nProtein  24 g\nCreatine Monohydrate 5 g");
    expect(byId(q.rows, "protein")[0]).toMatchObject({ amount: 24, unit: "g" });
    expect(byId(q.rows, "creatine")[0]).toMatchObject({ amount: 5000, unit: "mg" });
  });
  it("warns when a serving is more than one unit, and when nothing was found", () => {
    expect(parseLabel(kb, "Serving Size 2 Gummies\nMelatonin 5 mg").warnings[0]).toMatch(/set how many servings you take a day/);
    expect(parseLabel(kb, "just some text").warnings[0]).toMatch(/No amounts were found/);
  });

  it("builds a product from confirmed rows, multiplied by servings per day", () => {
    const prod = labelToProduct("My multi", p.rows, 2);
    expect(prod.ingredients.find((i) => i.ingredient === "iron")?.amount).toBe(36);
    expect(prod.ingredients.some((i) => i.ingredient === "copper" as string)).toBe(false);
  });
  it("feeds the engine end to end: a scanned multi plus zinc goes over the limit", () => {
    const multi = labelToProduct("My multi", p.rows, 1);
    const r = check(kb, { products: [multi, { name: "Zinc 50 mg", ingredients: [{ ingredient: "zinc", amount: 50, unit: "mg" }] }], drug_classes: [] });
    expect(r.ul.find((u) => u.ingredient === "zinc")?.total).toBe(61);
  });
});

describe("compound names", () => {
  it("matches parts of names like 'Folate / Folic acid' and 'Sodium (salt)'", () => {
    expect(matchIngredient(kb, "Folate")?.id).toBe("folate");
    expect(matchIngredient(kb, "Sodium (as sodium citrate)")?.id).toBe("sodium");
    expect(matchIngredient(kb, "Psyllium Husk")?.id).toBe("psyllium");
    expect(matchIngredient(kb, "Turmeric Root Extract")?.id).toBe("turmeric");
    expect(matchIngredient(kb, "Lion's Mane (Hericium erinaceus) fruiting body")?.id).toBe("lions-mane");
  });
});
