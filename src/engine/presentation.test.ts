import { describe, expect, it } from "vitest";
// @ts-expect-error: plain JS build script
import { buildKb } from "../../scripts/build-kb.mjs";
import { canCheck, makeProduct, searchIngredients, toStackInput, unitsFor } from "./presentation";
import { check } from "./check";
import type { KB } from "./types";

const kb: KB = buildKb();
const ing = (id: string) => kb.ingredients.find((i) => i.id === id)!;

describe("shared stack-entry helpers (web + iOS)", () => {
  it("finds supplements by nickname, best match first", () => {
    expect(searchIngredients(kb, "mag glyc")[0]?.id).toBe("magnesium");
    expect(searchIngredients(kb, "whey")[0]?.id).toBe("protein");
    expect(searchIngredients(kb, "fish oil")[0]?.id).toBe("omega-3");
    expect(searchIngredients(kb, "z")).toEqual([]);
  });
  it("converts IU to the canonical unit", () => {
    const d = ing("vitamin-d");
    const iu = unitsFor(d).findIndex((u) => u.unit === "IU");
    const p = makeProduct(d, { amount: "5000", unitIndex: iu });
    expect(p.ingredients[0].amount).toBe(125);
    expect(p.ingredients[0].unit).toBe("mcg");
    expect(p.name).toBe("Vitamin D 5000 IU");
  });
  it("accepts a comma decimal and ignores blank or invalid amounts", () => {
    expect(makeProduct(ing("zinc"), { amount: "12,5" }).ingredients[0].amount).toBe(12.5);
    expect(makeProduct(ing("zinc"), { amount: "" }).ingredients[0].amount).toBeUndefined();
    expect(makeProduct(ing("zinc"), { amount: "abc" }).ingredients[0].amount).toBeUndefined();
  });
  it("marks vitamin A as beta-carotene only when the search says so", () => {
    expect(makeProduct(ing("vitamin-a"), { query: "beta-carotene" }).ingredients[0].form).toBe("beta-carotene");
    expect(makeProduct(ing("vitamin-a"), { query: "retinol" }).ingredients[0].form).toBe("preformed");
  });
  it("gates the check on supplements and a medications answer", () => {
    const p = makeProduct(ing("zinc"), { amount: "50" });
    expect(canCheck({ products: [], drugs: [], otherMed: false, noMeds: true }).ok).toBe(false);
    expect(canCheck({ products: [p], drugs: [], otherMed: false, noMeds: false }).ok).toBe(false);
    expect(canCheck({ products: [p], drugs: [], otherMed: false, noMeds: true }).ok).toBe(true);
    expect(canCheck({ products: [p], drugs: ["levothyroxine"], otherMed: false, noMeds: false }).ok).toBe(true);
  });
  it("produces engine input that runs end to end", () => {
    const products = [makeProduct(ing("iron"), { amount: "18" }), makeProduct(ing("calcium"), { amount: "600" })];
    const r = check(kb, toStackInput({ products, drugs: ["levothyroxine"], otherMed: false, profile: {} }));
    expect(r.pharmacist.map((f) => f.id).sort()).toEqual(["INT-023", "INT-024"]);
    expect(r.schedule.unresolved).toEqual([]);
  });
});
