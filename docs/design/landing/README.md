# Landing page

Public one-page site for the harness, built in `site/` (ADR-0003: plain HTML + CSS, no build).
Source: agent-html mockup `index.html` in this folder (plain CSS, the same CSS the implementer can lift into `site/styles.css`).
Status: waiting for human approval (key screen).

## Sections (top to bottom)

| # | Section | Content |
|---|---|---|
| 1 | Header | Brand mark `AH` (same as dashboard `.mark`) + name; nav: What it does, Who it's for (hidden < 640 px), Quick start, GitHub |
| 2 | Hero | Eyebrow, one-line pitch (h1), lede, CTAs **Get started in 5 minutes** (→ `#start`) and **View on GitHub**, 3 facts, and a **dashboard capture of Needs you** in a browser frame (`needs-you-{light,dark}.webp` via `<picture>`, caption below) |
| 3 | What it does (`#what`) | 8 cards: roles, loop, gate, dashboard, design first, kickoff, Claude Code or Codex, limits and schedules |
| 4 | Who it's for (`#who`) | 2 cards: Developers, Tech leads (safety points) |
| 5 | Quick start (`#start`) | 4 numbered steps with time per step (1+1+2+1 = 5 min), each with a code block; step 4 gives both kickoff paths: dashboard (Kickoff → Start kickoff in chat → `Kickoff: <idea>`) or terminal (`claude --agent orchestrator`); "Next" panel |
| 6 | Footer | Project (GitHub, README, Issues), Docs (Architecture, Agent rules, Skills), On this page; "No cookies, no tracking" |

## States and screenshots

A static page has no empty/loading/error data states. The states that exist are the theme and the code-block copy control.

| State | How to open | Screenshots |
|---|---|---|
| Default, light / dark | `index.html` (theme follows `prefers-color-scheme`) | `default-light-{360,768,1280}.png`, `default-dark-{360,768,1280}.png` |
| No JavaScript | `?state=nojs` | `nojs-light-360.png`: copy buttons gone, "Select to copy" hint shown, code stays selectable |
| Copied | `?state=copied` (first code block, step 1) | `copied-light-768.png`: button turns `done` colours, label "Copied", resets after 2 s |
| Copy failed | `?state=failed` | `copy-failed-dark-768.png`: button `bad` colours, label "Copy failed", code text selected, message "press Ctrl+C (⌘C on Mac)" |

## Tokens used

All from `docs/DESIGN.md` / `harness/dashboard/index.html :root` (light + dark): ground, panel, sunk, chip, ink, ink-2, muted, line, line-strong,
accent, on-accent, accent-ink, accent-bg, done, done-bg, bad, bad-ink, bad-bg. No new colours.
Type: IBM Plex Sans (h1 44/30 px 700, h2 22, h3 16 600, body 16, lede 18, small 14), IBM Plex Mono 14 for code, eyebrows, tags.
Spacing only from 4/8/12/16/24/32/48/72. Radius 7 px controls, 10 px panels; 1 px borders, no shadows.

## Responsive rules (breakpoints 640 / 1024)

- < 640 (360 shown): side padding 16, h1 30 px, sections 48 px apart, cards 1 column, CTAs stack, footer 2 columns.
- 640–1023 (768 shown): padding 32, h1 44, sections 72 apart, cards 2 columns, Who 2 columns, footer 4 columns.
- ≥ 1024 (1280 shown): content max 1120 px; hero 2 columns (text | dashboard capture); cards 4 columns; Quick start 2 columns (heading 1/3 | steps 2/3).
- Code blocks never wrap: they scroll horizontally inside the block (`overflow-x: auto`), the page never scrolls sideways.

## Controls

| Control | Does |
|---|---|
| Nav links, footer "On this page" | Jump to section anchors (smooth scroll unless `prefers-reduced-motion`) |
| Get started in 5 minutes | `#start` |
| View on GitHub / GitHub links | Repo on github.com (absolute URLs) |
| Copy (each code block) | Copies the block's commands **without** `#` comment lines or trailing `# …` comments; states above. `aria-label` names the block ("Copy step 1 commands") |
| Skip to content | First focusable element, visible on focus |

## No-JS fallback

`<html class="no-js">`; the inline script removes the class. With `.no-js` the Copy buttons are hidden and a "Select to copy" hint shows in the bar.
Commands are plain text in `<pre><code>`, fully selectable. The rest of the page needs no JS.

## Accessibility

Landmarks: header, nav (labelled), main, footer navs. One h1, h2 per section, h3 per card/step. Focus ring 2 px `accent`.
Targets ≥ 44 px for buttons and CTAs (copy button 36 px high inside a 44 px bar, 44 px min width). Contrast: muted on ground 5.6:1 light,
7.3:1 dark; on-accent on accent 6.6:1 both themes; copied (done on done-bg) 4.55:1, failed ≥ 6.6:1. Status is text + colour (label changes, not colour alone). Icons are decorative (`aria-hidden`).

## Decisions (DECISION_POLICY, inside the direction)

1. DECISION: Hero pitch "Run a team of AI coding agents on your repo, with you in charge." — names the what (agents on a repo) and the trust point for tech leads in one line.
2. DECISION: Quick start = 4 steps on the **mock runtime** first (clone + init, set `default_runtime` to `mock`, add task + `./dashboard.sh` + Start loop, switch back + `claude --agent orchestrator`). Every command is from `node harness/cli.mjs help` or the README; `mock` is a configured runtime in `harness.config.json`.
3. DECISION: Fonts: the mockup loads IBM Plex from Google Fonts only for preview. The built page should **self-host** Plex woff2 (OFL) in `site/fonts/` with the system fallback stack, because the brief says no tracking / third-party requests.
4. DECISION: Footer and GitHub links are absolute github.com URLs, not `../README.md`: only `site/` is published to Pages, so relative links out of `site/` would break.
5. DECISION: Copy strips comments so pasted commands run cleanly; failure selects the text instead of failing silently.
6. DECISION: Icons are simple inline 24 px stroke SVGs in `accent` on `accent-bg` tiles, no icon library.
7. DECISION (human feedback, attempt 2): the hero shows a **real capture of the dashboard's Needs you panel**, not a terminal; terminals stay in Quick start only.
   - Captured from the real `harness/dashboard` against a throwaway demo board with fake data (a recipe app: sign-in design to approve, an agent question, Stripe test keys to provide, a no-rush decision). No real user data.
   - Captured at 2x (1296×1040), WebP q82, about 61 KB each. `<picture>` swaps light/dark with `prefers-color-scheme`, so only one loads. Implementer copies both files to `site/img/` unchanged.
   - Framed in a minimal browser bar (`127.0.0.1:4317 · Overview`) with a caption, using only dashboard tokens. `width`/`height` are set so the layout does not shift.
   - At 360 px the capture scales to about 45%, so its small text is illustrative only; the descriptive `alt` text and the caption carry the meaning. No crop variant (YAGNI); add a mobile crop if the human wants it readable on phones.
   - Recapture when the dashboard UI changes; the demo seed is described above.
8. DECISION: Step 4 lists the dashboard kickoff first (matches the dashboard's own Kickoff pane text) and the terminal command second, behind "or, in a terminal:".
9. DECISION: the `?state=` badge is now absolutely positioned under the header, so full-page screenshots no longer show it mid-page (fixes reviewer nit 1).

## Open for the human

- **Repo URL**: `OWNER` is a placeholder in clone and GitHub links (the origin remote is a local path). Implementer replaces it once known.
- No LICENSE file in the repo, so the footer has no license link.
