// End-to-end: the real loop.mjs, the mock runtime, a throwaway git repo. No tokens, no real board.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const tmps = [];
test.after(() => { for (const d of tmps) fs.rmSync(d, { recursive: true, force: true }); });

function project(loop = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-loop-'));
  tmps.push(dir);
  for (const p of ['harness', 'agents', '.agents', 'AGENTS.md', 'harness.config.json']) {
    fs.cpSync(path.join(repo, p), path.join(dir, p), { recursive: true, filter: (s) => !s.includes(`${path.sep}test${path.sep}`) });
  }
  const cfgFile = path.join(dir, 'harness.config.json');
  const cfg = JSON.parse(fs.readFileSync(cfgFile, 'utf8'));
  cfg.default_runtime = 'mock';
  for (const a of cfg.agents) delete a.runtime;
  Object.assign(cfg.loop, { max_attempts: 2, poll_ms: 50, review: true, gate_command: 'true', ...loop });
  cfg.limits = { ...cfg.limits, on_limit: 'stop' };
  cfg.schedule = { ...cfg.schedule, enabled: false };
  fs.writeFileSync(cfgFile, JSON.stringify(cfg, null, 2));
  const git = (...a) => execFileSync('git', a, { cwd: dir, stdio: 'ignore' });
  git('init', '-q');
  git('-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-q', '--allow-empty', '-m', 'init');
  return dir;
}

const { HARNESS_AGENT, ...humanEnv } = process.env;
const cli = (dir, ...args) => execFileSync('node', [path.join(dir, 'harness/cli.mjs'), ...args], {
  cwd: dir, encoding: 'utf8', env: { ...humanEnv, HARNESS_ROOT: dir },
});
function run(dir, id, env = {}) {
  const r = spawnSync('node', [path.join(dir, 'harness/loop.mjs'), '--task', id], {
    cwd: dir, encoding: 'utf8', timeout: 60000,
    env: { ...humanEnv, HARNESS_ROOT: dir, MOCK_DELAY_MS: '5', ...env },
  });
  assert.notEqual(r.signal, 'SIGTERM', `loop timed out:\n${r.stdout}\n${r.stderr}`);
  return JSON.parse(fs.readFileSync(path.join(dir, '.harness/tasks.json'), 'utf8')).tasks.find((t) => t.id === id);
}
const reviewerPrompt = (dir) => {
  const f = fs.readdirSync(path.join(dir, '.harness/runs')).find((x) => x.endsWith('_reviewer.prompt.md'));
  return f ? fs.readFileSync(path.join(dir, '.harness/runs', f), 'utf8') : '';
};

test('happy path: done, and the reviewer sees only the files this task changed', () => {
  const dir = project();
  fs.writeFileSync(path.join(dir, 'human-wip.txt'), 'dirty before the task\n');
  cli(dir, 'task', 'add', 'Change src', '--accept', 'src.txt written');
  const t = run(dir, 'T-001', { MOCK_WRITE: 'src.txt' });
  assert.equal(t.status, 'done');
  assert.equal(t.baseline, undefined, 'baseline cleared when done');
  assert.ok(t.notes.some((n) => n.text === 'Files changed: src.txt'), JSON.stringify(t.notes.map((n) => n.text)));
  const block = reviewerPrompt(dir).match(/Files this task changed[^\n]*\n((?:- .*\n)+)/);
  assert.ok(block, 'review prompt lists the changed files');
  assert.equal(block[1], '- src.txt\n', 'only the task\'s own file: not human-wip.txt, harness.config.json or .harness/');
});

test('gate failure retries, then parks the task as pending with a blocker issue', () => {
  const dir = project({ gate_command: 'echo boom >&2; exit 1' });
  cli(dir, 'task', 'add', 'Will fail the gate');
  const t = run(dir, 'T-001');
  assert.equal(t.status, 'pending');
  assert.equal(t.attempts, 2);
  assert.match(t.last_feedback, /Quality gate failed[\s\S]*boom/);
  assert.ok(fs.readFileSync(path.join(dir, '.harness/issues.json'), 'utf8').includes('T-001 failed 2 attempts'));
});

