// Which files did *this* task change? The loop snapshots dirty files before the agent runs and
// compares after, so the reviewer sees the task's own changes, not the human's edits, another
// task's work in a shared tree, or files the harness itself writes.
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

// Written by the harness or the dashboard, never part of a task's change.
const HARNESS_OWNED = [/^\.harness\//, /^harness\.config\.json$/, /^docs\/chat-logs\//, /^\.claude\/(skills|agents)\//];

const hash = (file) => {
  try { return crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex'); } catch { return 'deleted'; }
};

// path -> content hash for every modified/added/deleted/untracked file. null outside a git repo.
export function snapshot(cwd) {
  let out;
  try { out = execFileSync('git', ['status', '--porcelain=v1', '-z', '-uall'], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); }
  catch { return null; }
  const files = new Map();
  const parts = out.split('\0');
  for (let i = 0; i < parts.length; i++) {
    const entry = parts[i];
    if (!entry) continue;
    const status = entry.slice(0, 2);
    const file = entry.slice(3);
    if (status[0] === 'R' || status[0] === 'C') i++; // rename/copy: next part is the old path
    if (HARNESS_OWNED.some((re) => re.test(file))) continue;
    files.set(file, hash(path.join(cwd, file)));
  }
  return files;
}

// Files that are new, changed or reverted since `before`. null when either snapshot is unavailable.
export function changedSince(before, after) {
  if (!before || !after) return null;
  const changed = [];
  for (const [file, h] of after) if (before.get(file) !== h) changed.push(file);
  for (const file of before.keys()) if (!after.has(file)) changed.push(file); // dirty before, clean now
  return changed.sort();
}
