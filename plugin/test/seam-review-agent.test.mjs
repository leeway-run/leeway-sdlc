import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-417.1: the divergence reviewer (DR) reads where a project's stories meet, in the mode `seams`. Text pins on DR
// alone. S1 to S29 are the pins of docs/archive/lwy-417-the-plan-gate-checks-the-seams-between-a.md, "The pins"; a
// letter or a number splits one into its conditions and its places. S30 and S31 hold the section and the template
// whole, so that a sentence or a line put beside the pinned ones fails too.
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
const HEADING = '## Mode seams: where the stories meet';
const mode = () => present(section(reviewer, HEADING), `DR "${HEADING}"`);
const report = () => present(section(reviewer, '## The report'), 'DR "The report"');
const inMode = (s) => says(mode(), s, `DR "${HEADING}"`);
const check = (n) => block(mode(), `${n}. `);
const inCheck = (n, s) => says(check(n), s, `check ${n}`);

// ---------------------------------------------------------------------------------------------------------------
// What you receive: S1, S1c, S1d, S2, S10d, S3.

const modes = () => block(receives(), '**A mode other than `full` or `re-review` has its own inputs, and nothing else.**');

const INPUTS = "`seams`: the project id, the refs of its stories at the plan gate, the shared contract's path or " +
  '`none`, the doc map, and how to read Leeway.';
const PASTED = "Where you cannot read Leeway, you are pasted each story's and each task's title and verbatim " +
  'description, the latest `# Technical criteria` comment of each story whose body points to one, and the blocking ' +
  'relations, for the stories they cite too, and for the stories listed beside them, and each story\'s step and status ' +
  'and each task\'s status.';
const NOT_SENT = 'No design doc path, no task-size guidance and no earlier report come with it, and no list of which ' +
  'value comes from where: that list is what you make.';
const BESIDE = 'Your prompt may list stories to read beside them: each is read as a cited story is.';
const paste = () => pick(sentences(modes()), (s) => s.startsWith('Where you cannot read Leeway, you are pasted'),
  'the sentence on what is pasted for seams');

test('S1: the inputs of seams, whole, in the paragraph on modes', skip('TC-1', 'the mode seams has its inputs'), () => {
  says(modes(), INPUTS, 'the paragraph on modes');
});

test('S1b: the four sentences of the entry follow that of design and end the paragraph',
  skip('TC-1', 'the entry for seams is in the paragraph on modes'), () => {
    const all = sentences(modes());
    const design = indexIn(all, (s) => s.startsWith('No task ids, '), "design's sentence on what does not come");
    const at = indexIn(all, (s) => s === INPUTS, 'the `seams` entry');
    assert.ok(at > design, 'the `seams` entry is not after the `design` entry');
    assert.deepEqual(all.slice(at), [INPUTS, PASTED, NOT_SENT, BESIDE]);
  });

test('S1c: what is pasted, whole', skip('AC-3', 'the items are given as written'), () => {
  says(modes(), PASTED, 'the paragraph on modes');
});

for (const [id, what, phrase] of [
  ['S1c1', 'titles and descriptions', "you are pasted each story's and each task's title and verbatim description, "],
  ['S1c2', 'the technical criteria comment', ' the latest `# Technical criteria` comment of each story whose body points to one, '],
  ['S1c3', 'the blocking relations', ' and the blocking relations, '],
  ['S1c4', 'the cited stories too', ' for the stories they cite too, '],
  ['S1c5', 'the stories listed beside them', ' and for the stories listed beside them, '],
]) {
  test(`${id}: pasted: ${what}`, skip('AC-3', 'the items are given as written'), () => {
    holds(paste(), phrase, 'the sentence on what is pasted');
  });
}

test("S1d: pasted: each story's step and status, each task's status",
  skip('AC-1', 'what is not read or writes nothing is told by its step or status'), () => {
    holds(paste(), " and each story's step and status and each task's status.", 'the sentence on what is pasted');
  });

test('S2: what does not come with seams, whole', skip('AC-3', 'the reviewer is given no account of the seams'), () => {
  says(modes(), NOT_SENT, 'the paragraph on modes');
});

test('S10d1: stories listed beside the named ones are read as cited ones, in the entry',
  skip('AC-1', 'the other side of a seam can be listed'), () => {
    says(modes(), BESIDE, 'the paragraph on modes');
  });

