import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-418.1: the divergence reviewer (DR) reads the `# Departures` list and reports a departure as a BLOCKER.
// Text pins on DR alone. V1 to V24 are the pins of
// docs/archive/lwy-418-a-plan-that-differs-from-the-story-s-wor.md, "The pins"; V25 on are the sentences and places
// of its section 4 with no row there.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const reviewer = readFileSync(join(plugin, 'agents', 'sdlc-divergence-reviewer.md'), 'utf8').replace(/\r\n/g, '\n');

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
// Whole sentences, none running over a paragraph or list item. A closing "**" stays with its sentence.
const sentences = (text) => blocks(text).flatMap((b) => b.split(/(?<=[.!?](?:\*\*)?)\s+/));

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
// A piece of a sentence that another pin holds whole: how it opens.
function opens(text, head, where) {
  assert.ok(sentences(text).some((s) => s.startsWith(head)), `${where} has no sentence opening: ${head}`);
}

const receives = () => present(section(reviewer, '## What you receive, and what you must not'), 'DR "What you receive"');
const reReview = () => present(section(reviewer, '## Re-review'), 'DR "Re-review"');
const step3 = () => present(section(reviewer, '### 3. Map each criterion forward: delivered by, proven by'), 'DR step 3');
const step6 = () => present(section(reviewer, '### 6. Look for what is missing, not only what is mismapped'), 'DR step 6');
const findings = () => present(section(reviewer, '## Findings'), 'DR "Findings"');
const verdicts = () => present(section(reviewer, '## Verdict rules'), 'DR "Verdict rules"');
const tagRow = (tag) => {
  const row = findings().split('\n').find((line) => line.startsWith(`| **${tag}** |`));
  assert.ok(row, `DR "Findings" has no ${tag} row`);
  return norm(row);
};

const INPUT = 'and, per story, the **`cN` of its `# Departures` comment**';
const LIST_OPENING = "**The `# Departures` list is the planner's, and you read it for one thing.**";
const CLAUSE_OPENING = '**Read each clause as its reader would.**';
const BULLET_OPENING = '- **Departures.**';

// The paragraph of "What you receive" on the list, as written in the file.
const listRaw = () => {
  const all = receives().split('\n\n');
  return all[indexIn(all, (p) => norm(p).startsWith(LIST_OPENING), 'DR\'s paragraph on the `# Departures` list')];
};
const listText = () => norm(listRaw());
// The one sentence of that paragraph naming what is read.
const readSentence = () => {
  const all = sentences(listRaw());
  return all[indexIn(all, (s) => s.startsWith('For this you read '), 'the sentence on what is read')];
};
const reads = (phrase) => holds(readSentence(), phrase, 'the sentence on what is read');
const READ_SENTENCE = "For this you read four things, and no other comment of the planner's: the list, by its `cN`; " +
  "the story's comments opening `# Departure written`, each of which names an escalation `eN`, the question's `cN`, " +
  'the `AC-n`, and the old clause and the new, both quoted; ' +
  "each escalation one of them names, for its answer's note and its label, which is `Keep the story's wording` or " +
  '`Change it to the wording shown`; and the comment opening `# Departure question <n>: <ref>` that escalation is tied to, ' +
  'which holds the line that was shown.';

const bullet = () => {
  const all = blocks(step6());
  return all[indexIn(all, (b) => b.startsWith(BULLET_OPENING), 'the "Departures" bullet of DR step 6')];
};
const rereadBullet = () => {
  const all = blocks(reReview());
  return all[indexIn(all, (b) => b.startsWith('- The departures are read'), 'the bullet of "Re-review" on departures')];
};

