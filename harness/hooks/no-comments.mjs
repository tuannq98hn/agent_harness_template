#!/usr/bin/env node
// Product code carries no comments (harness.config.json → comments). Two ways in:
//   Claude Code PreToolUse hook for Edit|Write|MultiEdit: blocks an edit that adds a comment (exit 2).
//   node harness/hooks/no-comments.mjs --diff   quality-gate check for every runtime (Codex has no edit hook):
//     added lines vs $NO_COMMENTS_BASE, else the merge-base with main on a branch, else HEAD; plus untracked files.
// Tool directives (eslint-disable, noqa, @ts-expect-error, shebang, license, ponytail: …) stay allowed.
// ponytail: line-based heuristic after stripping one-line strings; multi-line strings and docstrings are not parsed.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const FAMILY = {};
const fam = (name, exts) => { for (const e of exts) FAMILY[e] = name; };
fam('slash', ['js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs', 'mts', 'cts', 'dart', 'kt', 'kts', 'java', 'swift', 'go', 'rs', 'c', 'cc', 'cpp', 'h', 'hpp', 'm', 'mm', 'cs', 'php', 'scala', 'groovy', 'gradle', 'proto', 'scss', 'less']);
fam('hash', ['py', 'rb', 'sh', 'bash', 'zsh', 'pl', 'r', 'ex', 'exs']);
fam('css', ['css']);
fam('markup', ['html', 'htm', 'vue', 'svelte', 'astro']);
fam('sql', ['sql']);

const STRINGS = /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\\n]|\\.)*`/g;
const SLASH = /(?:^|[\s;,(){}[\]=])\/\/|\/\*/;
const RULES = {
  slash: (s) => SLASH.test(s),
  hash: (s) => /(?:^|\s)#/.test(s),
  css: (s) => /\/\*/.test(s),
  markup: (s) => /<!--/.test(s) || SLASH.test(s),
  sql: (s) => /(?:^|\s)--/.test(s),
};
const ALLOWED = new RegExp([
  '^\\s*#!', 'eslint-', 'prettier-ignore', 'biome-ignore', '@ts-(?:ignore|expect-error|nocheck|check)',
  '(?:istanbul|c8|v8) ignore', 'noqa', 'type:\\s*ignore', 'pyright:', 'mypy:', 'pylint:', 'ruff:', 'isort:',
  'fmt:\\s*(?:off|on|skip)', 'pragma', 'rubocop:', 'frozen_string_literal', '-\\*-.*coding', 'shellcheck',
  'go:(?:build|generate|embed)', 'nolint', '\\bignore(?:_for_file)?:', 'swiftlint:', 'ktlint', 'NOSONAR',
  'SPDX-License-Identifier', 'Copyright', '@license', '@preserve', 'webpack\\w*:', '@vite-ignore',
  '/// <reference', 'sourceMappingURL', '@jsx', 'ponytail:',
].join('|'));

const DEFAULT_IGNORE = ['harness/**', 'scripts/**', 'docs/**', 'agents/**', '.agents/**', '.claude/**', '.codex/**', '.github/**', '.harness/**'];
export const globRe = (g) => new RegExp(`^${g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*\/?/g, '\0').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]').replace(/\0/g, '.*')}$`);

export function loadPolicy(root) {
  let c = {};
  try { c = JSON.parse(fs.readFileSync(path.join(root, 'harness.config.json'), 'utf8')).comments || {}; } catch {}
  return { block: c.block !== false, ignore: (c.ignore || DEFAULT_IGNORE).map(globRe) };
}

export function checked(rel, policy) {
  if (!policy.block || !FAMILY[path.extname(rel).slice(1).toLowerCase()]) return false;
  const p = rel.split(path.sep).join('/');
  return !policy.ignore.some((re) => re.test(p));
}

export function isComment(file, line) {
  const rule = RULES[FAMILY[path.extname(file).slice(1).toLowerCase()]];
  if (!rule || ALLOWED.test(line)) return false;
  return rule(line.replace(STRINGS, '""'));
}