const NOT_A_CONTINUATION = "A reply to a coverage report that opens `# Seam findings of` is not your report's " +
  'continuation, although it is posted `--as <alias>/reviewer`: a re-review does not read it, and the seam review ' +
  'checks its findings again.';

test('S3: a re-review does not read a # Seam findings of reply, whole',
  skip('TC-1', 'the seam findings are not a coverage report'), () => {
    // Last in its paragraph: LWY-422 adds its sentence before this one.
    assert.equal(sentences(block(receives(), '**A re-review reads your own earlier output')).at(-1), NOT_A_CONTINUATION);
  });

// ---------------------------------------------------------------------------------------------------------------
// The section, what it turns off, and what is read: S4 to S12.

test('S4: the section follows "Mode design" and comes before the process', skip('TC-1', 'the mode has its section'), () => {
  const headings = reviewer.split('\n').filter((line) => line.startsWith('## '));
  const design = indexIn(headings, (line) => line.startsWith('## Mode design:'), '## Mode design');
  const process_ = indexIn(headings, (line) => line === '## The process, in order', '## The process, in order');
  const at = indexIn(headings, (line) => line === HEADING, HEADING);
  assert.ok(design < at && at < process_, 'the section is not between "Mode design" and "The process, in order"');
});

const OTHER_REVIEW = "When your prompt names the mode `seams`, another review traces each story's own plan.";
const ONLY_SEAMS = 'You read **only where the stories meet**.';
const NO_TRACE = "You do not trace a story's own criteria again: nothing of \"The process, in order\" applies, and you " +
  'write no coverage table.';
const NOT_READ = 'This mode does not read departures, sweeps, compound rules or task size: none is a finding here.';
const WHOLE = 'Every seam review is whole: no previous report is read, no `## Earlier findings` is written, and the ' +
  'mode `re-review` does not apply to it.';

test('S5: nothing of the process applies and no coverage table is written', skip('AC-3', "no story's criteria are traced again"), () => {
  inMode(NO_TRACE);
});

test('S5a: the section never narrows that to steps 2 to 5', skip('AC-3', 'steps 1 and 6 are off too'), () => {
  assert.doesNotMatch(norm(mode()), /steps 2 to 5/i);
});

const REPLACES = 'What you read here replaces the reading in step 1 and the walk down the plan under "What you receive".';

test("S5b: what is read here replaces step 1's reading and the walk down the plan",
  skip('TC-1', 'no step of the process is run'), () => {
    inMode(REPLACES);
  });

test('S6: every seam review is whole, and re-review does not apply', skip('TC-1', 'a seam review is always whole'), () => {
  inMode(WHOLE);
});

const READ = 'Read, for every story your prompt names: its body; the latest `# Technical criteria` comment, where ' +
  'the body points to one; every task of it in full; and the blocking relations of the tasks and of the stories.';
const reading = () => pick(sentences(mode()), (s) => s.startsWith('Read, for every story your prompt names:'),
  'the sentence on what is read');

test('S7: what is read of a named story, whole', skip('TC-1', 'bodies, tasks and blocking relations are read'), () => {
  inMode(READ);
});

for (const [id, what, phrase] of [
  ['S7a', 'its body and technical criteria', ': its body; the latest `# Technical criteria` comment, where the body points to one; '],
  ['S7b', 'every task in full', '; every task of it in full; '],
  ['S7c', 'the blocking relations', ' and the blocking relations of the tasks and of the stories.'],
]) {
  test(`${id}: it reads ${what}`, skip('TC-1', 'bodies, tasks and blocking relations are read'), () => {
    holds(reading(), phrase, 'the sentence on what is read');
  });
}

const NO_COMMENT = "Read no other comment: not a coverage report, not a design review, not a `# Departures` list, and " +
  "none of the planner's replies.";

test('S7d: no other comment is read, whole', skip('TC-1', 'no comment but a # Technical criteria one is read'), () => {
  inMode(NO_COMMENT);
});

const NAMES = 'Read the shared contract where your prompt gives a path: its `## Names` table has one row per shared ' +
  'name, `Name | Kind | Written by | Read by`.';

test('S8: the shared contract is read, by its table', skip('AC-1', "the contract's names are compared"), () => {
  inMode(NAMES);
});

