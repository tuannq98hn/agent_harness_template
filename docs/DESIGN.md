# DESIGN.md

This document defines product and UI design rules shared across platforms.

## Project design direction

Filled at kickoff (`project-kickoff` skill); agents follow it, only the human changes it.

- Personality (3 words):
- References (apps/sites and what to take from each):
- Theme: light / dark / both. Density: comfortable / compact.
- Platforms and breakpoints:
- Accessibility level:
- Design tool and approval: `node harness/cli.mjs design show`

### Tokens

| Token | Value |
|---|---|
| color.primary | |
| color.surface / text / muted / danger / success | |
| font.heading / body | |
| type scale | |
| spacing scale | |
| radius / elevation | |

### Key screens

Designed first and approved by the human (`Design: …` tasks with `--human-approval`):

| Screen | Design folder | Status |
|---|---|---|

## Design First

Every UI change is built from a folder in `docs/design/` (see `docs/design/README.md`). A UI task
names it with `--design`; a change to `design.ui_paths` files without one makes the loop create a
designer task first.

## Design Principles

- Preserve user intent and reduce cognitive load.
- Prefer clear hierarchy over visual decoration.
- Use consistent spacing, typography, color, iconography, and states.
- Empty, loading, success, and error states must be designed intentionally.
- Do not add UI elements that are not required by product spec or design source.

## Visual Parity Rule

When implementing from Figma, Stitch, screenshots, or design docs:

1. Match layout, spacing, typography, color, and state behavior.
2. Do not invent missing UI.
3. If implementation constraints require deviation, document it in the execution plan.
4. Add screenshots or manual verification notes when possible.

## Visual Parity Checks

- Layout hierarchy, spacing, typography, color, radius and elevation match the source design.
- Empty, loading and error states are handled.
- Responsive behaviour and platform differences are intentional and noted.

Record the check in the task note or plan:

```md
## Visual Verification
Design source:
Implementation screen:
Screenshots compared:
Known deviations + reason:
```

## Accessibility Baseline

- Interactive elements must have clear labels.
- Color must not be the only way to communicate status.
- Text should scale where the platform supports it.
- Tap/click targets should meet platform norms.
