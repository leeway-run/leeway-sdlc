import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-419.1: four edge-state rows in the gap checklist, and which stories planning holds to them.
const plugin = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(plugin, path), 'utf8').replace(/\r\n/g, '\n');
const checklist = read('skills/shape-feature/references/gap-checklist.md');
const plan = read('skills/plan-implementation/SKILL.md');
const shape = read('skills/shape-feature/SKILL.md');

const oneLine = (text) => text.replace(/\s+/g, ' ').trim();
// A sentence ends at a paragraph break, or at a full stop, one closing a bold span included.
const sentences = (text) => text.split(/\n{2,}/).flatMap((paragraph) => oneLine(paragraph).split(/(?<=\.(?:\*\*)?) /));

function section(text, heading, level) {
  const chunks = text.split(new RegExp(`\\n(?=#{1,${level}} )`));
  const found = chunks.find((chunk) => chunk.startsWith(heading));
  assert.ok(found, `no "${heading}" section`);
  return found;
}

function before(text, marker) {
  const end = text.indexOf(marker);
  assert.ok(end > 0, `no "${marker}" in the checklist`);
  return text.slice(0, end);
}

const mainTable = () => before(checklist, '\n## What must not happen').split('\n');
const intro = () => sentences(before(checklist, '\n| Area |'));

function rowOf(area) {
  const found = mainTable().filter((line) => line.startsWith(`| ${area} |`));
  assert.equal(found.length, 1, `expected one "${area}" row in the main table, found ${found.length}`);
  return found[0];
}

const cells = (area) => rowOf(area).split('|').slice(1, -1).map((cell) => cell.trim());

const opener = '**Four rows are newer than some stories.**';
const paragraphs = () => section(checklist, '## The product check', 2).trim().split(/\n{2,}/);

function rule() {
  const found = paragraphs().find((paragraph) => paragraph.startsWith(opener));
  assert.ok(found, `no paragraph opening "${opener}" in The product check`);
  return oneLine(found);
}

function hasSentence(all, sentence) {
  assert.ok(all.includes(sentence), `no sentence "${sentence}" in:\n${all.join('\n')}`);
}

const rows = [
  {
    id: 'a', area: 'Other roles', after: 'Roles and permissions',
    applies: 'more than one role can open it',
    question: 'For each role that can open it, what do they see and what can they do?',
  },
  {
    id: 'b', area: 'Before and after', after: 'Default on load',
    applies: 'its main state has a start or an end: something is set up, published or started, or it expires, closes or completes',
    question: 'What shows before the main state exists, and after it has ended?',
  },
  {
    id: 'c', area: 'Something it depends on is gone', after: 'Error state',
    applies: 'it needs another record, setting or allowance that can be deleted, archived or at its limit',
    question: 'What happens when that thing was deleted, archived or is at its limit?',
  },
  {
    id: 'd', area: 'Coming back', after: 'Reset / clear',
    applies: 'it takes more than one step, or can be done more than once',
    question: 'What does a person find who leaves half-way and returns, or does it a second time?',
  },
];

for (const { id, area, after, applies, question } of rows) {
  test(`E1${id}: the "${area}" row asks its question`, { skip: 'red-test-AC-1: the row is not in the checklist yet' }, () => {
    assert.equal(cells(area).length, 3, `the "${area}" row does not have three cells`);
    assert.equal(cells(area)[2], question);
  });

  test(`E2${id}: the "${area}" row says when it applies`, { skip: 'red-test-AC-1: the row is not in the checklist yet' }, () => {
    assert.equal(cells(area)[1], applies);
  });

  test(`E3${id}: the "${area}" row is directly after "${after}"`, { skip: 'red-test-AC-1: the row is not in the checklist yet' }, () => {
    const lines = mainTable();
    assert.equal(lines[lines.indexOf(rowOf(after)) + 1], rowOf(area));
  });
}

test('E4: the "Roles and permissions" row is unchanged', () => {
  assert.equal(
    rowOf('Roles and permissions'),
    '| Roles and permissions | not everyone may see it or do it | Who can see it, who can act on it, and what does everyone else see? |',
  );
});

test('E5: none of the four rows asks how something is built', { skip: 'red-test-AC-3: the four rows are not in the checklist yet' }, () => {
  for (const { area } of rows) {
    assert.doesNotMatch(rowOf(area), /\b(endpoint|column|table|schema|query|API|database|migration|cache|index)\b/i);
  }
});

