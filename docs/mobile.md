# Mobile (iOS) spec

> Status: phases 1–4 done (Dec 2026) · Related: [PRD](prd.md), [decisions](decisions.md) D-032 · Code: [`mobile/`](../mobile/)

## Goal

Bring the Stack Check to iPhone as a portfolio piece, reusing the web app's tested engine and verified knowledge base, so both apps always give the same answer.

## Approach (D-032)

- **React Native + Expo (SDK 58), TypeScript, Expo Router.**
- **Shared, not copied:** the app imports `src/engine` and the compiled `kb.json` from the web project. One engine, one dataset, one test suite.
- **Same design language** as the web (D-029): warm paper, Newsreader headlines, Inter body, sage accent, terracotta for risk. Light and dark follow the system setting. Fonts are bundled.
- **Privacy:** no account, no network calls, nothing leaves the phone (D-009).

## Scope

| Phase | Includes | Status |
|---|---|---|
| **1. Scaffold + first flow** | Home with example stacks, full Results (flags, schedule, limits, swaps, evidence quotes), About | ✅ Done |
| **2. Your own stack** | Supplement search (shared with the web), amounts and units (IU conversion), templates, "Why?" goals, monthly cost, medication pick-list with the "no medications" gate, "about you" screening, results for your own stack, saved on the phone | ✅ Done |
| **3. Native touches** | Daily reminders as local notifications (permission asked only on tap; flags when the schedule changes), pharmacist summary as a PDF or text through the share sheet, haptics | ✅ Done |
| **4. Label scan** | Read the Supplement Facts panel with iOS Live Text, a shared label parser, and a confirm screen before anything is added (D-020, D-035) | ✅ Done |
| 5. Distribution | TestFlight (needs a paid Apple Developer account), App Store review for health apps | Not planned yet: portfolio goal |

## Shared helpers

Phase 2 moved the form's pure logic into `src/engine/presentation.ts`, which both apps import: supplement search, unit conversion (e.g. IU to mcg), the "can we run the check yet?" gate, goal labels and evidence wording. The web form was switched to it too, and `presentation.test.ts` covers it, so both apps behave identically.

## Phase 3 details

- **Reminders** (`mobile/src/native/reminders.ts`): one daily local notification per schedule slot, titled with what to take and explaining the most important timing rule ("at least 4 h after Thyroid hormone"). The app remembers which reminders it set, shows "Your schedule changed" when the stack changes, and replaces them on update. Local only, nothing sent to a server.
- **Pharmacist summary** (`src/engine/summary.ts`, shared and tested): supplements, medications, what to discuss (with evidence grade and sources), the proposed schedule, upper limits, and suggested swaps last. Shared as a one-page PDF (Mail, Messages, AirDrop, Files, Print) or as plain text.
- **Haptics:** a light tap when adding a supplement or medication; a warning on results with pharmacist flags, success otherwise.

## Phase 4 details

- **How text gets in:** the Scan screen has a text box. On iPhone, *Scan Text* (Live Text, built into iOS) reads the panel with the camera and inserts the text. The text never leaves the phone, and there is no OCR library or camera permission in the app. In the Simulator you can paste a label instead.
- **Parser** (`src/engine/label-parser.ts`, shared and tested): finds the serving size, matches each line to the knowledge base (name, synonyms, compound names such as "Folate / Folic acid"), and converts to our units: IU for vitamins A, D and E (by form, e.g. retinol vs beta-carotene, natural vs synthetic E), mcg DFE for folate, g to mg. It prefers mcg over IU when a label prints both, splits "Vitamin A (50% as beta-carotene)" into two rows, and never trusts a match found only inside "(as …)".
- **Confirm screen:** every found ingredient shows the line it came from, an editable amount and an on/off switch; unmatched lines and proprietary blends are listed as "Not checked" so nothing is silently dropped. Servings per day multiply the amounts. Nothing is added until you tap **Add to my stack**.
- **Known limits:** label layouts vary; the confirm screen is the safety net. The 20-label accuracy spike (D-020) is still the launch gate.

## What "verified" means for mobile

- `npm run typecheck` checks the app and the shared engine.
- `npm run export:ios` builds the real iOS bundle (Hermes bytecode). This proves the shared code resolves and compiles for iOS without needing Xcode.
- The Expo web preview (`npm run web`) renders the same components for screenshots. Final checks happen in the iOS Simulator on a Mac.

## Open questions

1. App name: keep "Supplement Stack"? ~~Icon~~ **Decided** (D-036): two pills on a plate, surrounded by fruit and vegetables. Source: [`design/icon/app-icon.svg`](../design/icon/app-icon.svg).
2. ~~Should the iOS app store your stack between sessions?~~ **Yes, on the device only** (D-033). A "Clear my stack" action removes it.
3. ~~Notifications for the schedule?~~ **Yes, opt-in only** (D-034): permission is requested when you tap "Remind me daily", never on launch, and only for your own stack.
