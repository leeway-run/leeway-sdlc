import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-420.1: the divergence reviewer (DR) checks one story's design, before its tasks, in the mode `design`. Text
// pins on DR alone. A1 to A25 are the pins of docs/archive/lwy-420-the-design-is-reviewed-before-tasks-are.md,
// "The pins"; a letter splits one into its conditions and its places.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const reviewer = readFileSync(join(plugin, 'agents', 'sdlc-divergence-reviewer.md'), 'utf8').replace(/\r\n/g, '\n');

const skip = (criterion, what) => ({ skip: `red-test-${criterion}: ${what}` });

// The text from a heading line to the next heading of the same or a higher level; '' when there is no such heading.
// A line inside a ``` fence is never a heading.
function section(text, heading) {
  const level = /^#+/.exec(heading)[0].length;
  const lines = text.split('\n');
  const start = lines.findIndex((line) => line === heading);
  if (start < 0) return '';
  let end = lines.length;
  let fenced = false;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) { fenced = !fenced; continue; }
    const m = !fenced && /^(#+) /.exec(lines[i]);
    if (m && m[1].length <= level) { end = i; break; }
  }
  return lines.slice(start, end).join('\n');
}

// One line, straight apostrophes: a phrase wrapped across lines still matches.
const norm = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim();
// A section as paragraphs and list items.
const blocks = (text) => text.split(/\n\n|\n(?=- |\d+\. )/).map(norm).filter(Boolean);
// Whole sentences, none running over a paragraph or list item, list markers dropped. A closing "**" stays with
// its sentence.
const sentences = (text) =>
  blocks(text).flatMap((b) => b.replace(/^(?:- |\d+\. )/, '').split(/(?<=[.!?](?:\*\*)?)\s+/));

// A section that is missing or renamed must fail the pin, never satisfy a negative one.
function present(text, name) {
  assert.ok(text, `${name} is missing`);
  return text;
}
function holds(text, phrase, where) {
  assert.ok(norm(text).includes(phrase), `${where} does not say: ${phrase}`);
}
// The whole sentence, so that a word put into it or before it fails the pin.
function says(text, sentence, where) {
  assert.ok(sentences(text).includes(sentence), `${where} has no sentence: ${sentence}`);
}
// The index of the one entry that passes; a missing marker fails the pin.
function indexIn(list, passes, what) {
  const at = list.findIndex(passes);
  assert.ok(at >= 0, `${what} is missing`);
  return at;
}
const pick = (list, passes, what) => list[indexIn(list, passes, what)];
const block = (text, head) => pick(blocks(text), (b) => b.startsWith(head), `the paragraph opening ${head}`);

const receives = () => present(section(reviewer, '## What you receive, and what you must not'), 'DR "What you receive"');
const HEADING = "## Mode design: one story's design, before its tasks";
const mode = () => present(section(reviewer, HEADING), `DR "${HEADING}"`);
const report = () => present(section(reviewer, '## The report'), 'DR "The report"');
const inMode = (s) => says(mode(), s, `DR "${HEADING}"`);
const modeHolds = (phrase) => holds(mode(), phrase, `DR "${HEADING}"`);

// ---------------------------------------------------------------------------------------------------------------
// A1: what you receive.

const modes = () => block(receives(), '**A mode other than `full` or `re-review` has its own inputs, and nothing else.**');
const ENTRY = "`design`: one story's ref, the path to its design doc, the doc map, the `cN` of the story's " +
  "`# Departures` comment, the shared contract's path or `none`, how to read Leeway, and, on a later round, the `cN` " +
  'of your previous design review.';
const NOT_SENT = 'No task ids, no held stories, no sweeps, no compound rules and no task-size guidance come with it, ' +
  'because no task is read in this mode.';
const entry = () => pick(sentences(modes()), (s) => s.startsWith('`design`: '), 'the `design` entry');
const notSent = () => {
  const all = sentences(modes());
  const at = indexIn(all, (s) => s.startsWith('`design`: '), 'the `design` entry');
  assert.ok((all[at + 1] || '').startsWith('No task ids'), 'no sentence on what does not come follows the entry');
  return all[at + 1];
};

test('A1a: the inputs of design, whole, in the paragraph on modes', skip('TC-1', 'the mode design has its inputs'), () => {
  says(modes(), ENTRY, 'the paragraph on modes');
});

