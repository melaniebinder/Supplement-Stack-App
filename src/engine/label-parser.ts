// Parses the text of a US "Supplement Facts" panel (from iOS Live Text, OCR, or paste) into product rows.
// Pure and shared: the iOS scan screen uses it, and the web can too. Nothing here guesses silently:
// every line that can't be matched or measured is returned as "unmatched" or "blend" for the confirm screen
// (D-020: the user confirms every row; unknowns are shown, not dropped).
import type { Ingredient, KB, Product, ProductIngredient } from "./types";
import { unitsFor } from "./presentation";

export type RowStatus = "matched" | "unmatched" | "blend";
export interface LabelRow {
  raw: string;              // the original line
  name: string;             // the nutrient name as printed (before the amount)
  status: RowStatus;
  ingredient?: string;      // knowledge-base id when matched
  amount?: number;          // converted to the ingredient's canonical unit
  unit?: string;            // canonical unit (or "mcg DFE" for folate labels)
  form?: string;            // e.g. "preformed" / "beta-carotene" for vitamin A
  printed?: string;         // amount + unit as printed, e.g. "1,000 IU"
  note?: string;            // conversion or split explanation
}
export interface ParsedLabel { servingSize?: string; rows: LabelRow[]; warnings: string[] }

// "25 mcg", "1,000 IU", "0.4 mg", "680 mcg DFE", "900 mcg RAE", "10 billion CFU", "2.5 g"
const AMOUNT = /(\d{1,3}(?:,\d{3})+|\d+(?:[.,]\d+)?)\s*(billion\s*CFU|million\s*CFU|CFU|mcg\s*DFE|mcg\s*RAE|mg\s*NE|mg\s*α-TE|mcg|µg|μg|ug|mg|g|IU)\b/i;
const SKIP = /^(supplement facts|amount per serving|%\s*daily value|daily value|servings? per container|\*|†|other ingredients|contains|ingredients:|distributed by|manufactured|keep out|warning|suggested use|directions)/i;
const MASS: Record<string, number> = { g: 1_000_000, mg: 1000, mcg: 1 }; // in mcg

const norm = (s: string) => s.toLowerCase().normalize("NFKC").replace(/[μµ]/g, "u").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();

/** Best knowledge-base match for a printed nutrient name: longest whole-word name/synonym match. */
export function matchIngredient(kb: KB, printedName: string): Ingredient | undefined {
  const main = norm(printedName.split("(")[0]);
  const full = norm(printedName);
  let best: { ing: Ingredient; len: number; inMain: boolean } | undefined;
  for (const ing of kb.ingredients) {
    // Also try each part of compound names: "Folate / Folic acid" → "folate", "Sodium (salt)" → "sodium".
    const parts = ing.name.split(/[/()]/).map((x) => x.trim()).filter(Boolean);
    for (const cand of [...new Set([ing.name, ...parts, ...ing.synonyms].map(norm))].filter((c) => c.length >= 3)) {
      const re = new RegExp(`(^| )${cand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}( |$)`);
      const inMain = re.test(main);
      if (!inMain && !re.test(full)) continue;
      // Prefer matches in the main name (before "(as ...)"), then longer candidates.
      if (!best || (inMain && !best.inMain) || (inMain === best.inMain && cand.length > best.len)) best = { ing, len: cand.length, inMain };
    }
  }
  // A match found only inside "(as calcium carbonate)" for a different main nutrient is not trusted.
  return best && (best.inMain || main.length === 0) ? best.ing : undefined;
}

function canonicalUnit(ing: Ingredient): string {
  return unitsFor(ing)[0].unit;
}

