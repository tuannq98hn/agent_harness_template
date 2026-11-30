---
name: ui-evidence
description: Run the app and capture screenshots and logs as evidence for UI changes and bug reports (web, iOS, Flutter; Android in android-evidence).
---
# UI evidence

Save files under `docs/evidence/<T-or-I-ID>-<state>.png|.log` and reference them in the task note or bug report.

| Platform | Screenshot | Logs |
|---|---|---|
| Web | Playwright: `npx playwright screenshot <url> docs/evidence/<ID>.png`, or the browser tool your runtime has | browser console / network tab, server log |
| iOS simulator | `xcrun simctl io booted screenshot docs/evidence/<ID>.png` | `xcrun simctl spawn booted log stream --predicate 'process == "<App>"'` |
| Flutter | `flutter screenshot -o docs/evidence/<ID>.png` | `flutter logs` |
| Android | see the `android-evidence` skill | |

States worth capturing: light + dark, large text, small and wide screens, empty/loading/error.
Compare against the design per `docs/DESIGN.md` (Visual Parity Checks) and note deviations.

Use fake data only. No device/browser available → say so explicitly and write manual steps for the human.
