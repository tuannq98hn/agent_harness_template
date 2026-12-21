---
name: project-kickoff
description: Start or re-baseline a project with the human. Clarify the goal, then settle stack, business rules, design direction and design tool, and everything only the human can provide, so the loop later runs without asking. Use when the human starts a project, says "kickoff", or docs/PROJECT_BRIEF.md does not exist.
---
# Project kickoff

After this conversation the loop should never need the human to choose. Every choice is made here,
or handed to `docs/DECISION_POLICY.md`. Ideas borrowed from github/spec-kit (constitution, clarify),
obra/superpowers (brainstorming) and BMAD-METHOD (analyst/architect elicitation, PRD shape).

## How to talk

- **One question per message.** Give 2–3 options, your recommendation first with a one-line reason.
  "ok" takes the recommendation. Group small yes/no items into one checklist message.
- Answer what the repo already answers yourself and mark it **Assumption** in the doc.
- Research before you recommend a stack, service or library (WebSearch/WebFetch: current version,
  pricing, free-tier limits, licence). Say what you found in one line.
- Write each answer into its file **as you go**, so a broken chat loses nothing.
- Existing code: read the manifests, README, `ARCHITECTURE.md` and the main folders first, prefill the
  brief and stack, then ask only for the gaps.

## Steps and their output

1. **Goal and users** → `docs/PROJECT_BRIEF.md` (from `brief-template.md` here): problem, users,
   outcome, success metrics, non-goals, constraints (deadline, budget, platforms, languages).
2. **Scope**: MVP features in order, and what comes later → brief "Scope".
3. **Business rules**: entities, rules, roles and permissions, money flows, compliance (privacy, store
   policy), glossary → brief "Business rules".
4. **Tech decisions**: platforms, language/framework, data store, auth, hosting/deploy, payments,
   analytics, AI providers, test tools. One ADR per decision (`docs/decisions/ADR-xxxx-*.md`, status
   `Accepted (human)`), listed in `docs/decisions/adr-index.md`. Update `ARCHITECTURE.md` and the gate
   commands (`scripts/agent/run_quality_gate.sh`, `scripts/test/*`) for the chosen stack.
5. **Design**: see the next section.
6. **Constitution** → `docs/CONSTITUTION.md` (from `constitution-template.md`): the non-negotiables
   (quality bar, test strategy, security, performance budgets, accessibility, i18n, dependency policy,
   no comments in product code) and the trade-off order (default: quality > speed > cost).
7. **Decision policy**: show the escalation list in `docs/DECISION_POLICY.md` and ask once
   "anything to add or remove?". Write the answer there.
8. **Needs from the human**: see the section below.
9. **Hand-off**: one planner task per MVP feature in priority order:
   `node harness/cli.mjs task add "Plan <feature>" --role planner --priority P1 --desc "<goal, brief section, constraints>"`.
   Then tell the human in a few lines: what was decided, what is still NEEDED (`req list`), and how
   to start the loop (dashboard **Start loop**, or `node harness/loop.mjs` in a terminal). The
   kickoff works the same in the dashboard chat and in a terminal (`claude --agent orchestrator`).
   If the project folder is new to Claude Code, ask the human to run `claude` there once and accept the
   trust dialog; until then Claude Code ignores the allow-list in `.claude/settings.json` for loop agents.

## Design (decide all of it now; it can change later with `design set`)

a. **Direction** → `docs/DESIGN.md` "Project design direction": 3 personality words, reference
   apps/sites they like, light/dark, density, brand colours and fonts (or "choose for me": propose a
   palette and font pair), platforms and breakpoints, accessibility level. Turn it into design tokens
   (colour, type scale, spacing, radius, elevation) in the same section.
b. **Tool** → `node harness/cli.mjs design set --provider <p>`:

   | provider | When | Needs |
   |---|---|---|
   | `agent-html` (recommended default) | no design tool preference; fastest, works in unattended loops | nothing |
   | `stitch` | human wants Google Stitch designs | Stitch API key + MCP server named `stitch` (docs/design/README.md) → add a requirement |
   | `figma` | a designer delivers Figma files | Figma access + Figma MCP server named `figma` → add a requirement |
   | `none` | no UI in this project | — |

c. **Approval** → `design set --approval key-screens` (recommended: the human approves the key screens,
   later screens are approved by the reviewer), `human` (every design), or `auto` (reviewer only).
d. **What counts as UI** → `design set --ui-paths "<globs>"` for the chosen stack, e.g.
   `src/**/*.tsx,app/**/*.tsx` (React/Next), `lib/**/screens/**,lib/**/widgets/**` (Flutter),
   `**/*.swift` views folder (iOS). A change there without a design makes the loop create a design task first.
e. **Key screens** → list them in `docs/DESIGN.md` "Key screens" and mark them in the planner task
   descriptions. Do not create design tasks at kickoff: the planner creates them after the spec, so
   the designer works from real content and states (`--human-approval` on key screens).

## Needs from the human

From steps 4–5, list every key, account, access and asset the project needs (API keys, OAuth apps,
cloud project, domain, store accounts, signing, test devices, logo/brand files, legal texts). For each:

```bash
node harness/cli.mjs req add "<what>" --kind secret|account|access|asset|setup \
  --env NAME1,NAME2 --why "<what uses it>" --how "<exact steps or URL to get it>"
```

- Add the env names (no values) to `.env.example` and `docs/references/env-reference.md`.
- Ask the human to put values in `.env` now. Never ask them to paste secrets in the chat, never read `.env`.
  A requirement with `--env` is met as soon as those names have values; others: the human runs
  `req done R-… [--value "<non-secret answer, e.g. a repo URL>"]`, and the value reaches the tasks.
- **Missing is fine.** Only tasks that cannot be done honestly without the real thing get
  `--requires R-…`: live integration checks, deploys, publishing, e2e against the real service, real
  payments. Everything else is built against an interface + mock + `.env.example` names and runs now.
  Planners must follow this (agents/planner.md).
- The human can `req waive R-… --note "<instead>"`; its tasks then go ahead on mocks.

## Done when

- [ ] Brief, constitution, ADRs and design direction exist; anything still open is listed under
      "Delegated to the decision policy" in the brief, not left as TBD.
- [ ] `design show` has provider, approval and ui_paths set; key-screen design tasks exist.
- [ ] Every external dependency has a requirement; `.env.example` lists the names.
- [ ] Planner tasks exist for the MVP features.

## Changing course later

Re-run only the step that changed: update the doc, write a new ADR that supersedes the old one, run
`design set` again, and create tasks for the work the change causes.
