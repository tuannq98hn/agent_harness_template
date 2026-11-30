---
name: codebase-search
description: Find code cheaply and answer with paths and line ranges. Use before reading files broadly, or ask the finder agent.
---
# Codebase search

- Many-file questions → `node harness/cli.mjs ask finder "where is …"`. One quick lookup → grep yourself.
- Orient first: `ARCHITECTURE.md` (layers), `git ls-files | head -100`, the manifest
  (`package.json`, `pyproject.toml`, `pubspec.yaml`, `build.gradle*`, `go.mod`, `Cargo.toml`).
- Search the exact symbol, then its callers: `grep -rn "class OrderService" src/`, then `grep -rn "OrderService" src/`.
- Recent changes in an area: `git log --oneline -15 -- <path>`.
- Skip generated and vendor dirs: `node_modules/`, `build/`, `dist/`, `.dart_tool/`, `Pods/`, `.gradle/`, `.harness/`.
- Answer with `path:line-range — what it is`, not file dumps.
