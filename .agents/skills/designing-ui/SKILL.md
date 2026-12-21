---
name: designing-ui
description: Design a screen or component before any UI code, with the project's design provider (agent-html, Stitch or Figma), and write it to docs/design/<slug>/ in the format implementers build from.
---
# Designing UI

Provider: `node harness/cli.mjs design show`. Direction, tokens and key screens: `docs/DESIGN.md`.

## Output contract (every provider)

```txt
docs/design/<slug>/
  README.md            purpose, source (provider + project/screen/node ids or URL), states, components,
                       tokens used, what every control does, responsive rules, accessibility notes,
                       choices you made (DECISION: …)
  index.html           a mockup anyone can open (agent-html and Stitch; Figma: link in README instead)
  <state>-<width>.png  one screenshot per state and width: default, empty, loading, error, plus what
                       the spec adds; widths from DESIGN.md (default 390 and 1440 for web)
```

Fake but realistic content only. Reuse components that already exist in other `docs/design/*` folders.

## agent-html

1. One self-contained `index.html`. Tailwind from its CDN script is fine in a mockup; put the
   DESIGN.md tokens in CSS variables. Show a state with `?state=empty|loading|error` (a small script
   toggles sections) so screenshots and implementers can open each one.
2. If your runtime has the `ui-ux-pro-max` or `ui-styling` skills, use them for layout, palette and
   component choices inside the project's direction.
3. Screenshots with Playwright (first run: `npx -y playwright install chromium`):
   ```bash
   npx -y playwright screenshot --viewport-size=390,844 --full-page \
     "file://$PWD/docs/design/<slug>/index.html?state=empty" docs/design/<slug>/empty-390.png
   ```
   No browser available → say so in the README and list the states for the reviewer to open by hand.

## stitch

1. Needs the MCP server named `stitch` (setup: `docs/design/README.md`). List its tools first; the
   usual ones are `create_project`, `generate_screen_from_text` and `get_screen`.
2. Prompt = DESIGN.md direction + tokens + the screen's purpose, content and states from the spec.
   Generate one screen per state when the states differ in layout. Keep the project id in the README.
3. `get_screen` gives download URLs for the HTML and the screenshot: `curl -L -o` them into the folder
   (`index.html`, `<state>-<width>.png`). Check the HTML uses the project's tokens; fix it if not.
4. Stitch tools missing or failing → do not block. Use agent-html for this task, add the note
   `DECISION: Stitch unavailable (<error>), used agent-html`, and open one
   `issue add "Stitch MCP not available" --type risk` if none is open.

## figma

The human or a designer owns the Figma file; you do not draw there. With the MCP server named `figma`,
read the frame the spec links, export a PNG per state, and write the README with the node ids and the
tokens you read. No frame for this screen → `task block` with the screen name: the source is theirs.

## Finish

Self-check against DESIGN.md (tokens, spacing, every state, accessibility), then `task submit` with
the folder path. Never write product code.
