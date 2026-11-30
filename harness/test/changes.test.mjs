import test from 'node:test';
import assert from 'node:assert/strict';
import { changedSince } from '../lib/changes.mjs';

test('changedSince: new, edited-while-dirty and reverted files count; untouched dirty files do not', () => {
  const before = new Map([['wip.txt', 'a'], ['also-dirty.txt', 'b'], ['reverted.txt', 'c']]);
  const after = new Map([['wip.txt', 'a'], ['also-dirty.txt', 'B'], ['new.txt', 'n']]);
  assert.deepEqual(changedSince(before, after), ['also-dirty.txt', 'new.txt', 'reverted.txt']);
  assert.deepEqual(changedSince(new Map(), new Map()), []);
  assert.equal(changedSince(null, after), null, 'no git → no list, reviewer falls back to git status');
});
