import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-493.2: a floor that takes the fastest lane whole repeats the full run where a project has one test lane.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const reviewer = readFileSync(join(plugin, 'agents/sdlc-reviewer.md'), 'utf8').replace(/[*`]/g, '').replace(/\s+/g, ' ');

test('with a checked full run the floor takes only the affected tests of the fastest lane', () => {
  assert.ok(/\bchecked full run\b[^.]*\bfloor\b[^.]*\btypecheck\b[^.]*\baffected tests of the fastest lane\b/i.test(reviewer),
    'no sentence lets the fastest lane run in part under the floor');
});
