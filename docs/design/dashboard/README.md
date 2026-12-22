# Dashboard redesign

Source: Claude Design canvas https://claude.ai/artifact/CAwjSDDrXrhD8ksNMGdxNz (4 artboards).
Status: approved by the human and built in `harness/dashboard/index.html`.

## Screens

| Artboard | Purpose |
|---|---|
| Overview | Home. "Needs you" inbox first (approve design, provide R-xxx, answer a question, review an agent decision), then MVP progress, agents working now, recent activity; chat on the right |
| Board | Kanban: To do, Working, Needs you, Done. Cards show id, priority, role, `design` / `needs R-…` tags and one status line |
| Kickoff | New project: chat with the orchestrator, one question at a time with a recommended option; right panel shows the 9 kickoff steps, decided so far, things you provide |
| Design review | Preview by state and width, the designer's choices, files; Approve, or Request changes (goes to the designer as Retry feedback) |

## Changes from the current dashboard

- The dark agent rail becomes a section nav (Overview, Board, Issues, Designs, Decisions, Agents, Activity, Kickoff); agents move to Overview and their own page.
- Alerts stacked above the board become the "Needs you" inbox with one row per kind and its own action.
- New: Designs and Decisions sections, design review page, kickoff progress panel.
- Status is shown by dot and text, not a left border on cards.
- The chat and kickoff show the matching terminal command (`claude --agent orchestrator`, `node harness/cli.mjs …`).

## Tokens

Ground `#EEF0EC`, panel `#FFFFFF`, ink `#17201B`, muted `#56625B`, line `#D9DDD6`, accent and running `#2B54C7`,
done `#1F7A4D`, waiting `#C9790E` (text `#8A4B00` on `#FBEFD9`), error `#9A2117`.
Type: IBM Plex Sans, IBM Plex Mono for ids, code and times, self-hosted in `harness/dashboard/fonts/` (OFL). Radius 7 px controls, 9–10 px panels.
Dark theme: same structure, derive from the current dashboard's dark palette.
