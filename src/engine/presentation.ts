// Pure, UI-agnostic helpers shared by the web app (src/ui) and the iOS app (mobile/).
// No DOM or React Native imports, so both can use them and vitest can test them.
import type { Grade, Ingredient, KB, Product, ProductIngredient, Profile, StackInput } from "./types";

export const CLAIM_GRADE: Record<Grade, string> = { A: "Strong evidence", B: "Moderate evidence", C: "Limited evidence", D: "Very limited evidence" };
// D-019: plain words for interaction evidence; letter grades stay in the data.
export const INTERACTION_GRADE: Record<Grade, string> = { A: "Probable", B: "Probable", C: "Possible", D: "Theoretical" };
export const GOALS = [
  { id: "", label: "Why? (optional)" }, { id: "sleep", label: "Sleep" }, { id: "energy", label: "Energy" },
  { id: "stress", label: "Stress" }, { id: "immunity", label: "Immunity" }, { id: "heart", label: "Heart" },
  { id: "bones", label: "Bones" }, { id: "workout", label: "Workout" },
  { id: "focus", label: "Focus" }, { id: "skin", label: "Skin, hair & nails" }, { id: "general", label: "General health" }, { id: "doctor", label: "My doctor told me to" },
  { id: "unsure", label: "Not sure" },
] as const;

/** Canonical unit for amounts (what reference intakes use), plus label-friendly alternatives. */
export function unitsFor(ing: Ingredient): { unit: string; factor: number }[] {
  const ri = ing.reference_intakes;
  const canonical = ri?.ul?.unit ?? ri?.rda?.[0]?.unit ?? ri?.ai?.[0]?.unit ?? ing.default_unit ?? "mg";
  const base = canonical.replace(/ alpha-tocopherol| ALA| total fiber/, "");
  const alts = (ing.unit_conversions ?? []).map((c) => ({ unit: c.from, factor: c.factor }));
  return [{ unit: base, factor: 1 }, ...alts];
}

export const n = (x: number) => (Math.round(x * 10) / 10).toLocaleString("en-US");

/** Search ingredients by name or synonym (case-insensitive substring), best matches first. */
export function searchIngredients(kb: KB, query: string, limit = 8): Ingredient[] {
  const t = query.trim().toLowerCase();
  if (t.length < 2) return [];
  const score = (i: Ingredient) => {
    const names = [i.name, ...i.synonyms].map((s) => s.toLowerCase());
    if (names.some((s) => s === t)) return 0;
    if (names.some((s) => s.startsWith(t))) return 1;
    return names.some((s) => s.includes(t)) ? 2 : -1;
  };
  return kb.ingredients.map((i) => [i, score(i)] as const).filter(([, s]) => s >= 0).sort((a, b) => a[1] - b[1]).slice(0, limit).map(([i]) => i);
}

/** Build a single-ingredient product from what the user typed (amount in a chosen unit, converted to canonical). */
export function makeProduct(ing: Ingredient, opts: { amount?: string; unitIndex?: number; query?: string }): Product {
  const units = unitsFor(ing);
  const u = units[opts.unitIndex ?? 0] ?? units[0];
  const value = opts.amount ? parseFloat(opts.amount.replace(",", ".")) : NaN;
  const amount = Number.isFinite(value) && value > 0 ? value * u.factor : undefined;
  const row: ProductIngredient = { ingredient: ing.id, amount, unit: units[0].unit };
  if (ing.id === "vitamin-a") row.form = /beta/i.test(opts.query ?? "") ? "beta-carotene" : "preformed";
  const name = amount != null ? `${ing.name} ${opts.amount} ${u.unit}` : ing.name;
  return { name, ingredients: [row] };
}

/** The check can run once there's a supplement and medications have been answered (PRD SC-4b). */
export function canCheck(state: { products: Product[]; drugs: string[]; otherMed: boolean; noMeds: boolean }): { ok: boolean; reason?: string } {
  if (state.products.length === 0) return { ok: false, reason: "Add at least one supplement." };
  if (!(state.noMeds || state.drugs.length > 0 || state.otherMed)) return { ok: false, reason: "Add your medications, or tick “I don't take any medications”." };
  return { ok: true };
}

export function toStackInput(state: { products: Product[]; drugs: string[]; otherMed: boolean; profile: Profile }): StackInput {
  return { products: state.products, drug_classes: state.drugs, other_medication: state.otherMed, profile: state.profile };
}
