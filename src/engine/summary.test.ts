import { describe, expect, it } from "vitest";
// @ts-expect-error: plain JS build script
import { buildKb } from "../../scripts/build-kb.mjs";
import { check } from "./check";
import { buildSummary, remindersFromSchedule, summaryHtml, summaryToText } from "./summary";
import type { KB, StackInput } from "./types";

const kb: KB = buildKb();
const priya = kb.examples.find((e) => e.id === "FX-003")!;
const input: StackInput = { products: priya.products, drug_classes: priya.drug_classes, profile: priya.profile };
const r = check(kb, input);

describe("reminders", () => {
  const rem = remindersFromSchedule(r.schedule);
  it("creates one reminder per schedule slot at the right time", () => {
    expect(rem.map((x) => [x.hour, x.minute])).toEqual(r.schedule.entries.map((e) => e.time.split(":").map(Number)));
    expect(rem[0]).toMatchObject({ hour: 7, minute: 0, title: "On waking: Thyroid hormone" });
  });
  it("explains the timing reason in the reminder body", () => {
    expect(rem.find((x) => x.title.includes("Iron"))!.body).toMatch(/at least 4 h after Thyroid hormone/);
  });
  it("never schedules items the app held back", () => {
    expect(rem.some((x) => x.title.includes("St. John"))).toBe(false);
  });
});

describe("pharmacist summary", () => {
  const s = buildSummary(kb, input, r, new Date("2026-12-13T12:00:00Z"));
  const text = summaryToText(s);
  it("lists supplements and medications", () => {
    expect(s.sections[0].lines).toContain("Iron bisglycinate 18 mg");
    expect(s.sections[1].lines).toEqual(expect.arrayContaining(["Thyroid hormone"]));
  });
  it("puts what to discuss before the schedule, most severe first, with evidence", () => {
    const headings = s.sections.map((x) => x.heading);
    expect(headings.indexOf("To discuss")).toBeLessThan(headings.indexOf("Daily schedule (proposed by the app)"));
    expect(s.sections.find((x) => x.heading === "To discuss")!.lines[0]).toMatch(/^MAJOR: St\. John's wort/);
    expect(text).toMatch(/Evidence: Probable, B/);
  });
  it("includes the held-back item, the date and the disclaimer", () => {
    expect(text).toMatch(/St\. John's wort extract is not in your schedule/);
    expect(text).toMatch(/2026-12-13/);
    expect(text).toMatch(/Not medical advice/);
  });
  it("says 'None reported' when there are no medications", () => {
    const maya = kb.examples.find((e) => e.id === "FX-001")!;
    const mi: StackInput = { products: maya.products, drug_classes: [], profile: maya.profile };
    expect(buildSummary(kb, mi, check(kb, mi)).sections[1].lines).toEqual(["None reported"]);
  });
});

describe("pharmacist PDF html", () => {
  it("escapes user-entered text", () => {
    const evil: StackInput = { products: [{ name: "<b>Iron</b> & \"co\"", ingredients: [{ ingredient: "iron", amount: 18, unit: "mg" }] }], drug_classes: [], profile: {} };
    const html = summaryHtml(buildSummary(kb, evil, check(kb, evil)));
    expect(html).toContain("&lt;b&gt;Iron&lt;/b&gt; &amp; &quot;co&quot;");
    expect(html).not.toContain("<b>Iron</b>");
  });
  it("is a complete document with the disclaimer", () => {
    const html = summaryHtml(buildSummary(kb, input, r));
    expect(html.startsWith("<!doctype html>")).toBe(true);
    expect(html).toContain("Not medical advice");
  });
});

