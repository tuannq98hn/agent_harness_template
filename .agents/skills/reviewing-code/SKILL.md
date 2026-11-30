---
name: reviewing-code
description: Review a submitted change against acceptance criteria and project rules, in a fixed order, with actionable feedback.
---
# Reviewing code

Check in this order; stop at the first blocker but list everything found so far:

1. **Scope** — the diff does what the task asks, nothing unrelated.
2. **Correctness** — acceptance criteria met; edge cases (empty, error, offline/timeout, long input, retries).
3. **Data safety** — no path loses or corrupts data; schema changes have a migration and a test.
4. **Security & privacy** — no secrets or personal data in code/logs; input validated at trust boundaries;
   no new network call, SDK or dependency without an ADR (`docs/SECURITY.md`).
5. **Architecture** — boundaries in `ARCHITECTURE.md` and `docs/validation/architecture-rules.md`.
6. **Tests** — new logic has tests that would fail without the change; a bug fix un-skipped its repro test;
   no test weakened or deleted.
7. **Docs** — spec/plan/ADR/env reference/test matrix updated when behaviour or config changed.

Feedback format: `file:line — problem — what to do`. Separate **blocking** from **nit**.
Re-run the evidence yourself (gate, the named test) rather than trusting the summary.
Stack-specific checks belong in a project skill (e.g. `android-evidence`) or `architecture-rules.md`.
