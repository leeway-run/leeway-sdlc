// LWY-179, the early part: run starts in a fresh session. The rest of LWY-179 (a lean orchestrator) is a redesign.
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


test('run says once that a fresh session costs less, and carries on', () => {
  const s = slice('skills/run/SKILL.md', "Then the repo's own wiring:", '## What the ref is');
  assert.match(s, /\*\*A fresh session\.\*\*/);
  assert.match(s, /has already installed, shaped, planned or run something else/);
  assert.match(s, /it is a notice, not a stop/i);
  assert.match(s, /A run this session is resuming is not something else/);
});

test('the install says to start the first run in a fresh session', () => {
  assert.match(slice('skills/sdlc-install/SKILL.md', '- Print what to do next:', '### Commit the setup'), /Start `run` in a fresh session/);
});