const DESIGN_DOC = 'Where a task points to its design doc for the wording of a value, read that part of the doc: it ' +
  'is the task as written.';

test("S9: a task's pointer to its design doc is followed", skip('AC-1', 'both sides are compared as written'), () => {
  inMode(DESIGN_DOC);
});

const FOLLOW = 'Then follow each ref that a story, a task or the contract cites, or that your prompt lists to read ' +
  'beside them, and that is not among them: a story or task of another project of this product, or one of this ' +
  'project that has already left the gate.';
const ONCE = 'Read that story, its `# Technical criteria` comment where the body points to one, and its tasks once, log ' +
  'them as `cited`, and do not follow what they cite in turn.';

test('S10a: which cited refs are followed, whole', skip('AC-1', 'cited stories of another project are covered'), () => {
  inMode(FOLLOW);
});

test('S10b: a cited story is read once and its citations are not followed', skip('TC-1', 'a cited story is read once'), () => {
  inMode(ONCE);
});

test('S10d2: stories listed beside the named ones are followed, in the section',
  skip('AC-1', 'the other side of a seam can be listed'), () => {
    holds(pick(sentences(mode()), (s) => s.startsWith('Then follow each ref'), 'the sentence on cited refs'),
      ', or that your prompt lists to read beside them, ', 'the sentence on cited refs');
  });

const UNFINISHED = 'A story of this project at a step before the plan gate, one moved back there included, or a ' +
  '`cancelled` one, is not read, even where it is cited or listed: its plan is not finished, so a value read from it ' +
  'has no writing task yet, and check 1 says so.';

test('S10c: a story before the plan gate or cancelled is not read', skip('AC-1', 'an unfinished plan writes no value'), () => {
  inMode(UNFINISHED);
});

const UNREADABLE = 'A cited ref you cannot read is named under "Not examined" and is a NOTE, not a reason to stop.';

test('S11: a cited ref that cannot be read is a NOTE', skip('AC-1', 'cited stories are covered or named'), () => {
  inMode(UNREADABLE);
});

const RUN_FOR = 'The three checks are run for the tasks of the stories your prompt names.';
const OTHER_SIDE = 'A cited story is read only as the other side of a seam.';
const CANCELLED = 'A `cancelled` story or task reads, writes and changes nothing, in any project.';

test('S12a: the checks are run for the named stories only', skip('AC-3', "a cited story's own plan is not traced"), () => {
  inMode(RUN_FOR);
});

test('S12b: a cited story is only the other side of a seam', skip('AC-3', "a cited story's own plan is not traced"), () => {
  inMode(OTHER_SIDE);
});

test('S12c: a cancelled story or task reads, writes and changes nothing, in any project',
  skip('AC-1', 'dead work is neither side of a seam and changes no file'), () => {
    inMode(CANCELLED);
  });

test('S23b: the fingerprint command is named in this section', skip('TC-1', 'the contract is named by its fingerprint'), () => {
  inMode('The file\'s fingerprint is what the command under "Mode contract" prints for it.');
});

// ---------------------------------------------------------------------------------------------------------------
// The three checks: S13 to S16.

const TITLES = [
  '**Every value a task reads from another story has a writer.**',
  '**Both sides use the same name, label and shape.**',
  '**Two tasks of different stories that change the same file or component are ordered.**',
];
const CHECK_1 = [
  TITLES[0],
  'List each field, name, label, option, heading, file or endpoint a task uses that its own story does not build.',
  'List too each value a task of a cited story reads from a story your prompt names: a seam is read from both sides.',
  'A value the code already has, that no story you read changes, is not one: check the code.',
  'For each, name the task of another story that writes it, or say that none does.',
  'Where the shared contract names the story that writes it, look there first.',
  'A value with no writing task is a BLOCKER on the reading story, and on the story the contract names as its ' +
    'writer, as "Every finding names a story" below allows.',
];
const UNLISTED = 'A value two stories\' tasks both use that the contract has no row for is a BLOCKER on each of the ' +
  'two, unless the code already has it and no story of the plan changes it: check the code.';
const NO_ROW = "The contract's `Written by` and `Read by` name this project's stories only, so a value that one story of " +
  'this project shares with stories of another project alone needs no row.';
