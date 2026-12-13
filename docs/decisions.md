# Decision Log

Short entries: what we chose, what we didn't, and why. Newest at the bottom. Status is one of: ✅ decided · 🟡 proposed · 🔁 revisited.

---

### D-001 · Interaction checking is the entry point, not recommendations ✅
**Chose** "check my current stack" as the first experience **over** a "build me a stack" quiz.
**Why:** It's the lowest-risk, highest-trust job. It works on what the user already does, needs no personal health data, and shows value in under a minute. Recommendations come second, once the user has seen that the tool is rigorous.

### D-002 · Lifestyle-first is a hard rule, not a setting ✅
**Chose** to always show diet and lifestyle rungs before supplements **over** letting users skip straight to supplements.
**Why:** This matches public-health guidance (food first) and sets the product apart from supplement sellers. Making it a testable invariant keeps it from wearing away under conversion pressure.
**Trade-off:** Some users may find it preachy. We'll test copy tone (see problem.md, riskiest assumption #1) but won't drop the ordering.

### D-003 · No affiliate links or product sales ✅
**Chose** to have no commerce **over** affiliate revenue.
**Why:** If recommendations make money, users can't trust them, and trust is the product. Monetization options to explore later: freemium (saved stacks, clinician export), a B2B licence to pharmacies or employers.

### D-004 · Start with a self-curated public-source knowledge base 🟡
**Chose (proposed)** to build a ~30-ingredient pilot dataset from public sources (NIH ODS, PubMed, Cochrane, NCCIH) **over** licensing a professional database on day one.
**Why:** It's cheaper, lets us validate demand first, and we own the data model and grading. **Risk:** coverage and the review burden. **Revisit** if pharmacist review finds significant gaps, or once there's funding.

### D-005 · Curated structured data, with no LLM-generated facts ✅
**Chose** a reviewed, versioned dataset as the only source of truth **over** having an LLM answer interaction questions directly.
**Why:** LLMs can invent interactions and citations, and in a health context that's unacceptable. An LLM may *explain* a retrieved record (see evidence-model.md, "Use of AI").

### D-006 · Drug *classes*, not individual drugs, in v1 🟡
**Chose (proposed)** to support a short, curated list of high-risk drug classes (anticoagulants, antiplatelets, SSRIs, immunosuppressants, etc.) **over** a full drug database or no drugs at all.
**Why:** Supplement–drug interactions are where real harm happens, so leaving them out would be a safety gap. A full drug database is a different product with heavier regulatory and licensing exposure. Every drug-class hit routes to a pharmacist and never gives a management tip on its own.

### D-007 · Responsive web app, TypeScript, data stored in the repo 🟡
**Chose (proposed)** Next.js and TypeScript, with the knowledge base as versioned YAML in the repo, **over** native mobile and a hosted database.
**Why:** It's the fastest path to a shareable prototype. Keeping data in git gives free review history (PR = content review) and makes the evidence base auditable. Move to a database once content editing by non-engineers matters.

### D-008 · Exclude high-risk populations from recommendations ✅
**Chose** to screen out and route pregnant or breastfeeding users, children, and people with kidney or liver disease **over** tailoring advice for them.
**Why:** Their needs differ and errors cost more. The safe, honest product behavior is "please talk to your clinician." Stack Check still shows them interaction flags.

### D-009 · Anonymous by default ✅
**Chose** no account needed, with the stack kept in local storage, **over** requiring sign-up.
**Why:** It lowers friction and minimizes the health-adjacent personal data we hold, which reduces privacy and compliance exposure.

### D-010 · One file per ingredient, plus effect groups for additive risk ✅
**Chose** one YAML file per ingredient, plus a separate "effect group" layer (bleeding risk, sedative, liver-injury reports, minerals that bind drugs), **over** a single big table of pairwise interactions.
**Why:** One file per ingredient keeps reviews small (one PR = one ingredient to sign off). Pairwise-only data misses the real-world pattern of several mildly risky supplements adding up, e.g. fish oil + turmeric + a blood thinner. Pairwise records still override group rules when specific evidence exists.

### D-011 · Encode the product rules in a validator, not just in docs ✅
**Chose** a CI validator that fails on uncited claims, sub-B recommendations, or drug flags without pharmacist routing, **over** relying on reviewer discipline.
**Why:** The PRD's guardrails (100% citation coverage, lifestyle-first, recommend only A/B) are only credible if they're enforced automatically. `--strict` mode doubles as the publishing gate.

### D-012 · Ship the draft dataset marked unverified, rather than wait ✅
**Chose** to commit the 30-ingredient set with every source `verified: false` and every record `draft`, **over** holding it until verification.
**Why:** The schema and coverage can be reviewed now, and the gap to "publishable" is measurable (`npm run validate:strict`). Nothing is user-facing yet.

