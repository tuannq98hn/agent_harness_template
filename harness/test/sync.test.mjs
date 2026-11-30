// node --test harness/test/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { syncAgents } from '../lib/store.mjs';

test('syncAgents mirrors roles, keeps user files, removes stale copies', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-sync-'));
  const src = path.join(tmp, 'agents');
  const dst = path.join(tmp, '.claude', 'agents');
  fs.mkdirSync(src);
  fs.mkdirSync(dst, { recursive: true });
  fs.writeFileSync(path.join(src, 'dev.md'), '---\r\nname: dev\r\ndescription: d\r\n---\r\n# Role body\n');
  fs.writeFileSync(path.join(src, 'README.md'), '# not a role');
  fs.writeFileSync(path.join(dst, 'mine.md'), '---\nname: mine\n---\nuser owned');

  assert.deepEqual(syncAgents(dst, src), { synced: 1, removed: 0 });
  const copy = fs.readFileSync(path.join(dst, 'dev.md'), 'utf8');
  assert.match(copy, /^---\r\nname: dev/, 'frontmatter stays first');
  assert.match(copy, /harness-synced: edit agents\/dev\.md/);
  assert.match(copy, /# Role body/);
  assert.ok(!fs.existsSync(path.join(dst, 'README.md')));

  fs.rmSync(path.join(src, 'dev.md'));
  assert.deepEqual(syncAgents(dst, src), { synced: 0, removed: 1 });
  assert.equal(fs.readFileSync(path.join(dst, 'mine.md'), 'utf8'), '---\nname: mine\n---\nuser owned');
  fs.rmSync(tmp, { recursive: true, force: true });
});