const STILL_COMPARED = 'Its two sides are still compared, and a difference is a BLOCKER.';
const CHECK_2 = [
  TITLES[1],
  "Compare the reader's words with the writer's: the identifier, the words a person sees, and the form (a type, the " +
    'columns, an order, a format).',
  "Where the shared contract has a row for the name, the contract's wording is the right one.",
  'A difference is a BLOCKER on each story that differs, never a variant.',
  UNLISTED,
  "That is the tag the review of each story's own plan gives the same value.",
  NO_ROW,
  STILL_COMPARED,
  "With no contract, an unlisted value is not a finding here: the review of each story's own plan reports the missing " +
    'contract.',
];
const CHECK_3 = [
  TITLES[2],
  'Take the files and components each task names under *What to build*.',
  'Where tasks of two stories name the same one, a chain of blocking relations must lead from one to the other, ' +
    'through tasks or through their stories.',
  'With no chain it is a BLOCKER on both stories.',
];

test('S13: the three numbered checks, in this order', skip('AC-1', 'the seam review has its three checks'), () => {
  const numbered = blocks(mode()).filter((b) => /^\d+\. /.test(b));
  assert.equal(numbered.length, TITLES.length, 'the section does not have three numbered checks');
  TITLES.forEach((title, i) => assert.ok(numbered[i].startsWith(`${i + 1}. ${title}`), `check ${i + 1} is not ${title}`));
});

test('S13a: check 1, the writer is named, or none', skip('AC-1', 'the writer is named, or none'), () => {
  inCheck(1, CHECK_1[4]);
});

test('S13a1: check 1 lists what a task uses that its story does not build', skip('AC-1', 'every value read is listed'), () => {
  inCheck(1, CHECK_1[1]);
});

test('S13b: check 1, no writing task is a BLOCKER on the reading story', skip('AC-1', 'a value nobody writes blocks'), () => {
  holds(check(1), 'A value with no writing task is a BLOCKER on the reading story, ', 'check 1');
  inCheck(1, CHECK_1[6]);
});

test('S13c: check 1, and on the story the contract names as its writer', skip('AC-1', 'a value nobody writes blocks'), () => {
  holds(check(1), ', and on the story the contract names as its writer, ', 'check 1');
  inCheck(1, CHECK_1[5]);
});

test('S13d: check 1, a value the code already has is not one', skip('AC-1', 'only a value of another story is listed'), () => {
  inCheck(1, CHECK_1[3]);
});

test("S13e: check 1, a cited story's reads are listed too", skip('AC-1', 'a seam is read from both sides'), () => {
  inCheck(1, CHECK_1[2]);
});

test('S14a: check 2, the contract\'s wording is the right one', skip('AC-1', 'both sides use the same words'), () => {
  inCheck(2, CHECK_2[2]);
  inCheck(2, CHECK_2[1]);
});

test('S14b: check 2, a difference is a BLOCKER on each story that differs', skip('AC-1', 'a difference blocks'), () => {
  inCheck(2, CHECK_2[3]);
});

test('S15a: check 2, an unlisted shared value is a BLOCKER on each of the two', skip('TC-1', 'the tag step 6 gives'), () => {
  inCheck(2, UNLISTED);
  inCheck(2, CHECK_2[5]);
  assert.doesNotMatch(norm(mode()), /does not list is a NOTE/i);
});

test('S15b: check 2, with no contract an unlisted value is not a finding', skip('TC-1', 'no contract, no unlisted value'), () => {
  inCheck(2, CHECK_2[8]);
});

test('S15c: check 2, unless the code already has it and no story changes it', skip('TC-1', 'the exception step 6 gives'), () => {
  holds(check(2), ', unless the code already has it and no story of the plan changes it: check the code.', 'check 2');
});

test('S15d: check 2, a value shared with another project alone needs no row and is still compared',
  skip('TC-1', 'no BLOCKER that no contract row could close'), () => {
    inCheck(2, NO_ROW);
    inCheck(2, STILL_COMPARED);
  });

test('S16a: check 3, a chain of blocking relations, through tasks or stories', skip('AC-1', 'shared files are ordered'), () => {
  inCheck(3, CHECK_3[2]);
});

test('S16b: check 3, with no chain it is a BLOCKER on both stories', skip('AC-1', 'shared files with no order block'), () => {
  inCheck(3, CHECK_3[3]);
});

test('S16c: check 3, the files are those each task names under What to build', skip('AC-1', 'shared files are found'), () => {
  inCheck(3, CHECK_3[1]);
});

