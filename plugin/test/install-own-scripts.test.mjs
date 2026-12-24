// LWY-182: outside Claude Code the kit's scripts are not in the repo until the install copies them.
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

test('until the kit is copied, the install runs its own copy of raise and wait-answer', () => {
  const s = slice('skills/sdlc-install/SKILL.md', '**Which agent this is.**', '**Everything goes through the `leeway` CLI**');
  assert.match(s, /\*\*Until step 6 has copied the kit\*\*/);
  assert.match(s, /this skill's own `kit\/scripts\/raise\.mjs` and `kit\/scripts\/wait-answer\.mjs`, by absolute path/);
  assert.match(s, /an older kit already in the repo is not used either/);
});

test('the contract says what an exit of 126 or 127 means', () => {
  assert.match(read('PROCESS.md').replace(/\s+/g, ' '), /An exit of 126 or 127 means the script, or the CLI it runs, could not be started/);
});
