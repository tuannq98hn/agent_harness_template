# Agent-First Harness Template

Run a team of AI coding agents on your repo, with you in charge.

A task board, a work loop, a quality gate and a reviewer agent. Agents plan,
design, build and test; nothing is done until the gate and the review pass,
and key calls wait for you.

Zero npm dependencies · Node.js 18+ · Works with Claude Code and Codex

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/dashboard-overview-dark.webp">
  <img src="docs/images/dashboard-overview-light.webp" alt="Dashboard overview: the Needs you inbox with two designs to approve, a key to provide and an agent decision; progress, the working agent and the kickoff chat with the orchestrator">
</picture>

## What it does

A repo harness that keeps agents on the rails.

- **Agents with roles** — orchestrator, planner, designer, implementers,
  tester, reviewer and docs gardener, each with its own rules. Only the
  planner and orchestrator create tasks; the others change only their own.
- **A work loop** — dispatches tasks, runs the quality gate and a reviewer,
  retries with feedback or parks work for you.
- **Quality gate** — every submission must pass your checks before review.
  No new comments slip into product code.
- **Local dashboard** — board, issues, live agent activity and chat with any
  agent, at 127.0.0.1:4317. Works offline; fonts are bundled.
- **Design first** — a designer agent mocks every screen before it is built;
  key screens wait for your approval.
- **Kickoff, then autonomy** — one kickoff chat settles goal, stack and rules.
  After that agents decide by policy and stop only for what needs you.
- **Claude Code or Codex** — pick the runtime and model per agent. Agents can
  ask each other across runtimes.
- **Limits and schedules** — usage limits pause and requeue without losing an
  attempt. Run the loop on a timer or a nightly schedule.

## Who it's for

Built for people who ship with agents and answer for the result.

**Developers** — you use Claude Code or Codex and want more than one agent on
a repo.

- Turn a goal into small tasks with acceptance criteria.
- Let several agents work through the board while you do something else.
- Step in only for designs, keys and real decisions.

**Tech leads** — you need agent work to be safe and controllable.

- Nothing is marked done without the quality gate and a reviewer.
- Agents in the loop cannot git push, and cannot add, cancel or edit tasks
  that are not theirs.
- A whole-flow test (kickoff → plan → design → approval → build → review)
  runs on the mock runtime in the quality gate, without tokens.
- Money, security, legal and irreversible choices always wait for a human.

## Quick start in 5 minutes

Runs on the mock runtime first, so trying it costs no tokens. You need git
and Node.js 18+.

1. **Get the template.** Clone this repository into `my-project`, then:

   ```bash
   cd my-project
   node harness/cli.mjs init
   ```

   Copying the template into an existing repo instead? Also run
   `cat .gitignore.agent-harness-snippet >> .gitignore`.

2. **Switch to the mock runtime.** In `harness.config.json`, set
   `"default_runtime"` to `"mock"`. Agents then answer instantly without
   calling a model.

3. **Add a task and start the loop.**

   ```bash
   node harness/cli.mjs task add "Try the loop" --accept "it works"
   ./dashboard.sh   # Windows: dashboard.cmd
   ```

   Open http://127.0.0.1:4317 and press **Start loop**. Watch the task move
   from To do to Done.

4. **Give it real work.** Set `"default_runtime"` back to `"claude"` or
   `"codex"`, then start a kickoff with the orchestrator. Pick either way:
   in the dashboard, open **Kickoff** in the sidebar, press **Start kickoff**
   in chat and describe your idea after `Kickoff:`; or, in a terminal:

   ```bash
   claude --agent orchestrator   # then type: Kickoff: <your idea>
   ```

Prefer a terminal to the dashboard? `node harness/loop.mjs` runs the loop, and
`node harness/cli.mjs help` lists every board command.

## Dashboard at a glance

| Area | What you do there |
|---|---|
| Top bar | Loop status, Start / Stop loop, Settings |
| Overview / Needs you | Approve designs, add keys, answer questions, review decisions |
| Board | To do, Working, Needs you, Done; Run, Stop, Retry, Approve per card |
| Designs | Every `docs/design/<screen>/` with screenshots; Approve or send feedback |
| Kickoff | Start the kickoff; each step shows what is still missing in your docs and board |
| Chat | Pick agent, runtime and model; past chats; save to `docs/chat-logs/` |

**Board**: one column per status; each card shows what it waits for.

![Board with To do, Working, Needs you and Done columns](docs/images/dashboard-board-light.webp)

**Design review**: screenshots per state and width, the designer's README, Approve or send feedback.

![Design review dialog for the landing page design](docs/images/dashboard-review-light.webp)

**Kickoff**: progress read from the brief, constitution, ADRs, design settings and the board.

![Kickoff page with the step checklist and the orchestrator chat](docs/images/dashboard-kickoff-light.webp)

Screenshots come from a demo project on the mock runtime.

All areas, the usual flow and the command line equivalents:
[docs/references/dashboard-and-cli.md](docs/references/dashboard-and-cli.md).

## Learn more

- [Features](docs/references/features.md) — the full feature list
- [Dashboard and CLI](docs/references/dashboard-and-cli.md) — every area and
  command
- [Skills](docs/references/skills.md) — portable how-tos per role
- [Models and runtimes](docs/references/models-and-runtimes.md) — models per
  agent, first run of a CLI, runtime notes
- [Troubleshooting](docs/references/troubleshooting.md) — symptoms and what to
  do
- [Adapting to a project](docs/references/adapting.md) — layout, adapting,
  first agent prompt
- [AGENTS.md](AGENTS.md) — rules every agent follows
- [ARCHITECTURE.md](ARCHITECTURE.md) — how the harness fits together
- [Multi-agent loop](docs/agent-workflows/multi-agent-loop.md) — how the loop
  dispatches, reviews and retries
- [Quality gates](docs/validation/quality-gates.md) — what the gate checks
- [Landing page](site/index.html) — the same story as a web page