for (const [id, what, phrase] of [
  ['A1b', "the story's ref", "`design`: one story's ref, "],
  ['A1c', 'the path to the design doc', ' the path to its design doc, '],
  ['A1d', 'the doc map', ' the doc map, '],
  ['A1e', "the # Departures comment's cN", " the `cN` of the story's `# Departures` comment, "],
  ['A1f', "the shared contract's path or none", " the shared contract's path or `none`, "],
  ['A1g', 'how to read Leeway', ' how to read Leeway, and, '],
  ['A1h', 'on a later round, the previous design review', ' on a later round, the `cN` of your previous design review.'],
]) {
  test(`${id}: design is given ${what}`, skip('TC-1', 'one input of the mode design'), () => {
    holds(entry(), phrase, 'the `design` entry');
  });
}

test('A1i: what does not come with design, whole', skip('TC-1', 'what the mode design is not given'), () => {
  says(modes(), NOT_SENT, 'the paragraph on modes');
  notSent();
});

for (const [id, what, phrase] of [
  ['A1j', 'no task ids', 'No task ids, '],
  ['A1k', 'no held stories', ' no held stories, '],
  ['A1l', 'no sweeps', ' no sweeps, '],
  ['A1m', 'no compound rules', ' no compound rules '],
  ['A1n', 'no task-size guidance', ' and no task-size guidance come with it,'],
  ['A1o', 'why: no task is read', ', because no task is read in this mode.'],
]) {
  test(`${id}: ${what}`, skip('TC-1', 'one thing the mode design is not given'), () => {
    holds(notSent(), phrase, 'the sentence on what does not come');
  });
}

// ---------------------------------------------------------------------------------------------------------------
// A2, A19: the section's place, and the description.

test('A2a: the section follows "Mode contract" and comes before the process', skip('TC-1', 'the mode has a section'), () => {
  const headings = reviewer.split('\n').filter((line) => line.startsWith('## '));
  const contract = indexIn(headings, (line) => line === '## Mode contract: the shared contract alone', '## Mode contract');
  const process_ = indexIn(headings, (line) => line === '## The process, in order', '## The process, in order');
  const at = indexIn(headings, (line) => line === HEADING, HEADING);
  assert.ok(contract < at && at < process_, 'the section is not between "Mode contract" and "The process, in order"');
});

test('A2b: in this mode no task has been written, by design', skip('AC-1', 'the design is read before any task'), () => {
  inMode('When your prompt names the mode `design`, no task has been written yet, by design.');
});

test("A2c: one story's design is checked against that story", skip('AC-1', 'the design is reviewed against its story'), () => {
  inMode("You check **one story's design against that story**, so that a wrong decision is fixed in one page and not " +
    'in every task that repeats it.');
});

const DESCRIPTION = 'description: Independently checks a plan before any code is written - that every acceptance and ' +
  'technical criterion is delivered by a task and proven by a check, and that every task serves one. Returns a ' +
  'coverage table, tagged findings and a PASS / PASS WITH DECISIONS / RETURN verdict. Use at the plan gate, once per ' +
  'plan and again after every RETURN, and for the other plan reviews plan-implementation names by mode. Never edits ' +
  'anything, never writes to Leeway, never takes the gate decision.';

test('A19: the mode is added and the frontmatter description is not edited', skip('TC-1', 'the description covers the mode'), () => {
  mode();
  assert.equal(pick(reviewer.split('\n'), (line) => line.startsWith('description: '), 'the description'), DESCRIPTION);
});

// ---------------------------------------------------------------------------------------------------------------
// What is read, and what is not: A3, A4, A5, A20.

const READ_OPENING = '**What you read, and nothing else of the story:**';
const READ = `${READ_OPENING} the story body; the latest \`# Technical criteria\` comment where the body points to one ` +
  '(step 2 below, as written); the `# Departures` comment at the `cN` your prompt gives; the design doc in full; the ' +
  'shared contract where your prompt gives a path; and, on a later round, your own previous design review at its `cN`.';
const read = () => pick(sentences(mode()), (s) => s.startsWith(READ_OPENING), 'the sentence on what is read');

test('A3a: what is read, whole', skip('TC-1', 'the mode reads a fixed list'), () => {
  inMode(READ);
});

