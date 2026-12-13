# Mobile (iOS) spec

> Status: phases 1–3 done (Dec 2026) · Related: [PRD](prd.md), [decisions](decisions.md) D-032 · Code: [`mobile/`](../mobile/)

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
| 4. Photo scan | Camera scan of the Supplement Facts panel with a confirm screen (D-020) | Later |
| 5. Distribution | TestFlight (needs a paid Apple Developer account), App Store review for health apps | Not planned yet: portfolio goal |

## Shared helpers

Phase 2 moved the form's pure logic into `src/engine/presentation.ts`, which both apps import: supplement search, unit conversion (e.g. IU to mcg), the "can we run the check yet?" gate, goal labels and evidence wording. The web form was switched to it too, and `presentation.test.ts` covers it, so both apps behave identically.

## Phase 3 details

- **Reminders** (`mobile/src/native/reminders.ts`): one daily local notification per schedule slot, titled with what to take and explaining the most important timing rule ("at least 4 h after Thyroid hormone"). The app remembers which reminders it set, shows "Your schedule changed" when the stack changes, and replaces them on update. Local only, nothing sent to a server.
- **Pharmacist summary** (`src/engine/summary.ts`, shared and tested): supplements, medications, what to discuss (with evidence grade and sources), the proposed schedule, upper limits, and suggested swaps last. Shared as a one-page PDF (Mail, Messages, AirDrop, Files, Print) or as plain text.
- **Haptics:** a light tap when adding a supplement or medication; a warning on results with pharmacist flags, success otherwise.

## What "verified" means for mobile

- `npm run typecheck` checks the app and the shared engine.
- `npm run export:ios` builds the real iOS bundle (Hermes bytecode). This proves the shared code resolves and compiles for iOS without needing Xcode.
- The Expo web preview (`npm run web`) renders the same components for screenshots. Final checks happen in the iOS Simulator on a Mac.

## Open questions

1. App name and icon: keep "Supplement Stack"? The current icon is Expo's placeholder.
2. ~~Should the iOS app store your stack between sessions?~~ **Yes, on the device only** (D-033). A "Clear my stack" action removes it.
3. ~~Notifications for the schedule?~~ **Yes, opt-in only** (D-034): permission is requested when you tap "Remind me daily", never on launch, and only for your own stack.