// ---------------------------------------------------------------------------------------------------------------
// Findings and the verdict: S17 to S21, S29.

const NAMES_A_STORY = "**Every finding names a story**, in the `Story` column of this report's own findings table: a " +
  'story in your read log, a cited one included, and never one you did not read.';
const UNREAD = 'Where a finding belongs to a story you did not read, such as the writer the contract names that is ' +
  'not at the gate yet, file it on the story you read that meets it and name the other in its text.';
const NOT_USED = 'The rule under "Findings" that a finding names a story of the plan you traced is the coverage ' +
  "report's and is not used here.";
const PER_STORY = 'A finding about a seam is written once per story it names, each row saying what in that story has ' +
  'to change.';
const OTHER_REF = 'Each row names the other story of its seam by its ref, and the task where there is one; where a ' +
  'value has no writer and the contract names none, the row says there is no other story.';
const NO_PER_STORY = 'The per-story parts of a plan coverage report are not used here: this report has no `## Verdict ' +
  'per story` and one `## Summary` for the whole review.';

test("S17: every finding names a story in this report's own Story column", skip('TC-1', 'every finding names a story'), () => {
  holds(mode(), '**Every finding names a story**, in the `Story` column of this report\'s own findings table: ', HEADING);
  inMode(NAMES_A_STORY);
});

test('S17a: written once per story it names', skip('TC-1', 'every finding names a story'), () => {
  inMode(PER_STORY);
});

test('S17b: a cited story in the read log counts, and the rule on a traced story is not used',
  skip('TC-1', 'the story is one the reviewer read'), () => {
    holds(mode(), 'a story in your read log, a cited one included, ', HEADING);
    inMode(NOT_USED);
  });

test('S17c: never a story that was not read; the finding goes on the story that meets it',
  skip('TC-1', 'the story is one the reviewer read'), () => {
    holds(mode(), ', and never one you did not read.', HEADING);
    inMode(UNREAD);
    holds(check(1), ', as "Every finding names a story" below allows.', 'check 1');
  });

test('S17d: each row names the other story of its seam, or says there is none', skip('TC-1', 'a seam has two sides'), () => {
  inMode(OTHER_REF);
});

const DEPARTURES = 'departures, sweeps, compound rules or task size';

test('S18: departures, sweeps, compound rules and task size are not read', skip('AC-3', "a story's own checks are not run"), () => {
  holds(mode(), `This mode does not read ${DEPARTURES}`, HEADING);
  inMode(NOT_READ);
});

const TAGS = 'The tags are BLOCKER and NOTE.';
const NO_QUESTION = 'This mode asks no QUESTION: where a fix needs a decision, say so under "What would close it".';
const RETURN = 'The verdict is RETURN on any BLOCKER.';
const PASS = 'It is PASS otherwise.';
const OWN_TEMPLATE = '**The report is the seam review\'s own template** ("The report").';
const OWN_TEMPLATE_PLAIN = 'The report is the seam review\'s own template ("The report").';
const NOT_COVERAGE = 'It never opens with `# Plan coverage:`.';

test('S19: BLOCKER and NOTE only, and no QUESTION', skip('TC-1', 'the tags are BLOCKER and NOTE'), () => {
  inMode(TAGS);
  inMode(NO_QUESTION);
});

test('S20a: RETURN on any BLOCKER', skip('TC-1', 'a BLOCKER returns'), () => {
  inMode(RETURN);
});

test('S20b: PASS otherwise', skip('TC-1', 'no BLOCKER passes'), () => {
  inMode(PASS);
});

test('S21a: it never opens with # Plan coverage:', skip('TC-1', 'no report of this mode is a coverage report'), () => {
  inMode(NOT_COVERAGE);
});