const commentLines = (file, text) => String(text || '').split('\n').filter((l) => isComment(file, l)).map((l) => l.trim());

// Comment lines in `after` that `before` did not already have (multiset difference).
export function addedComments(file, before, after) {
  const left = new Map();
  for (const l of commentLines(file, before)) left.set(l, (left.get(l) || 0) + 1);
  return commentLines(file, after).filter((l) => {
    const n = left.get(l) || 0;
    if (n) { left.set(l, n - 1); return false; }
    return true;
  });
}

const MSG = 'Blocked: product code in this repo carries no comments (AGENTS.md, harness.config.json → comments). ' +
  'Make the code say it with names and small functions; put the why in the task note, plan or ADR. Tool directives (eslint-disable, noqa, @ts-expect-error) are allowed.';

export function hookCheck(input, root) {
  const ti = input?.tool_input || {};
  if (!ti.file_path) return null;
  const abs = path.resolve(root, ti.file_path);
  const rel = path.relative(root, abs);
  if (rel.startsWith('..') || !checked(rel, loadPolicy(root))) return null;
  let found = [];
  if (input.tool_name === 'Write') {
    const old = fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : '';
    found = addedComments(rel, old, ti.content);
  } else {
    const edits = input.tool_name === 'MultiEdit' ? ti.edits || [] : [ti];
    for (const e of edits) found.push(...addedComments(rel, e.old_string, e.new_string));
  }
  return found.length ? `${MSG}\n${found.slice(0, 5).map((l) => `  ${rel}: ${l}`).join('\n')}` : null;
}

const git = (root, args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });

function diffBase(root) {
  if (process.env.NO_COMMENTS_BASE) return process.env.NO_COMMENTS_BASE;
  try {
    const branch = git(root, ['rev-parse', '--abbrev-ref', 'HEAD']).trim();
    if (!['main', 'master', 'HEAD'].includes(branch)) {
      for (const m of ['main', 'master']) { try { return git(root, ['merge-base', 'HEAD', m]).trim(); } catch {} }
    }
  } catch {}
  return 'HEAD';
}

export function diffCheck(root) {
  const policy = loadPolicy(root);
  const out = [];
  let diff = '';
  try { diff = git(root, ['diff', '--unified=0', '--no-color', '--no-ext-diff', diffBase(root)]); } catch { return out; }
  let file = null;
  let ln = 0;
  for (const l of diff.split('\n')) {
    if (l.startsWith('+++ ')) { file = l === '+++ /dev/null' ? null : l.slice(6); continue; }
    const h = l.match(/^@@ -\d+(?:,\d+)? \+(\d+)/);
    if (h) { ln = Number(h[1]); continue; }
    if (!file || !l.startsWith('+')) continue;
    if (checked(file, policy) && isComment(file, l.slice(1))) out.push(`${file}:${ln}: ${l.slice(1).trim()}`);
    ln++;
  }
  for (const f of git(root, ['ls-files', '--others', '--exclude-standard']).split('\n').filter(Boolean)) {
    if (!checked(f, policy)) continue;
    fs.readFileSync(path.join(root, f), 'utf8').split('\n').forEach((l, i) => { if (isComment(f, l)) out.push(`${f}:${i + 1}: ${l.trim()}`); });
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = process.env.CLAUDE_PROJECT_DIR || process.env.HARNESS_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
  if (process.argv.includes('--diff')) {
    const found = diffCheck(root);
    if (found.length) {
      console.error(`[no-comments] ${found.length} new comment line(s) in product code. Remove them (directives like eslint-disable are allowed):\n${found.slice(0, 40).join('\n')}`);
      process.exit(1);
    }
    console.log('[no-comments] OK');
  } else {
    let reason = null;
    try { reason = hookCheck(JSON.parse(fs.readFileSync(0, 'utf8')), root); } catch { /* fail open, the gate still checks */ }
    if (reason) { process.stderr.write(`${reason}\n`); process.exit(2); }
  }
}