### D-013 · The daily schedule is a core output ✅
**Chose** to combine all timing rules into one daily schedule **over** listing timing conflicts as separate warnings.
**Why:** A list of warnings tells someone what's wrong, while a schedule tells them what to do. It's also the most shareable artifact (to save, print, or show a pharmacist). **Requires** structured timing fields in the data (`separate_by_hours`, `take_with`), not just free text.

### D-014 · "Why do you take it?" is optional ✅
**Chose** an optional reason chip (with "not sure") **over** a required field.
**Why:** It keeps entry friction low. Users who skip it still get food swaps for nutrients, and only habit-for-goal swaps need the reason. **Revisit** if most users skip it and habit swaps rarely appear.

### D-015 · Direct tone about evidence ✅
**Chose** direct wording ("this probably isn't doing much for sleep") **over** soft hedging ("you might consider…").
**Why:** Directness is the differentiator, because the market is full of vague, hopeful copy. **Guardrail:** be direct about *evidence*, but never tell users to stop taking something, and show no swap when the reason is "my doctor told me to".

### D-016 · Medications from a short pick-list for the MVP ✅
**Chose** a ~20-item list in everyday language mapped to drug classes **over** free-text drug search.
**Why:** Matching to drug classes is guaranteed, there's no drug database to license, and "Other medication" is honest about what we can't check. **Revisit** after launch: free-text search with matching to the drug-class examples.

### D-017 · Multivitamin entry: templates and DSLD first, photo scan as fast follow 🔁 (superseded by D-020)
**Chose (proposed)** generic multivitamin templates and NIH DSLD name/barcode search for the MVP, with photo scanning of the Supplement Facts panel as a fast follow, **over** launching with photo scanning only.
**Why:** Templates always work, and DSLD is free, public-domain label data. Photo scanning is the best experience but the riskiest to build, so we prototype it early on 20 real labels and ship it once accuracy is proven. All automatic entry needs user confirmation, and photos are never stored.

### D-018 · Lead with "Do you actually need this?", not with the stack check ✅
**Chose** to position the product around evidence transparency and lifestyle/food alternatives ("you probably don't need this, and here's why"), with the stack check and daily schedule as the entry point, **over** positioning it as a supplement interaction checker.
**Why:** The [competitor scan](research/competitor-scan.md) found stack checking, timing slots, and label scanning already offered free (e.g. Suvo) and in several freemium apps. Almost no one tells users which supplements food or habits could replace, with graded evidence and no commercial interest. **Implications:** the north star stays "safer or simpler stack". Consider adding "estimated monthly savings" as a companion metric, and moving photo scan into the MVP because it's now expected.

### D-019 · Borrow five proven patterns from competitors ✅
**Chose** to adopt five ideas from the [competitor scan](research/competitor-scan.md):
1. **A public source library page** (from Suvo): `data/sources.yaml` rendered as a browsable page.
2. **Plain-word evidence labels for interactions** (from Examine): "probable / possible / theoretical" in the UI, with letter grades kept in the data.
3. **Product lookup through NIH DSLD that checks every ingredient** (from Hello Pharmacist).
4. **Estimated monthly savings** (from Atlix): shown next to "you probably don't need this", based on a user-entered or typical price, and tracked as a companion metric.
5. **Schedule export to calendar or reminders** (from Medisafe and Suvo), instead of building a reminder app.

**Why:** Each is cheap and already proven, and each strengthens trust or the "do you need it" positioning (D-018).

### D-020 · Photo scan of the Supplement Facts panel is in the MVP ✅
**Chose** to ship photo scanning in the MVP alongside templates and DSLD search, **over** treating it as a fast follow (D-017).
**Why:** Competitors (Suvo, Nutrient Wise, SuppCo, StackSnap) already offer it, so users expect it, and its existence shows it's buildable. **Guardrails stay:** the user confirms every parsed row, unknowns are shown as "not checked", and photos are never stored. **Risk control:** the 20-label accuracy spike is now a launch gate, not optional.

### D-021 · Timing as structured rules with a stated basis ✅
**Chose** machine-readable timing (`best_slot`, `take_with`, and `management` with hours, order, and `basis`) **over** timing written only in recommendation text.
**Why:** The daily schedule (D-013) has to compute against these rules, and recording the basis (`label`, `source`, or `draft_default`) shows exactly which numbers still rest on convention. The validator lists those for the reviewer.

