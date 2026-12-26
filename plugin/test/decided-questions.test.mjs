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
  'its line in that comment, until a person reopens that line.';
const UNSORTED = 'On resume, a report with QUESTIONs, no such comment, no `# QUESTION` comment and ' + HELD + ' has not ' +
  'been sorted: do it now, unless it is a design review out of rounds.';
const NOT_THERE = 'With the comment posted, put each pick it lists, but for a line a person has reopened, into the ' +
  'plan where it is not there yet.';

// A later story's sentences are taken out of their one place, so that the rest is held whole with them or without them.
// They are told by how they open, one each and in order: their words are the later story's to pin.
const without = (text, after, openings) => {
  const all = text.split(/(?<=[.!?](?:\*\*)?)\s+/);
  const next = all.findIndex((s) => s.endsWith(after)) + 1;
  if (next && openings.every((opening, i) => all[next + i]?.startsWith(opening))) all.splice(next, openings.length);
  return all.join(' ');
};

test('G0: "Decided at the gate" is these sentences and no other', () => {
  const whole = ['**Decided at the gate.**', LINE_UNDER, ALL_FOUR, FAILS, C_LINE, C_PICK, C_WHERE, C_ROUND, PICK, ONLY_REPORTS,
    UNMARKED, FIRSTLY, POST, PER_STORY, THEN, ONCE, SAID, WHICH, RETURNED, NOT_YET, ONCE_MORE, STOPPED, COUNTS, UNSORTED,
    NOT_THERE].join(' ');
  assert.equal(without(norm(decided()), 'each as the report words it.', ['Its last line ']), norm(whole));
});

test('G1: all four conditions decide a QUESTION', () => {
  says(decided(), ALL_FOUR);
});

test('G1b: the paragraph reads the reviewer\'s line', () => {
  says(decided(), LINE_UNDER);
});

test('G1c: the paragraph stands right under the heading', () => {
  assert.ok((blocks(questions())[1] ?? '').startsWith('**Decided at the gate.** '), 'another paragraph is first');
});

test('G2a: a QUESTION marked yes, or with no line, goes out', () => {
  assert.equal(conditions()[0], C_LINE);
});

test('G2b: a QUESTION with no pick goes out', () => {
  assert.equal(conditions()[1], C_PICK);
});

test('G2c: a QUESTION with an AC-n under Location goes out', () => {
  assert.equal(conditions()[2], C_WHERE);
});

test('G2d: a QUESTION merged, held or already asked on any story goes out', () => {
  assert.equal(conditions()[3], C_ROUND);
});

test('G2e: there are exactly four conditions', () => {
  assert.equal(conditions().length, 4);
});

test('G3: a QUESTION that fails a condition goes out', () => {
  says(decided(), FAILS);
});

test('G4: the pick is never the planner\'s', () => {
  says(decided(), PICK);
});

test('G5: the planner\'s own questions are never decided', () => {
  says(decided(), ONLY_REPORTS);
});

test('G6: the decided ones are one comment, by the planner', () => {
  says(decided(), POST);
});

test('G6b: the decided ones come first', () => {
  follow(decided(), FIRSTLY, POST);
});

test('G7: a line holds the number, the question, the pick and the reason', () => {
  holds(decided(), "one line per decided QUESTION, with its number, the question, the reviewer's pick and the reviewer's reason");
});

test('G7b: a pick is put in the plan, the design doc included', () => {
  says(decided(), THEN);
});

test('G8: one comment per report, before any QUESTION or Held on comment', () => {
  says(decided(), ONCE);
});

test('G9: each story\'s comment lists its own QUESTIONs', () => {
  says(decided(), PER_STORY);
});

test('G9b: c<report> is the story\'s own report', () => {
  holds(decided(), "`c<report>` being the first comment of that story's own report");
});

test('G10: the session names the comment', () => {
  says(decided(), SAID);
});

test('G11: a RETURN\'s QUESTIONs are sorted before the fix and the next review', () => {
  says(decided(), RETURNED);
});

test('G12: a coverage report or a design review, whatever its verdict', () => {
  says(decided(), WHICH);
});

test('G12b: a design review out of rounds is not sorted', () => {
  says(decided(), NOT_YET);
});

test('G12c: it is sorted first on Review the design once more', () => {
  says(decided(), ONCE_MORE);
});

test('G12d: nothing is sorted on Stop planning it', () => {
  says(decided(), STOPPED);
});

test('G13: a decided QUESTION counts as answered', () => {
  says(decided(), COUNTS);
});

test('G14: on resume an unsorted report is sorted', () => {
  says(decided(), UNSORTED);
});

test('G14b: a report with a Held on comment counts as sorted', () => {
  assert.ok(sentences(decided()).some((s) => s.includes('has not been sorted') && s.includes(HELD)), `not: ${HELD}`);
});

test('G15: on resume the listed picks are put in the plan', () => {
  says(decided(), NOT_THERE);
});