for (const [id, what, phrase] of [
  ['A3b', 'the story body', ' the story body; '],
  ['A3c', 'the technical criteria comment', ' the latest `# Technical criteria` comment where the body points to one (step 2 below, as written); '],
  ['A3d', 'the departures list', ' the `# Departures` comment at the `cN` your prompt gives; '],
  ['A3e', 'the design doc in full', ' the design doc in full; '],
  ['A3f', 'the shared contract', ' the shared contract where your prompt gives a path; '],
  ['A3g', 'the previous design review', ' on a later round, your own previous design review at its `cN`.'],
]) {
  test(`${id}: it reads ${what}`, skip('TC-1', 'one thing the mode reads'), () => {
    holds(read(), phrase, 'the sentence on what is read');
  });
}

const NO_COMMENT = '**Read no other comment of the story, in any round, the first included.**';
const ACCOUNT = "The planner's replies and notes (`# Design BLOCKERs fixed`, `# BLOCKERs fixed`, `# QUESTIONs " +
  'applied`, `# Interview closed`) are its account of the plan, and a story planned before carries old ones.';
const account = () => {
  const all = sentences(mode());
  const at = indexIn(all, (s) => s === NO_COMMENT, NO_COMMENT) + 1;
  assert.ok(at < all.length, 'no sentence follows "Read no other comment"');
  return all[at];
};

test('A3h: no other comment is read, in any round', skip('TC-1', 'no other comment is read'), () => {
  inMode(NO_COMMENT);
  assert.equal(account(), ACCOUNT);
});

for (const [id, opening] of [
  ['A3i', '`# Design BLOCKERs fixed`'],
  ['A3j', '`# BLOCKERs fixed`'],
  ['A3k', '`# QUESTIONs applied`'],
  ['A3l', '`# Interview closed`'],
]) {
  test(`${id}: ${opening} is named as the planner's`, skip('TC-1', 'one opening the mode never reads'), () => {
    holds(account(), opening, 'the sentence after "Read no other comment"');
  });
}

test('A3m: the section never says "every comment"', skip('TC-1', 'the mode reads a fixed list'), () => {
  assert.doesNotMatch(norm(mode()), /every comment/i);
});

test('A4: no task is read, even where the story has some', skip('TC-1', 'the mode reads no task'), () => {
  inMode("**Read no task, even where the story has some:** a re-plan's tasks were cut from the last design.");
});

test("A20: the mode's reading replaces step 1's and the walk down the plan", skip('TC-1', 'no task is read by an older sentence'), () => {
  inMode('What you read here replaces the reading in step 1 and the walk down the plan under "What you receive".');
});

const NOT_RUN = 'Steps 3 to 6 below are not run, and a criterion with no task is not a finding in this mode.';

test('A5a: steps 3 to 6 are not run and a missing task is no finding, whole', skip('TC-1', 'no criterion is mapped to a task'), () => {
  inMode(NOT_RUN);
});

test('A5b: steps 3 to 6 are not run', skip('TC-1', 'steps 3 to 6 are off'), () => {
  modeHolds('Steps 3 to 6 below are not run');
});

test('A5c: a criterion with no task is not a finding', skip('TC-1', 'no criterion is mapped to a task'), () => {
  modeHolds('a criterion with no task is not a finding in this mode.');
});

// ---------------------------------------------------------------------------------------------------------------
// The four checks: A6 to A12.

const TITLES = [
  '**Every acceptance criterion has a place in the design.**',
  '**No clause is placed other than as worded.**',
  "**The design decides nothing that is the product owner's.**",
  '**Nothing in the design is left open.**',
];
const check = (n) => block(mode(), `${n}. `);
const inCheck = (n, s) => says(check(n), s, `check ${n}`);

test('A6a: four checks, each on every clause', skip('TC-1', 'the mode runs four checks'), () => {
  inMode('Four checks, each on every clause:');
});

test('A6b: the four numbered checks, in this order', skip('TC-1', 'the mode runs four checks'), () => {
  const numbered = blocks(mode()).filter((b) => /^\d+\. /.test(b));
  assert.equal(numbered.length, TITLES.length, 'the section does not have four numbered checks');
  TITLES.forEach((title, i) => assert.ok(numbered[i].startsWith(`${i + 1}. ${title}`), `check ${i + 1} is not ${title}`));
});

test('A6c: check 1, each criterion, rule bullet by rule bullet, gets a heading', skip('AC-1', 'every criterion has a place'), () => {
  inCheck(1, 'For each `AC-n`, rule bullet by rule bullet, name the heading of the design doc that says how it is delivered.');
});

test('A6: check 1, a clause with no place is a BLOCKER', skip('AC-1', 'a clause with no place is refused'), () => {
  inCheck(1, 'A clause with no place is a BLOCKER.');
});

