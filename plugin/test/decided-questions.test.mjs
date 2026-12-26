// LWY-422: a review's QUESTION that changes nothing the user gets is decided with the reviewer's pick. The pins are those
// of docs/archive/lwy-422-the-planner-decides-small-review-questio.md, "The pins"; a letter splits one into its
// conditions and its places. M pins are on the reviewer's file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(plugin, path), 'utf8').replace(/\r\n/g, '\n');
// One line, straight apostrophes: a phrase wrapped across lines still matches.
const norm = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim();
const slice = (path, from, to) => {
  const text = read(path);
  const start = text.indexOf(from);
  assert.notEqual(start, -1, `${path}: anchor not found: ${from}`);
  const end = text.indexOf(to, start);
  assert.notEqual(end, -1, `${path}: anchor not found: ${to}`);
  return norm(text.slice(start, end));
};
// The lines from a heading line to the next heading of the same or a higher level. A line inside a ``` fence is never
// a heading.
const section = (text, heading) => {
  const level = /^#+/.exec(heading)[0].length;
  const lines = text.split('\n');
  const start = lines.findIndex((line) => line === heading);
  assert.notEqual(start, -1, `heading not found: ${heading}`);
  let end = lines.length;
  let fenced = false;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) { fenced = !fenced; continue; }
    const m = !fenced && /^(#+) /.exec(lines[i]);
    if (m && m[1].length <= level) { end = i; break; }
  }
  return lines.slice(start, end).join('\n');
};
// A text as paragraphs, list items and table rows, each on one line.
const blocks = (text) => text.split(/\n\s*\n|\n(?=\s*(?:- |\d+\. |\|))/).map(norm).filter(Boolean);
const blockStarting = (text, head) => {
  const found = blocks(text).find((b) => b.startsWith(head));
  assert.ok(found, `no paragraph or list item opens: ${head}`);
  return found;
};
// Whole sentences, none running over a paragraph or list item, list markers dropped.
const sentences = (text) =>
  blocks(text).flatMap((b) => b.replace(/^(?:- |\d+\. )/, '').split(/(?<=[.!?](?:\*\*)?)\s+/));
// The whole sentence, so that a word put into it or before it fails the pin.
const says = (text, sentence) => assert.ok(sentences(text).includes(sentence), `no sentence: ${sentence}`);
const holds = (text, phrase) => assert.ok(norm(text).includes(phrase), `does not say: ${phrase}`);
// The table rows of a text, each as its cells.
const rows = (text) =>
  text.split('\n').filter((line) => line.startsWith('|')).map((line) => line.split(/(?<!\\)\|/).slice(1, -1).map(norm));