// The fenced blocks of a text, each with the last non-blank line before it.
function fenced(text) {
  const out = [];
  let open = null;
  let last = '';
  for (const line of text.split('\n')) {
    if (open) {
      if (line === '```') { out.push(open); open = null; last = line; } else open.lines.push(line);
    } else if (/^\s*```/.test(line)) open = { before: last, lines: [] };
    else if (line.trim()) last = line;
  }
  assert.equal(open, null, 'a fenced block is not closed');
  assert.ok(out.length, 'there is no fenced block');
  return out;
}

test('S21b: # Plan coverage: opens exactly one fenced block of the file', () => {
  const firsts = fenced(reviewer).map((f) => f.lines[0] || '');
  assert.equal(firsts.filter((line) => /^\s*# plan coverage:/i.test(line)).length, 1);
});

test('S28: no fenced block holds the heading the planner writes, # Seam findings of', () => {
  const inside = fenced(reviewer).flatMap((f) => f.lines);
  assert.ok(inside.some((line) => line.startsWith('# Plan coverage:')), 'the fenced blocks of the file were not found');
  assert.ok(!inside.join('\n').includes('# Seam findings of'), 'a fenced block holds "# Seam findings of"');
});

test('S29: no ## Verdict per story and one ## Summary for the whole review', skip('TC-1', "the report is the seam review's own"), () => {
  holds(mode(), 'this report has no `## Verdict per story` and one `## Summary` for the whole review.', HEADING);
  inMode(NO_PER_STORY);
});

// ---------------------------------------------------------------------------------------------------------------
// The section, whole.

const paragraphs = () => [
  HEADING,
  [OTHER_REVIEW, ONLY_SEAMS, NO_TRACE, NOT_READ].join(' '),
  WHOLE,
  [READ, NO_COMMENT, NAMES, 'The file\'s fingerprint is what the command under "Mode contract" prints for it.',
    DESIGN_DOC].join(' '),
  [FOLLOW, ONCE, UNFINISHED, UNREADABLE, RUN_FOR, OTHER_SIDE, CANCELLED, REPLACES].join(' '),
  'Three checks:',
  `1. ${CHECK_1.join(' ')}`,
  `2. ${CHECK_2.join(' ')}`,
  `3. ${CHECK_3.join(' ')}`,
  [NAMES_A_STORY, UNREAD, NOT_USED, PER_STORY, OTHER_REF, NO_PER_STORY].join(' '),
  [TAGS, NO_QUESTION, RETURN, PASS, OWN_TEMPLATE, NOT_COVERAGE].join(' '),
];

test('S30: the section holds these paragraphs and no other sentence', skip('TC-1', 'the mode says this and nothing else'), () => {
  const given = blocks(mode()).map((b) => b.replace(OWN_TEMPLATE_PLAIN, OWN_TEMPLATE));
  assert.deepEqual(given, paragraphs());
});

// ---------------------------------------------------------------------------------------------------------------
// The template: S22 to S27.

const INTRO = /^In the mode `seams` the report is this instead[.:]?$/;
const fences = () => fenced(report());
const seamsAt = () => indexIn(fences(), (f) => INTRO.test(f.before), 'the fenced block of the mode `seams`');
const template = () => fences()[seamsAt()].lines;

const TITLE = '# Seam review: PASS | RETURN — <project id>';

test('S22: the introducing line, then a block opening with the contract\'s first line',
  skip('TC-1', "the report's first line is the contract's"), () => {
    assert.equal(template()[0], TITLE);
  });

test("S22a: the template follows the design review's", skip('TC-1', 'the modes keep their order'), () => {
  const design = indexIn(fences(), (f) => (f.lines[0] || '').startsWith('# Design review:'), 'the design review template');
  assert.ok(seamsAt() > design, 'the seam template does not follow the design review template');
});

test('S22b: it carries the proof of life under the title', skip('TC-1', 'the reply is gated by proof of life'), () => {
  assert.equal(template().filter((line) => line.trim())[1], '<proof of life output, verbatim>');
});

const CONTRACT_LINE = '**Shared contract:** <path> and its fingerprint, or none';
const KIND_LINE = 'Kind is story, task, cited story or cited task.';

test('S23: the shared contract line', skip('TC-1', 'the report names the contract it was read against'), () => {
  assert.ok(template().includes(CONTRACT_LINE), `the template has no line: ${CONTRACT_LINE}`);
});

test('S23a: the read log, its header and its Kind line', skip('TC-1', 'the read log tells a story from a cited one'), () => {
  const lines = template();
  const at = indexIn(lines, (l) => l === '## Read log', '## Read log');
  assert.deepEqual(lines.slice(at + 1, at + 4), [
    '| Item | Kind | Title, verbatim | Read via | Criteria found | Fingerprint |', '|---|---|---|---|---|---|', KIND_LINE,
  ]);
});

test('S23c: a blank line keeps the shared contract line out of the read log table',
  skip('TC-1', 'the report names the contract it was read against'), () => {
    const lines = template();
    const at = indexIn(lines, (l) => l === CONTRACT_LINE, 'the shared contract line');
    assert.equal(lines[at - 1], '');
  });

// The lines under a heading of the seam template, up to its next heading. Only the blank lines that end it are dropped:
// a blank line inside a table breaks the table.
const part = (heading) => {
  const lines = template();
  const body = lines.slice(indexIn(lines, (l) => l === `## ${heading}`, `## ${heading}`) + 1);
  const end = body.findIndex((line) => line.startsWith('## '));
  const under = end < 0 ? body : body.slice(0, end);
  while (under.at(-1) === '') under.pop();
  return under;
};

const VALUES = [
  '| Value | Read by | Its story | Written by | Its story | Name, label and shape | In the shared contract | Status |',
  '|---|---|---|---|---|---|---|---|',
  '| | `<task>` | `<story>` | `<task>`, or none | `<story>`, or none | same / differs: <what> | yes / no / no contract | ' +
    'matched / no writer / differs / not in the contract |',
  'Write "none" when no task reads a value of another story.',
];
const FILES = [
  '| File or component | Task | Its story | Task | Its story | Ordered by | Status |',
  '|---|---|---|---|---|---|---|',
  '| | `<task>` | `<story>` | `<task>` | `<story>` | the chain of blocking relations, each ref, or none | ordered / ' +
    'not ordered |',
  'Write "none" when no two stories change the same one.',
];

test('S24a: ## Values that cross stories, its table and its "none" line', skip('AC-1', 'the report names each value and its writer'), () => {
  assert.deepEqual(part('Values that cross stories'), VALUES);
});

test('S24b: ## Files changed by more than one story, its table and its "none" line',
  skip('AC-1', 'the report names each shared file and its order'), () => {
    assert.deepEqual(part('Files changed by more than one story'), FILES);
  });

const FINDINGS = [
  '| # | Tag | Story | Finding | Location | What would close it |',
  '|---|---|---|---|---|---|',
  '| 1 | BLOCKER / NOTE | `<story>` | | `<id>`, "<heading>" | |',
];

test('S25: the findings table has Story after Tag, and BLOCKER / NOTE', skip('TC-1', 'every finding names a story'), () => {
  assert.deepEqual(part('Findings'), FINDINGS);
});

for (const [id, heading] of [['S26a', 'Coverage'], ['S26b', 'Questions for the human'], ['S26c', 'Earlier findings'],
  ['S26d', 'Verdict per story']]) {
  test(`${id}: the template has no ## ${heading}`, skip('AC-3', "the report is not a story's coverage report"), () => {
    const lines = template();
    assert.ok(lines.includes('## Findings'), 'the seam template has no ## Findings');
    assert.deepEqual(lines.filter((line) => line.trim().toLowerCase() === `## ${heading.toLowerCase()}`), []);
  });
}

const NOT_EXAMINED = "Always: no story's own criteria were traced.";

test("S27a: ## Not examined says no story's own criteria were traced", skip('AC-3', "no story's criteria are traced again"), () => {
  assert.deepEqual(part('Not examined'), [`${NOT_EXAMINED} Each cited ref that could not be read.`]);
});

test('S27b: the ## Summary line', skip('TC-1', 'one summary for the whole review'), () => {
  assert.deepEqual(part('Summary'),
    ['The verdict in two or three sentences: which seams hold, and what must change before a named story moves.']);
});

test('S31: the template, whole', skip('TC-1', "the report has these sections and lines and no other"), () => {
  assert.deepEqual(template(), [
    TITLE,
    '',
    '<proof of life output, verbatim>',
    '',
    '## Read log',
    '| Item | Kind | Title, verbatim | Read via | Criteria found | Fingerprint |',
    '|---|---|---|---|---|---|',
    KIND_LINE,
    '',
    CONTRACT_LINE,
    '',
    '## Values that cross stories',
    ...VALUES,
    '',
    '## Files changed by more than one story',
    ...FILES,
    '',
    '## Findings',
    ...FINDINGS,
    '',
    '## Not examined',
    `${NOT_EXAMINED} Each cited ref that could not be read.`,
    '',
    '## Summary',
    'The verdict in two or three sentences: which seams hold, and what must change before a named story moves.',
  ]);
});