const DEPARTURE = 'Where the design would deliver a clause differently from its words, that is a departure and a ' +
  'BLOCKER, on the `# Departures` list or not: an accepted departure is already in the body, so what you find is one ' +
  'nobody accepted.';

test('A7a: check 2, a departure is a BLOCKER, whole', skip('TC-1', 'a departure is refused'), () => {
  inCheck(2, DEPARTURE);
});

test('A7: check 2, on the list or not', skip('TC-1', 'a listed departure is refused too'), () => {
  holds(check(2), 'a departure and a BLOCKER, on the `# Departures` list or not', 'check 2');
});

test('A7b: check 2 says whether the list carries it', skip('TC-1', 'the finding names the list'), () => {
  inCheck(2, 'Say whether the list carries it.');
});

test('A8a: check 2, no # Departures comment is a BLOCKER, whole', skip('TC-1', 'a missing list is refused'), () => {
  inCheck(2, 'A story with no `# Departures` comment at the `cN` your prompt gives, or a prompt that gives none, is a ' +
    'BLOCKER too.');
});

test('A8b: check 2, a prompt that gives no cN is a BLOCKER', skip('TC-1', 'a prompt with no cN is refused'), () => {
  holds(check(2), ', or a prompt that gives none, is a BLOCKER too.', 'check 2');
});

const DECIDES = "A sentence of the design doc, or a `TC-n`, that sets what the user sees or gets (a cap, a default, a " +
  "hidden state, a dropped behaviour, who may do it) is the product owner's, unless an `AC-n` states it or an " +
  'answered escalation the doc links decided it.';
const decides = () => pick(sentences(check(3)), (s) => s.startsWith('A sentence of the design doc'), 'the sentence on what is the product owner\'s');

test("A9a: check 3, what is the product owner's, whole", skip('AC-1', 'the design decides no product point'), () => {
  inCheck(3, DECIDES);
});

for (const [id, what, phrase] of [
  ['A9b', 'a sentence of the design doc', 'A sentence of the design doc, or '],
  ['A9c', 'or a TC-n', ' or a `TC-n`, that sets '],
  ['A9d', 'what the user sees or gets', ' that sets what the user sees or gets ('],
  ['A9e', 'a cap', '(a cap, '],
  ['A9f', 'a default', ' a default, '],
  ['A9g', 'a hidden state', ' a hidden state, '],
  ['A9h', 'a dropped behaviour', ' a dropped behaviour, '],
  ['A9i', 'who may do it', ' who may do it)'],
  ['A9j', 'unless an AC-n states it', ", unless an `AC-n` states it or "],
  ['A9k', 'unless a linked answered escalation decided it', ' or an answered escalation the doc links decided it.'],
]) {
  test(`${id}: check 3, ${what}`, skip('AC-1', 'one condition of a product point'), () => {
    holds(decides(), phrase, 'that sentence');
  });
}

const NOBODY = 'One that nobody decided is a QUESTION.';

test('A9: check 3, a product point nobody decided is a QUESTION, not a BLOCKER', skip('AC-1', 'an undecided product point is asked'), () => {
  inCheck(3, NOBODY);
  assert.doesNotMatch(pick(sentences(check(3)), (s) => s.startsWith('One that nobody'), 'that sentence'), /BLOCKER/);
});

test('A10: check 3, settling an OPEN line is asked', skip('AC-1', 'a settled OPEN line is asked'), () => {
  inCheck(3, 'So is a design that settles a line the story marks `OPEN:`.');
});

const THREE = '**An escalation decides a point on three conditions:** the doc links it as `<ref> eN`, it asked that ' +
  'point, and a person answered it.';
const three = () => pick(sentences(check(3)), (s) => s.startsWith('**An escalation decides'), 'the sentence on the three conditions');

test('A11: check 3, the three conditions, whole', skip('AC-1', 'when an escalation decides a point'), () => {
  inCheck(3, THREE);
});

test('A11a: check 3, the doc links it', skip('AC-1', 'the doc links the escalation'), () => {
  holds(three(), 'the doc links it as `<ref> eN`', 'that sentence');
});

test('A11b: check 3, it asked that point', skip('AC-1', 'the escalation asked that point'), () => {
  holds(three(), 'it asked that point', 'that sentence');
});

test('A11c: check 3, a person answered it', skip('AC-1', 'a person answered the escalation'), () => {
  holds(three(), 'a person answered it', 'that sentence');
});

test('A11d: check 3, an open one decides nothing', skip('AC-1', 'an open escalation decides nothing'), () => {
  inCheck(3, 'An open one decides nothing.');
});

