import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const reviewer = readFileSync(join(plugin, 'agents/sdlc-reviewer.md'), 'utf8').replace(/\r\n/g, '\n');
const section = /^## The text check\n[\s\S]*?(?=^## )/m.exec(reviewer)?.[0] ?? '';
const sentences = section.replace(/\s+/g, ' ').split(/(?<=[.!?]) /);

// LWY-494.1, AC-2. Catches: a correction that is still wrong, or was never run, rated MINOR and so passed.
test('the text check rates a text that is still wrong, or that it could not run, MAJOR or worse', () => {
  assert.ok(sentences.some((s) => [/still wrong/, /uncorrected/, /still repeats/, /could not run/, /MAJOR or worse/].every((p) => p.test(s))));
});

// LWY-494.1, AC-1. Catches: a good correction failed because a MINOR was kept for later.
test('a MINOR left for later does not count against the correction', () => {
  const serious = '(BLOCKERs? (or|and) (a )?MAJORs?|MAJORs? (or|and) (a )?BLOCKERs?|serious)';
  const left = '(uncorrected|unfixed|not (corrected|fixed))';
  const onlySerious = new RegExp(`\\b${serious}\\b[^,.;]{0,40}\\b${left}\\b|\\b${left} ${serious}\\b`, 'i');
  assert.ok(sentences.some((s) => onlySerious.test(s) ||
    (/\bMINORs?\b/.test(s) && /\b(left|kept|later|uncorrected)\b/i.test(s) && /\b(not|never|no|none)\b/i.test(s))));
});

// LWY-494.1, AC-2. Catches: the wrong statement repeated in the corrected document itself, and not looked for.
test('the search for the same wrong statement covers the corrected documents too', () => {
  assert.ok(sentences.some((s) =>
    /\b(search|look|check|read|grep|find|scan|hunt)\w*/i.test(s) && /\b(statement|claim)\b/i.test(s) &&
    !/\b(other than|except|besides|apart from|but not|not (in )?the corrected)\b/i.test(s) &&
    (/\bcorrected (ones?|documents?|docs?|files?)\b/i.test(s) ||
      (/\belsewhere\b|\b(every|all|all the) (documents?|docs)\b/i.test(s) && !/\bother\b|\brest of\b/i.test(s)))));
});