### D-022 · When to show a habit swap: only when the habit's evidence is stronger ✅
**Chose** to show a habit swap only when the habit's grade is *higher* than the supplement's best benefit grade for the user's stated goal, **over** always suggesting habits.
**Why:** It keeps "you probably don't need this" honest. Creatine for workouts isn't swapped (A-grade benefit, and training *complements* it). Melatonin for chronic insomnia is (CBT-I is graded A). Where a deficiency is plausible (iron or B12 for tiredness), the app says "get checked" instead.

### D-023 · Store the evidence as verbatim, machine-checked quotes ✅
**Chose** to store, for every source, its retrieval date, a fingerprint of the retrieved text, and verbatim quotes linked to the records they support, with the validator checking that every quote appears in the source, **over** citation lists alone.
**Why:** "Anchored on scientific data" has to be checkable. A citation shows where to look, while a stored, verified quote shows what the source actually says, and it's re-checked automatically. Public-domain text is stored in full, while copyrighted abstracts and labels are stored as short quotes and re-verified online.

### D-024 · Replace NIH ODS citations with primary sources ✅
**Chose** to re-source every ODS-cited claim to the trials, Cochrane reviews, guidelines and FDA labels ODS itself relies on, **over** keeping ODS as the main citation.
**Why:** ODS blocks automated retrieval (Cloudflare), so its pages can't be verified or monitored by our tooling. Primary sources are stronger evidence anyway. ODS remains a useful human reference.

### D-025 · No verified source → the record is removed or downgraded ✅
**Chose** to remove INT-032 (probiotics and antibiotics "2 hours apart"), drop fish oil and turmeric from the bleeding-risk group, and downgrade 7 records whose sources were weaker than assumed, **over** keeping plausible but unsupported content.
**Why:** It's the "no source, no claim" rule applied for real. Verification also added three interactions found in the sources (INT-037 to INT-039) and a botanical + warfarin group based on the warfarin label.

### D-026 · Expand network access only to source hosts ✅
**Chose** a dedicated environment allowing exactly 20 source hosts (NIH, PubMed, DailyMed, FDA, USPSTF, and others) **over** unrestricted network access.
**Why:** It's the least access that allows verification, and it records which hosts the project depends on.