// The first fenced template of "The report": the plan coverage report's.
const template = () => {
  const lines = present(section(reviewer, '## The report'), 'DR "The report"').split('\n');
  const from = indexIn(lines, (line) => line === '```markdown', 'the report template');
  const body = lines.slice(from + 1);
  return body.slice(0, indexIn(body, (line) => line === '```', 'the end of the report template'));
};
const TABLE_HEADER = '| Story | List | Departure found | On the list |';
// The template's `## Departures read`, up to its next heading.
const departuresRead = () => {
  const lines = template();
  const from = indexIn(lines, (line) => line === '## Departures read', 'the template\'s ## Departures read');
  const body = lines.slice(from + 1);
  const end = body.findIndex((line) => line.startsWith('## '));
  return end < 0 ? body : body.slice(0, end);
};
const tableLine = (offset) => {
  const lines = departuresRead();
  return lines[indexIn(lines, (line) => line === TABLE_HEADER, 'the table header of ## Departures read') + offset];
};

// What you receive.

test('V1: the reviewer receives, per story, the cN of its # Departures comment', { skip: 'red-test-TC-1: V1' }, () => {
  holds(blocks(receives())[1], INPUT, 'the first paragraph of DR "What you receive"');
});

test('V43: that input follows the compound rules inside the list that "Nothing else" closes', { skip: 'red-test-TC-1: V43' }, () => {
  assert.match(blocks(receives())[1],
    /\*\*where the compound rules are\*\*[^.]*and, per story, the \*\*`cN` of its `# Departures` comment\*\*[^.]*\. Nothing else, /);
});

test('V2: a paragraph says the list is the planner\'s, read for one thing', { skip: 'red-test-TC-1: V2' }, () => {
  says(listText(), LIST_OPENING, 'DR\'s paragraph on the list');
});

test('V44: that paragraph follows "You never receive the planner\'s summary"', { skip: 'red-test-TC-1: V44' }, () => {
  const all = blocks(receives());
  const at = indexIn(all, (b) => b.startsWith(LIST_OPENING), 'DR\'s paragraph on the `# Departures` list');
  assert.ok(all[at - 1].startsWith("**You never receive the planner's summary, and you do not want it.**"),
    'the paragraph does not follow "You never receive the planner\'s summary"');
});

test('V25: the list is the clauses the planner asked about before designing', { skip: 'red-test-TC-1: V25' }, () => {
  says(listText(), 'It is the list of acceptance clauses the planner asked about before designing.', 'DR\'s paragraph on the list');
});

// The shared contract's "Fixed forms inside those comments", character for character.
const LINE = '<n>. <AC-n>: "<the clause, quoted byte for byte>". The plan would: <what instead>. Because: <why>. ' +
  'Proposed wording: "<the clause as it would read>".';

test('V3a: the whole line form is in one code span, as the shared contract gives it', { skip: 'red-test-TC-1: V3a' }, () => {
  assert.ok(listRaw().includes(`\`${LINE}\``), `DR's paragraph on the list has no code span: ${LINE}`);
  holds(listText(), `A line reads \`${LINE}\``, 'DR\'s paragraph on the list');
});

test('V3b: None is a list too', { skip: 'red-test-TC-1: V3b' }, () => {
  says(listText(), 'The one word `None` is a list too.', 'DR\'s paragraph on the list');
});

