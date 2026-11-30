---
name: bug-repro-report
description: Reproduce a reported bug and write docs/bugs/<ISSUE>.md so anyone can see it happen, with environment, steps, evidence, and a skipped failing test. Use for every "Reproduce I-…" task.
---
# Bug repro report

1. **Read** `node harness/cli.mjs issue show <I-ID>`, the related task/spec, and recent changes
   (`git log --oneline -15 -- <area>`).
2. `cp docs/bugs/_template.md docs/bugs/<I-ID>.md`; fill it as you go, not at the end.
3. **Reproduce** with the smallest setup, in this order of preference: an automated test
   (unit → component → integration), then a script/command (curl, CLI, `npm run …`), then exact manual
   steps on a device/simulator/browser only when the first two are impossible.
4. **Record** in the report:
   - environment: OS/platform, device/emulator/browser + version, commit (`git rev-parse --short HEAD`),
     build type, flags/config, fake test data or account used (never real secrets);
   - numbered steps a stranger can follow, with exact commands or clicks/taps;
   - expected vs actual + evidence: trimmed stack trace or log lines, screenshot path (`ui-evidence`);
   - frequency (always / N of M) and what does **not** trigger it;
   - suspected area `file:line`, marked as a guess.
5. **Failing test** that captures it, skipped with the issue id so the gate stays green until the fix:
   `it.skip('I-012: …')` · `@pytest.mark.skip(reason="I-012 …")` · `@Disabled("I-012 …")` ·
   `test('…', …, skip: 'I-012 …')` · `try XCTSkipIf(true, "I-012 …")`.
   Put its path in the report; no test possible → say why.
6. **Register**: `node harness/cli.mjs issue repro <I-ID> --file docs/bugs/<I-ID>.md --test <path|none>`;
   add a row to `docs/bugs/README.md`.
7. **Submit**: `task submit <T-ID> --summary "Reproduced I-…: <one line>. Report docs/bugs/<I-ID>.md, test <path>"`.

**Cannot reproduce?** Don't guess a fix. Write what you tried (environments, steps, runs) in the report,
set `Reproduced: no`, run `issue repro <I-ID> --file … --not-reproduced`, then
`task block <T-ID> --reason "Cannot reproduce I-…: need <device, account, logs, steps>"`.

Never change production code in a Reproduce task. Never put real user data or secrets in the report.