const ONE_READ = 'You may read that one escalation on the issue it names (the story, its Plan record or another ' +
  'story): its question, its options and its answer, and nothing else of that issue.';
const oneRead = () => pick(sentences(check(3)), (s) => s.startsWith('You may read'), 'the sentence on reading the escalation');

test('A11e: check 3, the one escalation that may be read, whole', skip('TC-1', 'one escalation may be read'), () => {
  inCheck(3, ONE_READ);
});

for (const [id, what, phrase] of [
  ['A11e1', 'only that one', 'You may read that one escalation on the issue it names'],
  ['A11e2', 'the issues it may be on', ' (the story, its Plan record or another story):'],
  ['A11e3', 'its question, options and answer', ': its question, its options and its answer, '],
  ['A11e4', 'nothing else of that issue', ' and nothing else of that issue'],
]) {
  test(`${id}: check 3, ${what}`, skip('TC-1', 'the bound on that read'), () => {
    holds(oneRead(), phrase, 'that sentence');
  });
}

const OPEN_CHOICE = 'A choice the doc names and does not make ("to be decided", two alternatives with no pick) is a ' +
  'BLOCKER: every task cut from it would make the choice again.';

test('A12: check 4, a choice named and not made is a BLOCKER', skip('TC-1', 'an open choice is refused'), () => {
  inCheck(4, OPEN_CHOICE);
});

// The sentence of a check that follows the given one; '' when none does.
const after = (n, sentence) => {
  const all = sentences(check(n));
  return all[indexIn(all, (s) => s === sentence, sentence) + 1] || '';
};

const TC_ASKED_ONCE = "For a `TC-n`, this check stands in place of step 2's QUESTION on it.";
const tcAskedOnce = () => pick(sentences(check(3)), (s) => s.startsWith('For a `TC-n`'), 'the sentence on a TC-n');

test("A22: check 3 stands in place of step 2's QUESTION on a TC-n, whole", skip('AC-1', 'a decided TC-n is not asked again'), () => {
  assert.equal(after(3, 'An open one decides nothing.'), TC_ASKED_ONCE);
});

for (const [id, what, phrase] of [
  ['A22a', 'for a TC-n only', 'For a `TC-n`, '],
  ['A22b', 'this check replaces it', ', this check stands in place of '],
  ['A22c', "only step 2's QUESTION on it", " in place of step 2's QUESTION on it."],
]) {
  test(`${id}: ${what}`, skip('AC-1', 'one part of the TC-n rule'), () => {
    holds(tcAskedOnce(), phrase, 'that sentence');
  });
}

const OPEN_LEFT = 'A line the story marks `OPEN:` that the design leaves unbuilt and says so is not such a choice, ' +
  'and its place under check 1 is the heading that says so.';
const openLeft = () => pick(sentences(check(4)), (s) => s.startsWith('A line the story marks'), 'the sentence on an OPEN line left unbuilt');

test('A23: check 4, an OPEN line left unbuilt, and said so, is accepted, whole', skip('AC-1', 'an undecided OPEN line is not refused'), () => {
  assert.equal(after(4, OPEN_CHOICE), OPEN_LEFT);
});

for (const [id, what, phrase] of [
  ['A23a', 'only a line the story marks OPEN:', 'A line the story marks `OPEN:` that '],
  ['A23b', 'only one the design leaves unbuilt', ' that the design leaves unbuilt '],
  ['A23c', 'only when the design says so', ' unbuilt and says so is '],
  ['A23d', 'it is not an open choice', ' is not such a choice,'],
  ['A23e', 'its place under check 1', ' and its place under check 1 is the heading that says so.'],
]) {
  test(`${id}: check 4, ${what}`, skip('AC-1', 'one part of the OPEN line rule'), () => {
    holds(openLeft(), phrase, 'that sentence');
  });
}

// ---------------------------------------------------------------------------------------------------------------
// What is not judged, the later round and the verdict: A13 to A16, A21.

const NOT_JUDGED = 'The hazard register, `## Compound rules` and `## Sweeps`, where the doc already has them, are ' +
  "not judged in this mode: they name tasks and tests, and the plan gate's review traces them.";
const notJudged = () => pick(sentences(mode()), (s) => s.startsWith('The hazard register'), 'the sentence on what is not judged');

test('A13a: the register, the rules and the sweeps are not judged, whole', skip('TC-1', 'what the mode does not judge'), () => {
  inMode(NOT_JUDGED);
});

