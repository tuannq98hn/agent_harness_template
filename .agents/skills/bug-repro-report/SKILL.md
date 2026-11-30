---
name: bug-repro-report
description: Write docs/bugs/<ISSUE>.md so anyone can reproduce the bug, with environment, steps, evidence, and a skipped failing test. Use for every "Reproduce I-…" task.
---
# Bug repro report

1. `cp docs/bugs/_template.md docs/bugs/<I-ID>.md`; fill it as you go, not at the end.
2. Environment: OS/platform, device/emulator/browser + version, commit (`git rev-parse --short HEAD`),
   build type, flags/config, fake test data used.
3. Steps: numbered, exact commands or clicks/taps. The smallest set that triggers it.
4. Expected vs actual + evidence: trimmed stack trace or log lines, screenshot path (`ui-evidence`).
5. Frequency (always / N of M) and what does **not** trigger it.
6. Suspected area `file:line`, marked as a guess.
7. A failing test that captures it, skipped with the issue id so the gate stays green until the fix
   (`it.skip('I-012: …')`, `@pytest.mark.skip(reason="I-012 …")`, `@Disabled("I-012 …")`,
   `skip: 'I-012 …'`). Put its path in the report; no test possible → say why.
8. Register: `node harness/cli.mjs issue repro <I-ID> --file docs/bugs/<I-ID>.md --test <path|none>`;
   add a row to `docs/bugs/README.md`.

Never put real user data or secrets in the report. Use fake data.
