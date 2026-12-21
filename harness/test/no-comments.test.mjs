import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { isComment, addedComments, checked, loadPolicy, hookCheck, diffCheck } from '../hooks/no-comments.mjs';

const comments = [
  ['a.ts', '// explain'], ['a.ts', 'const x = 1; // why'], ['a.ts', '/** JSDoc */'], ['a.ts', '  /* block'],
  ['a.py', '# note'], ['a.py', 'x = 1  # why'], ['a.sh', '# step 1'], ['a.css', '/* header */'],
  ['a.html', '<!-- nav -->'], ['a.sql', 'select 1 -- why'], ['a.dart', '/// doc'], ['a.vue', '// x'],
];
const code = [
  ['a.ts', 'const url = "https://x.dev/a";'], ['a.ts', "fetch('//cdn.x/a.js')"], ['a.ts', 'const r = a / b * c;'],
  ['a.ts', '// eslint-disable-next-line no-console'], ['a.ts', '// @ts-expect-error legacy'], ['a.py', 'x = "#fff"'],
  ['a.py', 'import os  # noqa: F401'], ['a.sh', '#!/usr/bin/env bash'], ['a.sh', 'echo "${#arr[@]}"'],
  ['a.css', '.a { color: #fff; }'], ['a.md', '# Title'], ['a.json', '{"a": "// not code"}'],
  ['a.dart', '// ignore: avoid_print'], ['a.ts', '// ponytail: O(n^2), index if lists grow'],
];

test('isComment flags comments per language', () => {
  for (const [f, l] of comments) assert.ok(isComment(f, l), `should flag ${f}: ${l}`);
});
test('isComment leaves code, strings and directives alone', () => {
  for (const [f, l] of code) assert.equal(isComment(f, l), false, `should allow ${f}: ${l}`);
});
test('addedComments ignores comments that were already there', () => {
  assert.deepEqual(addedComments('a.ts', '// old\nx()', '// old\nx()\ny()'), []);
  assert.deepEqual(addedComments('a.ts', '// old', '// old\n// new'), ['// new']);
});
test('policy: harness and docs are ignored, product code is checked, block:false turns it off', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nc-'));
  const p = loadPolicy(root);
  assert.equal(checked('harness/loop.mjs', p), false);
  assert.equal(checked('docs/design/a/index.html', p), false);
  assert.equal(checked('src/app/page.tsx', p), true);
  fs.writeFileSync(path.join(root, 'harness.config.json'), JSON.stringify({ comments: { block: false } }));
  assert.equal(checked('src/app/page.tsx', loadPolicy(root)), false);
  fs.rmSync(root, { recursive: true, force: true });
});
test('hook blocks Edit/Write that add a comment, exit 2', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nc-'));
  const edit = { tool_name: 'Edit', tool_input: { file_path: path.join(root, 'src/a.ts'), old_string: 'a()', new_string: '// call a\na()' } };
  assert.match(hookCheck(edit, root), /no comments/);
  assert.equal(hookCheck({ tool_name: 'Write', tool_input: { file_path: path.join(root, 'src/a.ts'), content: 'a()\n' } }, root), null);
  const hook = fileURLToPath(new URL('../hooks/no-comments.mjs', import.meta.url));
  const run = (input) => spawnSync(process.execPath, [hook], { input, env: { ...process.env, CLAUDE_PROJECT_DIR: root } });
  assert.equal(run(JSON.stringify(edit)).status, 2);
  assert.equal(run('not json').status, 0);
  fs.rmSync(root, { recursive: true, force: true });
});
test('diffCheck reports added comment lines and untracked files with line numbers', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nc-'));
  const g = (...a) => execFileSync('git', a, { cwd: root, stdio: 'ignore' });
  g('init', '-q', '-b', 'main'); g('config', 'user.email', 't@t'); g('config', 'user.name', 't');
  fs.mkdirSync(path.join(root, 'src'));
  fs.writeFileSync(path.join(root, 'src/a.ts'), '// legacy\na()\n');
  g('add', '.'); g('commit', '-qm', 'init');
  fs.writeFileSync(path.join(root, 'src/a.ts'), '// legacy\na()\n// new one\n');
  fs.writeFileSync(path.join(root, 'src/b.py'), 'x = 1\n# why\n');
  assert.deepEqual(diffCheck(root).sort(), ['src/a.ts:3: // new one', 'src/b.py:2: # why']);
  fs.rmSync(root, { recursive: true, force: true });
});
