import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-478.2: a read too long for the harness to show is not a complete read, and a large plan can still be read.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (...path) => readFileSync(join(plugin, ...path), 'utf8').replace(/\r\n/g, '\n');
const flat = (text) => text.replace(/\*\*/g, '').replace(/\s+/g, ' ');
const DR = load('agents', 'sdlc-divergence-reviewer.md');

const CUT = /\banswer\b[^.:]{0,30}\bcut short\b[^.:]{0,40}\bsaved to a file\b[^.:]{0,40}\bnot (a )?complete\b/i;

for (const [name, path] of [
  ['PROCESS.md', ['PROCESS.md']],
  ['divergence reviewer', ['agents', 'sdlc-divergence-reviewer.md']],
  ['implementer', ['agents', 'sdlc-implementer.md']],
  ['reviewer', ['agents', 'sdlc-reviewer.md']],
]) {
  test(`${name}: an answer cut short or saved to a file is not a complete read`, () => {
    assert.match(flat(load(...path)), CUT);
  });
}

test('divergence reviewer: reads the listed items a few refs at a time', () => {
  assert.match(flat(DR), /a few refs at a time[^`]*`<cli> --server <server> issue read <ref>,<ref> --parts fields,description --json`/);
});

test('divergence reviewer: in mode seams a cited ref it cannot read is a NOTE, also after an issue read', () => {
  assert.match(flat(DR), /give no verdict[^.]*\bmode `seams`[^.]*\bcited ref\b[^.]*\bNOTE\b/);
});

// Claude Code shows about 30,000 characters of a command's output.
test('divergence reviewer: the listing command shows a large project whole, page by page', () => {
  const script = [...DR.matchAll(/node -e '([^']+)'/g)].map((m) => m[1]).find((s) => s.includes('unknownParts'));
  assert.ok(script, 'no listing command');
  const item = (n) => {
    const description = `item ${n}\n${'x'.repeat(9500)}`;
    return { ref: `LWY-${n}`, issue: { ref: `LWY-${n}`, title: `title ${n}`, type: 'feature', parentRef: n % 10 === 1 ? null : 'LWY-1', description } };
  };
  const page = (from, count, end) => ({ items: Array.from({ length: count }, (_, i) => item(from + i)), ...end });
  const pages = [
    page(1, 50, { notFound: [], unknownParts: [], rest: [], next: 'LWY-50' }),
    page(51, 3, { notFound: ['LWY-900'], unknownParts: ['nope'], rest: ['LWY-901'], next: null }),
  ];
  for (const answer of pages) {
    const r = spawnSync(process.execPath, ['-e', script], { input: JSON.stringify(answer), encoding: 'utf8', timeout: 10_000 });
    assert.equal(r.status, 0, r.stderr);
    const lines = r.stdout.trim().split('\n');
    for (const { ref, issue } of answer.items) {
      const hash = createHash('sha256').update(issue.description).digest('hex').slice(0, 12);
      assert.ok(lines.includes(`${ref} ${issue.parentRef ?? issue.type} ${hash} ${issue.title}`), `no line for ${ref}`);
    }
    const { items, ...end } = answer;
    assert.deepEqual(JSON.parse(lines.at(-1)), end);
    assert.ok(r.stdout.length < 10_000, `${r.stdout.length} characters`);
  }
});
