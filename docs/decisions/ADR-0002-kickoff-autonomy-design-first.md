# ADR-0002: Kickoff, decision policy, human requirements, design first, no code comments

## Status

Accepted (human), 2026-12-21

## Context

The human wants to give goals and ideas, settle every decision once at the start, and then let the
loop run without being asked to choose. Every UI must be designed before it is built (Google Stitch or
the agent's own design), and agents must not write comments in code.

## Decision

1. **Kickoff** skill (`project-kickoff`) run by the orchestrator: brief, constitution, ADRs, design
   direction and tool, requirements, planner tasks. Ideas taken from github/spec-kit (constitution,
   clarify), obra/superpowers (one question at a time with a recommendation) and BMAD-METHOD
   (analyst/architect elicitation). Nothing installed: they are processes, not libraries.
2. **`docs/DECISION_POLICY.md`** replaces "block when unsure": decide, record (ADR `Accepted (agent)`
   + `decision` issue for large choices), continue; escalate only money, security model, legal,
   irreversible, conflicts with human documents, new scope.
3. **Requirements** (`.harness/requirements.json`, `req` CLI, task field `requires`). The loop skips a
   task until its requirements are met; env-based ones are met when the names have values in `.env`
   (names only are read).
4. **Design first**: `designer` role, `designing-ui` skill, `docs/design/<slug>/` contract, task fields
   `design` and `human_approval` (+ `awaiting_approval`, `approved`), config `design.provider|approval|ui_paths`.
   A UI change without a design is redirected to a designer task by the loop.
5. **No comments**: PreToolUse hook for Edit/Write/MultiEdit (Claude Code) and a gate check on the diff
   (all runtimes); config `comments.block|ignore`.

## Alternatives Considered

1. Driving the Stitch web app through Chrome MCP: needs an open, logged-in browser, breaks when the UI
   changes, cannot run in scheduled unattended loops. Kept only for interactive sessions; the designer
   uses Stitch's MCP endpoint (`https://stitch.googleapis.com/mcp`) and falls back to agent-html.
2. Installing spec-kit or BMAD-METHOD wholesale: duplicates the planner/spec/ADR flow already here and
   costs many tokens per spec. Borrowed their ideas instead.
3. Prompt-only "no comments" rule: agents still write them now and then. A hook plus a gate check is
   enforceable; Codex has no edit hook, so the gate is the guarantee.

## Consequences

### Positive

- The loop stops only for what truly needs the human; missing keys no longer stall unrelated work.
- Every UI has a reviewable design; key screens are approved by the human.

### Negative

- The comment detector is line-based (no parser): multi-line strings and Python docstrings are not
  inspected, and an unusual line can be a false positive (turn off with `comments.block: false`).
- Stitch is a Google Labs product; its MCP tools may change. The designer falls back to agent-html.
- Agent-made decisions can be wrong; the human reviews `decision` issues afterwards.

### Follow-up

- Verify the exact Stitch MCP registration steps (auth header) on the first project that uses it and
  update `docs/design/README.md`.
