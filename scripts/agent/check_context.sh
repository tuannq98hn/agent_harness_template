#!/usr/bin/env bash
set -Eeuo pipefail

# Validate the agent context: required files exist, AGENTS.md stays small,
# and every skill a role recommends actually exists.

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

# AGENTS.md is loaded into every agent turn. Keep it a map, not a handbook.
AGENTS_MAX_LINES="${AGENTS_MAX_LINES:-60}"

required_files=(
  "AGENTS.md"
  "ARCHITECTURE.md"
  "docs/SECURITY.md"
  "docs/validation/quality-gates.md"
  "docs/agent-workflows/multi-agent-loop.md"
  "harness.config.json"
  "agents/orchestrator.md"
  "agents/implementer.md"
  "agents/reviewer.md"
)

failed=0
for file in "${required_files[@]}"; do
  if [[ ! -f "$file" ]]; then
    echo "[context][missing] $file" >&2
    failed=1
  fi
done

if [[ -f AGENTS.md ]]; then
  lines=$(wc -l < AGENTS.md | tr -d ' ')
  if (( lines > AGENTS_MAX_LINES )); then
    echo "[context][too-long] AGENTS.md has $lines lines (max $AGENTS_MAX_LINES). Move detail into skills or linked docs." >&2
    failed=1
  else
    echo "[context][ok] AGENTS.md $lines/$AGENTS_MAX_LINES lines"
  fi
fi

# Every skill named in a role's `skills:` line must exist in .agents/skills/.
for role in agents/*.md; do
  [[ "$role" == agents/README.md ]] && continue
  skills_line=$(sed -n '/^---$/,/^---$/{s/^skills:[[:space:]]*//p;}' "$role")
  IFS=',' read -ra skills <<< "$skills_line"
  for s in "${skills[@]}"; do
    s="${s//[[:space:]]/}"
    [[ -z "$s" ]] && continue
    if [[ ! -f ".agents/skills/$s/SKILL.md" ]]; then
      echo "[context][missing-skill] $role recommends '$s' but .agents/skills/$s/SKILL.md does not exist" >&2
      failed=1
    fi
  done
done

if [[ "$failed" -ne 0 ]]; then
  echo "[context] FAILED" >&2
  exit 1
fi
echo "[context] OK"
