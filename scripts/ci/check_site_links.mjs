#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? 'site');
if (!fs.existsSync(root)) process.exit(0);

const htmlFiles = fs.readdirSync(root, { recursive: true })
  .map((f) => path.join(root, f))
  .filter((f) => f.endsWith('.html') && fs.statSync(f).isFile());

const idCache = new Map();
const idsOf = (file) => {
  if (!idCache.has(file)) {
    const html = fs.readFileSync(file, 'utf8');
    idCache.set(file, new Set([...html.matchAll(/\sid\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1])));
  }
  return idCache.get(file);
};

const resolveTarget = (from, url) => {
  let target = url.startsWith('/') ? path.join(root, url) : path.resolve(path.dirname(from), url || path.basename(from));
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
  return target;
};

const errors = [];
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  for (const [, link] of html.matchAll(/\s(?:href|src)\s*=\s*["']([^"']*)["']/gi)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(link) || link.startsWith('//')) continue;
    const [beforeHash, hash] = link.split('#');
    const url = decodeURI(beforeHash.split('?')[0]);
    const target = resolveTarget(file, url);
    const rel = path.relative(root, file);
    if (!fs.existsSync(target)) errors.push(`${rel}: missing file -> ${link}`);
    else if (hash && target.endsWith('.html') && !idsOf(target).has(decodeURIComponent(hash))) errors.push(`${rel}: missing anchor -> ${link}`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`site links ok (${htmlFiles.length} html files)`);
