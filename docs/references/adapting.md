# Adapting to a project

Moved from README.

## Layout

```txt
AGENTS.md / CLAUDE.md        entry point for every agent (CLAUDE.md imports AGENTS.md)
ARCHITECTURE.md, docs/       project knowledge: specs, plans, ADRs, validation rules
agents/<role>.md             role rules, mirrored to .claude/agents/ as Claude Code subagents
.agents/skills/              skills (mirrored to .claude/skills/)
.claude/settings.json        Claude Code permissions (deny edits to .harness/, reads of secrets)
harness.config.json          agent instances, runtimes (claude/codex/mock), loop limits
harness/cli.mjs              board CLI — the only way to change tasks/issues
harness/test/                harness self-tests (node --test, run by the gate)
harness/hooks/               Claude Code hooks (Bash guard for secrets and board files)
.github/workflows/           CI: runs the quality gate on push and PRs (Node 18 and 22)
harness/loop.mjs             dispatch → gate → review → done/retry/pending
harness/server.mjs           local dashboard server (127.0.0.1 only)
harness/dashboard/index.html dashboard UI (served by server.mjs, not opened as a file)
dashboard.sh / dashboard.cmd start the dashboard and open the browser
.harness/                    board state (tasks.json, issues.json) + runtime logs
scripts/agent, scripts/ci,   quality gate, architecture checks, test entrypoints
scripts/test
```

## Adapting to a project

1. Fill `ARCHITECTURE.md`, `docs/PRODUCT_SENSE.md`, `docs/SECURITY.md` for the real project, and the one-line
   description at the top of `AGENTS.md`. Keep `AGENTS.md` under 60 lines (the gate checks it); add a Gotchas
   line each time an agent trips on something.
2. Make `bash scripts/agent/run_quality_gate.sh` meaningful for your stack — the loop trusts it.
3. Add stack-specific boundary checks to `scripts/ci/verify_architecture.sh`.
4. Tune `harness.config.json`: which agents exist, which runtime/model each uses,
   `max_parallel`, `max_attempts` (`use_worktrees` turns on by itself when `max_parallel > 1`).
5. Narrow each role's `tools:` in `agents/*.md` if you want stricter permissions.

## Recommended first agent prompt

For a new project, start with: `Kickoff: <your idea in a few sentences>` to the orchestrator.
To adapt the harness to an existing repo:

```txt
Read ARCHITECTURE.md, docs/validation/quality-gates.md and docs/agent-workflows/multi-agent-loop.md.
Inspect the repository and propose the minimal
project-specific updates needed to adapt this harness. Create them as tasks on the board
with the harness CLI. Do not implement application features yet.
```
