# AGENTS.md

<!-- One line: what this repo is and who it is for. -->
Agent-first repository template: a multi-agent work loop, a local dashboard, and project docs agents can trust.

## Commands

- Quality gate (must pass before you call work done): `bash scripts/agent/run_quality_gate.sh`
- Board CLI (tasks, issues, asks): `node harness/cli.mjs help`
- Bootstrap: `bash scripts/agent/bootstrap.sh`
- New project: chat with the orchestrator (dashboard chat or `claude --agent orchestrator`), it runs the `project-kickoff` skill

## Where things are

Read only what your task needs.

- `ARCHITECTURE.md`: boundaries and dependency direction. Read it before structural changes.
- `docs/product-specs/`, `docs/exec-plans/active/`: read the spec or plan your task links.
- `docs/decisions/`: ADRs. Changing a public API, data model, auth/security or adding a dependency needs one.
- `docs/PROJECT_BRIEF.md`, `docs/CONSTITUTION.md`: goal, scope, business rules, non-negotiables (from kickoff).
- `docs/DECISION_POLICY.md`: decide yourself vs. ask the human.
- `docs/DESIGN.md`, `docs/design/`: design direction, tokens and the screens UI is built from.
- `docs/SECURITY.md`, `docs/PRODUCT_SENSE.md`: project rules and product intent.
- `.agents/skills/`: how-tos (TDD, debugging, review, plans, …). Open one when the work matches it.
- `docs/agent-workflows/multi-agent-loop.md`: how the harness loop works (for humans and the orchestrator).

## Hard rules

- Board state in `.harness/` changes only through `node harness/cli.mjs`, never by editing the JSON.
- Never commit secrets, keys, tokens or real user data.
- Stay in scope. New work becomes a task or an issue, not a drive-by change.
- No comments in product code; a hook and the quality gate block them (tool directives are fine).
- No UI without a design in `docs/design/`; a UI task names its design folder.
- Unsure? Follow `docs/DECISION_POLICY.md`: decide, record, continue. Block only for what it escalates.
- Missing key or account? `req add`, build on mocks, never read `.env`.

## Gotchas

<!-- Add one line each time an agent trips on something non-obvious in this repo. Delete lines that stop being true. -->
- To try board commands (`task add`, the loop) for a demo or a check, use a fresh clone in a temp folder, never this board. `task cancel` removes a task made by mistake.
