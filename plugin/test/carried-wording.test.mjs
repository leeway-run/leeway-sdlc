// LWY-187: two wording gaps carried from the 0.3.0 release.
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

test('a resumed run starts no round with an answer that ended the work', () => {
  assert.match(slice('skills/run/SKILL.md', 'On resume, whether the wait answered', '### '), /All answered, and none ended the work: set the step back/);
});

test('sdlc-tune does not write again a yes the person took back', () => {
  assert.match(slice('skills/sdlc-tune/SKILL.md', 'A yes the fresh read already carries', 'A type with no `shape` step'), /one it does not carry is, unless the person took it back with "Leave it" at Step 5/);
});
