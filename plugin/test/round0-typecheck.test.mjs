// LWY-295 AC-1: round 0's tests are type-checked while they can still be edited, before the freeze.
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


test('the implementer runs the typecheck lane on the tests as staged and fixes a type error in round 0', () => {
  const s = slice('agents/sdlc-implementer.md', '**One exception: round 0.**', '## Frozen tests');
  assert.match(s, /run the repo's typecheck lane over the tests as you will stage them/);
  assert.match(s, /Fix a type error now/);
  assert.match(s, /says "no typecheck lane" where the repo has none/);
});

test('the round-0 gate runs the typecheck lane itself, before the commit, and a red one goes back', () => {
  const s = slice('skills/run/SKILL.md', '- **The gate also checks**', '- **The reviewer reviews tests against criteria');
  assert.match(s, /\*\*Run the typecheck lane yourself\*\*, in the task worktree, before the commit/);
  assert.match(s, /A type error sends the brief back/);
  assert.match(s, /unless \*Known-red\* in `\.sdlc\/CONFIG\.md` already names that failure/);
  assert.match(s, /no typecheck lane has nothing to run/);
});

test('a round-0 PASS needs a green typecheck, in the reviewer and in the contract', () => {
  const reviewer = slice('agents/sdlc-reviewer.md', '**Round 0 is a different review.**', '**After a round 0, check the freeze');
  assert.match(reviewer, /the lanes, typecheck included, are green with the tests skipped/);
  assert.match(reviewer, /A type error in a new test is a BLOCKER/);
  const contract = slice('PROCESS.md', '**round 0**: the implementer writes', 'task whose type says `redTests: false`');
  assert.match(contract, /type-checked before they are committed/);
});

test("the brief's Red tests section carries the typecheck result", () => {
  assert.match(slice('skills/run/templates/BRIEF.md', '## Red tests', '## Frozen test fix'), /\*\*Typecheck:\*\*/);
});
