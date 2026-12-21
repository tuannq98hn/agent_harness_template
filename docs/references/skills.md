# Skills

Moved from README.

## Skills

Skills follow the open Agent Skills format (`<name>/SKILL.md` with `name` + `description`), so the same
files work in both runtimes:

- **Edit and add skills in `.agents/skills/`** — Codex reads this folder natively.
- The harness copies them to `.claude/skills/` (Claude Code's folder) when the dashboard or loop starts,
  or with `node harness/cli.mjs skills sync`. Folders you create yourself in `.claude/skills/` are never touched.
- Each role lists its recommended skills in `agents/<role>.md` (`skills:`); they are named in the agent's prompt.

| Skill | Used by | What it enforces |
|---|---|---|
| `systematic-debugging` | implementer, tester | root cause with evidence before any fix |
| `test-driven-development` | implementer, tester | failing test first, red → green → refactor |
| `verification-before-completion` | implementer, tester, reviewer | run checks and quote evidence before "done" |
| `writing-plans` | planner, orchestrator | small ordered tasks with files and checks |
| `project-kickoff` | orchestrator | settle goal, stack, design and needs-from-human before the loop runs |
| `designing-ui` | designer | design every screen first, in the format implementers build from |
| `clarifying-requirements` | planner, orchestrator | find the real goal before planning |
| `reviewing-code` | reviewer | ordered checks, actionable feedback |
| `receiving-review-feedback` | implementer | verify feedback, fix or push back with evidence |
| `bug-repro-report` | tester | `docs/bugs/<ISSUE>.md` anyone can follow |
| `ui-evidence` | tester, implementer | screenshots/logs from web, iOS, Flutter |
| `android-evidence` | (add to roles on Android projects) | adb install/run, screenshots, logcat, process death |
| `codebase-search` | finder, everyone | find code cheaply, answer with paths + lines |
| `writing-skills` | orchestrator, docs-gardener | turn a repeated procedure into a new skill |
| `asking-agents` | orchestrator, anyone | `ask` another agent: when, how, exit codes |

These are written for this harness, following practices popularised by the community skill set
[obra/superpowers](https://github.com/obra/superpowers) and Anthropic's skill guidance; the kickoff also
borrows from [github/spec-kit](https://github.com/github/spec-kit) (constitution, clarify) and
[BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD) (analyst/architect elicitation). Add project-specific
skills (release build, adding a screen in your architecture, seeding test data) with `writing-skills`.
