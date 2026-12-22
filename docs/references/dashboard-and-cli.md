# Dashboard and CLI

Moved from README.

Dashboard at a glance:

| Area | What you do there |
|---|---|
| Top bar | Loop status, Start / Stop loop, Settings (runtimes, parallel agents, attempts, design tool, schedule) |
| Overview | **Needs you**: approve designs, keys to put in `.env`, questions to answer, agent decisions to review, runtime limits. Then progress, who is working, recent activity |
| Board / Issues | To do, Working, Needs you, Done; Run, Stop, Retry, Approve on each card; drag between columns |
| Designs | Every `docs/design/<screen>/` with its screenshots; Review opens states and widths, Approve or send feedback |
| Decisions | Choices agents made on their own; Looks good, or open and add a note |
| Agents | Runtime and model per agent, **All agents on**, live log |
| Kickoff | Start a new project with the orchestrator; each step shows what is still missing (placeholders or TBD in the brief and constitution, accepted ADRs, design UI paths, planner tasks) |
| Chat (right) | Pick agent, runtime and model; past chats; Save to `docs/chat-logs/`; shows the same chat's terminal command |

From then on, the usual flow is: chat with `orchestrator` ("kickoff: I want …"), in the dashboard
or in a terminal → it settles every decision with you and creates the tasks → put the keys it lists
in `.env` → press **Start loop** (or `node harness/loop.mjs`) → approve key designs and review
`decision` issues when you have time.

Chat from a terminal instead of the dashboard (same agents, same board):

```bash
claude --agent orchestrator                 # Claude Code, then type: Kickoff: <your idea>
codex "Act as agents/orchestrator.md. Kickoff: <your idea>"   # Codex
node harness/cli.mjs req list               # what only you can provide
node harness/cli.mjs task approve T-012     # approve a design / task waiting for you
node harness/cli.mjs design set --provider stitch
```

Command line equivalents:

```bash
node harness/cli.mjs help        # board commands (used by agents too)
node harness/loop.mjs            # run the loop in a terminal
node harness/loop.mjs --once     # dispatch one round only
touch .harness/STOP              # ask a running loop to stop
```