test('E6: a row that does not apply is skipped', () => {
  hasSentence(intro(), '**A row that does not apply is skipped**: nobody asks it, and the body says nothing about it, not even `n/a`.');
});

test('E7: a row that applies and is left open is a gap', () => {
  hasSentence(intro(), 'Of the rows that apply, one the story already answers needs nothing; one it leaves open is a gap.');
});

test('E8: the product check counts an open row as missing only when it applies', () => {
  hasSentence(
    sentences(section(checklist, '## The product check', 2)),
    'A checklist row the story leaves open is **missing** only when it applies, by its *Applies when*.',
  );
});

test('E9: the rule follows the Status line paragraph and names the four rows', { skip: 'red-test-AC-3: the paragraph is not in the checklist yet' }, () => {
  const text = rule();
  const all = paragraphs();
  const at = all.findIndex((paragraph) => paragraph.startsWith(opener));
  assert.ok(oneLine(all[at - 1]).endsWith('and a missing Status line.'), 'the rule is not directly after the Status line paragraph');
  const named = rows.map(({ area }) => `*${area}*`);
  const list = `${named.slice(0, -1).join(', ')} and ${named.at(-1)} came with the release of `;
  assert.ok(sentences(text)[1].startsWith(list), `the second sentence does not open "${list}"`);
  // The opener and six sentences: an added one could carry an exception.
  assert.equal(sentences(text).length, 7, `the rule has other than seven sentences:\n${sentences(text).join('\n')}`);
});

test('E10: the rule has one date, a real day', { skip: 'red-test-TC-2: the paragraph is not in the checklist yet' }, () => {
  const text = rule();
  assert.ok(!text.includes('<'), 'the rule holds a placeholder');
  assert.equal(text.match(/\d{4}-\d{2}-\d{2}/g)?.length, 1, 'the rule does not hold exactly one date');
  const date = text.match(/came with the release of (\d{4}-\d{2}-\d{2})\./)?.[1];
  assert.ok(date, 'no date after "came with the release of"');
  const day = new Date(`${date}T00:00:00Z`);
  assert.ok(!Number.isNaN(day.getTime()) && day.toISOString().startsWith(date), `${date} is not a real day`);
});

test('E11: planning counts a new row on a story shaped on or after the day', { skip: 'red-test-AC-3: the paragraph is not in the checklist yet' }, () => {
  hasSentence(
    sentences(rule()),
    '`plan-implementation` counts one of them as **missing** on a story whose Status line gives a shaping date on or after that day.',
  );
});

test('E12: the shaping date is never the planned by one', { skip: 'red-test-TC-2: the paragraph is not in the checklist yet' }, () => {
  hasSentence(sentences(rule()), 'The shaping date is the one after `shaped by`, never the one after `planned by`.');
});

test('E13: a story with no shaping date is held to the rows', { skip: 'red-test-TC-2: the paragraph is not in the checklist yet' }, () => {
  hasSentence(sentences(rule()), 'A story with no shaping date is held to the four rows too.');
});

test('E14: a story shaped before the day is not sent back', { skip: 'red-test-AC-3: the paragraph is not in the checklist yet' }, () => {
  hasSentence(sentences(rule()), 'A story shaped before that day is not sent back for them.');
});

test('E15: shaping asks the rows every time, a story shaped again included', { skip: 'red-test-AC-3: the paragraph is not in the checklist yet' }, () => {
  const clause = '`shape-feature` asks them whenever it shapes a story, a story it shapes again included, ';
  assert.ok(sentences(rule()).some((sentence) => sentence.startsWith(clause)), `no sentence opens "${clause}"`);
});

test('E16: a story shaped again carries the new date', { skip: 'red-test-AC-3: the paragraph is not in the checklist yet' }, () => {
  const clause = ' a story it shapes again included, and the Status line then carries the new date.';
  assert.ok(sentences(rule()).some((sentence) => sentence.endsWith(clause)), `no sentence ends "${clause}"`);
});

for (const [name, text] of [['plan-implementation', plan], ['shape-feature', shape]]) {
  test(`E17: ${name} SKILL.md names none of the four rows`, () => {
    assert.ok(text.includes('gap checklist'), `${name} SKILL.md does not read the gap checklist`);
    for (const { area } of rows) assert.ok(!text.includes(area), `${name} SKILL.md names the "${area}" row`);
  });
}
