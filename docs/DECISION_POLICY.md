# Decision policy

Agents decide; the human reviews afterwards. The loop must not stop for a choice an agent can make.
The kickoff (`project-kickoff` skill) settles the big choices; this file covers everything after.

## Decide yourself (default)

1. **Look it up**: `docs/CONSTITUTION.md`, `docs/PROJECT_BRIEF.md`, `docs/DESIGN.md`, the ADRs, the spec
   and plan. If they answer it, follow them.
2. **Research briefly**: official docs for the current version (WebSearch/WebFetch), how the codebase
   already does it. Keep it short: a few searches, not an essay.
3. **Compare 2–3 options** in the constitution's trade-off order, then: fits the existing stack and
   docs, simplest, easiest to undo, cheapest.
4. **Pick one.** Prefer the conventional and reversible option.
5. **Record it**:
   - Small and local (naming, a helper, a UI detail the design leaves open): a task note
     `DECISION: X over Y because Z`.
   - Large (anything in the "When to create an ADR" list of `docs/decisions/adr-index.md`): an ADR with
     status `Accepted (agent)`, and
     `node harness/cli.mjs issue add "Decided: <X>" --type decision --desc "ADR-xxxx; why; how to undo"`.
6. **Continue** the task.

## Escalate (`task block`) only for

- **Money**: a new paid service or plan, anything that spends money, prices users pay.
- **Security and privacy model**: auth model changes, handling real personal data, data leaving the region.
- **Legal**: licences that conflict with the project (e.g. GPL in a closed app), store policy, terms.
- **Irreversible**: dropping or migrating data destructively, deleting user data, breaking a released
  public API, deploying or publishing to production.
- **Conflict with the human's documents**: against the constitution or brief, or two of them disagree.
- **New scope**: a feature not in the brief or spec → `issue add`, not a drive-by change.

Not a reason to block:

- A missing key, account or asset → `node harness/cli.mjs req add … --task <T-ID>`, build against a
  mock and the env var names, submit. Only the work that truly needs the real thing waits for it.
- A design detail the design leaves open → follow `docs/DESIGN.md` tokens and existing screens, note it.
- A library choice inside the agreed stack → decide and note it.

## The human reviews later

Dashboard → Issues of type `decision` are the inbox. Agree → mark it done. Disagree → add a note and
press **Run fix**: an agent changes the decision, writes a superseding ADR and updates the code.

## Project additions (set at kickoff)

- <extra escalation rules or exceptions the human asked for>
