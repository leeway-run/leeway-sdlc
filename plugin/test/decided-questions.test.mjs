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

test('M1: the mark line is the bullet after **Advice**', () => {
  const all = blocks(asked());
  const advice = all.findIndex((b) => b.startsWith('- **Advice**'));
  assert.notEqual(advice, -1, 'no **Advice** bullet');
  assert.ok((all[advice + 1] ?? '').startsWith(LINE), 'the bullet after **Advice** is not the mark line');
});

test('M2: every QUESTION carries it', () => {
  says(markBullet(), FIRST);
});

test('M3: no only when no option changes anything', () => {
  says(markBullet(), NO);
});

test('M4: an unclear QUESTION is yes', () => {
  says(markBullet(), YES);
});

test('M5: a QUESTION about an AC-n is always yes', () => {
  assert.ok(sentences(markBullet()).some((s) => s.startsWith(ABOUT) && s.endsWith('is always `yes`.')),
    `no sentence opens "${ABOUT}" and ends "is always \`yes\`."`);
});

test('M5b: a QUESTION about what the user gets is always yes', () => {
  holds(markBullet(), 'or what the user gets, is always `yes`.');
});

test('M6: every template that asks holds the bullet, whole', () => {
  assert.deepEqual(asking().filter((t) => !blocks(t.asked).includes(BULLET)).map((t) => t.title), []);
});

test('M6b: the coverage report and the design review at least ask', () => {
  const marked = asking().filter((t) => norm(t.asked).includes(MARK));
  assert.ok(marked.length >= 2, `${marked.length} templates ask with the mark`);
});

test('M7: the templates that hold the mark are those that ask', () => {
  assert.deepEqual(templates().filter((t) => t.all.includes(MARK)).map((t) => t.title), asking().map((t) => t.title));
});

const RAISES = 'The planner raises these as you write them, except a QUESTION you mark `no` and give a pick for: that ' +
  'one it decides with your pick, lists for the person, and the person may reopen it.';
const OWN_PICK = 'It never takes a pick of its own.';
const YOURS = "It is the planner's plan you are questioning, so the choices are yours to put.";

test('M8: the closing paragraph says which the planner decides', () => {
  says(closing(), RAISES);
});

test('M9: the planner never takes a pick of its own', () => {
  says(closing(), OWN_PICK);
});

test('M9b: the closing paragraph, whole', () => {
  assert.deepEqual(sentences(closing()), [RAISES, OWN_PICK, YOURS]);
});

test('M10: the four old sentences are gone', () => {
  const old = ['The planner raises these as you write them.', 'Only a human can decide it',
    'Each QUESTION needs a human answer', "is the human's call"];
  assert.deepEqual(old.filter((s) => norm(reviewer()).includes(s)), []);
});

// ---------------------------------------------------------------------------------------------------------------
// The tag, the verdict, steps 2 and 6, what the reviewer receives: M11 to M16.

const MEANS = 'The plan cannot settle it, and the answer changes the plan. A person answers it, unless you mark it as ' +
  'not changing what the user gets and give a pick ("Questions for the human")';

test('M11: what a QUESTION means, in the tag table', () => {
  const row = rows(section(reviewer(), '## Findings')).find((cells) => cells[0] === '**QUESTION**');
  assert.ok(row, 'no QUESTION row');
  assert.equal(row[1], MEANS);
});

const verdicts = () => section(reviewer(), '## Verdict rules');
const DECISIONS = '- **PASS WITH DECISIONS**';

