# Mobile (iOS) spec

> Status: scaffold plus first flow (Dec 2026) · Related: [PRD](prd.md), [decisions](decisions.md) D-032 · Code: [`mobile/`](../mobile/)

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
| 2. Your own stack | Supplement search, amounts and units, templates, medication pick-list with the "no medications" gate, "about you" screening | Next |
| 3. Native touches | Daily schedule as local notifications (replaces .ics export), share/print a summary for the pharmacist, haptics | Later |
| 4. Photo scan | Camera scan of the Supplement Facts panel with a confirm screen (D-020) | Later |
| 5. Distribution | TestFlight (needs a paid Apple Developer account), App Store review for health apps | Not planned yet: portfolio goal |

## What "verified" means for mobile

- `npm run typecheck` checks the app and the shared engine.
- `npm run export:ios` builds the real iOS bundle (Hermes bytecode). This proves the shared code resolves and compiles for iOS without needing Xcode.
- The Expo web preview (`npm run web`) renders the same components for screenshots. Final checks happen in the iOS Simulator on a Mac.

## Open questions

1. App name and icon: keep "Supplement Stack"? The current icon is Expo's placeholder.
2. Should the iOS app store your stack between sessions (on-device storage), like the web app does?
3. Notifications for the schedule: worth the permission prompt in a prototype?