for (const [id, what, phrase] of [
  ['A13b', 'the hazard register', 'The hazard register, '],
  ['A13c', 'the compound rules', ' `## Compound rules` and '],
  ['A13d', 'the sweeps', ' and `## Sweeps`, '],
]) {
  test(`${id}: ${what} is not judged`, skip('TC-1', 'one thing the mode does not judge'), () => {
    holds(notJudged(), phrase, 'that sentence');
    holds(notJudged(), ' are not judged in this mode:', 'that sentence');
  });
}

test('A13e: the report says so under "Not examined"', skip('TC-1', 'the report states the limit'), () => {
  inMode('Say so under "Not examined".');
});

test('A21: a design doc without them is not a finding', skip('TC-1', 'a doc without the later sections passes'), () => {
  inMode('A doc without them is not a finding either: they are written after this review.');
});

test('A14: no Story column, no verdict per story, one summary paragraph', skip('TC-1', 'the report is one story\'s'), () => {
  inMode('It is about one story, so it has no `Story` column and no `## Verdict per story`, and its `## Summary` is ' +
    "one paragraph: those are the coverage report's.");
});

for (const [id, what, phrase] of [
  ['A14a', 'no Story column', 'it has no `Story` column '],
  ['A14b', 'no ## Verdict per story', ' and no `## Verdict per story`, '],
  ['A14c', 'a one-paragraph ## Summary', ' and its `## Summary` is one paragraph'],
]) {
  test(`${id}: ${what}`, skip('TC-1', 'one per-story rule is off'), () => {
    modeHolds(phrase);
  });
}

const LATER = '**A later round** reads your previous design review by its `cN`, rereads the story body and the design ' +
  'doc in full (the doc has no fingerprint), and adds `## Earlier findings` as a re-review does.';

test('A15: a later round, whole', skip('TC-1', 'what a later round reads'), () => {
  inMode(LATER);
});

for (const [id, what, phrase] of [
  ['A15a', 'the previous review by its cN', ' reads your previous design review by its `cN`, '],
  ['A15b', 'the body and the doc in full', ' rereads the story body and the design doc in full '],
  ['A15c', 'the earlier findings', ' and adds `## Earlier findings` as a re-review does.'],
]) {
  test(`${id}: a later round, ${what}`, skip('TC-1', 'one part of a later round'), () => {
    holds(block(mode(), '**A later round**'), phrase, 'the paragraph on a later round');
  });
}

test('A15d: the reply to the review is never read', skip('TC-1', 'the fix reply is never read'), () => {
  inMode("You never read the planner's reply to it, the one opening `# Design BLOCKERs fixed`.");
});

const VERDICT = 'The tags and the verdict rules below apply as written: RETURN on any BLOCKER, PASS WITH DECISIONS on ' +
  'a QUESTION and no BLOCKER, PASS when every clause is placed and the findings are NOTEs only.';
const verdict = () => pick(sentences(mode()), (s) => s.startsWith('The tags and the verdict rules'), 'the sentence on the verdict');

test('A16: the verdicts, whole', skip('TC-1', 'the verdict of the mode'), () => {
  inMode(VERDICT);
});

for (const [id, what, phrase] of [
  ['A16a', 'RETURN on any BLOCKER', ': RETURN on any BLOCKER, '],
  ['A16b', 'PASS WITH DECISIONS', ' PASS WITH DECISIONS on a QUESTION and no BLOCKER, '],
  ['A16c', 'PASS', ' PASS when every clause is placed and the findings are NOTEs only.'],
]) {
  test(`${id}: ${what}`, skip('TC-1', 'one verdict of the mode'), () => {
    holds(verdict(), phrase, 'that sentence');
  });
}

test("A17a: the report is the design review's own template", skip('TC-1', 'the mode has its own report'), () => {
  inMode('**The report is the design review\'s own template** ("The report").');
});

test('A17b: it never opens with # Plan coverage:', skip('TC-1', 'not a coverage report'), () => {
  inMode('It never opens with `# Plan coverage:`.');
});

// ---------------------------------------------------------------------------------------------------------------
// The template: A17, A18, A13.

