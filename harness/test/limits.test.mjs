import test from 'node:test';
import assert from 'node:assert/strict';
import { parseReset } from '../lib/store.mjs';
import { detectLimit, detectSetup } from '../lib/runner.mjs';

const from = new Date('2026-03-10T10:00:00'); // local time
const local = (h, m = 0, dayOffset = 0) => { const d = new Date(from); d.setDate(d.getDate() + dayOffset); d.setHours(h, m, 0, 0); return d.toISOString(); };

test('parseReset: epoch, ISO, relative, clock time', () => {
  assert.equal(parseReset('Claude usage limit reached|1759830000', from), new Date(1759830000 * 1000).toISOString());
  assert.equal(parseReset('available at 2026-03-10T12:30:00Z', from), '2026-03-10T12:30:00.000Z');
  assert.equal(parseReset('try again in 1h 23m', from), new Date(from.getTime() + 83 * 6e4).toISOString());
  assert.equal(parseReset('resets in 45 min', from), new Date(from.getTime() + 45 * 6e4).toISOString());
  assert.equal(parseReset('Try again in 2 hours 15 minutes', from), new Date(from.getTime() + 135 * 6e4).toISOString());
  assert.equal(parseReset('limit resets 3pm', from), local(15));
  assert.equal(parseReset('resets at 2:30 PM', from), local(14, 30));
  assert.equal(parseReset('reset at 15:00', from), local(15));
  assert.equal(parseReset('resets 2am (Asia/Saigon)', from), local(2, 0, 1), 'a time already past today means tomorrow');
});

test('parseReset: nothing usable', () => {
  assert.equal(parseReset('', from), null);
  assert.equal(parseReset('rate limit reached', from), null);
  assert.equal(parseReset('resets 3', from), null, 'bare number is not a time');
});

test('detectLimit only matches limit messages', () => {
  assert.ok(detectLimit('Error: 429 Too Many Requests'));
  assert.ok(detectLimit("You've hit your usage limit. Try again in 2h."));
  assert.equal(detectLimit('TypeError: x is undefined'), null);
  assert.equal(detectLimit(''), null);
  const past = detectLimit('usage limit reached|1000000000');
  assert.equal(past.resets_at, null, 'reset times in the past are dropped');
  assert.doesNotMatch(past.message, /\|\d{10}/);
});

test('detectSetup spots trust/login problems', () => {
  assert.ok(detectSetup('Not inside a trusted directory and --skip-git-repo-check was not specified.'));
  assert.ok(detectSetup('Please run /login'));
  assert.ok(detectSetup('spawn codex ENOENT'));
  assert.equal(detectSetup('3 tests failed'), null);
});

test('Claude Code 5-hour and weekly limit messages count as usage limits', async () => {
  const { detectLimit } = await import('../lib/runner.mjs');
  for (const m of ["You've hit your 5-hour limit · resets 1:30am (Asia/Saigon)", "You've hit your weekly limit · resets Mon 9am"]) assert.ok(detectLimit(m), m);
  assert.equal(detectLimit('Refactored the rate of the limiter'), null);
});
