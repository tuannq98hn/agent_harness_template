---
name: asking-agents
description: Call another agent (any runtime) with node harness/cli.mjs ask and get its answer back; when to ask vs create a task, writing a self-contained request, background asks and exit codes.
---
# Asking another agent

```bash
node harness/cli.mjs agents                                   # who is free / busy / limited
node harness/cli.mjs ask dev-1 "<self-contained request>"     # waits, prints the answer
node harness/cli.mjs ask dev-1 "<request>" --readonly         # investigation only, no edits (enforced)
node harness/cli.mjs ask dev-1 "<request>" --background       # long work: returns an ask id
node harness/cli.mjs ask-result <ASK_ID> --wait 100           # collect it (repeat while exit code is 1)
node harness/cli.mjs ask finder "where is …"                  # cheap read-only code search
```

**Ask** for: a question about the code, a quick investigation, a second opinion from the other runtime,
or a small change you need before you can continue.
**Create a task** for: anything that should pass the gate and review, takes more than a few minutes,
or should be tracked. Unsure → task.

Rules:
- The other agent does not see your conversation. Write the request so it stands alone:
  goal, files, constraints, and what to report back.
- Synchronous asks can take up to `ask.timeout_s` (default 9 min). If your shell tool times out sooner,
  use `--background` and poll with `ask-result`.
- Exit codes: 0 answered · 1 still running · 2 failed · 3 usage limit hit (ask an agent on another runtime) ·
  4 refused (busy, limited, disabled or nesting too deep; the message names free alternatives).
- Agents you ask cannot ask further (depth limit). Never ask two agents to edit the same files at once.