test('reviewer rejection feeds back into the next attempt', () => {
  const dir = project();
  cli(dir, 'task', 'add', 'mock-reject this one');
  const t = run(dir, 'T-001');
  assert.equal(t.status, 'pending');
  assert.equal(t.attempts, 2);
  assert.match(t.last_feedback, /Reviewer rejected: .*mock-reject requested/);
});

test('an agent that blocks goes to pending with its question, no retry', () => {
  const dir = project();
  cli(dir, 'task', 'add', 'needs-human decision');
  const t = run(dir, 'T-001');
  assert.equal(t.status, 'pending');
  assert.equal(t.attempts, 1);
  assert.match(t.pending_reason, /which API version/);
});

test('a usage limit requeues the task without using an attempt', () => {
  const dir = project();
  fs.mkdirSync(path.join(dir, '.harness'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.harness/MOCK_LIMIT_mock'), 'You have hit your usage limit. Try again in 2h.');
  cli(dir, 'task', 'add', 'Hits the limit');
  const t = run(dir, 'T-001');
  assert.equal(t.status, 'todo');
  assert.equal(t.attempts, 0);
  assert.ok(fs.existsSync(path.join(dir, '.harness/limits.json')));
  assert.match(fs.readFileSync(path.join(dir, '.harness/limits.json'), 'utf8'), /mock/);
});

test('human approval: review passes, task waits for the human, approve makes it done', () => {
  const dir = project();
  cli(dir, 'task', 'add', 'Design: home', '--role', 'designer', '--design', 'docs/design/home/', '--human-approval');
  let t = run(dir, 'T-001', { MOCK_WRITE: 'home.html' });
  assert.equal(t.status, 'pending');
  assert.equal(t.awaiting_approval, true);
  cli(dir, 'task', 'approve', 'T-001');
  t = JSON.parse(fs.readFileSync(path.join(dir, '.harness/tasks.json'), 'utf8')).tasks[0];
  assert.equal(t.status, 'done');
});

test('design first: a UI change without a design sends the task to a designer', () => {
  const dir = project();
  cli(dir, 'design', 'set', '--ui-paths', '*.tsx');
  cli(dir, 'task', 'add', 'Add home screen', '--accept', 'home renders');
  const t = run(dir, 'T-001', { MOCK_WRITE: 'home.tsx' });
  const all = JSON.parse(fs.readFileSync(path.join(dir, '.harness/tasks.json'), 'utf8')).tasks;
  const d = all.find((x) => x.role === 'designer');
  assert.ok(d, 'designer task created');
  assert.equal(d.design, 'docs/design/add-home-screen/');
  assert.deepEqual(t.depends_on, [d.id]);
  assert.equal(t.design, d.design);
  assert.equal(t.attempts, 0, 'the redirect does not use an attempt');
});

test('a copied harness ignores HARNESS_ROOT pointing at another project', () => {
  const real = project();
  const copy = project();
  cli(real, 'task', 'list');
  execFileSync('node', [path.join(copy, 'harness/cli.mjs'), 'task', 'add', 'Demo seed'], { cwd: copy, env: { ...humanEnv, HARNESS_ROOT: real } });
  const titles = (dir) => JSON.parse(fs.readFileSync(path.join(dir, '.harness/tasks.json'), 'utf8')).tasks.map((t) => t.title);
  assert.deepEqual(titles(real), []);
  assert.deepEqual(titles(copy), ['Demo seed']);
});

test('task cancel closes a task with a reason; req done --value reaches the prompt and refuses secrets', () => {
  const dir = project();
  cli(dir, 'task', 'add', 'Junk');
  assert.match(cli(dir, 'task', 'cancel', 'T-001', '--reason', 'made by mistake'), /cancelled/);
  const t = JSON.parse(fs.readFileSync(path.join(dir, '.harness/tasks.json'), 'utf8')).tasks[0];
  assert.equal(t.status, 'done'); assert.equal(t.cancelled, true);
  cli(dir, 'req', 'add', 'Repo URL', '--kind', 'decision');
  cli(dir, 'req', 'done', 'R-001', '--value', 'github.com/acme/app');
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir, '.harness/requirements.json'), 'utf8')).requirements[0].value, 'github.com/acme/app');
  cli(dir, 'req', 'add', 'Stripe', '--env', 'STRIPE_KEY');
  assert.throws(() => cli(dir, 'req', 'done', 'R-002', '--value', 'sk_live_x'), /Secrets go in .env/);
});
