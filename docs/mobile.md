# Mobile (iOS) spec

> Status: phases 1–2 done (Dec 2026) · Related: [PRD](prd.md), [decisions](decisions.md) D-032 · Code: [`mobile/`](../mobile/)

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
| 3. Native touches | Daily schedule as local notifications (replaces .ics export), share/print a summary for the pharmacist, haptics | Later |
| 4. Photo scan | Camera scan of the Supplement Facts panel with a confirm screen (D-020) | Later |
| 5. Distribution | TestFlight (needs a paid Apple Developer account), App Store review for health apps | Not planned yet: portfolio goal |

## Shared helpers

Phase 2 moved the form's pure logic into `src/engine/presentation.ts`, which both apps import: supplement search, unit conversion (e.g. IU to mcg), the "can we run the check yet?" gate, goal labels and evidence wording. The web form was switched to it too, and `presentation.test.ts` covers it, so both apps behave identically.

## What "verified" means for mobile

- `npm run typecheck` checks the app and the shared engine.
- `npm run export:ios` builds the real iOS bundle (Hermes bytecode). This proves the shared code resolves and compiles for iOS without needing Xcode.
- The Expo web preview (`npm run web`) renders the same components for screenshots. Final checks happen in the iOS Simulator on a Mac.

## Open questions

1. App name and icon: keep "Supplement Stack"? The current icon is Expo's placeholder.
2. ~~Should the iOS app store your stack between sessions?~~ **Yes, on the device only** (D-033). A "Clear my stack" action removes it.
3. Notifications for the schedule: worth the permission prompt in a prototype?
