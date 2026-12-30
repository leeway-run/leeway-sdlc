// LWY-161: a coverage report's QUESTION reaches the person with the independent reviewer's options and pick, not the planner's.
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

test('the divergence reviewer writes the options and its pick on each QUESTION', () => {
  const s = slice('agents/sdlc-divergence-reviewer.md', '## Questions for the human', '## Not examined');
  assert.match(s, /\*\*Options\*\* \(2 to 5/);
  assert.match(s, /your pick first and marked `\(suggested\)`/);
  assert.match(s, /none marked where you truly have no pick/);
  assert.match(s, /\*\*Advice\*\*/);
});

test('the planner raises them as given, and its own view never replaces the pick', () => {
  const s = slice('skills/plan-implementation/SKILL.md', '### The QUESTIONs', '**Check the round before raising it.**');
  assert.match(s, /the report's QUESTION goes with its decision, options, order and pick as given, its words made readable/);
  assert.match(s, /You may add your own view at the end of the context, named as the planner's/);
  assert.match(s, /A report that gives no options/);
  assert.doesNotMatch(s, /your pick first/);
});

test('the general rule on picks excepts a QUESTION', () => {
  assert.match(read('skills/plan-implementation/SKILL.md').replace(/\s+/g, ' '), /\(a QUESTION's pick is the report's: step 8\)/);
});