// The fenced blocks of a text, each as its lines.
const fences = (text) => {
  const out = [];
  let open = null;
  for (const line of text.split('\n')) {
    if (/^\s*```/.test(line)) {
      if (open) { out.push(open); open = null; } else open = [];
    } else if (open) open.push(line);
  }
  return out;
};

const DR = 'agents/sdlc-divergence-reviewer.md';
const reviewer = () => read(DR);

// ---------------------------------------------------------------------------------------------------------------
// The mark in the report: M1 to M10.

const MARK = 'Changes what the user gets';
const LINE = '- `**Changes what the user gets:** yes | no`, on a line of its own,';
const FIRST = '`**Changes what the user gets:** yes | no`, on a line of its own, for every QUESTION, with or without a pick.';
const NO = '`no` only when no option you put changes anything a person sees, gets or may do.';
const YES = '`yes` when one does, and `yes` when you cannot tell.';
const ABOUT = 'A QUESTION whose Location names an `AC-n`, or that asks what an `AC-n` means';
const ALWAYS = `${ABOUT} or what the user gets, is always \`yes\`.`;
const BULLET = `- ${FIRST} ${NO} ${YES} ${ALWAYS}`;

const HEADING = '## Questions for the human';
// The first such part of the file is the coverage report's.
const asked = () => {
  const text = reviewer();
  const start = text.indexOf(`\n${HEADING}\n`);
  assert.notEqual(start, -1, `${DR}: no "${HEADING}" line`);
  const end = text.indexOf('\n## Not examined', start);
  assert.notEqual(end, -1, `${DR}: no "## Not examined" line after it`);
  return text.slice(start + 1, end);
};
const markBullet = () => blockStarting(asked(), LINE);
const closing = () => blocks(asked()).at(-1);

// The part of each fenced template that asks, or null where it asks nothing.
const templates = () =>
  fences(reviewer())
    .map((lines) => {
      const at = lines.indexOf(HEADING);
      const end = lines.findIndex((l, i) => i > at && l.startsWith('## '));
      return {
        title: lines[0],
        all: lines.join('\n'),
        asked: at < 0 ? null : lines.slice(at, end < 0 ? lines.length : end).join('\n'),
      };
    });
const asking = () => templates().filter((t) => t.asked !== null);

test('M1: the mark line is the bullet after **Advice**', { skip: 'red-test-AC-1: the reviewer writes the mark under each QUESTION' }, () => {
  const all = blocks(asked());
  const advice = all.findIndex((b) => b.startsWith('- **Advice**'));
  assert.notEqual(advice, -1, 'no **Advice** bullet');
  assert.ok((all[advice + 1] ?? '').startsWith(LINE), 'the bullet after **Advice** is not the mark line');
});

test('M2: every QUESTION carries it', { skip: 'red-test-AC-1: every QUESTION, with a pick or without' }, () => {
  says(markBullet(), FIRST);
});

test('M3: no only when no option changes anything', { skip: 'red-test-AC-1: no means the answer changes nothing the user gets' }, () => {
  says(markBullet(), NO);
});

test('M4: an unclear QUESTION is yes', { skip: 'red-test-AC-4: an unclear QUESTION is never marked no' }, () => {
  says(markBullet(), YES);
});

test('M5: a QUESTION about an AC-n is always yes', { skip: 'red-test-AC-4: a QUESTION about what a criterion means is never marked no' }, () => {
  assert.ok(sentences(markBullet()).some((s) => s.startsWith(ABOUT) && s.endsWith('is always `yes`.')),
    `no sentence opens "${ABOUT}" and ends "is always \`yes\`."`);
});

test('M5b: a QUESTION about what the user gets is always yes', { skip: 'red-test-AC-4: a QUESTION about what the user gets is never marked no' }, () => {
  holds(markBullet(), 'or what the user gets, is always `yes`.');
});

test('M6: every template that asks holds the bullet, whole', { skip: 'red-test-AC-1: each report that can hold a QUESTION has the mark' }, () => {
  assert.deepEqual(asking().filter((t) => !blocks(t.asked).includes(BULLET)).map((t) => t.title), []);
});

test('M6b: the coverage report and the design review at least ask', { skip: 'red-test-AC-1: each report that can hold a QUESTION has the mark' }, () => {
  const marked = asking().filter((t) => norm(t.asked).includes(MARK));
  assert.ok(marked.length >= 2, `${marked.length} templates ask with the mark`);
});

test('M7: the templates that hold the mark are those that ask', { skip: 'red-test-TC-1: a template of a mode that asks no QUESTION carries no mark' }, () => {
  assert.deepEqual(templates().filter((t) => t.all.includes(MARK)).map((t) => t.title), asking().map((t) => t.title));
});

const RAISES = 'The planner raises these as you write them, except a QUESTION you mark `no` and give a pick for: that ' +
  'one it decides with your pick, lists for the person, and the person may reopen it.';
const OWN_PICK = 'It never takes a pick of its own.';
const YOURS = "It is the planner's plan you are questioning, so the choices are yours to put.";

test('M8: the closing paragraph says which the planner decides', { skip: 'red-test-AC-1: only a QUESTION marked no with a pick may be decided' }, () => {
  says(closing(), RAISES);
});

test('M9: the planner never takes a pick of its own', { skip: 'red-test-AC-1: the pick taken is the reviewer\'s' }, () => {
  says(closing(), OWN_PICK);
});

test('M9b: the closing paragraph, whole', { skip: 'red-test-AC-1: nothing widens what the planner decides' }, () => {
  assert.deepEqual(sentences(closing()), [RAISES, OWN_PICK, YOURS]);
});

test('M10: the four old sentences are gone', { skip: 'red-test-AC-1: no sentence says every QUESTION goes to a person' }, () => {
  const old = ['The planner raises these as you write them.', 'Only a human can decide it',
    'Each QUESTION needs a human answer', "is the human's call"];
  assert.deepEqual(old.filter((s) => norm(reviewer()).includes(s)), []);
});

// ---------------------------------------------------------------------------------------------------------------
// The tag, the verdict, steps 2 and 6, what the reviewer receives: M11 to M16.

const MEANS = 'The plan cannot settle it, and the answer changes the plan. A person answers it, unless you mark it as ' +
  'not changing what the user gets and give a pick ("Questions for the human")';

test('M11: what a QUESTION means, in the tag table', { skip: 'red-test-AC-1: a marked QUESTION with a pick needs no person' }, () => {
  const row = rows(section(reviewer(), '## Findings')).find((cells) => cells[0] === '**QUESTION**');
  assert.ok(row, 'no QUESTION row');
  assert.equal(row[1], MEANS);
});

const verdicts = () => section(reviewer(), '## Verdict rules');
const DECISIONS = '- **PASS WITH DECISIONS**';

test('M12: a QUESTION is answered, or decided with the pick', { skip: 'red-test-AC-1: no task starts before each QUESTION is answered or decided' }, () => {
  says(blockStarting(verdicts(), DECISIONS),
    'Each QUESTION is answered by a person, or decided with your pick where you marked it `no`, before any task starts.');
});

// The sentences that give a verdict, each whole, so that none can be narrowed by the mark.
const ONE = '**PASS WITH DECISIONS** when there is no BLOCKER and at least one QUESTION.';
const PASS = '**PASS** when every criterion is delivered and proven, every task serves something, every hazard is owned and ' +
  'closed, the three sweeps are present and complete, no departure is found, and the findings are NOTEs only.';
const NAMED = '**With more than one story, the rules are applied per story**: a story\'s verdict comes from the findings ' +
  'that name it and from nothing else.';
const OWN = 'A story with no BLOCKER and a QUESTION of its own is PASS WITH DECISIONS.';
const NEITHER = 'A story with neither is PASS, whatever another story\'s verdict is.';
const DESIGN_VERDICT = 'The tags and the verdict rules below apply as written: RETURN on any BLOCKER, PASS WITH DECISIONS ' +
  'on a QUESTION and no BLOCKER, PASS when every clause is placed and the findings are NOTEs only.';

test('M13: one QUESTION still makes PASS WITH DECISIONS', { skip: 'red-test-TC-1: the mark changes no verdict' }, () => {
  says(verdicts(), ONE);
});

test('M13b: the verdict rules do not read the mark', { skip: 'red-test-TC-1: the mark is no verdict input' }, () => {
  assert.ok(!norm(verdicts()).includes(MARK), '"Verdict rules" names the mark');
});

test('M13c: PASS still takes NOTEs only', { skip: 'red-test-TC-1: a marked QUESTION is no PASS' }, () => {
  says(verdicts(), PASS);
});

test('M13d: a story\'s verdict comes from every finding that names it', { skip: 'red-test-TC-1: no finding is left out for its mark' }, () => {
  says(verdicts(), NAMED);
});

test('M13e: a QUESTION of its own still makes a story PASS WITH DECISIONS', { skip: 'red-test-TC-1: the mark changes no story\'s verdict' }, () => {
  says(verdicts(), OWN);
});

test('M13f: a story is PASS only with neither', { skip: 'red-test-TC-1: a story with a marked QUESTION is no PASS' }, () => {
  says(verdicts(), NEITHER);
});

test('M13g: the design review\'s verdicts', { skip: 'red-test-TC-1: the mark changes no verdict of a design review' }, () => {
  says(section(reviewer(), '## Mode design: one story\'s design, before its tasks'), DESIGN_VERDICT);
});

test('M14: step 2, a TC that changes what the user gets is yes', { skip: 'red-test-AC-4: a QUESTION about what the user gets is never marked no' }, () => {
  holds(blockStarting(section(reviewer(), '### 2. Extract the criteria'), '**A `TC-n` that changes'),
    "it is not the developer's to decide. Mark it `yes`.");
});

test('M15: step 6, extract or copy is not the planner\'s call', { skip: 'red-test-AC-1: the reviewer\'s pick answers extract or copy' }, () => {
  says(blockStarting(section(reviewer(), '### 6. Look for what is missing, not only what is mismapped'),
    '- **Parity with no extract-or-copy decision.**'),
    "It is a QUESTION: whether to widen the task to an extraction is not the planner's call: put your pick.");
});

const receives = () => section(reviewer(), '## What you receive, and what you must not');
const UNREAD = 'The same holds for a comment opening `# Decided at the gate`: it is the planner\'s list of the ' +
  'QUESTIONs it decided with your pick, and you never read it.';

test('M16: the reviewer never reads the decided comment', { skip: 'red-test-TC-1: the planner\'s list is never read' }, () => {
  says(receives(), UNREAD);
});

test('M16b: said directly after the planner\'s replies', { skip: 'red-test-TC-1: "the same" is the rule on the planner\'s replies' }, () => {
  const all = sentences(receives());
  const replies = all.findIndex((s) => s.startsWith("You never read the planner's replies to a report"));
  assert.notEqual(replies, -1, 'the sentence on the planner\'s replies is gone');
  assert.equal(all[replies + 1], UNREAD);
});

// ---------------------------------------------------------------------------------------------------------------
// A later review: M17 to M20.

const reReview = () => section(reviewer(), '## Re-review');
const EARLIER = '- An earlier QUESTION you marked';
const earlier = () => blockStarting(reReview(), EARLIER);
const CARRIES = 'Every QUESTION of this report carries the line, one marked `missed earlier` included.';
const DESIGN = 'This whole bullet holds on a later design review too, where the design doc counts as one of the items.';
const AGAIN = `${EARLIER} \`**Changes what the user gets:** no\` and gave a pick for may have been decided with that ` +
  'pick, with no person asked. Check it as any earlier finding, from the items: it is closed where the items now hold ' +
  'one of the options you put or settle it in a way they did not when you asked, or your pick changes no item. ' +
  'Where it is not closed, ask it again, with its mark written afresh from the items as they are now and never copied from the previous report. ' +
  `${CARRIES} ${DESIGN}`;

test('M17a: closed where the items hold one of the options put', { skip: 'red-test-TC-1: a decided QUESTION is closed from the items' }, () => {
  holds(earlier(), 'it is closed where the items now hold one of the options you put');
});

test('M17b: or where the pick changes no item', { skip: 'red-test-TC-1: a pick that changes nothing is not asked again' }, () => {
  holds(earlier(), ', or your pick changes no item.');
});

test('M17c: the bullet, whole', { skip: 'red-test-TC-1: an earlier marked QUESTION is closed or asked again' }, () => {
  assert.equal(earlier(), AGAIN);
});

test('M17d: it ends the list of "Re-review"', { skip: 'red-test-TC-1: one of the differences of a re-review' }, () => {
  const all = blocks(reReview());
  const full = all.findIndex((b) => b.startsWith('When the mode is `full`'));
  assert.notEqual(full, -1, 'no paragraph on the mode full');
  assert.ok((all[full - 1] ?? '').startsWith(EARLIER), 'the bullet before it is not the one on an earlier QUESTION');
});

test('M17e: or where the items settle it another way since it was asked', { skip: 'red-test-AC-3: a later review does not undo a person\'s answer' }, () => {
  holds(earlier(), 'or settle it in a way they did not when you asked');
});

test('M18: the mark is written afresh, never copied', { skip: 'red-test-TC-1: an old mark is not carried over' }, () => {
  holds(earlier(), 'its mark written afresh from the items as they are now and never copied from the previous report');
});

test('M19: every QUESTION of a later report carries the line', { skip: 'red-test-TC-1: the line is written in a later review too' }, () => {
  says(earlier(), CARRIES);
});

test('M20: the bullet holds on a later design review', { skip: 'red-test-TC-1: a design review\'s pick is in the design doc' }, () => {
  says(earlier(), DESIGN);
});
