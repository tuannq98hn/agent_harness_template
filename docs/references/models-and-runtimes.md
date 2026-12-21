# Models and runtimes

Moved from README.

## Models

Click an agent → **Model**: choose from the runtime's list (`runtimes.<name>.models` in
`harness.config.json`) or **Custom…** for any id the CLI accepts. **Use for all <role> agents** applies it
to the whole role. The chat panel has its own Model picker per conversation.

Suggested starting point: orchestrator, planner, reviewer → strongest model; implementers → strong or
balanced; tester → balanced; finder, docs → smaller/cheaper. Smaller models on routine roles also make
usage limits arrive later. Codex lists only "Default" — type the model names your Codex version supports.

## First run of Claude Code / Codex in a project

Each CLI asks once per folder whether you trust it (and to log in). The harness runs them
without a terminal, so they can't ask. Before using a runtime in a new project:

```bash
cd my_project
claude      # accept the trust prompt, /login if needed, then exit
codex       # trust the folder, log in if needed, then exit
```

If you forget, the dashboard shows "**Codex cannot run in this project yet**" with these steps.
Agents on that runtime pause, their tasks go back to Todo **without using an attempt**, and
after you fix it you press **Test again** (or Settings → Test). A CLI that prints nothing for
`loop.idle_timeout_s` seconds (default 300) is stopped, so a hidden prompt can never hang the board.

## Runtime notes

- **Claude Code**: runs `claude -p ... --output-format stream-json` with `--permission-mode
  acceptEdits` and the role's `--allowedTools`. Chat keeps context via `--resume`.
- **Permissions** (`.claude/settings.json`, Claude Code only): denies `Edit` on `.harness/**` and `Read` on `.env`,
  `.env.local`, `.env.production`, `secrets/**`; allows the board CLI, the gate and read-only git without a prompt.
  Deny rules hold in the loop and in your own sessions. A `PreToolUse` hook (`harness/hooks/guard-bash.mjs`)
  covers what they can't see inside shell commands: reading secret files and writing `.harness/*.json`.
  It is a guardrail against accidents, not a sandbox, and it does not cover Codex (see Codex rules below),
  so the gate still checks board JSON and tracked secret files. Put personal overrides in `.claude/settings.local.json`.
- **No push from the loop**: agents the harness runs get `--disallowedTools "Bash(git push:*)"` (Claude) and a
  forbid rule (Codex) so branches wait for you; your own interactive sessions can still push.
- **Codex rules** (`.codex/rules/harness.rules`, execpolicy): forbid `git push` and `cat .env*`, allow the board CLI
  and the gate. Check a command with `codex execpolicy check --rules "$PWD/.codex/rules/harness.rules" git push`.
  Codex loads project rules only for a trusted project; if yours ignores them, copy the file to `~/.codex/rules/`.
- **Codex**: runs `codex exec --json --sandbox workspace-write` (`--sandbox read-only` for `ask --readonly`).
  Codex 0.16x removed `--full-auto`; older templates must update `runtimes.codex.args`. Chat context is replayed from history.
  Check the flags against your installed Codex version.
- **Asks from Codex to Claude**: Codex's sandbox may block network access for commands it runs.
  If `ask` from a Codex agent fails with a connection error, allow network access in Codex's
  sandbox settings for this project (or let a Claude Code agent be the orchestrator).
- Agents run unattended with shell access in this repo. Keep secrets out of the working
  tree, keep `max_iterations` modest, and review diffs before merging.
