# Features

Moved from README.

- **Kickoff, then autonomy** — the orchestrator runs a kickoff chat with you (`project-kickoff` skill):
  goal, scope, business rules, stack (ADRs), design direction and design tool, and everything only you
  can provide (keys, accounts). After that agents decide by `docs/DECISION_POLICY.md` and only stop for
  money, security, legal or irreversible choices.
- **Needs from you** — `req add` lists keys/accounts/assets; only the tasks that need the real thing wait
  (the loop picks them up once the env names have values in `.env`), everything else runs on mocks.
- **Design first** — a `designer` role designs every screen before it is built (agent HTML mockups,
  Google Stitch or Figma via MCP), into `docs/design/`; key screens wait for your **Approve**. A UI change
  without a design is sent to the designer automatically.
- **No comments in product code** — a Claude Code hook and the quality gate block new comments
  (tool directives allowed), for every runtime.
- **Multiple agents with roles** — orchestrator (manager), planner, designer, implementers, tester,
  reviewer, docs gardener. Rules per role in `agents/`. Only the planner and orchestrator create or
  cancel tasks; the CLI lets every other agent change only its own task.
- **A work loop** — tasks are dispatched, verified by the quality gate and a reviewer agent,
  retried with feedback, or parked as `pending` for you.
- **A local dashboard** — live agent activity, task and issue boards
  (todo / in-progress / done / pending), activity log, and chat with any agent. Fonts are bundled, so it
  works offline and sends no third-party requests. The kickoff page shows what is still missing.
- **Per-agent runtime** — pick Claude Code or Codex (and a model) for each agent from the dashboard.
- **Usage-limit handling** — a limit pauses the agents on that runtime and requeues their tasks
  without using an attempt. Choose what happens next: wait and continue automatically when the limit
  resets (default), switch to the other runtime and back, or stop. **All agents on** switches every
  agent between Claude Code and Codex in one click.
- **Run / Stop / Retry** for a single task or issue, next to Start/Stop for the whole loop.
- **Bug flow** — every bug is first reproduced by the tester into `docs/bugs/<ISSUE>.md` (steps,
  environment, evidence, skipped failing test), then fixed by an implementer who starts from that report.
- **Time control** — stop the loop after N minutes, run it on a daily schedule (e.g. 22:00–06:00
  on weekdays), and stop silent or overlong agent turns.
- **Skills** — 15 portable, stack-neutral how-tos (TDD, systematic debugging, verification before completion,
  writing plans, code review, repro reports, UI evidence, code search, …) in `.agents/skills/`,
  mirrored to `.claude/skills/`, recommended per role.
- **Model per agent** — pick Opus / Sonnet / Haiku (or any model id) for each agent, a whole role,
  or a single chat, from the dashboard.
- **finder** — a read-only search agent on a mid-size model; others `ask finder "where is …"` and
  get paths + line ranges instead of spending big-model tokens on searching.
- **Agent-to-agent asks across runtimes** — an orchestrator on Claude Code can call a Codex agent
  (or the reverse) and get the answer back in the same turn: `node harness/cli.mjs ask dev-1 "..."`.

Works with Claude Code, Codex CLI, or any CLI agent you configure. Zero npm dependencies;
needs Node.js 18+.
