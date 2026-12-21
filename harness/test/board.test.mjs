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

test('requirements: tasks wait until env names have values or the human marks them', () => {
  const r = S.addReq({ title: 'Stripe key', env: ['STRIPE_SECRET_KEY'] });
  const acct = S.addReq({ title: 'App Store account', kind: 'account' });
  const live = S.addTask({ title: 'Verify payments live', requires: [r.id] });
  const store = S.addTask({ title: 'Publish', requires: [acct.id] });
  const after = S.addTask({ title: 'After publish', depends_on: [store.id] });
  let b = S.boardBlockers();
  assert.ok(!b.ready.includes(live.id) && !b.ready.includes(store.id));
  assert.deepEqual(b.roots.find((x) => x.id === acct.id).waiting.sort(), [store.id, after.id].sort());
  assert.equal(b.roots.find((x) => x.id === r.id).status, 'needs-you');
  fs.writeFileSync(path.join(root, '.env'), 'STRIPE_SECRET_KEY=""\n');
  assert.ok(S.reqBlockedTasks().has(live.id), 'an empty value does not count');
  fs.writeFileSync(path.join(root, '.env'), 'export STRIPE_SECRET_KEY="sk_test_x"\n');
  assert.ok(!S.reqBlockedTasks().has(live.id));
  S.updateReq(acct.id, { status: 'waived' }, 'human', 'mock it');
  b = S.boardBlockers();
  assert.ok(b.ready.includes(live.id) && b.ready.includes(store.id));
});

test('approveTask only accepts tasks waiting for approval; retry carries the human feedback', () => {
  const t = S.addTask({ title: 'Design: home', role: 'designer', human_approval: true });
  assert.throws(() => S.approveTask(t.id), /not waiting/);
  S.updateTask(t.id, { status: 'pending', awaiting_approval: true });
  const back = S.retryTask(t.id, 'human', 'bigger header');
  assert.match(back.last_feedback, /bigger header/);
  assert.equal(back.awaiting_approval, false);
  S.updateTask(t.id, { status: 'pending', awaiting_approval: true });
  assert.equal(S.approveTask(t.id).status, 'done');
});
