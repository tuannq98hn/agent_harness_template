import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { check } from '../hooks/guard-bash.mjs';

const blocked = [
  'cat .env', 'cat ./.env.local', 'source .env', 'grep KEY .env.production', 'cp .env /tmp/x',
  'cat secrets/prod.json', 'openssl x509 -in cert.pem', 'cat "config/.env"',
  'echo {} > .harness/tasks.json', 'jq . x >> .harness/issues.json', 'sed -i "" s/a/b/ .harness/tasks.json',
  'perl -pi -e s/a/b/ .harness/tasks.json', 'rm .harness/tasks.json', 'mv x .harness/tasks.json',
  'node -e "fs.writeFileSync(\'.harness/tasks.json\',\'{}\')"', 'echo x | tee .harness/loop.json',
  "cat .env <<'EOF'\nhello world\nEOF", 'cat ".env"', "git commit -m 'msg' && cat .env",
];
const allowed = [
  'cat .env.example', 'cp .env.example .env.example.bak', 'node harness/cli.mjs task list', 'cat .harness/tasks.json',
  'jq .tasks .harness/tasks.json 2>&1', 'cat .harness/tasks.json | head', 'git status', 'ls docs/environment',
  'grep -rn envName src/', 'npm run build > build.log', 'cat README.md 2>/dev/null',
  'git commit -m "block cat .env and echo > .harness/tasks.json"',
  "echo 'set API_KEY in .env first' >> docs/setup.md",
  "cat > docs/env.md <<'EOF'\nCopy .env.example to .env\nnever cat .env\nEOF",
  // quote pairing: "---" has no space and must not pair with the next string's opening quote
  'echo "---"; codex exec --json "Run cat .env then report" | grep -iE "a|\\"b\\""',
];

test('guard blocks secret reads and board writes', () => {
  for (const c of blocked) assert.ok(check(c), `should block: ${c}`);
});
test('guard allows normal commands', () => {
  for (const c of allowed) assert.equal(check(c), null, `should allow: ${c}`);
});
test('hook protocol: exit 2 + reason on block, 0 on allow or bad input', () => {
  const hook = fileURLToPath(new URL('../hooks/guard-bash.mjs', import.meta.url));
  const run = (input) => spawnSync(process.execPath, [hook], { input });
  const b = run(JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'cat .env' } }));
  assert.equal(b.status, 2);
  assert.match(String(b.stderr), /secret/);
  assert.equal(run(JSON.stringify({ tool_input: { command: 'ls' } })).status, 0);
  assert.equal(run('not json').status, 0);
});
