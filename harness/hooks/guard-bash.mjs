#!/usr/bin/env node
// Claude Code PreToolUse hook for Bash (wired in .claude/settings.json).
// Blocks the two things permission rules can't see inside a shell command:
//   1. reading secret files (.env*, secrets/, keys) — .env.example and friends stay allowed
//   2. hand-writing board state (.harness/*.json) — agents must use node harness/cli.mjs
// Exit 2 = block (stderr goes back to the agent). Anything unexpected = allow, so a bug here never bricks a session.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const B = String.raw`(?:^|[\s"'=<>|;&(:/])`; // start of a path token
const E = String.raw`(?=$|[\s"'|;&)<>])`;     // end of a path token
const SECRET = new RegExp(
  `${B}(?:\\.env(?!\\.(?:example|sample|template|dist)${E})(?:\\.[\\w-]+)?${E}` +
  `|secrets/|[\\w.-]+\\.(?:pem|p12|keystore|jks)${E})`,
);
const BOARD = String.raw`\.harness/[\w.-]+\.json`;
const BOARD_WRITE = new RegExp(
  String.raw`>>?\s*["']?[^\s"'&]*${BOARD}` +                                      // redirect into it
  String.raw`|\b(?:tee|mv|cp|rm|truncate|writeFile\w*)\b[^|;&]*${BOARD}` +          // tools that write
  String.raw`|\b(?:sed|perl)\s+(?:-\w*\s+)*-\w*i\w*\b[^|;&]*${BOARD}`,              // in-place edit
);

// Prose is not a command: drop heredoc bodies and quoted strings that contain whitespace
// (commit messages, echo'd docs). Quoted paths like ".env" have no spaces and are kept.
// ponytail: heuristic guardrail against accidents, not a sandbox; the gate still validates board JSON.
const stripProse = (s) => s
  .replace(/<<-?\s*(['"]?)(\w+)\1[^\n]*\n[\s\S]*?\n\s*\2(?=\s|$)/g, '')
  // One left-to-right pass so quotes pair up correctly ("---" stays a token, it never pairs with the next quote).
  .replace(/"(?:[^"\\]|\\.)*"|'[^']*'/g, (q) => (/\s/.test(q) ? '""' : q));

export function check(command) {
  const cmd = stripProse(String(command || ''));
  if (SECRET.test(cmd)) return 'Blocked: this command touches a secret file (.env, secrets/, keys). Use .env.example or ask the human for the value you need.';
  if (BOARD_WRITE.test(cmd)) return 'Blocked: board state in .harness/*.json changes only through node harness/cli.mjs (run "node harness/cli.mjs help").';
  return null;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  let reason = null;
  try { reason = check(JSON.parse(fs.readFileSync(0, 'utf8'))?.tool_input?.command); } catch { /* fail open */ }
  if (reason) { process.stderr.write(`${reason}\n`); process.exit(2); }
}
