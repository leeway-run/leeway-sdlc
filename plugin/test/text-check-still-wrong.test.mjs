import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const reviewer = readFileSync(join(plugin, 'agents/sdlc-reviewer.md'), 'utf8').replace(/\r\n/g, '\n');
const section = /^## The text check\n[\s\S]*?(?=^## )/m.exec(reviewer)?.[0] ?? '';

// LWY-494.1, AC-2. Catches: a correction that is still wrong, or was never run, rated MINOR and so passed.
test('the text check rates a text that is still wrong, or that it could not run, MAJOR or worse', () => {
  const sentences = section.replace(/\s+/g, ' ').split(/(?<=[.!?]) /);
  assert.ok(sentences.some((s) => [/still wrong/, /uncorrected/, /still repeats/, /could not run/, /MAJOR or worse/].every((p) => p.test(s))));
});
