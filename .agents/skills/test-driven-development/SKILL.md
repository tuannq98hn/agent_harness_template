---
name: test-driven-development
description: Write a failing test first, then the minimum code to pass, then refactor. Use for new logic and bug fixes.
---
# Test-driven development

1. **Red.** Write one test for the next behaviour. Run only that test and see it fail for the right reason.
2. **Green.** Write the least code that passes. No extra features.
3. **Refactor.** Clean names/duplication with tests green. Re-run.
4. Repeat per behaviour: success, empty, error, edge.

Run tests through the project entrypoints so CI and the gate agree:
`bash scripts/test/run_unit_tests.sh` (fast, in the gate), `run_integration_tests.sh`, `run_ui_tests.sh`
(may need a device/browser). Narrow to one file with the stack's runner while iterating
(`npx vitest run path`, `uv run pytest path::test`, `flutter test path`, `./gradlew test --tests '…'`).

Tips: in-memory fakes of your own interfaces over mocks; name tests by behaviour
("rejects an empty email", not "test1"); prefer unit level, go up only when the bug lives in the wiring.
Skip TDD only for pure layout/config changes — then use `ui-evidence` or a manual check you write down.