test('M12: a QUESTION is answered, or decided with the pick', () => {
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

test('M13: one QUESTION still makes PASS WITH DECISIONS', () => {
  says(verdicts(), ONE);
});

test('M13b: the verdict rules do not read the mark', () => {
  assert.ok(!norm(verdicts()).includes(MARK), '"Verdict rules" names the mark');
});

test('M13c: PASS still takes NOTEs only', () => {
  says(verdicts(), PASS);
});

test('M13d: a story\'s verdict comes from every finding that names it', () => {
  says(verdicts(), NAMED);
});

test('M13e: a QUESTION of its own still makes a story PASS WITH DECISIONS', () => {
  says(verdicts(), OWN);
});

test('M13f: a story is PASS only with neither', () => {
  says(verdicts(), NEITHER);
});

test('M13g: the design review\'s verdicts', () => {
  says(section(reviewer(), '## Mode design: one story\'s design, before its tasks'), DESIGN_VERDICT);
});

test('M14: step 2, a TC that changes what the user gets is yes', () => {
  holds(blockStarting(section(reviewer(), '### 2. Extract the criteria'), '**A `TC-n` that changes'),
    "it is not the developer's to decide. Mark it `yes`.");
});

test('M15: step 6, extract or copy is not the planner\'s call', () => {
  says(blockStarting(section(reviewer(), '### 6. Look for what is missing, not only what is mismapped'),
    '- **Parity with no extract-or-copy decision.**'),
    "It is a QUESTION: whether to widen the task to an extraction is not the planner's call: put your pick.");
});

const receives = () => section(reviewer(), '## What you receive, and what you must not');
const UNREAD = 'The same holds for a comment opening `# Decided at the gate`: it is the planner\'s list of the ' +
  'QUESTIONs it decided with your pick, and you never read it.';

test('M16: the reviewer never reads the decided comment', () => {
  says(receives(), UNREAD);
});

test('M16b: said directly after the planner\'s replies', () => {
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

test('M17a: closed where the items hold one of the options put', () => {
  holds(earlier(), 'it is closed where the items now hold one of the options you put');
});

test('M17b: or where the pick changes no item', () => {
  holds(earlier(), ', or your pick changes no item.');
});

test('M17c: the bullet, whole', () => {
  assert.equal(earlier(), AGAIN);
});

test('M17d: it ends the list of "Re-review"', () => {
  const all = blocks(reReview());
  const full = all.findIndex((b) => b.startsWith('When the mode is `full`'));
  assert.notEqual(full, -1, 'no paragraph on the mode full');
  assert.ok((all[full - 1] ?? '').startsWith(EARLIER), 'the bullet before it is not the one on an earlier QUESTION');
});

test('M17e: or where the items settle it another way since it was asked', () => {
  holds(earlier(), 'or settle it in a way they did not when you asked');
});

test('M18: the mark is written afresh, never copied', () => {
  holds(earlier(), 'its mark written afresh from the items as they are now and never copied from the previous report');
});

test('M19: every QUESTION of a later report carries the line', () => {
  says(earlier(), CARRIES);
});

test('M20: the bullet holds on a later design review', () => {
  says(earlier(), DESIGN);
});

// ---------------------------------------------------------------------------------------------------------------
// The planner's side: G0 to G26, in plan-implementation. Where a later story adds sentences to a place held whole, the
// pin takes exactly those out first; elsewhere a sentence is held with its neighbours.

const PI = 'skills/plan-implementation/SKILL.md';
const planner = () => read(PI);
const questions = () => section(planner(), '### The QUESTIONs');
// Each sentence, whole, directly after the one before it.
const follow = (text, ...expected) => {
  const all = sentences(text);
  const at = all.indexOf(expected[0]);
  assert.deepEqual(at < 0 ? [] : all.slice(at, at + expected.length), expected);
};
// The paragraph "Decided at the gate", with its list and what follows it, up to the section's first paragraph.
const decided = () => {
  const text = questions();
  const start = text.search(/\*\*Decided\s+at\s+the\s+gate\.\*\*/);
  assert.notEqual(start, -1, 'no paragraph "Decided at the gate"');
  const end = text.slice(start).search(/A\s+verdict\s+of\s+PASS\s+WITH\s+DECISIONS/);
  assert.notEqual(end, -1, '"Decided at the gate" does not stand before the section\'s first paragraph');
  return text.slice(start, start + end);
};
const conditions = () => blocks(decided()).filter((b) => b.startsWith('- '));

const COMMENT = '`# Decided at the gate, of c<report>`';
const HELD = 'no `# Held on … for c<report>` comment';

const LINE_UNDER = 'Under each QUESTION the report has the line `**Changes what the user gets:** yes | no`.';
const ALL_FOUR = 'A QUESTION is decided at the gate, with no comment of its own and no escalation, only when all four hold.';
const FAILS = 'Where any one fails, it goes out as below:';
const C_LINE = '- its line reads `**Changes what the user gets:** no`. A missing line, `yes` or any other text counts as `yes`;';
const C_PICK = '- the report marks one of its options `(suggested)`: the reviewer has a pick;';
const C_WHERE = "- its row in the report's findings table names no `AC-n` under Location;";
const C_ROUND = '- the round check (below) would neither merge it with another QUESTION nor hold either of the two on the other, ' +
  'and no `# QUESTION` comment, on this story or another, has asked it already.';
const PICK = "The pick taken is the reviewer's, never one of your own.";
const ONLY_REPORTS = "This is for a report's QUESTIONs only: the product gaps, the interview with its departure questions, " +
  'the floor and repository questions, "Three RETURNs" and a design out of rounds are your own questions, and each is ' +
  'always an escalation.';
const UNMARKED = 'A report with no such line under a QUESTION is not a truncated report: "Gate the reply" checks nothing ' +
  'about the line, and that QUESTION goes out.';
const FIRSTLY = 'Do the decided ones first, in this order.';
const POST = 'Post **one comment on the story**, as `<alias>/planner`, with a body opening ' + COMMENT + ', `c<report>` ' +
  "being the first comment of that story's own report: one line per decided QUESTION, with its number, the question, " +
  "the reviewer's pick and the reviewer's reason, each as the report words it.";
const PER_STORY = "With several stories, each story that has a decided QUESTION gets its own comment, and a comment lists " +
  "that story's QUESTIONs and no other story's.";
const THEN = 'Then change what each pick changes, as an answer would: in a description or a task, or, for a design review, ' +
  'in the design doc or the technical criteria.';
const ONCE = 'There is one such comment per report on a story: it is posted before any `# QUESTION` or `# Held on` comment ' +
  'of that report, and no line is added to it later.';
const SAID = "Say in the session, with the report's `cN` and verdict, this comment's `cN` and how many QUESTIONs it decides.";
const WHICH = 'The report is a coverage report or a design review (step 3, "The design review"), whatever its verdict: ' +
  'the rule is the same for all.';
const RETURNED = 'On a RETURN the decided QUESTIONs are listed and put in the plan before the reply that lists the fixed ' +
  'BLOCKERs and before the next review, and every other QUESTION goes out and is waited on as before.';
const NOT_YET = 'A design review that is out of rounds (step 3, "Out of rounds") is not sorted yet: nothing of it is ' +
  'decided, listed or changed while the person is asked how to go on.';
const ONCE_MORE = 'On *Review the design once more* its QUESTIONs are sorted first, as "Fixing a RETURN" says.';
const STOPPED = 'On *Stop planning it* nothing of it is sorted.';
const COUNTS = 'Wherever this skill says every QUESTION of a report is answered, one decided here counts as answered, by ' +
  'its line in that comment.';
const UNSORTED = 'On resume, a report with QUESTIONs, no such comment, no `# QUESTION` comment and ' + HELD + ' has not ' +
  'been sorted: do it now, unless it is a design review out of rounds.';
const NOT_THERE = 'With the comment posted, put each pick it lists into the plan where it is not there yet.';

// The last line of the decided comment, which LWY-422.3 adds after "each as the report words it.".
const LAST_LINE = 'Its last line reads: *To reopen a line, ask plan-implementation in a session: reopen `<n>` of `c<report>` ' +
  "on `<ref>`.*, with the report's `cN` and the story's ref written out.";
// A later story's text is taken out of its one place, so that the rest is held whole with it or without it.
const without = (text, before, later) => text.replace(`${before} ${later}`, () => before);

test('G0: "Decided at the gate" is these sentences and no other', { skip: 'red-test-AC-4: no "Decided at the gate" paragraph yet' }, () => {
  const whole = ['**Decided at the gate.**', LINE_UNDER, ALL_FOUR, FAILS, C_LINE, C_PICK, C_WHERE, C_ROUND, PICK, ONLY_REPORTS,
    UNMARKED, FIRSTLY, POST, PER_STORY, THEN, ONCE, SAID, WHICH, RETURNED, NOT_YET, ONCE_MORE, STOPPED, COUNTS, UNSORTED,
    NOT_THERE].join(' ');
  assert.equal(without(norm(decided()), 'each as the report words it.', LAST_LINE), norm(whole));
});

test('G1: all four conditions decide a QUESTION', { skip: 'red-test-AC-1: a marked QUESTION is not decided yet' }, () => {
  says(decided(), ALL_FOUR);
});

test('G1b: the paragraph reads the reviewer\'s line', { skip: 'red-test-AC-1: the planner does not read the mark yet' }, () => {
  says(decided(), LINE_UNDER);
});

test('G1c: the paragraph stands right under the heading', { skip: 'red-test-AC-2: no "Decided at the gate" paragraph yet' }, () => {
  assert.ok((blocks(questions())[1] ?? '').startsWith('**Decided at the gate.** '), 'another paragraph is first');
});

test('G2a: a QUESTION marked yes, or with no line, goes out', { skip: 'red-test-AC-1: no condition on the mark yet' }, () => {
  assert.equal(conditions()[0], C_LINE);
});

test('G2b: a QUESTION with no pick goes out', { skip: 'red-test-AC-1: no condition on the pick yet' }, () => {
  assert.equal(conditions()[1], C_PICK);
});

test('G2c: a QUESTION with an AC-n under Location goes out', { skip: 'red-test-AC-4: no condition on the Location yet' }, () => {
  assert.equal(conditions()[2], C_WHERE);
});

test('G2d: a QUESTION merged, held or already asked on any story goes out', { skip: 'red-test-AC-4: no condition on the round check yet' }, () => {
  assert.equal(conditions()[3], C_ROUND);
});

test('G2e: there are exactly four conditions', { skip: 'red-test-TC-1: no list of conditions yet' }, () => {
  assert.equal(conditions().length, 4);
});

test('G3: a QUESTION that fails a condition goes out', { skip: 'red-test-AC-1: every other QUESTION is not said to go out yet' }, () => {
  says(decided(), FAILS);
});

test('G4: the pick is never the planner\'s', { skip: 'red-test-AC-2: no rule on whose pick is taken yet' }, () => {
  says(decided(), PICK);
});

test('G5: the planner\'s own questions are never decided', { skip: 'red-test-AC-4: its own questions are not excepted yet' }, () => {
  says(decided(), ONLY_REPORTS);
});

test('G6: the decided ones are one comment, by the planner', { skip: 'red-test-AC-2: no decided comment yet' }, () => {
  says(decided(), POST);
});

test('G6b: the decided ones come first', { skip: 'red-test-TC-2: no order yet' }, () => {
  follow(decided(), FIRSTLY, POST);
});

test('G7: a line holds the number, the question, the pick and the reason', { skip: 'red-test-AC-2: no decided comment yet' }, () => {
  holds(decided(), "one line per decided QUESTION, with its number, the question, the reviewer's pick and the reviewer's reason");
});

test('G7b: a pick is put in the plan, the design doc included', { skip: 'red-test-TC-2: a pick is put nowhere yet' }, () => {
  says(decided(), THEN);
});

test('G8: one comment per report, before any QUESTION or Held on comment', { skip: 'red-test-TC-2: no decided comment yet' }, () => {
  says(decided(), ONCE);
});

test('G9: each story\'s comment lists its own QUESTIONs', { skip: 'red-test-TC-2: no decided comment yet' }, () => {
  says(decided(), PER_STORY);
});

test('G9b: c<report> is the story\'s own report', { skip: 'red-test-TC-2: no decided comment yet' }, () => {
  holds(decided(), "`c<report>` being the first comment of that story's own report");
});

test('G10: the session names the comment', { skip: 'red-test-AC-2: the session does not name a decided comment yet' }, () => {
  says(decided(), SAID);
});

test('G11: a RETURN\'s QUESTIONs are sorted before the fix and the next review', { skip: 'red-test-TC-2: no rule for a RETURN yet' }, () => {
  says(decided(), RETURNED);
});

test('G12: a coverage report or a design review, whatever its verdict', { skip: 'red-test-TC-2: no rule on which reports yet' }, () => {
  says(decided(), WHICH);
});

test('G12b: a design review out of rounds is not sorted', { skip: 'red-test-TC-2: no rule for a design out of rounds yet' }, () => {
  says(decided(), NOT_YET);
});

test('G12c: it is sorted first on Review the design once more', { skip: 'red-test-TC-2: no rule for a design out of rounds yet' }, () => {
  says(decided(), ONCE_MORE);
});

test('G12d: nothing is sorted on Stop planning it', { skip: 'red-test-TC-2: no rule for a design out of rounds yet' }, () => {
  says(decided(), STOPPED);
});

test('G13: a decided QUESTION counts as answered', { skip: 'red-test-TC-2: a decided QUESTION is not counted as answered yet' }, () => {
  says(decided(), COUNTS);
});

test('G14: on resume an unsorted report is sorted', { skip: 'red-test-TC-2: no resume for an unsorted report yet' }, () => {
  says(decided(), UNSORTED);
});

test('G14b: a report with a Held on comment counts as sorted', { skip: 'red-test-TC-2: no resume for an unsorted report yet' }, () => {
  assert.ok(sentences(decided()).some((s) => s.includes('has not been sorted') && s.includes(HELD)), `not: ${HELD}`);
});

test('G15: on resume the listed picks are put in the plan', { skip: 'red-test-TC-2: no resume for a decided comment yet' }, () => {
  says(decided(), NOT_THERE);
});

test('G16: a report with no mark is not truncated, and the gate of the reply does not read it', { skip: 'red-test-TC-1: a missing line is not said to be no truncation yet' }, () => {
  assert.deepEqual([
    sentences(decided()).includes(UNMARKED),
    norm(section(planner(), '### Gate the reply')).includes(MARK),
  ], [true, false]);
});

const DECIDES = 'A verdict of PASS WITH DECISIONS has QUESTIONs.';
const OTHERS = 'Some are decided at the gate (above); only the others are posted, raised and waited on, unless a person ' +
  'reopens a line.';
const VERDICT_ROW = "The verdict is the story's own row of `## Verdict per story`, and a QUESTION is posted on the story " +
  'it names and on no other.';

const POST_EACH = 'Post each QUESTION as **its own top-level comment** on the story, as `<alias>/planner` (`comment add <story> ' +
  '--stdin body`), with a body opening `# QUESTION <n> of c<report>`, where `c<report>` is the report\'s first comment.';
const FIRST_PARAGRAPH = [DECIDES, OTHERS, VERDICT_ROW, POST_EACH,
  'Then raise its escalation with `"comment"` set to that QUESTION comment\'s `cN` (the options, the pick and the advice ' +
    'are the report\'s, as written: an independent reviewer asks this about your plan, so you do not choose for it; the ' +
    'context the QUESTION and the findings it rests on, in plain lines, so a person decides it from the escalation alone).',
  'You may add your own view at the end of the context, named as the planner\'s.',
  'A report that gives no options for a QUESTION: write 2 to 5 yourself, mark none, and say in Advice that the reviewer ' +
    'gave none.',
  'A comment holds one open escalation, and a reply has no `cN`, so each QUESTION needs a top-level comment of its own.',
  'They are questions about the plan, not the gate decision.'].join(' ');

test('G17: the first paragraph says some are decided', { skip: 'red-test-AC-2: every QUESTION is still a human\'s only' }, () => {
  assert.equal(blockStarting(questions(), 'A verdict of PASS WITH DECISIONS'), FIRST_PARAGRAPH);
});

test('G17b: no QUESTION is one only a human can answer', { skip: 'red-test-AC-2: the old sentence is still there' }, () => {
  assert.ok(!norm(questions()).includes('QUESTIONs only a human can answer'), 'the old sentence is still there');
});

const ALL_DECIDED = 'A report whose QUESTIONs were all decided at the gate has nothing to wait on: the reply is posted as ' +
  'soon as the picks are in the plan.';
const WAIT_PARAGRAPH = ['Wait on every QUESTION\'s escalation at once (step 0, "Wait, then read").',
  'On an answer, or on resume, raise a held QUESTION (one the report has with no comment yet), unless an answer settled ' +
    'it, and wait on it the same way.',
  'When every one is answered, change what an answer changes in a description or a task, then **reply to the report** ' +
    '(`comment add <story> --parent cN --stdin body`) with a body opening `# QUESTIONs applied`: one line per escalation, ' +
    'its answer and what it changed, or that it changed nothing, one line per QUESTION decided at the gate, its pick and ' +
    'what it changed, and one line per held QUESTION an answer settled.',
  'That reply is what makes them applied.',
  'Say so.',
  ALL_DECIDED,
  'A round trip still in flight decides when the session stops (step 1).'];
const waiting = () => blockStarting(questions(), "Wait on every QUESTION's escalation at once");
const NOT_HELD = "A QUESTION on a line of the report's " + COMMENT + ' comment is decided, not held.';

test('G18: the applied reply lists the decided ones', { skip: 'red-test-TC-2: the reply does not list decided QUESTIONs yet' }, () => {
  const [wait, ...rest] = WAIT_PARAGRAPH;
  assert.equal(waiting(), [wait, NOT_HELD, ...rest].join(' '));
});

test('G19: a report with nothing to wait on gets its reply', { skip: 'red-test-TC-2: no reply rule for an all decided report yet' }, () => {
  follow(questions(), 'Say so.', ALL_DECIDED);
});

test('G20: a decided QUESTION is not a held one', { skip: 'red-test-TC-2: a decided QUESTION reads as held' }, () => {
  follow(questions(), WAIT_PARAGRAPH[0], NOT_HELD, WAIT_PARAGRAPH[1]);
});

// The three sentences LWY-422.3 adds after those on a comment with no escalation.
const REOPENED = "A reopened line is a comment opening `# QUESTION <n> of c<report>` whose number is a line of the story's " +
  COMMENT + ' comment. For the move to `ready` and for `run`, the latest coverage report\'s QUESTIONs include every ' +
  'reopened line of another report of the story, whenever it was posted. A report\'s QUESTIONs are applied when it has a ' +
  '`# QUESTIONs applied` reply newer than its newest `# QUESTION` comment.';
const OPEN_ONE = 'It is a QUESTION open, never an answered one: its escalation is raised now, with no second comment, and ' +
  'waited on with the others.';

test('G21: a QUESTION comment with no escalation is a QUESTION open', { skip: 'red-test-TC-2: that state is not named yet' }, () => {
  const whole = ['**A report\'s QUESTIONs are the escalations on the comments opening `# QUESTION … of c<report>`**; ' +
      'an escalation on no comment, or on the report itself, is not one.',
    'A comment opening `# QUESTION` with no escalation on it is a session that ended between the two calls.',
    OPEN_ONE,
    'Say in the session, in this order: answer every QUESTION; this session applies the answers as they come, then moves ' +
      'the story to `ready` (if it has ended, run plan-implementation to apply them and move it).',
    '`run` refuses the story until they are applied.'].join(' ');
  assert.equal(without(blockStarting(questions(), "**A report's QUESTIONs are"), OPEN_ONE, REOPENED), whole);
});

test('G22: a decided QUESTION is not raised', { skip: 'red-test-AC-2: every QUESTION is still raised' }, () => {
  follow(section(planner(), '### Post the full report, then stop at the gate'),
    'Raise the QUESTIONs, when the report has any (below), wait on them and apply their answers.',
    'A QUESTION decided at the gate (below) is not raised.',
    'Then, with QUESTIONs or none, say where each story is, at `ready` or at the plan gate.');
});

// The start table stands inside a list item, so its lines are indented.
const startRows = () =>
  rows(section(planner(), '## 0. Orient: the binding, the process, the type').split('\n').map((line) => line.trim()).join('\n'));
const UNSORTED_CELL = 'the plan gate, with the latest report holding QUESTIONs, no `# QUESTION … of c<report>` comment for ' +
  'it, ' + HELD + ' and no `# QUESTIONs applied` reply (step 8, "The QUESTIONs")';
const APPLY_CELL = "the plan gate, or `ready` with no step, with the latest report's QUESTIONs answered and not applied " +
  '(step 8, "The QUESTIONs")';
const unsortedRow = () => {
  const row = startRows().find((cells) => cells[0].startsWith('the plan gate, with the latest report holding QUESTIONs'));
  assert.ok(row, 'no row for a report not yet sorted');
  return row;
};
const at = (first) => startRows().findIndex((cells) => cells[0] === first);
const WITH_ONE = 'With a ' + COMMENT + ' comment for that report: put each pick it lists into the plan where it is not ' +
  'there yet.';
const WITH_NONE = 'With none: the session ended before its QUESTIONs were sorted, so sort them now as that paragraph says.';
const REST = 'Every QUESTION not on that comment is then raised and waited on as the section says, and the reply follows, ' +
  'with the move where that section gives one';

test('G23: step 0 has the row, above "answered and not applied"', { skip: 'red-test-TC-2: no row for a report not yet sorted' }, () => {
  assert.equal(startRows()[at(APPLY_CELL) - 1]?.[0], UNSORTED_CELL);
});

test('G23b: the row does not take a story with a Held on comment', { skip: 'red-test-TC-2: no row for a report not yet sorted' }, () => {
  holds(unsortedRow()[0], HELD);
});

test('G23c: the row is not the one without that condition', { skip: 'red-test-TC-2: no row for a report not yet sorted' }, () => {
  assert.ok(!unsortedRow()[0].includes('comment for it and no `# QUESTIONs applied` reply'), 'the Held on condition is gone');
});

test('G23d: the row stands below the seam review\'s', { skip: 'red-test-TC-2: no row for a report not yet sorted' }, () => {
  const seam = startRows().findIndex((cells) => cells[0].startsWith('the plan gate, in a project with a seam review due'));
  assert.ok(seam >= 0 && at(UNSORTED_CELL) > seam, 'not below the seam row');
});

test('G24: the row\'s second cell, whole', { skip: 'red-test-TC-2: no row for a report not yet sorted' }, () => {
  assert.equal(unsortedRow()[1], ['carry on at step 8, "The QUESTIONs", "Decided at the gate".', WITH_ONE, WITH_NONE, REST].join(' '));
});

test('G24a: with a decided comment the picks are put in the plan', { skip: 'red-test-TC-2: no resume between the comment and the edits' }, () => {
  holds(unsortedRow()[1], WITH_ONE);
});

test('G24b: with none the report is sorted', { skip: 'red-test-TC-2: no resume between the report and the comment' }, () => {
  holds(unsortedRow()[1], WITH_NONE);
});

test('G24c: the others are raised, with the move only where one is given', { skip: 'red-test-TC-2: no resume before the first QUESTION comment' }, () => {
  holds(unsortedRow()[1], REST);
});

const EXCEPT = "A QUESTION decided at the gate is the one exception: it is a line of the story's " + COMMENT +
  ' comment, with no comment of its own and no escalation.';

test('G25: "Done when" excepts a decided QUESTION', { skip: 'red-test-AC-2: "Done when" still asks a comment for every QUESTION' }, () => {
  const done = section(planner(), '## Done when');
  follow(done, 'A story whose QUESTION is asked on another story has its `# Held on` comment in place of that QUESTION\'s own.',
    EXCEPT);
  assert.ok(blocks(done).some((b) => b.endsWith(EXCEPT)), 'the exception does not end its paragraph');
});

test('G26: the reviewer is not given the decided comment', { skip: 'red-test-TC-1: the delegation does not name it yet' }, () => {
  follow(section(planner(), '### Delegate to the divergence reviewer with ids, not a story'),
    'Your replies to it (`# QUESTIONs applied`, `# BLOCKERs fixed`) are your account, and the reviewer never reads them.',
    'Neither does it read your `# Decided at the gate` comment.',
    'The `# Departures` list is the one text of yours the reviewer is given, by its `cN`: it quotes clauses and what the ' +
      'plan would do, and says nothing of which task covers what.');
});

// ---------------------------------------------------------------------------------------------------------------
// PROCESS: C1 to C8. RUN: K1.

const contract = () => read('PROCESS.md');
const asks = () => section(contract(), '## Questions to the human are escalations');
const gate = () => section(contract(), '## The plan gate');
const ASKED_FIRST = '**No agent asks the human a question in the terminal.** A question for the human is a Leeway ' +
  'escalation, because an escalation keeps the options that were put and the argument for each, and the human\'s answer, ' +
  'as a decision record on the issue. This replaces "returns `BLOCKED`" for anything the human must decide; an ' +
  'implementer still writes the doubt it can live with under *Uncertainties*.';
const KIND = '**One kind of question is not put to the human at all.**';
const TERMINAL = 'Nothing about it is asked in the terminal.';
const NO_OTHER = "No other question is decided this way: not an agent's own, and not one the reviewer did not mark.";
const EXCEPTION = [
  KIND,
  'A QUESTION of a plan review that the reviewer marks as not changing what the user gets, and gives a pick for, is ' +
    'decided with that pick by the planner and listed in a comment opening ' + COMMENT + ' (`plan-implementation`, ' +
    '"The QUESTIONs", which still sends some of those to a person).',
  'It is still a record on the issue, a person may reopen any line, and a reopened line is an escalation like any other.',
  TERMINAL,
  NO_OTHER,
].join(' ');
const exception = () => blockStarting(asks(), KIND);

test('C0: the paragraph on the exception, whole', { skip: 'red-test-AC-4: PROCESS has no exception yet' }, () => {
  assert.equal(exception(), EXCEPTION);
});

test('C1: PROCESS names the one kind not put to the human', { skip: 'red-test-AC-4: PROCESS has no exception yet' }, () => {
  holds(asks(), KIND);
});

test('C2: nothing about it is asked in the terminal', { skip: 'red-test-AC-4: PROCESS has no exception yet' }, () => {
  says(exception(), TERMINAL);
});

test('C3: no other question is decided this way', { skip: 'red-test-AC-4: PROCESS has no exception yet' }, () => {
  says(exception(), NO_OTHER);
});

test('C4: the first paragraph is unchanged, with the exception directly after it', { skip: 'red-test-TC-3: no paragraph after the first one yet' }, () => {
  const [, first, next, after] = blocks(asks());
  assert.deepEqual([first, next?.startsWith(KIND), after?.startsWith("Write the escalation's fields to a file")],
    [ASKED_FIRST, true, true]);
});

const POSTS = 'The orchestrator posts each story its own part of the report as a comment on that story (the rows and ' +
  'findings that name it and the shared parts; `plan-implementation`, "Post the full report"), decides each QUESTION the ' +
  'reviewer marked as not changing what the user gets and gave a pick for, unless `plan-implementation` ("The QUESTIONs") ' +
  'still sends it to a person, listing them in one comment per story opening ' + COMMENT + '.';
const RAISED = 'Every other QUESTION is raised: it posts each QUESTION as its own top-level comment opening ' +
  "`# QUESTION <n> of c<report>` (`c<report>` the report's first comment) with one escalation on it, and waits on them.";
const RUN_READS = '`run` reads the gate from the step and the record: it refuses a story with no coverage report, one still at ' +
  'the plan gate, and one whose latest report has a QUESTION open, or answered and not applied.';
const NO_ANSWER = 'A QUESTION decided at the gate needs no answer: its pick is put in the plan once it is listed, and the ' +
  'same reply names it.';
// What LWY-422.3 adds after it, at the end of item 3.
const HOLDS_RUN = 'A reopened line is a QUESTION open again: `run` refuses the story, and a task of it run on its own, until ' +
  'it is answered and applied.';

test('C5: the plan gate decides the marked ones and raises the others', { skip: 'red-test-AC-1: PROCESS raises every QUESTION' }, () => {
  follow(gate(), POSTS, RAISED, "A report's QUESTIONs are the escalations on those comments.");
});

test('C6: a decided QUESTION needs no answer', { skip: 'red-test-TC-2: PROCESS does not say how a decided one is applied' }, () => {
  follow(gate(), '**No task starts before the move to `ready`**, and an answer to a QUESTION is not that move.',
  'With QUESTIONs, the order is: answer them, and `plan-implementation` applies the answers (the session waiting on them ' +
    'does, or a re-invoke once it has ended; it replies `# QUESTIONs applied` to the report) and then moves the story to ' +
    '`ready` on PASS WITH DECISIONS, with the same comment.',
  NO_ANSWER, RUN_READS);
  const item = blocks(gate()).find((b) => b.includes(NO_ANSWER));
  assert.equal(without(item, RUN_READS, HOLDS_RUN).split(NO_ANSWER)[1], ` ${RUN_READS}`);
});

test('C7: why a pick may decide it', { skip: 'red-test-AC-2: "Why" still sends every QUESTION to a person' }, () => {
  follow(gate(), 'A decision stays with a human because the reviewer only measures divergence: whether a divergence is a ' +
    'defect or a choice is a judgement about intent, so a QUESTION or a BLOCKER that needs one goes to a person, and the ' +
    'story does not move until it is answered.',
  "A QUESTION whose answer changes nothing the user gets is not a judgement about intent: the reviewer's pick decides it, " +
    'on a list the person can overrule.',
  '**What is lost:** it checks the plan against the story, not the story against what anyone wanted.');
});

test('C8: the Records row holds the decided line', { skip: 'red-test-AC-2: Records knows no decided comment' }, () => {
  const row = rows(section(contract(), '## Records')).find((cells) => cells[0] === 'plan gate');
  const head = 'the coverage report as a comment per story by `<div>/reviewer` (`<div>` is the divergence reviewer\'s alias); ' +
    'a QUESTION decided at the gate as a line of the one comment by `<alias>/planner` opening ' + COMMENT +
    ', otherwise each QUESTION in it a top-level comment of its own opening `# QUESTION <n> of c<report>`';
  assert.equal(row?.[1].slice(0, head.length), head);
});

const DECIDED_BY = "Each QUESTION is answered by a person, or decided by the planner with the reviewer's pick and listed " +
  'in a comment opening ' + COMMENT + ', before any task starts.';
const applied = () => blockStarting(section(read('skills/run/SKILL.md'), '### Preconditions: all of them, or do not start'),
  "- **The latest report's QUESTIONs are answered and applied**");

// The four sentences LWY-422.3 adds after the bullet's first one.
const FIRST_READ = '- **The latest report\'s QUESTIONs are answered and applied**: every escalation on a comment opening ' +
  "`# QUESTION … of c<report>`, where `c<report>` is that report's first comment, has an answer (`escalations[].answer`), " +
  'and the report has a reply opening `# QUESTIONs applied`.';
const NEWER = 'The reply counts only when it is newer than the newest of those comments: a line reopened after it is a ' +
  'QUESTION open again. A comment opening `# QUESTION` with no escalation on it is a QUESTION open. A comment opening ' +
  '`# QUESTION <n> of c<other>` that names another report of the story (an earlier coverage report, or a design review), ' +
  "where `<n>` is a line of the story's comment opening `# Decided at the gate, of c<other>`, is a reopened line of that " +
  'report, whenever it was posted, and is held to the same two conditions against it. Any other `# QUESTION` comment of ' +
  'another report belongs to a review the latest report replaced, and holds nothing.';

test('K1: run\'s precondition takes a decided QUESTION', { skip: 'red-test-AC-2: run still asks a human answer for each' }, () => {
  assert.equal(without(applied(), FIRST_READ, NEWER), [FIRST_READ, DECIDED_BY,
    'One open waits on that answer; answered and not applied waits on `plan-implementation`, which applies them.',
    'A report with no QUESTION needs no reply.'].join(' '));
});

test('K1b: no QUESTION needs a human answer', { skip: 'red-test-AC-2: the old sentence is still there' }, () => {
  assert.ok(!applied().includes('needs a human answer'), 'the old sentence is still there');
});
