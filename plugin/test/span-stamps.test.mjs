// LWY-178: a span of the run's own is stamped outside the calls that did the work, so its model calls fall inside it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(plugin, path), 'utf8').replace(/\r\n/g, '\n');
const slice = (path, from, to) => {
  const text = read(path);
  const start = text.indexOf(from);
  assert.notEqual(start, -1, `${path}: anchor not found: ${from}`);
  const end = text.indexOf(to, start);
  assert.notEqual(end, -1, `${path}: anchor not found: ${to}`);
  return text.slice(start, end).replace(/\s+/g, ' ');
};

test('a span is stamped in the call before its work and the call after its result', () => {
  const s = slice('skills/run/SKILL.md', '- **Time is measured, never estimated.**', '- **A token is a new token');
  assert.match(s, /\*\*Never stamp both ends in one tool call\*\*/);
  assert.match(s, /its start in a call before the one that begins the work, its end in a call after the one whose result ends it/);
  assert.match(s, /holds no model call, so it would count 0 tokens/);
});

test('the baseline, landing and gate spans point at that rule', () => {
  const s = slice('skills/run/SKILL.md', "- **The run's own time**", '### Round 0: red tests first');
  assert.match(s, /each stamped as "Time is measured" says/);
});
