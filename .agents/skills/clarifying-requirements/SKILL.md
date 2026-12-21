---
name: clarifying-requirements
description: Find the real goal, constraints, and acceptance criteria before planning. Use when a request is vague or could be read several ways.
---
# Clarifying requirements

1. Restate the goal in one sentence: who, what, why.
2. Check what exists: `docs/PRODUCT_SENSE.md`, `docs/product-specs/`, the current code.
3. List only the open questions that change the design. Usual suspects:
   - Data: where it lives, who can see it, what happens to existing data (`docs/SECURITY.md`).
   - Failure: unsaved input, offline/timeout, retries, partial failure.
   - States: empty, loading, error, very long or large content, permissions denied.
   - Destructive actions: undo or confirm?
4. Answer what you can from docs/code with a sensible default and mark it **Assumption**.
5. Only what `docs/DECISION_POLICY.md` escalates goes to the human (`issue add "..." --type question`);
   decide the rest yourself and record it. At project start, use the `project-kickoff` skill instead.
6. Write acceptance criteria as checkable statements before any task is created.