/** Convert a printed amount+unit to the ingredient's canonical unit. Returns undefined if it can't be done safely. */
function convert(ing: Ingredient, value: number, rawUnit: string, line: string): { amount: number; unit: string; note?: string; form?: string } | undefined {
  const u = rawUnit.toLowerCase().replace(/\s+/g, " ").replace(/[μµ]g|ug/, "mcg");
  const canon = canonicalUnit(ing);
  if (ing.id === "folate") {
    if (u === "mcg dfe") return { amount: value, unit: "mcg DFE" };
    if (u === "mcg" || u === "mg") return { amount: u === "mg" ? value * 1000 : value, unit: "mcg", note: "Read as folic acid" };
  }
  if (u === "iu") {
    const convs = ing.unit_conversions ?? [];
    let c = convs.find((x) => x.from === "IU");
    let form: string | undefined;
    if (ing.id === "vitamin-a") {
      const beta = /beta[- ]?carotene/i.test(line);
      c = convs.find((x) => (beta ? /beta-carotene/ : /retinol/).test(x.from));
      form = beta ? "beta-carotene" : "preformed";
    }
    if (ing.id === "vitamin-e") c = convs.find((x) => (/\bdl-alpha|synthetic/i.test(line) ? /synthetic/ : /natural/).test(x.from));
    if (!c) return undefined;
    return { amount: value * c.factor, unit: canon, form, note: `${value.toLocaleString("en-US")} IU converted` };
  }
  if (/cfu/.test(u)) return { amount: value * (u.startsWith("billion") ? 1e9 : u.startsWith("million") ? 1e6 : 1), unit: "CFU" };
  const from = u.replace(/ (rae|dfe|ne|α-te)$/, "");
  const to = canon.toLowerCase().replace(/ (rae|dfe|ne)$/, "");
  if (MASS[from] && MASS[to]) return { amount: (value * MASS[from]) / MASS[to], unit: canon };
  return undefined;
}

export function parseLabel(kb: KB, text: string): ParsedLabel {
  const warnings: string[] = [];
  const rows: LabelRow[] = [];
  let servingSize: string | undefined;
  const lines = text.split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);

  for (const line of lines) {
    const ss = line.match(/^serving size[:\s]+(.+)$/i);
    if (ss) { servingSize = ss[1].trim(); continue; }
    if (SKIP.test(line)) continue;
    const m = line.match(AMOUNT);
    if (!m || m.index === undefined) continue; // no amount: a header or wrapped text
    const name = line.slice(0, m.index).replace(/[:\-–]+$/, "").trim();
    if (!name || /^\d/.test(name)) continue;
    const value = parseFloat(m[1].replace(/,(?=\d{3}\b)/g, "").replace(",", "."));
    const printed = `${m[1]} ${m[2]}`;

    if (/blend|complex|matrix|proprietary/i.test(name) && !matchIngredient(kb, name)) {
      rows.push({ raw: line, name, status: "blend", printed, note: "Proprietary blend: individual amounts aren't listed, so it can't be checked" });
      continue;
    }
    const ing = matchIngredient(kb, name);
    if (!ing) { rows.push({ raw: line, name, status: "unmatched", printed }); continue; }
    const conv = convert(ing, value, m[2], line);
    if (!conv) { rows.push({ raw: line, name, status: "unmatched", printed, note: `Couldn't convert ${printed} for ${ing.name}` }); continue; }

    // Vitamin A: "900 mcg RAE (50% as beta-carotene)" is split into preformed and beta-carotene parts.
    if (ing.id === "vitamin-a" && !conv.form) {
      const pct = line.match(/(\d{1,3})\s*%\s*(?:as\s*)?beta[- ]?carotene/i);
      if (pct) {
        const beta = (conv.amount * +pct[1]) / 100;
        rows.push({ raw: line, name, status: "matched", ingredient: ing.id, amount: conv.amount - beta, unit: conv.unit, form: "preformed", printed, note: `${100 - +pct[1]}% preformed` });
        rows.push({ raw: line, name, status: "matched", ingredient: ing.id, amount: beta, unit: conv.unit, form: "beta-carotene", printed, note: `${pct[1]}% as beta-carotene` });
        continue;
      }
      conv.form = /beta[- ]?carotene/i.test(line) && !/retinyl|retinol/i.test(line) ? "beta-carotene" : "preformed";
    }
    rows.push({ raw: line, name, status: "matched", ingredient: ing.id, amount: conv.amount, unit: conv.unit, form: conv.form, printed, note: conv.note });
  }

  if (servingSize && /^(2|3|4|two|three|four)\b/i.test(servingSize))
    warnings.push(`One serving is ${servingSize}. Amounts are per serving, so set how many servings you take a day.`);
  if (!rows.length) warnings.push("No amounts were found. Make sure the scan includes the rows of the Supplement Facts panel.");
  return { servingSize, rows, warnings };
}

/** Build a product from the rows the user confirmed, multiplied by servings per day. */
export function labelToProduct(name: string, rows: LabelRow[], servingsPerDay = 1): Product {
  const ingredients: ProductIngredient[] = rows
    .filter((r) => r.status === "matched" && r.ingredient)
    .map((r) => ({ ingredient: r.ingredient!, amount: r.amount != null ? r.amount * servingsPerDay : undefined, unit: r.unit, ...(r.form ? { form: r.form } : {}) }));
  return { name: name.trim() || "Scanned product", ingredients };
}
