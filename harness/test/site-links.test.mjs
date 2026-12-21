import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../scripts/ci/check_site_links.mjs');

function run(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'site-links-'));
  for (const [name, body] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), body);
  }
  const r = spawnSync(process.execPath, [script, dir], { encoding: 'utf8' });
  fs.rmSync(dir, { recursive: true, force: true });
  return r;
}

test('missing root dir passes', () => {
  const r = spawnSync(process.execPath, [script, path.join(os.tmpdir(), 'no-such-site-dir-xyz')], { encoding: 'utf8' });
  assert.equal(r.status, 0);
});

test('valid relative links, anchors and external links pass', () => {
  const r = run({
    'index.html': `<a href="./">home</a><a href="#top">t</a><h1 id="top">x</h1>
      <a href="docs/page.html#intro">p</a><img src="img/logo.svg"><a href="docs/">d</a>
      <a href="https://example.com/missing.html#nope">e</a><a href="http://x.y/z">h</a>
      <a href="mailto:a@b.c">m</a>`,
    'docs/page.html': '<section id="intro"></section>',
    'docs/index.html': '<a href="../index.html#top">back</a>',
    'img/logo.svg': '<svg/>',
  });
  assert.equal(r.status, 0, r.stderr);
});

test('missing file fails with file and link', () => {
  const r = run({ 'index.html': '<link href="css/site.css">' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /index\.html: missing file -> css\/site\.css/);
});

test('missing same-page anchor fails', () => {
  const r = run({ 'index.html': '<a href="#install">i</a>' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /index\.html: missing anchor -> #install/);
});

test('missing anchor in another page fails', () => {
  const r = run({ 'index.html': '<a href="page.html#nope">p</a>', 'page.html': '<p id="yes"></p>' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /index\.html: missing anchor -> page\.html#nope/);
});
