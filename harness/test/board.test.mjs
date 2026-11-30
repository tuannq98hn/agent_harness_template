// Board logic against a throwaway HARNESS_ROOT, never the real .harness/.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-board-'));
fs.copyFileSync(path.join(repo, 'harness.config.json'), path.join(root, 'harness.config.json'));
process.env.HARNESS_ROOT = root;
const S = await import('../lib/store.mjs');
S.ensureState();
test.after(() => fs.rmSync(root, { recursive: true, force: true }));

test('boardBlockers finds the pending root behind a dependency chain', () => {
  const a = S.addTask({ title: 'A' });
  const b = S.addTask({ title: 'B', depends_on: [a.id] });
  const c = S.addTask({ title: 'C', depends_on: [b.id] });
  const free = S.addTask({ title: 'free' });
  S.updateTask(a.id, { status: 'pending', pending_reason: 'need answer' });
  const r = S.boardBlockers();
  assert.deepEqual(r.ready, [free.id]);
  assert.equal(r.roots[0].id, a.id);
  assert.deepEqual(r.roots[0].waiting.sort(), [b.id, c.id]);
});

test('boardBlockers reports missing dependencies', () => {
  S.addTask({ title: 'orphan', depends_on: ['T-999'] });
  assert.ok(S.boardBlockers().roots.some((x) => x.id === 'missing:T-999' && x.status === 'missing'));
});

test('retryTask resets attempts and closes blocker issues', () => {
  const t = S.addTask({ title: 'R' });
  S.updateTask(t.id, { status: 'pending', attempts: 3, pending_reason: 'q' });
  const i = S.addIssue({ title: 'q', type: 'blocker', task: t.id });
  const after = S.retryTask(t.id);
  assert.equal(after.status, 'todo');
  assert.equal(after.attempts, 0);
  assert.equal(S.getIssues().find((x) => x.id === i.id).status, 'done');
  S.updateTask(t.id, { status: 'done' });
  assert.throws(() => S.retryTask(t.id), /already done/);
});

test('createBugTasks makes reproduce → fix, and is idempotent', () => {
  const i = S.addIssue({ title: 'crash', type: 'bug', severity: 'high' });
  const { repro, fix } = S.createBugTasks(i.id);
  assert.equal(repro.role, 'tester');
  assert.deepEqual(fix.depends_on, [repro.id]);
  assert.equal(S.createBugTasks(i.id).fix.id, fix.id, 'second call reuses the open fix task');
  const j = S.addIssue({ title: 'typo', type: 'bug' });
  const quick = S.createBugTasks(j.id, { repro: false });
  assert.equal(quick.repro, null);
  assert.deepEqual(quick.fix.depends_on, []);
});

test('worktreesOn: explicit wins, unset follows max_parallel', () => {
  assert.equal(S.worktreesOn({ max_parallel: 1 }), false);
  assert.equal(S.worktreesOn({ max_parallel: 2 }), true);
  assert.equal(S.worktreesOn({ max_parallel: 3, use_worktrees: false }), false);
  assert.equal(S.worktreesOn({ max_parallel: 1, use_worktrees: true }), true);
});