// The fenced blocks of "The report", each with the last non-blank line before it.
const fences = () => {
  const out = [];
  let open = null;
  let last = '';
  for (const line of report().split('\n')) {
    if (open) {
      if (line === '```') { out.push(open); open = null; last = line; } else open.lines.push(line);
    } else if (/^```/.test(line)) open = { before: last, lines: [] };
    else if (line.trim()) last = line;
  }
  return out;
};
const INTRO = /^In the mode `design` the report is this instead[.:]?$/;
const designAt = () => indexIn(fences(), (f) => INTRO.test(f.before), 'the fenced block of the mode `design`');
const template = () => fences()[designAt()].lines;

const TITLE = '# Design review: PASS | PASS WITH DECISIONS | RETURN — <story>';

test('A17: the line, then a block opening # Design review:', skip('TC-1', 'the report has the contract\'s first line'), () => {
  assert.equal(template()[0], TITLE);
});

test('A17c: # Plan coverage: opens exactly one fenced block of the file', skip('TC-1', 'no second coverage report'), () => {
  template();
  const firsts = [];
  let open = false;
  let first = false;
  for (const line of reviewer.split('\n')) {
    if (/^\s*```/.test(line)) { open = !open; first = open; continue; }
    if (first) firsts.push(line);
    first = false;
  }
  assert.equal(firsts.filter((line) => /^\s*# plan coverage:/i.test(line)).length, 1);
});

test("A17d: the template follows LWY-416's", skip('TC-1', 'the templates stay in order'), () => {
  const contract = indexIn(fences(), (f) => (f.lines[0] || '').startsWith('# Shared contract review:'), 'the contract template');
  assert.ok(designAt() > contract, 'the design template does not follow the contract template');
});

const HEADINGS = ['Read log', 'Earlier findings', 'Departures read', 'Where each criterion sits',
  'Product decisions in the design', 'Left open', 'Findings', 'Questions for the human', 'Not examined', 'Summary'];

test('A18: its headings, in order', skip('TC-1', 'the parts of the design report'), () => {
  assert.deepEqual(template().filter((line) => line.startsWith('## ')), HEADINGS.map((h) => `## ${h}`));
});

test('A18a: it carries the proof of life under the title', skip('TC-1', 'the report opens with proof of life'), () => {
  assert.equal(template().filter((line) => line.trim())[1], '<proof of life output, verbatim>');
});

// The lines under a heading of the design template, up to its next heading, blank ones dropped.
const part = (heading) => {
  const lines = template();
  const body = lines.slice(indexIn(lines, (l) => l === `## ${heading}`, `## ${heading}`) + 1);
  const end = body.findIndex((line) => line.startsWith('## '));
  return (end < 0 ? body : body.slice(0, end)).filter((line) => line.trim());
};
const prose = (heading) => norm(part(heading).join('\n'));

test('A18b: the read log has its table', skip('TC-1', 'the read log of the design report'), () => {
  assert.deepEqual(part('Read log').slice(0, 2),
    ['| Item | Kind | Title, verbatim | Read via | Criteria found | Fingerprint |', '|---|---|---|---|---|---|']);
});

test('A18c: and names the design doc and the shared contract under it', skip('TC-1', 'the read log names the design doc'), () => {
  assert.equal(norm(part('Read log').slice(2).join('\n')), 'Design doc: `<path>`. Shared contract: `<path>`, or none.');
});

test('A25: a blank line keeps the design doc line out of the table', skip('TC-1', 'the line is not a table row'), () => {
  const lines = template();
  const at = indexIn(lines, (l) => l.startsWith('Design doc: '), 'the "Design doc:" line');
  assert.deepEqual(lines.slice(at - 2, at), ['|---|---|---|---|---|---|', '']);
});

test('A18d: ## Earlier findings, a later round only', skip('TC-1', 'earlier findings on a later round'), () => {
  assert.equal(norm(part('Earlier findings').slice(0, -2).join('\n')),
    'A later round only. Every finding of the previous design review, closed or not closed.');
});

test('A18e: ## Earlier findings has no Story column', skip('TC-1', 'no Story column'), () => {
  assert.deepEqual(part('Earlier findings').slice(-2), ['| Finding | Status | Why |', '|---|---|---|']);
});

test('A18f: ## Departures read is the coverage table, for this story', skip('TC-1', 'the departures read'), () => {
  assert.equal(prose('Departures read'), 'The same table as in the plan coverage report, for this one story.');
});

const CRITERION_ROW = '| AC-1 <short name> | "<rule bullet>" | "<heading>" | placed / no place / placed other than worded |';

test('A18g: ## Where each criterion sits, its table', skip('AC-1', 'the report places each criterion'), () => {
  assert.deepEqual(part('Where each criterion sits'), [
    '| Criterion | Clause, quoted | Where in the design doc | Status |', '|---|---|---|---|', CRITERION_ROW,
  ]);
});

for (const [id, status] of [['A18g1', '| placed / '], ['A18g2', ' / no place / '], ['A18g3', ' / placed other than worded |']]) {
  test(`${id}: a clause's status${status.replace(/\|/g, '')}`, skip('AC-1', 'one status of a clause'), () => {
    holds(pick(part('Where each criterion sits'), (l) => l.startsWith('| AC-1 '), 'the example row'), status, 'the example row');
  });
}

const DECIDED_ROW = '| "<heading>" or `TC-n` | | `AC-n` / `<ref> eN`, answered by a person / nobody |';

test('A18h: ## Product decisions in the design, its table', skip('AC-1', 'the report lists product decisions'), () => {
  assert.deepEqual(part('Product decisions in the design').slice(0, 3),
    ['| Where | What it sets for the user | Decided by |', '|---|---|---|', DECIDED_ROW]);
});

for (const [id, by] of [['A18h1', '| `AC-n` / '], ['A18h2', ' / `<ref> eN`, answered by a person / '], ['A18h3', ' / nobody |']]) {
  test(`${id}: decided by${by.replace(/\|/g, '')}`, skip('AC-1', 'who decided a product point'), () => {
    holds(pick(part('Product decisions in the design'), (l) => l.startsWith('| "<heading>"'), 'the example row'), by, 'the example row');
  });
}

test('A18i: with nothing the user sees, "none"', skip('AC-1', 'no product decision is said'), () => {
  assert.equal(norm(part('Product decisions in the design').slice(3).join('\n')),
    'Write "none" when the design sets nothing the user sees.');
});

test('A18j: ## Left open quotes each choice not made', skip('TC-1', 'the open choices are listed'), () => {
  assert.equal(prose('Left open'), 'Each choice the doc names and does not make, quoted, or "none".');
});

test('A18k: the findings table has no Story column', skip('TC-1', 'no Story column'), () => {
  assert.deepEqual(part('Findings'), ['| # | Tag | Finding | Location | What would close it |', '|---|---|---|---|---|']);
});

test('A18l: it holds no ## Verdict per story', skip('TC-1', 'no verdict per story'), () => {
  assert.doesNotMatch(template().join('\n'), /## Verdict per story/i);
});

const asked = (s) => says(part('Questions for the human').join('\n'), s, 'the template\'s "Questions for the human"');
const ASKED = 'As in the plan coverage report: each QUESTION as one question a person can answer in a line, numbered ' +
  'to match the findings table, with its options (2 to 5, your pick first and marked `(suggested)`, or none marked ' +
  'where you truly have no pick) and the advice.';

test('A18m: each QUESTION with its options and advice, whole', skip('TC-1', 'the questions carry options'), () => {
  asked(ASKED);
});

test('A18n: 2 to 5 options', skip('TC-1', 'the number of options'), () => {
  holds(part('Questions for the human').join('\n'), '2 to 5', 'the template\'s "Questions for the human"');
});

test('A18o: the pick is marked (suggested)', skip('TC-1', 'the pick is marked'), () => {
  holds(part('Questions for the human').join('\n'), '`(suggested)`', 'the template\'s "Questions for the human"');
});

for (const [id, what, phrase] of [
  ['A24a', 'the pick comes first and is marked', ' your pick first and marked `(suggested)`, '],
  ['A24b', 'or none is marked', ', or none marked '],
  ['A24c', 'only where there truly is no pick', ' or none marked where you truly have no pick)'],
]) {
  test(`${id}: ${what}`, skip('TC-1', 'one part of the pick'), () => {
    holds(part('Questions for the human').join('\n'), phrase, 'the template\'s "Questions for the human"');
  });
}

const UNSEEN = "Always: the tasks, the hazard register, the compound rules and the sweeps. The plan gate's review traces them.";

test('A13: ## Not examined names the register, the rules and the sweeps', skip('TC-1', 'the report states what it did not judge'), () => {
  holds(prose('Not examined'), 'the hazard register, the compound rules and the sweeps', '"## Not examined"');
});

test('A13f: ## Not examined, whole, the tasks first', skip('TC-1', 'the tasks are never examined'), () => {
  assert.equal(prose('Not examined'), UNSEEN);
});

test('A18p: ## Summary is the verdict', skip('TC-1', 'one summary'), () => {
  assert.equal(prose('Summary'), 'The verdict in two or three sentences.');
});