### D-027 · Prototype as a static Vite + React app on GitHub Pages ✅
**Chose** a static single-page app (Vite, React, TypeScript) with the knowledge base compiled to JSON at build time, **over** Next.js (D-007's proposal) or a hosted backend.
**Why:** Everything runs in the browser, so there's no server, no accounts, and no health data leaving the device (D-009), and GitHub Pages hosts it for free on the owner's profile. The engine is pure TypeScript and tested separately from the UI, so it can move to any framework later.

### D-028 · Product-level rules discovered while building the engine ✅
- **Iron never gets "you probably don't need this".** It shows "do you need it? get tested" instead, since a deficient user stopping iron is a real risk.
- **Swaps fire when food covers it or another product already covers the daily need**, e.g. a separate D3 bottle when the multivitamin already meets the RDA.
- **Weekly targets (fatty fish) don't show a daily-need number**, because the RDA/AI is for a different form (ALA vs EPA+DHA).
- **Pairs inside one product are suppressed** but still count toward upper limits, and **"avoid" items are left out of the schedule** and sent to the pharmacist section.

### D-029 · Visual direction: "editorial wellness" ✅
**Chose** a warm, minimal editorial look (off-white paper, Newsreader serif headlines, Inter body, a sage accent, terracotta only for risk) **over** a clinical navy-and-white look or a monochrome lab-report look. All three were built on the real app and compared on the same data.
**Why:** The first version read as AI-generated (emoji headings, colored pills, left-bordered cards, shadows). The structure is now numbered sections with counts, a summary row of numbers, and tables for upper limits, and the editorial look gives it a calm, human, premium feel suited to a health product. **Watch:** it sits closer to supplement-brand aesthetics, so the copy and the evidence quotes must keep it clearly independent (D-003, D-018). Fonts are bundled, not loaded from Google, so no data goes to third parties (D-009).

### D-030 · An in-app About page, reached from the top bar ✅
**Chose** an About page inside the prototype (hash route `#/about`, same design), **over** a separate marketing site.
**Why:** One link to share explains the product and lets people try it immediately. Every number on the page (supplements, interactions, verified sources, stored quotes) is read from the live dataset, so the marketing can't overstate what's built. Hash routing works on GitHub Pages without server rewrites.

### D-031 · Expand to 40 supplements, including sports and wellness powders ✅
**Chose** to add protein powder, collagen, greens powders, electrolytes (potassium, sodium), berberine, caffeine/pre-workout, valerian, L-theanine and lion's mane, with three new drug classes (ACE inhibitors/ARBs, potassium-sparing diuretics, other diabetes medications), three new goals (focus; skin, hair and nails; general health) and templates for greens, electrolyte and pre-workout products.
**Why:** These are among the best-selling products, and they fit the "you probably don't need this" positioning (D-018). Several carry real safety value: potassium with blood-pressure drugs, berberine with transplant and diabetes drugs, and stacked caffeine. Every new claim went through the same evidence process, and the validator blocked release until all 20 new records were backed by verified quotes.
**Also:** the schedule solver now searches only items linked by a timing rule and has an effort cap, after a 20-product test stack exposed exponential slow-down.

### D-032 · iOS app with React Native + Expo, sharing the web engine ✅
**Chose** an Expo (React Native, TypeScript) app in `mobile/` that imports the web app's engine and compiled knowledge base directly, **over** native SwiftUI or wrapping the website.
**Why:** The engine (interactions, schedule solver, swaps) is the product's core and is covered by 52 tests. Sharing it means one source of truth: web and iOS always give the same answer, and evidence changes reach both. SwiftUI would need a second engine kept in sync, and a wrapped website risks App Store rejection and feels less native. Expo also runs on the owner's Mac (Simulator, Expo Go on an iPhone) with no paid Apple account, which fits the portfolio goal.
**Verified without a Mac:** type-checking plus a real iOS bundle export (Hermes bytecode) in CI. Screenshots come from Expo's web preview, with final checks in the Simulator.

### D-033 · iOS phase 2: your stack, saved on the phone, with shared form logic ✅
**Chose** to save the user's stack on the device (AsyncStorage) with a "Clear my stack" action, **over** forgetting it on close, and to move the form's pure logic (search, unit conversion, the check gate) into `src/engine/presentation.ts` for both apps.
**Why:** Re-entering a stack every time is the biggest drop-off risk, and on-device storage keeps the "nothing leaves your phone" promise (D-009), matching the web's browser storage. Shared form logic means a search or unit fix lands in both apps at once, and it's covered by tests rather than duplicated in two UIs.

### D-034 · iOS phase 3: opt-in reminders, a pharmacist PDF, and haptics ✅
**Chose** daily local notifications that are opt-in per stack (permission asked only when tapping "Remind me daily"), a pharmacist summary shared as PDF or text through the iOS share sheet, and light haptics, **over** asking for notification permission on launch or building in-app reminders.
**Why:** Reminders turn the schedule into something people follow, which serves the "safer, simpler stack" north star. Asking only on intent respects users and gets better permission rates. Reminders are local, so nothing leaves the phone (D-009). The PDF replaces the web's print view, and the summary builder lives in the shared engine (`summary.ts`), tested and reusable by the web. The tests caught one real issue: a reminder initially explained the general "empty stomach" advice instead of the rule that mattered ("4 h after thyroid medication").

### D-035 · iOS phase 4: label scan with iOS Live Text, a shared parser and a confirm screen ✅
**Chose** to read Supplement Facts panels with iOS's built-in Live Text (*Scan Text* in any text box), parse the text with a shared, tested parser in `src/engine/label-parser.ts`, and always show a confirm screen, **over** a native OCR module or a cloud OCR/vision API.
**Why:** Live Text is accurate, on-device and free, needs no camera permission or native module, and works in Expo Go, so the owner can try it without a paid Apple account. Cloud OCR would break "nothing leaves your phone" (D-009). Putting the parser in the shared engine means it is covered by unit tests and the web can reuse it (paste a label). The confirm screen keeps the user in control: amounts are editable, and unmatched lines and blends are shown, never silently dropped (D-020).
**Trade-off / revisit when:** users must tap *Scan Text* themselves (one extra step), and Live Text needs iPhone XS or newer. Revisit with a VisionKit data scanner if the 20-label spike shows the extra step loses people.

### D-036 · App icon: two pills in front of fruit and vegetables ✅
**Chose** a flat illustration of a capsule and a tablet on a plate, surrounded by an orange, a strawberry, leaves, blueberries, an avocado, broccoli and a carrot, in the D-029 palette (sage, terracotta, warm paper), **over** a pill-only icon or a lettermark.
**Why:** It says the product's point in one picture: supplements, with food all around them ("Do you actually need this?", D-018). The pills sit on a light plate in the middle, so they still read at home-screen and Settings sizes, where the food becomes a colorful frame. It's drawn as SVG (`design/icon/app-icon.svg`), so every size is generated from one source. The same pills are used for the splash screen, the Android adaptive icon, and the web prototype's favicon.
**Trade-off / revisit when:** the food details are lost at the smallest sizes (Spotlight, Settings). That's acceptable because the pills carry the icon there.

---

_Template for new entries:_

```
### D-0XX · Title  🟡
**Chose** X **over** Y.
**Why:** Z.
**Trade-off / revisit when:** …
```