test('V4: a dropped line is one the planner no longer holds', { skip: 'red-test-TC-1: V4' }, () => {
  // The ". " inside the code span rules out says(): the sentence is held from the end of the one before it.
  assert.match(listText(), /(?:^|[.!?`] )A line `<n>\. \(dropped: <why>\)` is one the planner no longer holds\./);
});

test('V5: the latest # Departures comment is the list in force', { skip: 'red-test-TC-1: V5' }, () => {
  says(listText(), 'The latest comment on the story opening `# Departures` is the list in force.', 'DR\'s paragraph on the list');
});

test('V26: for this the reviewer reads four things', { skip: 'red-test-TC-1: V26' }, () => {
  opens(listText(), 'For this you read four things,', 'DR\'s paragraph on the list');
});

test('V7: and no other comment of the planner\'s', { skip: 'red-test-TC-1: V7' }, () => {
  reads(", and no other comment of the planner's:");
});

test('V6a: it reads the list, by its cN', { skip: 'red-test-TC-1: V6a' }, () => {
  reads(': the list, by its `cN`;');
});

test('V6b: it reads the # Departure written comments', { skip: 'red-test-TC-1: V6b' }, () => {
  reads("; the story's comments opening `# Departure written`,");
});

test('V6e: what a # Departure written comment holds', { skip: 'red-test-TC-1: V6e' }, () => {
  reads(", each of which names an escalation `eN`, the question's `cN`, the `AC-n`, and the old clause and the new, both quoted;");
});

test('V6c: it reads each escalation one of them names, for its note and its label', { skip: 'red-test-TC-1: V6c' }, () => {
  reads("; each escalation one of them names, for its answer's note and its label,");
});

test('V6d: it reads the question comment that escalation is tied to', { skip: 'red-test-TC-1: V6d' }, () => {
  reads('; and the comment opening `# Departure question <n>: <ref>` that escalation is tied to, which holds the line that was shown.');
});

test('V8a: the label that keeps the wording, byte for byte', { skip: 'red-test-TC-1: V8a' }, () => {
  assert.ok(listRaw().includes("`Keep the story's wording`"), 'the label `Keep the story\'s wording` is not there');
  reads("which is `Keep the story's wording` or ");
});

test('V8b: the label that changes the wording, byte for byte', { skip: 'red-test-TC-1: V8b' }, () => {
  assert.ok(listRaw().includes('`Change it to the wording shown`'), 'the label `Change it to the wording shown` is not there');
  reads(' or `Change it to the wording shown`;');
});

test('V48: the sentence on what is read, whole', { skip: 'red-test-TC-1: V48' }, () => {
  assert.equal(readSentence(), READ_SENTENCE);
});

test('V6f: the story\'s thread is Leeway\'s record, and its step entries say when the story went back to shape', { skip: 'red-test-TC-1: V6f' }, () => {
  says(listText(), "The story's `thread`, which `issue get` returns, is Leeway's record and not the planner's: " +
    'its `step` entries say when the story went back to `shape` (step 6).', 'DR\'s paragraph on the list');
});

test('V27: the list says what was asked', { skip: 'red-test-AC-3: V27' }, () => {
  says(listText(), 'The list tells you what was asked.', 'DR\'s paragraph on the list');
});

test('V9: the list never says what is covered: a task that builds a clause delivers it', { skip: 'red-test-AC-3: V9' }, () => {
  says(listText(), 'It never tells you what is covered: a clause is delivered when a task builds it, whatever the list says.',
    'DR\'s paragraph on the list');
});

// Re-review.

test('V22: a re-review reads the departures on every story, changed or not', { skip: 'red-test-TC-4: V22' }, () => {
  says(rereadBullet(), '- The departures are read on every story, changed or not: ' +
    'a list and a `# Departure written` comment are comments and have no fingerprint.', 'DR "Re-review"');
});

test('V29: ## Departures read has its rows in a re-review too, and step 6 is checked on every story', { skip: 'red-test-TC-4: V29' }, () => {
  says(rereadBullet(),
    'So `## Departures read` has its rows in a re-review too, and step 6\'s "Departures" bullet is checked on every story.',
    'DR "Re-review"');
});

test('V23: a clause is read again wherever the body or a delivering task changed', { skip: 'red-test-TC-4: V23' }, () => {
  says(rereadBullet(),
    "A clause is read again as its reader would (step 3) wherever the story's body or a task that delivers it changed.",
    'DR "Re-review"');
});

test('V47: that bullet follows the one on the Story column and stays in the re-review list', { skip: 'red-test-TC-4: V47' }, () => {
  const all = blocks(reReview());
  const at = indexIn(all, (b) => b.startsWith('- The departures are read'), 'the bullet of "Re-review" on departures');
  const story = indexIn(all, (b) => b.startsWith('- Each row of `## Earlier findings`'), 'the bullet on the Story column');
  const full = indexIn(all, (b) => b.startsWith('When the mode is `full`'), 'the paragraph on the mode `full`');
  assert.ok(story < at && at < full, 'the bullet is not between the bullet on the Story column and "When the mode is `full`"');
});

// Step 3.

test('V10: step 3 reads each clause as its reader would', { skip: 'red-test-AC-3: V10' }, () => {
  says(step3(), CLAUSE_OPENING, 'DR step 3');
});

test('V45: that paragraph follows "Read the task, not its label"', { skip: 'red-test-AC-3: V45' }, () => {
  const all = blocks(step3());
  const at = indexIn(all, (b) => b.startsWith(CLAUSE_OPENING), 'the paragraph "Read each clause as its reader would"');
  assert.ok(all[at - 1].startsWith('**Read the task, not its label.**'), 'the paragraph does not follow "Read the task, not its label"');
});

test('V31: every rule under every AC, as it stands in the body now', { skip: 'red-test-AC-3: V31' }, () => {
  says(step3(), 'Take every rule under every `AC-n` as it stands in the body now.', 'DR step 3');
});

test('V10b: what a departure is', { skip: 'red-test-AC-3: V10b' }, () => {
  says(step3(), 'Where a reader of the clause would expect something the delivering task does not do, that is a **departure**.',
    'DR step 3');
});

test('V11: added detail is not a departure', { skip: 'red-test-AC-3: V11' }, () => {
  says(step3(), 'A task that adds detail the clause does not mention is not one.', 'DR step 3');
});

test('V12a: a departure is a BLOCKER, on the list or not, and an accepted one is in the body', { skip: 'red-test-TC-4: V12a' }, () => {
  says(step3(), "A departure is a BLOCKER, on the planner's list or not, answered or not: " +
    'an accepted one is already in the body, so what you find is one nobody accepted.', 'DR step 3');
});

test('V12b, V18: a departure is never a QUESTION, and the QUESTION and NOTE rows name none', { skip: 'red-test-TC-4: V12b' }, () => {
  says(step3(), 'It is never a QUESTION: the planner asks it before the design, and you do not ask it at the gate.', 'DR step 3');
  for (const tag of ['QUESTION', 'NOTE']) assert.doesNotMatch(tagRow(tag), /departure/i, `the ${tag} row names a departure`);
});

test('V13: the finding names the story whose clause it is', { skip: 'red-test-TC-4: V13' }, () => {
  says(step3(), 'The finding names the story whose clause it is.', 'DR step 3');
});

// Step 6, the "Departures" bullet.

const NO_CN = 'A story with no `cN` given for its `# Departures` comment is a BLOCKER.';
const NO_COMMENT = 'A story with no comment opening `# Departures` at the `cN` given is a BLOCKER.';
const OLD_LIST = "A `cN` that is not the story's latest comment opening `# Departures` is a BLOCKER: that list is not in force.";
const NO_ANSWER = 'A `# Departure written` comment that names no escalation of the story answered `Change it to the wording shown` ' +
  'without a note giving other wording than the one shown is a BLOCKER.';
const OTHER_WORDS = 'One whose new wording is not the wording that question showed is a BLOCKER.';
const NOT_IN_BODY = 'One in force whose new wording is not in the body is a BLOCKER.';
const LAST_THREE = 'In each of the last three a clause changed and nobody said yes to it.';
const LATER = 'A later `# Departure written` comment ';

test('V46: the "Departures" bullet follows the "Sweeps" bullet', { skip: 'red-test-TC-4: V46' }, () => {
  const all = blocks(step6());
  const at = indexIn(all, (b) => b.startsWith(BULLET_OPENING), 'the "Departures" bullet of DR step 6');
  assert.ok(all[at - 1].startsWith('- **Sweeps.**'), 'the bullet does not follow "Sweeps"');
});

test('V14a: no cN given is a BLOCKER', { skip: 'red-test-TC-4: V14a' }, () => {
  says(bullet(), NO_CN, 'the "Departures" bullet');
});

test('V14b: no # Departures comment at the cN is a BLOCKER', { skip: 'red-test-TC-4: V14b' }, () => {
  says(bullet(), NO_COMMENT, 'the "Departures" bullet');
});

test('V14c: a cN that is not the latest # Departures comment is a BLOCKER', { skip: 'red-test-TC-4: V14c' }, () => {
  says(bullet(), OLD_LIST, 'the "Departures" bullet');
});

// The one sentence on an escalation: its two conditions, the label and the note, and then the whole of it.
const answerSentence = () => {
  const all = sentences(bullet());
  return all[indexIn(all, (s) => s.startsWith('A `# Departure written` comment that names no escalation'),
    'the sentence on a # Departure written with no accepted answer')];
};

test('V15a: a # Departure written with no escalation answered to change the wording is a BLOCKER', { skip: 'red-test-TC-4: V15a' }, () => {
  holds(answerSentence(), 'names no escalation of the story answered `Change it to the wording shown`', 'the sentence on the answer');
  assert.ok(answerSentence().endsWith(' is a BLOCKER.'), 'the sentence on the answer does not end in a BLOCKER');
});

test('V15h: an answer whose note gives other wording does not back the write', { skip: 'red-test-TC-4: V15h' }, () => {
  // The backtick closes the label, whichever it is, so that "with or without a note" fails.
  holds(answerSentence(), '` without a note giving other wording than the one shown is a BLOCKER.', 'the sentence on the answer');
});

test('V49: the sentence on the answer, whole', { skip: 'red-test-TC-4: V49' }, () => {
  says(bullet(), NO_ANSWER, 'the "Departures" bullet');
});

test('V15b: a new wording other than the one shown is a BLOCKER', { skip: 'red-test-TC-4: V15b' }, () => {
  says(bullet(), OTHER_WORDS, 'the "Departures" bullet');
});

test('V15c: only one in force is a BLOCKER for wording missing from the body', { skip: 'red-test-TC-4: V15c' }, () => {
  says(bullet(), NOT_IN_BODY, 'the "Departures" bullet');
  assert.ok(!sentences(bullet()).map((s) => s.toLowerCase()).includes('one whose new wording is not in the body is a blocker.'),
    'the bullet holds every # Departure written to the body');
});

test('V35: in each of the last three nobody said yes to the change', { skip: 'red-test-AC-3: V35' }, () => {
  says(bullet(), LAST_THREE, 'the "Departures" bullet');
});

test('V36: the checks stand in order, so "the last three" are the written-comment ones', { skip: 'red-test-TC-4: V36' }, () => {
  const all = sentences(bullet());
  const at = [NO_CN, NO_COMMENT, OLD_LIST, NO_ANSWER, OTHER_WORDS, NOT_IN_BODY, LAST_THREE]
    .map((head) => indexIn(all, (s) => s.startsWith(head), `the sentence: ${head}`));
  assert.deepEqual(at, [...at].sort((a, b) => a - b), 'the checks are out of order');
  assert.equal(at[6] - at[3], 3, 'the three checks before "the last three" are not the written-comment ones');
});

test('V15d: what "in force" means', { skip: 'red-test-TC-4: V15d' }, () => {
  says(bullet(), 'A `# Departure written` comment is in force until a hand that may change the clause changes it again.',
    'the "Departures" bullet');
});

test('V15e: a later # Departure written on an overlapping clause ends it', { skip: 'red-test-TC-4: V15e' }, () => {
  const all = sentences(bullet());
  const later = all[indexIn(all, (s) => s.startsWith(LATER), 'the sentence on a later # Departure written')];
  holds(later, 'whose old clause is its new clause,', 'the case of the same clause');
  holds(later, 'its new clause, a part of it,', 'the case of a part of it');
  holds(later, 'or a stretch that holds it or a part of it, ends it.', 'the case of a longer stretch');
  says(bullet(), `${LATER}whose old clause is its new clause, a part of it, or a stretch that holds it or a part of it, ends it.`,
    'the "Departures" bullet');
});

test('V15f: a later step into shape ends it too', { skip: 'red-test-TC-4: V15f' }, () => {
  says(bullet(), "A `step` entry into `shape` in the story's `thread`, later than the comment, ends it too: " +
    'the product owner has had the body since.', 'the "Departures" bullet');
});

test('V15g: one no longer in force is held to the two checks before, never to the body', { skip: 'red-test-TC-4: V15g' }, () => {
  says(bullet(), 'One no longer in force is still held to the two checks before, and never to the body.', 'the "Departures" bullet');
});

test('V16: a held story needs no list', { skip: 'red-test-TC-4: V16' }, () => {
  says(bullet(), 'A held story needs no list.', 'the "Departures" bullet');
});

// Findings and verdict.

test('V17a: the BLOCKER row names a departure, on the list or not', { skip: 'red-test-TC-4: V17a' }, () => {
  holds(tagRow('BLOCKER'),
    '; a departure (an acceptance clause the plan would not deliver as worded), on the `# Departures` list or not;', 'the BLOCKER row');
});

test('V17b: the BLOCKER row names a story with no list in force', { skip: 'red-test-TC-4: V17b' }, () => {
  holds(tagRow('BLOCKER'), '; a story with no `# Departures` list in force;', 'the BLOCKER row');
});

test('V17c: the BLOCKER row names a # Departure written that no accepted answer backs', { skip: 'red-test-TC-4: V17c' }, () => {
  // The case ends the cell or the next one follows it.
  assert.match(tagRow('BLOCKER'), /; a `# Departure written` that no accepted answer backs(?:;| \|)/);
});

test('V38: in the BLOCKER row, the departure follows the missing ## Compound rules section', { skip: 'red-test-TC-4: V38' }, () => {
  holds(tagRow('BLOCKER'), 'a missing `## Compound rules` section; a departure (', 'the BLOCKER row');
});

test('V19: PASS needs that no departure is found', { skip: 'red-test-AC-3: V19' }, () => {
  const all = blocks(verdicts());
  const pass = all[indexIn(all, (b) => b.startsWith('- **PASS** when'), 'the PASS rule')];
  assert.match(pass, /the three sweeps are present and complete, no departure is found(?:,| and)/);
});

// The report.

test('V20, V24: the report has ## Departures read after ## Sweeps read, and one # Plan coverage:', { skip: 'red-test-TC-1: V20' }, () => {
  const headings = template().filter((line) => line.startsWith('## '));
  const at = indexIn(headings, (line) => line === '## Departures read', 'the template\'s ## Departures read');
  assert.equal(headings[at - 1], '## Sweeps read');
  assert.ok(headings.indexOf('## Compound rules') > at, '## Departures read is not before ## Compound rules');
  assert.equal(departuresRead()[0], TABLE_HEADER, 'the table is not directly under the heading');
  assert.equal(reviewer.split('\n').filter((line) => /^\s*# plan coverage:/i.test(line)).length, 1,
    'the file does not have exactly one line opening # Plan coverage:');
});

test('V39: the table has four columns', { skip: 'red-test-TC-1: V39' }, () => {
  assert.equal(tableLine(1), '|---|---|---|---|');
});

test('V40: the example row', { skip: 'red-test-TC-1: V40' }, () => {
  assert.equal(tableLine(2),
    '| `<id>` | `c<N>`: `None`, or <k> lines; or "no list" | "<the clause, quoted>": what the task does instead; or "none" | line <n> / no |');
});

test('V21: one row per story with no departure, one per departure otherwise', { skip: 'red-test-TC-1: V21' }, () => {
  assert.equal(tableLine(3), 'One row per story with no departure found, one per departure otherwise.');
});