test('G16: a report with no mark is not truncated, and the gate of the reply does not read it', () => {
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

test('G17: the first paragraph says some are decided', () => {
  assert.equal(blockStarting(questions(), 'A verdict of PASS WITH DECISIONS'), FIRST_PARAGRAPH);
});

test('G17b: no QUESTION is one only a human can answer', () => {
  assert.ok(!norm(questions()).includes('QUESTIONs only a human can answer'), 'the old sentence is still there');
});

const ALL_DECIDED = 'A report whose QUESTIONs were all decided at the gate, with no line reopened, has nothing to wait ' +
  'on: the reply is posted as soon as the picks are in the plan.';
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

test('G18: the applied reply lists the decided ones', () => {
  const [wait, ...rest] = WAIT_PARAGRAPH;
  assert.equal(waiting(), [wait, NOT_HELD, ...rest].join(' '));
});

test('G19: a report with nothing to wait on gets its reply', () => {
  follow(questions(), 'Say so.', ALL_DECIDED);
});

test('G20: a decided QUESTION is not a held one', () => {
  follow(questions(), WAIT_PARAGRAPH[0], NOT_HELD, WAIT_PARAGRAPH[1]);
});

const OPEN_ONE = 'It is a QUESTION open, never an answered one: its escalation is raised now, with no second comment, and ' +
  'waited on with the others.';

test('G21: a QUESTION comment with no escalation is a QUESTION open', () => {
  const whole = ['**A report\'s QUESTIONs are the escalations on the comments opening `# QUESTION … of c<report>`**; ' +
      'an escalation on no comment, or on the report itself, is not one.',
    'A comment opening `# QUESTION` with no escalation on it is a session that ended between the two calls.',
    OPEN_ONE,
    'Say in the session, in this order: answer every QUESTION; this session applies the answers as they come, then moves ' +
      'the story to `ready` (if it has ended, run plan-implementation to apply them and move it).',
    '`run` refuses the story until they are applied.'].join(' ');
  assert.equal(without(blockStarting(questions(), "**A report's QUESTIONs are"), OPEN_ONE,
    ['A reopened line ', 'For the move ', "A report's QUESTIONs are applied "]), whole);
});

test('G22: a decided QUESTION is not raised', () => {
  follow(section(planner(), '### Post the full report, then stop at the gate'),
    'Raise the QUESTIONs, when the report has any (below), wait on them and apply their answers.',
    'A QUESTION decided at the gate (below) is not raised, unless a person reopens its line.',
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

test('G23: step 0 has the row, above "answered and not applied"', () => {
  assert.equal(startRows()[at(APPLY_CELL) - 1]?.[0], UNSORTED_CELL);
});

test('G23b: the row does not take a story with a Held on comment', () => {
  holds(unsortedRow()[0], HELD);
});

test('G23c: the row is not the one without that condition', () => {
  assert.ok(!unsortedRow()[0].includes('comment for it and no `# QUESTIONs applied` reply'), 'the Held on condition is gone');
});

test('G23d: the row stands below the seam review\'s', () => {
  const seam = startRows().findIndex((cells) => cells[0].startsWith('the plan gate, in a project with a seam review due'));
  assert.ok(seam >= 0 && at(UNSORTED_CELL) > seam, 'not below the seam row');
});

test('G24: the row\'s second cell, whole', () => {
  assert.equal(unsortedRow()[1], ['carry on at step 8, "The QUESTIONs", "Decided at the gate".', WITH_ONE, WITH_NONE, REST].join(' '));
});

test('G24a: with a decided comment the picks are put in the plan', () => {
  holds(unsortedRow()[1], WITH_ONE);
});

test('G24b: with none the report is sorted', () => {
  holds(unsortedRow()[1], WITH_NONE);
});

test('G24c: the others are raised, with the move only where one is given', () => {
  holds(unsortedRow()[1], REST);
});

const EXCEPT = 'A QUESTION decided at the gate, and not reopened, is the one exception: it is a line of the ' +
  "story's " + COMMENT + ' comment, with no comment of its own and no escalation.';

test('G25: "Done when" excepts a decided QUESTION', () => {
  const done = section(planner(), '## Done when');
  follow(done, 'A story whose QUESTION is asked on another story has its `# Held on` comment in place of that QUESTION\'s own.',
    EXCEPT);
  assert.ok(blocks(done).some((b) => b.endsWith(EXCEPT)), 'the exception does not end its paragraph');
});

test('G26: the reviewer is not given the decided comment', () => {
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

test('C0: the paragraph on the exception, whole', () => {
  assert.equal(exception(), EXCEPTION);
});

test('C1: PROCESS names the one kind not put to the human', () => {
  holds(asks(), KIND);
});

test('C2: nothing about it is asked in the terminal', () => {
  says(exception(), TERMINAL);
});

test('C3: no other question is decided this way', () => {
  says(exception(), NO_OTHER);
});

test('C4: the first paragraph is unchanged, with the exception directly after it', () => {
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
const NO_ANSWER = 'A QUESTION decided at the gate needs no answer unless a person reopens its line: its pick is put in ' +
  'the plan once it is listed, and the same reply names it.';

test('C5: the plan gate decides the marked ones and raises the others', () => {
  follow(gate(), POSTS, RAISED, "A report's QUESTIONs are the escalations on those comments.");
});

test('C6: a decided QUESTION needs no answer', () => {
  follow(gate(), '**No task starts before the move to `ready`**, and an answer to a QUESTION is not that move.',
  'With QUESTIONs, the order is: answer them, and `plan-implementation` applies the answers (the session waiting on them ' +
    'does, or a re-invoke once it has ended; it replies `# QUESTIONs applied` to the report) and then moves the story to ' +
    '`ready` on PASS WITH DECISIONS, with the same comment.',
  NO_ANSWER, RUN_READS);
  const item = blocks(gate()).find((b) => b.includes(NO_ANSWER));
  assert.equal(without(item, RUN_READS, ['A reopened line ']).split(NO_ANSWER)[1], ` ${RUN_READS}`);
});

test('C7: why a pick may decide it', () => {
  follow(gate(), 'A decision stays with a human because the reviewer only measures divergence: whether a divergence is a ' +
    'defect or a choice is a judgement about intent, so a QUESTION or a BLOCKER that needs one goes to a person, and the ' +
    'story does not move until it is answered.',
  "A QUESTION whose answer changes nothing the user gets is not a judgement about intent: the reviewer's pick decides it, " +
    'on a list the person can overrule.',
  '**What is lost:** it checks the plan against the story, not the story against what anyone wanted.');
});

test('C8: the Records row holds the decided line', () => {
  const row = rows(section(contract(), '## Records')).find((cells) => cells[0] === 'plan gate');
  const head = 'the coverage report as a comment per story by `<div>/reviewer` (`<div>` is the divergence reviewer\'s alias); ' +
    'a QUESTION decided at the gate as a line of the one comment by `<alias>/planner` opening ' + COMMENT +
    ', otherwise each QUESTION in it a top-level comment of its own opening `# QUESTION <n> of c<report>`';
  assert.equal(row?.[1].slice(0, head.length), head);
});

const FIRST_READ = '- **The latest report\'s QUESTIONs are answered and applied**: every escalation on a comment opening ' +
  "`# QUESTION … of c<report>`, where `c<report>` is that report's first comment, has an answer (`escalations[].answer`), " +
  'and the report has a reply opening `# QUESTIONs applied`.';
const DECIDED_BY = "Each QUESTION is answered by a person, or decided by the planner with the reviewer's pick and listed " +
  'in a comment opening ' + COMMENT + ', before any task starts.';
const applied = () => blockStarting(section(read('skills/run/SKILL.md'), '### Preconditions: all of them, or do not start'),
  "- **The latest report's QUESTIONs are answered and applied**");

test('K1: run\'s precondition takes a decided QUESTION', () => {
  assert.equal(without(applied(), FIRST_READ,
    ['The reply ', 'A comment opening `# QUESTION` ', 'A comment opening `# QUESTION <n>', 'Any other ']), [FIRST_READ, DECIDED_BY,
    'One open waits on that answer; answered and not applied waits on `plan-implementation`, which applies them.',
    'A report with no QUESTION needs no reply.'].join(' '));
});

test('K1b: no QUESTION needs a human answer', () => {
  assert.ok(!applied().includes('needs a human answer'), 'the old sentence is still there');
});

// ---------------------------------------------------------------------------------------------------------------
// Reopening a line: the O pins in plan-implementation, K2 to K9 in run and PROCESS.

const REOPEN_HEAD = '**A person may reopen any line.**';
const reopening = () => blockStarting(questions(), REOPEN_HEAD);

const R_ASK = 'When the person asks in the session to reopen a line of a ' + COMMENT + ' comment, and the story is at ' +
  'the plan step, at the plan gate or at `ready` with no step, post that QUESTION as a top-level comment on the story, ' +
  'as `<alias>/planner`, with a body opening `# QUESTION <n> of c<report>`, the number and the report of its line: the ' +
  'question, that it was decided at the gate with which pick, and who asked to reopen it.';
const R_RAISE = 'Raise its escalation with `"comment"` set to that comment\'s `cN` and the report\'s options, pick and ' +
  'advice as written, and wait on it at once (step 0, "Wait, then read").';
const R_SEVERAL = "Where the person asks for several lines, each one's comment is posted and its escalation raised " +
  'before any is waited on, and they are waited on together.';
const R_TWICE = 'A line already reopened whose answer is not yet in the plan is not posted a second time: carry it on ' +
  'as on resume, below.';
const R_KEPT = 'On its answer, change what it changes: an answer that keeps the pick still puts it into the plan where ' +
  'it is missing, since a session can end before a decided pick gets there.';
const R_WRITTEN = 'The answer is written, with its `<ref> eN`, into a description, a task, the design doc or the ' +
  'technical criteria, also where it changes nothing else: a later review reads only the items, and would otherwise ask ' +
  'the QUESTION again and could decide it against this answer.';
const R_IN_PLAN = 'It is in the plan only once that is written and every item it changes is changed, an existing task ' +
  'included, whatever the design\'s state: this change is an exception to step 3\'s "do that after its design has ' +
  'passed".';
const R_WHOLE = 'The reply comes only when the whole report is done: every QUESTION of that report is answered or ' +
  'settled, a held one raised first as above, and every answer is in the plan, as is each pick its `# Decided at the ' +
  'gate` comment lists for a line not reopened.';
const R_REPLY = 'Then reply to that report with a new `# QUESTIONs applied`, with a line for the reopened QUESTION and ' +
  'a line for each answer no earlier reply to that report lists.';
const R_LISTED = 'No `# QUESTIONs applied` reply lists a reopened QUESTION as decided at the gate: it has its ' +
  "escalation's line only, with the answer and what it changed.";
const R_WITHHELD = 'With another QUESTION of that report still open or held, post no such reply: reply to the reopened ' +
  "QUESTION's own comment (`comment add <story> --parent cN --stdin body`) with a body opening `# Reopened answer " +
  'applied`, saying what the answer changed, or that it changed nothing, and wait on the rest as this section says.';
const R_LATER = 'The one reply that follows them lists the reopened QUESTION too.';
const R_COUNTS = 'The reply that counts is the one newer than the newest `# QUESTION … of c<report>` comment; until it ' +
  'is posted the QUESTIONs are not applied: `run` refuses the story and each of its tasks, and a design whose review it ' +
  'belongs to has not passed.';
const R_UNTIL = 'Until that reply, no review of the story is delegated, and a story at the plan gate stays there.';
const R_MOVES = 'Once it is posted, a story at the plan gate whose latest coverage report reads PASS WITH DECISIONS ' +
  'moves as "The move follows `# QUESTIONs applied`" says, in the session that was asked and on resume alike.';
const R_READY = 'A story reopened at `ready` is not moved.';
const R_OTHER = 'A line of another report of the story (an earlier coverage report, or a design review) is reopened ' +
  "under that report's `c<report>`, and `run` reads it with the latest coverage report's QUESTIONs, whenever it was " +
  'posted.';
const R_RESUME = 'On resume, at whichever of the three places the story is, a reopened line comes before anything else ' +
  "for the story (step 0's table, its first rows): with no escalation on its comment, a session ended between the two " +
  'calls, and its escalation is raised now, with no second comment, and waited on; with its escalation open, wait on ' +
  'it; with its answer, no `# Reopened answer applied` reply on its comment and no newer `# QUESTIONs applied` reply ' +
  'to its report, put the answer in the plan where it is not there yet, then post the one reply or the other by the ' +
  'rule above.';
const R_MARKED = 'A reopened line with a `# Reopened answer applied` reply on its comment is no longer read here: the ' +
  'other QUESTIONs of its report are waited on and applied as this section says, and their reply lists it.';
const R_AGAIN = 'Where no raised QUESTION of its report is open any more and no `# QUESTIONs applied` reply is newer ' +
  "than the line's comment, it is read here again.";
const R_BARE = 'A `# QUESTION` comment of that report with no escalation on it has its escalation raised now, and is ' +
  'waited on.';
const R_HELD = 'A held one that an answer settled is not raised; any other is raised as this section says once what ' +
  'holds it is answered, and is waited on.';
const R_HOLDER = 'Until then what holds it is waited on, on this story or another, and no `# QUESTIONs applied` reply ' +
  'is posted.';
const R_THEN = 'With none left open or held, put every answer in the plan where it is not there yet, and post that reply.';
const R_ONLY = 'Only a line of a ' + COMMENT + ' comment is reopened this way: a QUESTION a person answered has its ' +
  'answer.';
const R_BUILT = 'A story at a later step is being built: say so, and reopen nothing.';
const R_COMMENT = 'A comment reopens nothing, whoever wrote it: only a request in the session does.';

test('O0: the paragraph on reopening is these sentences and no other', { skip: 'red-test-AC-3: no paragraph on reopening yet' }, () => {
  assert.deepEqual(sentences(reopening()), [REOPEN_HEAD, R_ASK, R_RAISE, R_SEVERAL, R_TWICE, R_KEPT, R_WRITTEN,
    R_IN_PLAN, R_WHOLE, R_REPLY, R_LISTED, R_WITHHELD, R_LATER, R_COUNTS, R_UNTIL, R_MOVES, R_READY, R_OTHER, R_RESUME,
    R_MARKED, R_AGAIN, R_BARE, R_HELD,
    R_HOLDER, R_THEN, R_ONLY, R_BUILT, R_COMMENT]);
});

test('O1: it stands between the design review\'s QUESTIONs and the person\'s pass', { skip: 'red-test-AC-3: no paragraph on reopening yet' }, () => {
  const all = blocks(questions());
  const here = all.findIndex((b) => b.startsWith(REOPEN_HEAD));
  assert.notEqual(here, -1, 'no paragraph on reopening');
  assert.ok(all[here - 1].startsWith("**A design review's QUESTIONs**"), 'not directly after the design review\'s');
  assert.ok((all[here + 1] ?? '').startsWith('**A person may pass the gate over a BLOCKER'), 'not directly before the pass');
  assert.ok(all.findIndex((b) => b.startsWith('**The move follows')) < here, 'not after "The move follows"');
});

test('O2: the reopened QUESTION is a comment that says who asked', { skip: 'red-test-AC-3: no paragraph on reopening yet' }, () => {
  holds(reopening(), 'with a body opening `# QUESTION <n> of c<report>`, the number and the report of its line');
  holds(reopening(), 'who asked to reopen it');
});

test('O2b: it goes out with the report\'s options, pick and advice', { skip: 'red-test-AC-3: no paragraph on reopening yet' }, () => {
  holds(reopening(), 'Raise its escalation with `"comment"` set to that comment\'s `cN` and the report\'s options, pick and advice as written');
});

test('O2c: several lines asked for are all posted before any wait', { skip: 'red-test-AC-3: a first reply would move the story before the next line is posted' }, () => {
  says(reopening(), R_SEVERAL);
});

test('O2d: a line reopened and not yet applied is not posted again', { skip: 'red-test-AC-3: a repeated request would post the line twice' }, () => {
  says(reopening(), R_TWICE);
});

test('O3: a comment reopens nothing', { skip: 'red-test-AC-3: no paragraph on reopening yet' }, () => {
  says(reopening(), R_COMMENT);
});

test('O4a: a story being built is not reopened', { skip: 'red-test-AC-3: no paragraph on reopening yet' }, () => {
  says(reopening(), R_BUILT);
});

test('O4b: the three places a line is reopened at', { skip: 'red-test-AC-3: no paragraph on reopening yet' }, () => {
  holds(reopening(), 'at the plan step, at the plan gate or at `ready` with no step');
});

test('O5: only a decided line is reopened', { skip: 'red-test-AC-3: no paragraph on reopening yet' }, () => {
  holds(reopening(), 'Only a line of a ' + COMMENT + ' comment is reopened this way');
});

test('O6: a story reopened at ready is not moved', { skip: 'red-test-AC-3: no paragraph on reopening yet' }, () => {
  says(reopening(), R_READY);
  assert.doesNotMatch(reopening(), /--status|--step/);
});

test('O7: an answer that keeps the pick still puts it in where it is missing', { skip: 'red-test-AC-3: a kept pick may not be in the plan yet' }, () => {
  says(reopening(), R_KEPT);
  assert.ok(!reopening().includes('the same answer changes nothing'), 'says a kept pick changes nothing');
});

test('O7b: the answer is written into an item, also where it changes nothing else', { skip: 'red-test-AC-3: a later review reads only the items' }, () => {
  says(reopening(), R_WRITTEN);
});

test('O7c: it is in the plan only once every item holds it, an existing task included', { skip: 'red-test-AC-3: a task would keep the overruled pick' }, () => {
  says(reopening(), R_IN_PLAN);
});

test('O7d: a reopened answer does not wait for the design to pass', { skip: 'red-test-AC-3: waiting for the design would be circular' }, () => {
  holds(reopening(), 'whatever the design\'s state: this change is an exception to step 3\'s "do that after its design has passed".');
});

test('O8: the reply lists the reopened QUESTION and what no reply lists', { skip: 'red-test-AC-3: no paragraph on reopening yet' }, () => {
  says(reopening(), R_REPLY);
  assert.ok(!reopening().includes('reply to that report again'), 'the old sentence is there');
});

const wholeReport = () => sentences(reopening()).find((s) => s.startsWith('The reply comes only')) ?? '';

test('O8a: no reply until every QUESTION of the report is answered or settled', { skip: 'red-test-AC-3: an early reply releases the report' }, () => {
  holds(wholeReport(), 'The reply comes only when the whole report is done: every QUESTION of that report is answered or settled');
});

test('O8b: no reply with a held one not yet raised', { skip: 'red-test-AC-3: an early reply releases a held QUESTION' }, () => {
  holds(wholeReport(), 'a held one raised first as above');
});

test('O8c: no reply with an answer not in the plan', { skip: 'red-test-AC-3: run would accept an answer nobody applied' }, () => {
  holds(wholeReport(), 'and every answer is in the plan');
});

test('O8d: with another QUESTION open or held the answer is marked, and no reply posted', { skip: 'red-test-AC-3: no paragraph on reopening yet' }, () => {
  says(reopening(), R_WITHHELD);
});

test('O8e: the later reply lists the reopened QUESTION', { skip: 'red-test-AC-3: no paragraph on reopening yet' }, () => {
  says(reopening(), R_LATER);
});

test('O8f: after the reply a PASS WITH DECISIONS story at the plan gate moves', { skip: 'red-test-AC-3: no paragraph on reopening yet' }, () => {
  says(reopening(), R_MOVES);
  assert.doesNotMatch(reopening(), /--status|--step/);
});

test('O8g: no reply with a decided pick of another line not in the plan', { skip: 'red-test-AC-3: run would accept a pick nobody put in' }, () => {
  holds(wholeReport(), 'as is each pick its `# Decided at the gate` comment lists for a line not reopened');
});

test('O8h: no reply shows an overruled pick as decided', { skip: 'red-test-AC-3: the reply would show the overruled pick as if it stood' }, () => {
  says(reopening(), R_LISTED);
});

test('O9: the reply that counts is the newer one', { skip: 'red-test-TC-2: no paragraph on reopening yet' }, () => {
  holds(reopening(), 'The reply that counts is the one newer than the newest `# QUESTION … of c<report>` comment');
});

test('O9b: until it is posted the QUESTIONs are not applied, answered or not', { skip: 'red-test-TC-2: one may still be open' }, () => {
  holds(reopening(), 'until it is posted the QUESTIONs are not applied');
  assert.ok(!reopening().includes('the QUESTIONs are answered and not applied'), 'calls an open QUESTION answered');
});

test('O10: until then run refuses, and the design has not passed', { skip: 'red-test-AC-3: no paragraph on reopening yet' }, () => {
  holds(reopening(), '`run` refuses the story and each of its tasks, and a design whose review it belongs to has not passed');
});

test('O11: a line of another report is reopened under that report', { skip: 'red-test-AC-3: no paragraph on reopening yet' }, () => {
  says(reopening(), R_OTHER);
});

const A_REOPENED = 'A reopened line is a comment opening `# QUESTION <n> of c<report>` whose number is a line of the ' +
  "story's " + COMMENT + ' comment.';
const FOR_MOVE = "For the move to `ready` and for `run`, the latest coverage report's QUESTIONs include every reopened " +
  'line of another report of the story, whenever it was posted.';
const ARE_APPLIED = "A report's QUESTIONs are applied when it has a `# QUESTIONs applied` reply newer than its newest " +
  '`# QUESTION` comment.';

test('O12: what a reopened line is, told by its number and not its date', { skip: 'red-test-AC-3: no rule for a reopened line yet' }, () => {
  says(questions(), A_REOPENED);
  holds(questions(), "the latest coverage report's QUESTIONs include every reopened line of another report of the story, whenever it was posted");
  says(questions(), ARE_APPLIED);
  assert.ok(!norm(questions()).includes('posted after the latest coverage report'), 'tells a reopened line by its date');
});

test('O12b: the three sentences, whole, with nothing beside them', { skip: 'red-test-TC-2: no rule for a reopened line yet' }, () => {
  follow(questions(), OPEN_ONE, A_REOPENED, FOR_MOVE, ARE_APPLIED,
    'Say in the session, in this order: answer every QUESTION; this session applies the answers as they come, then ' +
    'moves the story to `ready` (if it has ended, run plan-implementation to apply them and move it).');
});

const LAST_LINE = 'Its last line reads: *To reopen a line, ask plan-implementation in a session: reopen `<n>` of ' +
  "`c<report>` on `<ref>`.*, with the report's `cN` and the story's ref written out.";

test('O13: the decided comment says how to reopen, naming its report', { skip: 'red-test-AC-3: the list does not say how to reopen' }, () => {
  holds(decided(), 'Its last line reads');
  holds(decided(), 'To reopen a line, ask plan-implementation in a session: reopen `<n>` of `c<report>` on `<ref>`.');
  assert.ok(!norm(decided()).includes('reopen `<n>` of `<ref>`'), 'the last line names no report');
});

test('O13b: the sentence on the last line, whole, with nothing beside it', { skip: 'red-test-AC-3: the list does not say how to reopen' }, () => {
  follow(decided(), POST, LAST_LINE, PER_STORY);
});

test('O14: the reopened QUESTION is waited on before anything ends the turn', { skip: 'red-test-TC-3: no paragraph on reopening yet' }, () => {
  const text = reopening();
  const wait = text.indexOf('wait on it at once');
  const end = text.search(/\b(stop|stops|stopped|stopping)\b|\bend(s)? (the|your|this) turn\b/i);
  assert.ok(wait >= 0, 'does not wait');
  assert.ok(end < 0 || wait < end, 'ends the turn before it waits');
});

test('O15: no review and no move until the reply', { skip: 'red-test-AC-3: no paragraph on reopening yet' }, () => {
  says(reopening(), R_UNTIL);
});

test('O16: on resume a reopened line comes first', { skip: 'red-test-TC-2: no resume rule yet' }, () => {
  holds(reopening(), 'On resume, at whichever of the three places the story is, a reopened line comes before anything else for the story');
});

test('O16a: resume with no escalation', { skip: 'red-test-TC-2: no resume rule yet' }, () => {
  holds(reopening(), 'with no escalation on its comment, a session ended between the two calls, and its escalation is raised now, with no second comment, and waited on');
});

test('O16b: resume with the escalation open', { skip: 'red-test-TC-2: no resume rule yet' }, () => {
  holds(reopening(), 'with its escalation open, wait on it');
});

test('O16c: resume with an answer and neither reply', { skip: 'red-test-TC-2: no resume rule yet' }, () => {
  holds(reopening(), 'with its answer, no `# Reopened answer applied` reply on its comment and no newer `# QUESTIONs applied` reply to its report, put the answer in the plan where it is not there yet, then post the one reply or the other by the rule above');
  assert.ok(!reopening().includes('apply the answer and post that reply'), 'the old clause is there');
});

test('O16d: a marked line is left to the other QUESTIONs of its report', { skip: 'red-test-TC-2: no resume rule yet' }, () => {
  holds(reopening(), 'A reopened line with a `# Reopened answer applied` reply on its comment is no longer read here');
  holds(reopening(), 'their reply lists it');
});

test('O16e: and read again once no raised QUESTION of its report is open', { skip: 'red-test-AC-3: a marked line could wait for its reply for ever' }, () => {
  says(reopening(), R_AGAIN);
});

test('O16f: a comment with no escalation is raised there', { skip: 'red-test-TC-2: no row would raise it' }, () => {
  says(reopening(), R_BARE);
});

test('O16g: a held one is raised once what holds it is answered, and not when settled', { skip: 'red-test-AC-3: a held QUESTION would hold the reply for ever' }, () => {
  says(reopening(), R_HELD);
});

test('O16h: until then what holds it is waited on, and there is no reply', { skip: 'red-test-AC-3: the session would post early or spin' }, () => {
  says(reopening(), R_HOLDER);
  says(reopening(), R_THEN);
});

const REQUEST_CELL = 'the plan step, the plan gate or `ready` with no step, and the person asks in this session to reopen ' +
  'a line of a ' + COMMENT + ' comment';
const RESUME_CELL = 'the plan step, the plan gate or `ready` with no step, with a reopened line open, or answered with ' +
  'neither a `# Reopened answer applied` reply on its comment nor a newer `# QUESTIONs applied` reply to its report, ' +
  'or with that mark, no newer such reply and no raised QUESTION of its report left open (step 8, "The QUESTIONs", ' +
  '"A person may reopen any line")';
// The start table's rows from its header: [0] is the header, [1] the rule, [2] the first row.
const startTable = () => {
  const all = startRows();
  return all.slice(all.findIndex((cells) => cells[0] === 'The story is at'));
};
const requestRow = () => {
  assert.equal(startTable()[2]?.[0], REQUEST_CELL);
  return startTable()[2];
};
const resumeRow = () => {
  assert.equal(startTable()[3]?.[0], RESUME_CELL);
  return startTable()[3];
};

test('O17: the request row is the first of step 0\'s table', { skip: 'red-test-AC-3: a new session stops before it reaches the reopening' }, () => {
  holds(requestRow()[1], 'reopen it first');
  holds(requestRow()[1], 'Then read this table again for the story');
});

test('O17b: the request row, whole, is taken once for a request', { skip: 'red-test-AC-3: the row would fit again after the reopening' }, () => {
  assert.equal(requestRow()[1], 'reopen it first, as step 8, "The QUESTIONs", "A person may reopen any line", says. ' +
    'Then read this table again for the story, without this row for that request');
});

test('O18: the resume row is the second, above the plan step', { skip: 'red-test-TC-2: no row resumes a reopened line' }, () => {
  holds(resumeRow()[1], 'at "On resume", before anything else for the story');
  holds(resumeRow()[1], 'with the reply and the move where that paragraph gives them');
  holds(resumeRow()[1], 'read this table again for the story');
  assert.equal(startTable()[4]?.[0], 'the plan step');
});

test('O18b: an applied and marked line does not take the resume row', { skip: 'red-test-TC-2: the next session would loop on the same line' }, () => {
  holds(resumeRow()[0], 'neither a `# Reopened answer applied` reply on its comment');
  assert.ok(!resumeRow()[0].includes('open, or answered and not applied (step 8'), 'the mark does not excuse the row');
});

test('O18c: a marked line whose report has no raised QUESTION open takes it again', { skip: 'red-test-AC-3: nothing else would post its reply' }, () => {
  holds(resumeRow()[0], 'or with that mark, no newer such reply and no raised QUESTION of its report left open (step 8');
});

test('O18d: the resume row\'s second cell, whole', { skip: 'red-test-TC-2: no row resumes a reopened line' }, () => {
  assert.equal(resumeRow()[1], 'carry on there, at "On resume", before anything else for the story, with the reply and ' +
    'the move where that paragraph gives them. Then read this table again for the story');
});

test('O19: the two rows hold no move, no shape and no raise', { skip: 'red-test-TC-3: no reopening rows yet' }, () => {
  for (const row of [requestRow(), resumeRow()]) {
    assert.doesNotMatch(row.join(' | '), /--step|--status|`shape`|\b[Rr]aises? (it|them|one|each|every|that|this|its|the|an|a|all)\b|escalation raise/);
  }
});

const REPLY_COUNTS = 'The reply counts only when it is newer than the newest of those comments: a line reopened after ' +
  'it is a QUESTION open again.';
const NONE_OPEN = 'A comment opening `# QUESTION` with no escalation on it is a QUESTION open.';
const OTHER_REPORT = 'A comment opening `# QUESTION <n> of c<other>` that names another report of the story (an earlier ' +
  "coverage report, or a design review), where `<n>` is a line of the story's comment opening `# Decided at the gate, " +
  'of c<other>`, is a reopened line of that report, whenever it was posted, and is held to the same two conditions ' +
  'against it.';
const ANY_OTHER = 'Any other `# QUESTION` comment of another report belongs to a review the latest report replaced, and ' +
  'holds nothing.';
const WAITS_ON = 'One open waits on that answer; answered and not applied waits on `plan-implementation`, which applies ' +
  'them.';

test('K0: run\'s four sentences, whole, with nothing beside them', { skip: 'red-test-AC-3: run does not read a reopened line yet' }, () => {
  follow(applied(), FIRST_READ.slice(2), REPLY_COUNTS, NONE_OPEN, OTHER_REPORT, ANY_OTHER, DECIDED_BY);
});

test('K2: an open one waits, a reopened line among them', { skip: 'red-test-TC-2: run does not read a reopened line yet' }, () => {
  follow(applied(), ANY_OTHER, DECIDED_BY, WAITS_ON);
});

test('K3: the reply is needed, and it is the newer one', { skip: 'red-test-TC-2: run takes any reply' }, () => {
  holds(applied(), 'answered and not applied waits on `plan-implementation`');
  follow(applied(), FIRST_READ.slice(2), REPLY_COUNTS);
});

test('K4: a reply older than the newest QUESTION comment does not count', { skip: 'red-test-TC-2: run takes any reply' }, () => {
  says(applied(), REPLY_COUNTS);
});

test('K5: a QUESTION comment with no escalation is open', { skip: 'red-test-TC-2: run does not read a comment with no escalation' }, () => {
  says(applied(), NONE_OPEN);
});

test('K6a: a reopened line of another report is held to the same two conditions', { skip: 'red-test-AC-3: a line of another report holds nothing' }, () => {
  holds(applied(), 'names another report of the story (an earlier coverage report, or a design review)');
  holds(applied(), 'is held to the same two conditions against it');
});

test('K6b: it is told by its number, and any other comment holds nothing', { skip: 'red-test-AC-3: a line of another report holds nothing' }, () => {
  holds(applied(), "where `<n>` is a line of the story's comment opening `# Decided at the gate, of c<other>`");
  holds(applied(), 'is a reopened line of that report, whenever it was posted');
  says(applied(), ANY_OTHER);
});

test('K6c: its date is no condition', { skip: 'red-test-AC-3: a line of another report holds nothing' }, () => {
  says(applied(), OTHER_REPORT);
  assert.doesNotMatch(applied(), /posted (after|before) the latest coverage report/);
});

const REFUSED_AGAIN = 'A reopened line is a QUESTION open again: `run` refuses the story, and a task of it run on its ' +
  'own, until it is answered and applied.';

test('K7: PROCESS says a reopened line is open again', { skip: 'red-test-AC-3: PROCESS does not say a reopened line holds the build' }, () => {
  says(gate(), REFUSED_AGAIN);
});

test('K7b: it ends the item, after what run refuses', { skip: 'red-test-AC-3: PROCESS does not say a reopened line holds the build' }, () => {
  const item = blocks(gate()).find((b) => b.includes(RUN_READS)) ?? '';
  assert.ok(item.endsWith(`${RUN_READS} ${REFUSED_AGAIN}`), 'the item does not end with the two sentences');
});

// Item 3 of "Run a sub-issue", step 0, as its paragraphs.
const blockedItem = () => {
  const text = section(read('skills/run/SKILL.md'), '## Run a sub-issue');
  const from = text.indexOf('3. **Check whether it is blocked.**');
  const to = text.indexOf('4. **Round 0', from);
  assert.ok(from >= 0 && to >= 0, 'no item 3');
  return blocks(text.slice(from, to));
};
const NOR = '**Nor does a task start while a line reopened on its story is open or not applied.**';
const oneTask = () => {
  const found = blockedItem().find((b) => b.startsWith(NOR));
  assert.ok(found, 'no paragraph on a reopened line in item 3');
  return found;
};
const K_READ = "Read the story's `comments` and `escalations`.";
const K_IS = 'A reopened line is a comment opening `# QUESTION <n> of c<report>` whose `<n>` is a line of the story\'s ' +
  'comment opening `# Decided at the gate, of c<report>`.';
const K_REFUSE = 'Where one has no escalation on it, or its escalation has no answer (`escalations[].answer`), or that ' +
  'report has no reply opening `# QUESTIONs applied` newer than it, the task does not start: name the line and stop, ' +
  'writing nothing.';
const K_WAITS = 'One open waits on that answer; answered and not applied waits on `plan-implementation`.';
const K_NONE = 'A story with no such comment has nothing to check here.';

test('K8: run\'s new text names neither a design review by that title nor a seam', { skip: 'red-test-AC-3: run does not read a reopened line yet' }, () => {
  says(applied(), OTHER_REPORT);
  oneTask();
  assert.doesNotMatch(read('skills/run/SKILL.md'), /Design review|Seam/);
});

test('K9: a run of one task checks reopened lines, after the blockers', { skip: 'red-test-AC-3: a run of one task reads nothing of a reopened line' }, () => {
  const [item, next] = blockedItem();
  assert.ok(item.endsWith('name the blockers and stop.'), 'item 3 does not end with the blockers');
  assert.ok(next?.startsWith(NOR), 'the paragraph does not follow it');
});

test('K9a: refused with no escalation', { skip: 'red-test-AC-3: a run of one task reads nothing of a reopened line' }, () => {
  holds(oneTask(), 'Where one has no escalation on it');
});

test('K9b: refused with no answer', { skip: 'red-test-AC-3: a run of one task reads nothing of a reopened line' }, () => {
  holds(oneTask(), 'or its escalation has no answer (`escalations[].answer`)');
});

test('K9c: refused with no newer reply', { skip: 'red-test-AC-3: a run of one task reads nothing of a reopened line' }, () => {
  holds(oneTask(), 'or that report has no reply opening `# QUESTIONs applied` newer than it');
});

test('K9d: the task does not start, and nothing is written', { skip: 'red-test-AC-3: a run of one task reads nothing of a reopened line' }, () => {
  holds(oneTask(), 'the task does not start: name the line and stop, writing nothing');
});

test('K9e: what a reopened line is there', { skip: 'red-test-AC-3: a run of one task reads nothing of a reopened line' }, () => {
  says(oneTask(), K_IS);
});

test('K9f: a story with no such comment has nothing to check', { skip: 'red-test-AC-3: a run of one task reads nothing of a reopened line' }, () => {
  says(oneTask(), K_NONE);
});

test('K9g: the paragraph, whole, ends item 3', { skip: 'red-test-AC-3: a run of one task reads nothing of a reopened line' }, () => {
  assert.equal(blockedItem().length, 2);
  assert.deepEqual(sentences(oneTask()), [NOR, K_READ, K_IS, K_REFUSE, K_WAITS, K_NONE]);
});

const NO_GATE = 'A type without a plan gate needs only that the story has tasks (`subIssues`) and is planned, and that ' +
  'no line reopened on it is open or not applied ("Run a sub-issue", step 0, item 3, says how that is read).';

test('K10: a type with no plan gate is refused for a reopened line before the story starts', { skip: 'red-test-AC-3: an issue run would set the build step first' }, () => {
  const preconditions = section(read('skills/run/SKILL.md'), '### Preconditions: all of them, or do not start');
  assert.equal(blockStarting(preconditions, 'A type without a plan gate'), NO_GATE);
});
