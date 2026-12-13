// The same compiled knowledge base and engine as the web app (built by ../scripts/build-kb.mjs on `npm start`).
import data from "../../src/generated/kb.json";
import type { KB } from "../../src/engine/types";

export const kb = data as unknown as KB;
export const ingById = new Map(kb.ingredients.map((i) => [i.id, i]));
export { check } from "../../src/engine/check";
export { CLAIM_GRADE, INTERACTION_GRADE, GOALS, unitsFor, n, searchIngredients, makeProduct, canCheck, toStackInput } from "../../src/engine/presentation";
export type { CheckResult, Flag, SwapOut, Grade, Product, Profile, GoalId, Ingredient } from "../../src/engine/types";
