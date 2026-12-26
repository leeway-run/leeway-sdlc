import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-418.2: plan-implementation (PI) lists every departure, asks each and writes only an accepted wording, and
// PROCESS records it. Text pins on PI and PROCESS alone. P1 to P33 are the pins of
// docs/archive/lwy-418-a-plan-that-differs-from-the-story-s-wor.md, "The pins"; P34 on are the sentences and places
// of its sections 1 to 3 and 5 with no row there.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (...parts) => readFileSync(join(plugin, ...parts), 'utf8').replace(/\r\n/g, '\n');
const skill = read('skills', 'plan-implementation', 'SKILL.md');
const process_ = read('PROCESS.md');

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
// Whole sentences, none running over a paragraph or list item and none ending inside a code span. A closing "**"
// stays with its sentence.
const sentences = (text) => blocks(text).flatMap((block) => {
  const out = [];
  let held = '';
  for (const piece of block.split(/(?<=[.!?](?:\*\*)?)\s+/)) {
    held = held ? `${held} ${piece}` : piece;
    if (held.split('`').length % 2 === 1) { out.push(held); held = ''; }
  }
  if (held) out.push(held);
  return out;
});

// A part that is missing or renamed must fail the pin, never satisfy a negative one.
function present(text, name) {
  assert.ok(text, `${name} is missing`);
  return text;
}
function holds(text, phrase, where) {
  assert.ok(norm(text).includes(phrase), `${where} does not say: ${phrase}`);
}
// Ignores case, so a capitalised form is refused too.
function lacks(text, phrase, where) {
  assert.ok(!norm(text).toLowerCase().includes(phrase.toLowerCase()), `${where} says: ${phrase}`);
}
// The index of the one entry that passes; a missing marker fails the pin.
function indexIn(list, passes, what) {
  const at = list.findIndex(passes);
  assert.ok(at >= 0, `${what} is missing`);
  return at;
}
// The whole sentence, so that a word put into it or before it fails the pin. Returns its place.
function says(text, sentence, where) {
  return indexIn(sentences(text), (s) => s === sentence, `in ${where}, the sentence: ${sentence}`);
}
// The sentence stands after the sentence the marker names.
function saysAfter(text, sentence, marker, where) {
  const at = says(text, sentence, where);
  const after = indexIn(sentences(text), (s) => s.startsWith(marker), `in ${where}, the sentence opening: ${marker}`);
  assert.ok(at > after, `${where}: "${sentence}" does not follow "${marker}"`);
  return at;
}
// The paragraph or list item opening so.
function paragraph(text, opening, where) {
  const all = blocks(text);
  return all[indexIn(all, (b) => b.startsWith(opening), `in ${where}, the paragraph opening: ${opening}`)];
}

const DEPARTURES = '### The departures';
const departures = () => present(section(skill, DEPARTURES), 'PI "The departures"');
const inDepartures = (sentence) => says(departures(), sentence, 'PI "The departures"');
const step0 = () => present(section(skill, '## 0. Orient: the binding, the process, the type'), 'PI step 0');
const stands = () => present(section(skill, '### Where it stands, from Leeway alone'), 'PI "Where it stands"');
const asked = () => present(section(skill, '### What is asked'), 'PI "What is asked"');
const firstRound = () => present(section(skill, '### The first round'), 'PI "The first round"');
const nextRound = () => present(section(skill, '### The next round'), 'PI "The next round"');
const step3 = () => present(section(skill, '## 3. Write the design doc, then the technical criteria'), 'PI step 3');
const step8 = () => present(section(skill, '## 8. The plan gate'), 'PI step 8');
const delegate = () => present(section(skill, '### Delegate to the divergence reviewer with ids, not a story'), 'PI "Delegate"');
const post = () => present(section(skill, '### Post the full report, then stop at the gate'), 'PI "Post the full report"');
const doneWhen = () => present(section(skill, '## Done when'), 'PI "Done when"');

// The rows of the table of "On the answers", its header first.
const answerRows = () => departures().split('\n').filter((l) => l.startsWith('|') && !l.startsWith('|---')).map(norm);

const SETTLED = "**A departure is settled** when its line in force has its question, that question's escalation is " +
  'answered, the note gives no other wording than the one shown, and either the label is `Keep the story\'s wording`, ' +
  'or it is `Change it to the wording shown` and a `# Departure written` comment names its `eN`.';
const settles = (phrase) => holds(departures().split('\n\n').map(norm).find((b) => b.startsWith('**A departure is settled**')) || '', phrase, 'the sentence on what is settled');

const LINE_QUESTION = "**A line's question** is the latest comment on the story opening `# Departure question <n>: <ref>` " +
  "with the line's number, and only while that comment holds the line as it now reads.";
const ASKS = 'For each line in force that has no question, post one top-level comment on the story opening ' +
  '`# Departure question <n>: <ref>`, holding the line, then raise that departure\'s escalation with `<raise>` as step 0 ' +
  'says, `"type": "clarification"`, on the story, with `"comment"` that comment\'s `cN`, the clause and the proposed ' +
  'wording quoted in full in `"context"`, the round\'s `"meanwhile"`, and exactly two options, your pick first:';

const WRITING = "**Writing an accepted wording** is the one write this skill makes above *Technical criteria*, and it is " +
  'made as `<alias>/agent`, never as the planner: the yes to the wording shown is the hand that changes it.';
const FIRST_OF_THREE = 'Read the description again now, and take the first of these three that fits.';
const ALREADY = '**The approved wording stands in it, and the old clause is gone, or every place it stands lies inside ' +
  'the approved wording:** the body is already written, by a session that ended between the two writes.';
const COMMENT_ONLY = 'Write nothing to the body and post the comment only, the one described next.';
const ONCE = '**The quoted clause occurs in it once:** put the approved wording in its place and change nothing else, ' +
  'send it with `<cli> --server <server> --as <alias>/agent issue update <story> --stdin description` from a file ' +
  'outside the repo by absolute path, and read it back: the body you read, with that one clause changed.';
const THEN_POST = 'Then post a comment on the story, as `<alias>/agent`, opening `# Departure written`: the `eN`, the ' +
  "question's `cN`, the `AC-n`, and the old clause and the new, both quoted.";
const NEITHER = '**Neither fits**, because the clause is gone or occurs twice: the body changed since the question, so ' +
  'write nothing.';
const NEW_LIST = 'Post a new list instead: its line quotes the clause as it now reads, with as much of its rule as makes ' +
  'it occur once, or is a dropped line where the clause is gone.';
const ASKED_AGAIN = 'A line that changed has no question, so it is asked again in the next round.';

const SEEN_LATER = '**A departure seen later**, while designing, writing a `TC-n`, cutting tasks or at step 8, halts that ' +
  "story's writing: a new list is posted and the departure goes out as the next round, as a missed first-round " +
  'decision does.';

// The part, and the definition.

test('P45: "The departures" is a part between "What is asked" and "The first round"', { skip: 'red-test-AC-1: PI has no "The departures" part' }, () => {
  present(section(skill, DEPARTURES), 'PI "The departures"');
  const headings = skill.split('\n').filter((l) => /^##+ /.test(l));
  const at = indexIn(headings, (h) => h === DEPARTURES, 'the heading "The departures"');
  assert.equal(headings[at - 1], '### What is asked');
  assert.equal(headings[at + 1], '### The first round');
});

test('P46: every code span of "The departures" is on one line', { skip: 'red-test-AC-1: PI has no "The departures" part' }, () => {
  for (const line of departures().split('\n')) assert.equal(line.split('`').length % 2, 1, `a code span is broken: ${line}`);
});

test('P1a: a departure is an acceptance clause the plan would not deliver as worded', { skip: 'red-test-AC-1: PI does not define a departure' }, () => {
  inDepartures('**A departure is an acceptance clause the plan would not deliver as worded**: a reader of the clause would expect something the plan you are about to write does not do.');
});

test('P1b: added detail is not a departure', { skip: 'red-test-AC-1: PI does not say what is not a departure' }, () => {
  inDepartures('A plan that adds detail the clause does not mention is not one.');
});

test('P34: a departure is not a product gap', { skip: 'red-test-AC-1: PI does not tell a departure from a gap' }, () => {
  inDepartures('It is not a product gap: a gap is something the story does not say (step 1), a departure is something it says and the plan would do otherwise.');
});

test('P2: a departure is asked, never designed around or reworded', { skip: 'red-test-AC-3: PI does not forbid rewording a clause' }, () => {
  inDepartures('You do not design around it and you do not reword it: it is asked.');
});

// The list.

test('P3a: the departures are listed before the first round', { skip: 'red-test-AC-1: PI lists no departures' }, () => {
  inDepartures('**List them before the first round goes out.**');
});

test('P3b: every rule under every AC-n is walked', { skip: 'red-test-AC-1: PI lists no departures' }, () => {
  inDepartures('Walk every rule under every `AC-n` of the story, the lines of a "What must not happen" criterion too, against what step 2 showed and what you mean to build.');
});

test('P3c: the list is one comment on the story, as the planner, opening # Departures', { skip: 'red-test-TC-1: PI posts no # Departures comment' }, () => {
  inDepartures('Post the list as one comment on the story, as `<alias>/planner`, its body opening `# Departures`: one numbered line per departure, or the one word `None`.');
});

test('P4a: None is posted too', { skip: 'red-test-AC-1: PI does not post a None list' }, () => {
  inDepartures('`None` is a list and is posted too.');
});

test('P4b: a body with no AC-n has the list None', { skip: 'red-test-AC-1: PI does not post a None list' }, () => {
  inDepartures('A body with no `AC-n` has the list `None`.');
});

test('P35: each line holds four things', { skip: 'red-test-AC-1: PI gives no line of the list' }, () => {
  inDepartures('Each line holds four things:');
});

test("P5: the line form is the shared contract's, in one code span, after \"four things\"", { skip: 'red-test-TC-1: PI gives no line form' }, () => {
  const all = blocks(departures());
  const at = indexIn(all, (b) => b.endsWith('Each line holds four things:'), 'the paragraph ending "Each line holds four things:"');
  assert.equal(all[at + 1], '`<n>. <AC-n>: "<the clause, quoted byte for byte>". The plan would: <what instead>. Because: <why>. Proposed wording: "<the clause as it would read>".`');
});

test('P6: the latest # Departures comment is the list in force', { skip: 'red-test-AC-1: PI names no list in force' }, () => {
  inDepartures('**The latest `# Departures` comment on the story is the list in force.**');
});

test('P6a: a later list is a new comment, never an edit', { skip: 'red-test-AC-1: PI names no list in force' }, () => {
  inDepartures('A later list is a new comment, never an edit.');
});

test('P7a: a later list keeps numbers and text, and writes a dropped line', { skip: 'red-test-AC-2: PI does not say how a later list keeps its lines' }, () => {
  inDepartures('It keeps the number and the text of every line it keeps, numbers a new one after the last, and writes a dropped one as `<n>. (dropped: <why>)`.');
});

test('P6b: a new list is posted only when a line is added, dropped or changed', { skip: 'red-test-AC-2: PI does not say when a new list is posted' }, () => {
  inDepartures('A new one is posted only when a line is added, dropped or changed.');
});

test('P7b: a line in force is a numbered, not dropped, line of the list in force', { skip: 'red-test-AC-2: PI defines no line in force' }, () => {
  inDepartures('**A line in force** is a numbered line of the list in force that is not a dropped one.');
});

test('P7c: a dropped line is not asked and holds nothing back', { skip: 'red-test-AC-2: PI does not say what a dropped line holds' }, () => {
  inDepartures('A dropped line is not asked and holds nothing back.');
});

// Pinned as designed, open in LWY-418.2's round-0 brief: "before anything else is written for it" also reaches a story step 1 holds; TC-3 says step 3 and delegation.
test('P8: a story with no list gets one, whatever its # Interview closed says', { skip: 'red-test-TC-3: PI gives a story with no list none' }, () => {
  inDepartures('**A story with no list gets one before anything else is written for it**, whatever its `# Interview closed` says: its interview closed before this rule, or a session ended before the list was posted.');
});

test('P36: that list is posted now', { skip: 'red-test-TC-3: PI gives a story with no list none' }, () => {
  inDepartures('Post it now.');
});

test('P8b-a: None lets step 3 go on', { skip: 'red-test-TC-3: PI does not say where a late None list leads' }, () => {
  inDepartures('`None` lets step 3 go on.');
});

test('P8b-b: a late list with a line goes out as the next round', { skip: 'red-test-AC-2: PI does not say where a late list leads' }, () => {
  inDepartures('A list with a line goes out as the next round.');
});

test('P31a: on a re-plan a changed AC-n is walked again', { skip: 'red-test-AC-1: PI does not walk a changed AC-n again' }, () => {
  inDepartures('**On a re-plan, a changed `AC-n` is walked again.**');
});

test('P31: the walk comes before the design doc is changed, with a new list where a line moved', { skip: 'red-test-AC-1: PI does not walk a changed AC-n again' }, () => {
  inDepartures('Where the PO changed an `AC-n` after the list in force was posted, walk its rules again before the design doc is changed, and post a new list where a line is added, dropped or changed.');
});

// A line's question.

test("P9a: a line's question is the latest comment of its number", { skip: 'red-test-AC-2: PI defines no question of a line' }, () => {
  inDepartures(LINE_QUESTION);
  holds(departures(), "is the latest comment on the story opening `# Departure question <n>: <ref>` with the line's number", 'PI "The departures"');
});

test('P9b: it is the question only while it holds the line as it now reads', { skip: 'red-test-AC-2: PI defines no question of a line' }, () => {
  inDepartures(LINE_QUESTION);
  holds(departures(), 'and only while that comment holds the line as it now reads', 'PI "The departures"');
});

test('P9c: a superseded question accepts nothing', { skip: 'red-test-AC-2: PI counts a superseded answer' }, () => {
  inDepartures('An earlier comment of that number, and one that holds other text, is superseded: its answer accepts nothing, and nothing is written on it.');
});

test('P37: each departure is a question, in the round its list is posted in', { skip: 'red-test-AC-2: PI asks no departure' }, () => {
  inDepartures('**Each departure is a question, in the round its list is posted in.**');
});

test('P9d: each line in force with no question is asked', { skip: 'red-test-AC-2: PI asks no departure' }, () => {
  inDepartures(ASKS);
  holds(departures(), 'For each line in force that has no question, post one top-level comment on the story', 'PI "The departures"');
});

test("P10a: the question's comment, type and two options", { skip: 'red-test-AC-2: PI raises no departure question' }, () => {
  inDepartures(ASKS);
  for (const phrase of ['opening `# Departure question <n>: <ref>`, holding the line', '`"type": "clarification"`', 'exactly two options']) {
    holds(departures(), phrase, 'PI "The departures"');
  }
});

test("P11a: the first label and what it does", { skip: 'red-test-TC-1: PI has no departure labels' }, () => {
  inDepartures("- `Keep the story's wording`: the plan delivers the clause as it stands; its argument says what that costs.");
});

test('P11b: the second label and what it does', { skip: 'red-test-TC-1: PI has no departure labels' }, () => {
  inDepartures('- `Change it to the wording shown`: its argument repeats the proposed wording, word for word.');
});

test('P38: the question has those two options and no third', { skip: 'red-test-TC-1: PI has no departure labels' }, () => {
  const all = blocks(departures());
  const at = indexIn(all, (b) => b.endsWith('your pick first:'), 'the paragraph that raises the question');
  assert.ok((all[at + 1] || '').startsWith("- `Keep the story's wording`:"), 'the first option does not follow');
  assert.ok((all[at + 2] || '').startsWith('- `Change it to the wording shown`:'), 'the second option does not follow');
  assert.ok(!(all[at + 3] || '- ').startsWith('- '), 'a third option follows');
});

test('P10b-a: a long clause is cut to the words that change, and the field says where the line is', { skip: 'red-test-AC-2: PI does not say what a full field holds' }, () => {
  inDepartures("Where the clause and the proposed wording do not fit a field's 1,000 characters, that field holds the words that change, with enough around them to find them, and says that the whole line is in the comment the escalation is tied to.");
});

test('P10b-b: the comment always holds the whole line', { skip: 'red-test-AC-2: PI does not say what a full field holds' }, () => {
  inDepartures('The comment always holds the whole line.');
});

test("P12: keeping the story's wording is offered every time", { skip: 'red-test-AC-2: PI does not always offer the story\'s wording' }, () => {
  inDepartures("`Keep the story's wording` is one of the two every time a departure is asked, the first time and again.");
});

test('P39: departure questions go out and are waited on with the first round', { skip: 'red-test-AC-2: PI puts no departure in the first round' }, () => {
  inDepartures('They go out with "The first round" and are waited on with it.');
});

test('P40: a departure alone still makes a round', { skip: 'red-test-AC-2: PI puts no departure in the first round' }, () => {
  inDepartures('A story with a departure and no other open decision still has a round: its `# Interview closed` comes after the answers.');
});

test('P41: a type without shape asks the same way', { skip: 'red-test-AC-2: PI asks no departure' }, () => {
  inDepartures('On a type without `shape` the question goes to the human the same way.');
});

test('P33a: a line with no question is never left for a later plan', { skip: 'red-test-AC-2: PI may leave a departure for a later plan' }, () => {
  inDepartures('**A line in force with no question is never left for a later plan.**');
});

test('P33b: it goes out as the next round, whatever # Interview closed says', { skip: 'red-test-AC-2: PI may leave a departure for a later plan' }, () => {
  inDepartures("Whatever the story's `# Interview closed` says, and wherever it is seen (on resume, at step 3 or at step 8), it goes out as the next round: its question comment, its escalation and the wait, then a new `# Interview closed` once the answer is acted on.");
});

// On the answers.

test("P13e: the table reads a line's question and no other", { skip: 'red-test-AC-2: PI reads no departure answer' }, () => {
  inDepartures("**On the answers,** per departure, to its line's question and no other, the first row that fits:");
});

test('P42: the table is those two columns and four rows', { skip: 'red-test-AC-2: PI reads no departure answer' }, () => {
  const rows = answerRows();
  assert.equal(rows[0], '| The answer | So |');
  assert.equal(rows.length, 5);
});

test('P13a: row 1, a note with other wording writes nothing and is asked again', { skip: 'red-test-TC-2: PI reads no departure answer' }, () => {
  assert.equal(answerRows()[1], "| a note that gives other wording than the one shown, whichever option was picked | nothing is written. A new list keeps the line under its number with the note's wording as proposed, and the departure is asked again in the next round, on a new `# Departure question <n>: <ref>` comment naming the `eN` it follows |");
});

test("P13b: row 2, Keep the story's wording writes nothing to the body", { skip: 'red-test-TC-2: PI reads no departure answer' }, () => {
  assert.equal(answerRows()[2], "| `Keep the story's wording` | nothing is written to the body, and the plan delivers the clause as worded |");
});

test('P13c: row 3, an accepted wording already recorded is done', { skip: 'red-test-TC-2: PI reads no departure answer' }, () => {
  assert.equal(answerRows()[3], '| `Change it to the wording shown`, and a `# Departure written` comment names its `eN` | it is done |');
});

test('P13d: row 4, an accepted wording not recorded is written', { skip: 'red-test-AC-2: PI writes no accepted wording' }, () => {
  assert.equal(answerRows()[4], '| `Change it to the wording shown`, and none does | write it, below |');
});

// Settled: the whole sentence, then one pin per condition.

test('P32: what settles a departure, in one closed sentence', { skip: 'red-test-AC-2: PI does not define a settled departure' }, () => {
  assert.ok(blocks(departures()).includes(SETTLED), 'the paragraph on a settled departure is not that one sentence');
});

test('P32a: settled needs the question', { skip: 'red-test-AC-2: PI does not define a settled departure' }, () => {
  settles('its line in force has its question,');
});

test('P32b: settled needs the answer', { skip: 'red-test-AC-2: PI does not define a settled departure' }, () => {
  settles("that question's escalation is answered,");
});

test('P32c: settled needs a note with no other wording', { skip: 'red-test-AC-2: PI does not define a settled departure' }, () => {
  settles('the note gives no other wording than the one shown,');
});

test('P32d: a kept wording settles', { skip: 'red-test-AC-2: PI does not define a settled departure' }, () => {
  settles("either the label is `Keep the story's wording`,");
});

test('P32e: an accepted wording settles once it is recorded', { skip: 'red-test-AC-2: PI does not define a settled departure' }, () => {
  settles('or it is `Change it to the wording shown` and a `# Departure written` comment names its `eN`.');
});

// Writing an accepted wording.

// Pinned as designed, open in LWY-418.2's round-0 brief: "the one write ... above Technical criteria" leaves out step 3's "planned by" on the Status line.
test('P14a: the write is made as the agent, never as the planner', { skip: 'red-test-TC-2: PI writes no accepted wording' }, () => {
  inDepartures(WRITING);
});

test('P43: the description is read again and the first of three cases is taken', { skip: 'red-test-TC-2: PI writes no accepted wording' }, () => {
  inDepartures(FIRST_OF_THREE);
});

test('P14i: the already-written case, read before "occurs in it once"', { skip: 'red-test-TC-2: PI would write a wording twice' }, () => {
  const at = inDepartures(ALREADY);
  assert.ok(at > inDepartures(FIRST_OF_THREE), 'the case does not follow "take the first of these three"');
  assert.ok(at < inDepartures(ONCE), 'the case does not come before "The quoted clause occurs in it once"');
});

test('P14d: where it is written, the comment only is posted', { skip: 'red-test-TC-2: PI would write a wording twice' }, () => {
  assert.equal(inDepartures(COMMENT_ONLY), inDepartures(ALREADY) + 1, 'the sentence does not follow its case');
});

test('P14b: the clause that occurs once is replaced and nothing else changes', { skip: 'red-test-TC-2: PI writes no accepted wording' }, () => {
  inDepartures(ONCE);
  holds(departures(), 'put the approved wording in its place and change nothing else,', 'PI "The departures"');
});

test('P14c: the write is read back', { skip: 'red-test-TC-2: PI writes no accepted wording' }, () => {
  inDepartures(ONCE);
  holds(departures(), 'and read it back: the body you read, with that one clause changed.', 'PI "The departures"');
});

test('P14f: the # Departure written comment holds the answer, the question and both clauses', { skip: 'red-test-TC-1: PI posts no # Departure written' }, () => {
  inDepartures(THEN_POST);
  holds(departures(), "the `eN`, the question's `cN`, the `AC-n`, and the old clause and the new, both quoted.", 'PI "The departures"');
});

test('P14g: it is posted after the write, as the agent, under its opening', { skip: 'red-test-TC-1: PI posts no # Departure written' }, () => {
  assert.equal(inDepartures(THEN_POST), inDepartures(ONCE) + 1, 'the sentence does not follow the write');
  holds(departures(), 'Then post a comment on the story, as `<alias>/agent`, opening `# Departure written`', 'PI "The departures"');
});

test('P14e: where neither fits, nothing is written', { skip: 'red-test-TC-2: PI would write onto a changed body' }, () => {
  inDepartures(NEITHER);
});

test('P14h-a: then a new list quotes enough of the rule to occur once', { skip: 'red-test-TC-2: PI does not say what follows a changed body' }, () => {
  assert.equal(inDepartures(NEW_LIST), inDepartures(NEITHER) + 1, 'the sentence does not follow "Neither fits"');
});

test('P14h-b: the changed line is asked again', { skip: 'red-test-AC-2: PI does not ask a changed line again' }, () => {
  assert.equal(inDepartures(ASKED_AGAIN), inDepartures(NEW_LIST) + 1, 'the sentence does not follow the new list');
});

test('P44: the three cases stand in order, already written, once, neither', { skip: 'red-test-TC-2: PI writes no accepted wording' }, () => {
  const all = sentences(departures());
  const from = inDepartures(WRITING);
  assert.deepEqual(all.slice(from, from + 9),
    [WRITING, FIRST_OF_THREE, ALREADY, COMMENT_ONLY, ONCE, THEN_POST, NEITHER, NEW_LIST, ASKED_AGAIN]);
});

test('P15a: no word of an AC changes any other way', { skip: 'red-test-AC-3: PI does not close the other ways to reword' }, () => {
  inDepartures('**No word of an acceptance criterion changes any other way.**');
});

test('P15b: not by the planner, step 3, a task or another answer', { skip: 'red-test-AC-3: PI does not close the other ways to reword' }, () => {
  inDepartures('Not as the planner, not in step 3, not to make a task fit, not on the answer to another question.');
});

test('P15c: the part prints no body write as the planner', { skip: 'red-test-AC-3: PI has no "The departures" part' }, () => {
  lacks(departures(), '<alias>/planner issue update', 'PI "The departures"');
});

test("P16a: a departure seen later halts that story's writing", { skip: 'red-test-AC-2: PI does not say what a later departure does' }, () => {
  inDepartures(SEEN_LATER);
  holds(departures(), "cutting tasks or at step 8, halts that story's writing:", 'PI "The departures"');
});

test('P16b: and goes out as the next round', { skip: 'red-test-AC-2: PI does not say what a later departure does' }, () => {
  inDepartures(SEEN_LATER);
  holds(departures(), 'a new list is posted and the departure goes out as the next round,', 'PI "The departures"');
});

test('P16c: a wording written after TCs or tasks has them rechecked', { skip: 'red-test-AC-2: PI does not recheck after a later wording' }, () => {
  inDepartures('Where a wording is written for a story that already has a `TC-n` or a task, that is an `AC-n` the PO changed: recheck every `TC-n` and task that serves it, as step 3 says for a re-plan.');
});

// Where the interview and step 3 read it.

test('P17: step 0 names the one write made as the agent', { skip: 'red-test-TC-2: PI step 0 does not name the agent write' }, () => {
  const who = paragraph(step0(), '2. **Who writes.**', 'PI step 0');
  saysAfter(who, "The one write this skill makes as `<alias>/agent` without being asked is an accepted departure's wording, with its `# Departure written` comment (\"The departures\").", 'Reads carry no `--as`.', 'PI step 0, item 2');
});

test("P18: a departure question is one of a story's question comments", { skip: 'red-test-TC-3: PI does not count a departure question' }, () => {
  const all = sentences(stands());
  const at = says(stands(), 'A comment on it opening `# Departure question <n>: <ref>` is one of them too ("The departures").', 'PI "Where it stands"');
  assert.ok((all[at - 1] || '').startsWith("**A story's question comments** are these"), 'it does not follow the definition of a story\'s question comments');
});

const NOT_A_GAP = '**A departure is asked here, and is not a gap.**';

test('P19a: a departure is asked here and is not a gap, after the product question', { skip: 'red-test-AC-2: PI "What is asked" has no departure' }, () => {
  saysAfter(asked(), NOT_A_GAP, '**A product question is not asked here.**', 'PI "What is asked"');
});

test('P19b: it goes to the person in this round, not back to shape', { skip: 'red-test-AC-2: PI "What is asked" has no departure' }, () => {
  const own = paragraph(asked(), NOT_A_GAP, 'PI "What is asked"');
  says(own, 'The story says something and the plan would do otherwise: that goes to the person as "The departures" says, in this round, and the story does not go back to `shape` for it.', 'that paragraph');
});

test('P20a: the list is posted first, before the decisions of the first round', { skip: 'red-test-AC-2: PI "The first round" posts no list' }, () => {
  const at = says(firstRound(), '**The story\'s `# Departures` list is posted first**, unless one is in force, and each of its departures is a question of this round ("The departures").', 'PI "The first round"');
  const decisions = indexIn(sentences(firstRound()), (s) => s.startsWith('**Every open decision'), '"Every open decision"');
  assert.ok(at < decisions, 'the list is not posted before the open decisions go out');
});

test('P20b: a departure is an open decision until it is settled', { skip: 'red-test-AC-2: PI "The first round" lets a departure past' }, () => {
  const own = paragraph(firstRound(), '**Nothing open is the only way past the interview', 'PI "The first round"');
  saysAfter(own, 'A departure is an open decision: a story with one is not past the interview until it is settled ("The departures").', 'With no decision open', 'that paragraph');
});

test('P20c: an answered departure is acted on first', { skip: 'red-test-AC-2: PI "The next round" reads no departure' }, () => {
  saysAfter(nextRound(), 'An answered departure is acted on before anything else of the round is read, as "The departures" says: its wording written, or asked again.', 'A first-round decision', 'PI "The next round"');
});

test('P20d: a line with no question goes out in the next round', { skip: 'red-test-AC-2: PI "The next round" leaves a line unasked' }, () => {
  saysAfter(nextRound(), 'A line in force with no question goes out in this round.', 'A first-round decision', 'PI "The next round"');
});

// Step 3's guard: the rule, then one sentence per condition.

const GUARD = '**Not while the interview is open.**';
const GUARD_RULE = 'Nor before the story\'s departures are settled ("The departures").';
const guard = () => paragraph(step3(), GUARD, 'PI step 3');
const afterRule = (sentence) => {
  const at = says(guard(), sentence, "step 3's guard");
  assert.ok(at > says(guard(), GUARD_RULE, "step 3's guard"), `"${sentence}" does not follow the rule's sentence`);
};

test('P29h: the guard names the departures, after what it held before', { skip: 'red-test-AC-2: step 3 does not wait for departures' }, () => {
  const at = says(guard(), GUARD_RULE, "step 3's guard");
  assert.ok((sentences(guard())[at - 1] || '').endsWith('beyond what the interview needed.'), 'it does not follow "beyond what the interview needed."');
});

test('P29a: no list, the list first; the two older guard sentences stay', { skip: 'red-test-AC-2: step 3 does not wait for departures' }, () => {
  afterRule('A story with no `# Departures` comment gets its list first.');
  assert.ok(skill.includes('**Not while the interview is open.** Read each story and its Plan record again now: an open escalation (its own, on one of\nits question comments, or one a `Held on` names), a question comment after its latest `# Interview closed`, or no `# Interview closed` at all goes back\nto "The developer interview". Nothing from here on is written first: no design doc, no `TC-n`, no task, and no project or Plan record\nbeyond what the interview needed.'), "the two older guard sentences are not byte for byte");
});

test('P29b: a line with no question goes out as the next round', { skip: 'red-test-AC-2: step 3 does not wait for departures' }, () => {
  afterRule("A line in force with no question goes out as the next round, whatever the story's `# Interview closed` says.");
});

test('P29e: an unanswered question goes back to the interview', { skip: 'red-test-AC-2: step 3 does not wait for departures' }, () => {
  afterRule('A line in force whose question is not answered goes back to "The developer interview".');
});

test('P29f: a note with other wording is acted on first', { skip: 'red-test-AC-2: step 3 does not wait for departures' }, () => {
  afterRule('An answer whose note gives other wording is acted on first, as "On the answers" says.');
});

test('P29c: an accepted wording is written first', { skip: 'red-test-AC-2: step 3 does not wait for departures' }, () => {
  afterRule('An accepted wording with no `# Departure written` is written first.');
});

test("P29g: the guard does not count a dropped line by the first design's wording", { skip: 'red-test-AC-2: step 3 does not wait for departures' }, () => {
  says(guard(), GUARD_RULE, "step 3's guard");
  lacks(guard(), 'A line of the list in force with no answered question', "step 3's guard");
});

test('P29d: "Write only your section" leaves an accepted departure to the agent', { skip: 'red-test-TC-2: step 3 does not say where an accepted departure is written' }, () => {
  const own = paragraph(step3(), '**Write only your section.**', 'PI step 3');
  const at = says(own, 'An accepted departure is not written here: it was written before the design doc, as `<alias>/agent` ("The departures").', '"Write only your section"');
  assert.ok((sentences(own)[at - 1] || '').endsWith('stop if it changed since you read it.'), 'it does not follow "stop if it changed since you read it."');
});

// The head of step 8.

const HEAD_RULE = '**No story moves with a departure not settled.**';
const HEAD_READ = 'Before the move below, to the plan gate or to `ready`, read the plan once more for a departure: a clause a task would not deliver as worded, on the list in force or not ("The departures").';
const HEAD_LIST = 'A story with no `# Departures` comment gets its list now.';
const HEAD_LINE = 'A line in force that is not settled goes out at once as the next round, and the story moves after it is settled.';
const head = () => paragraph(step8(), HEAD_RULE, 'PI step 8');

test('P30a: no story moves with a departure not settled, said before either kind of type', { skip: 'red-test-AC-2: step 8 moves a story whatever its departures' }, () => {
  says(head(), HEAD_RULE, "step 8's head");
  const all = blocks(step8());
  const at = indexIn(all, (b) => b.startsWith(HEAD_RULE), "step 8's head");
  assert.ok(at < indexIn(all, (b) => b.startsWith('**A type without a plan gate**'), '"A type without a plan gate"'), 'it is not before "A type without a plan gate"');
  assert.ok(at < indexIn(all, (b) => b.startsWith('### '), "step 8's first part"), 'it is not at the head of step 8');
});

test('P30b-a: the plan is read once more for a departure before the move', { skip: 'red-test-AC-2: step 8 does not read for departures' }, () => {
  says(head(), HEAD_READ, "step 8's head");
});

test('P30b-b: a story with no list gets one there', { skip: 'red-test-TC-3: step 8 moves a story with no list' }, () => {
  says(head(), HEAD_LIST, "step 8's head");
});

test('P30c: a line not settled is asked at once and the story moves after', { skip: 'red-test-AC-2: step 8 moves a story whatever its departures' }, () => {
  says(head(), HEAD_LINE, "step 8's head");
});

test("P48: the head paragraph is those four sentences in order", { skip: 'red-test-AC-2: step 8 has no head paragraph' }, () => {
  assert.deepEqual(sentences(head()), [HEAD_RULE, HEAD_READ, HEAD_LIST, HEAD_LINE]);
});

// Delegate.

const precondition = () => paragraph(delegate(), '**No `## Compound rules` section, no delegation**', 'PI "Delegate"');
const beforeDelegating = (sentence) => {
  saysAfter(precondition(), sentence, 'This holds for every delegation', "the precondition paragraph");
  const all = blocks(delegate());
  assert.ok(all.indexOf(precondition()) < indexIn(all, (b) => b.startsWith('Delegate to the **sdlc-divergence-reviewer**'), '"Delegate to the sdlc-divergence-reviewer"'));
};

test('P21: no list, no delegation', { skip: 'red-test-TC-3: a story with no list is delegated' }, () => {
  beforeDelegating('Nor is a story delegated with no `# Departures` comment on it: post its list first ("The departures").');
});

test('P22: a line not settled, no delegation until it is', { skip: 'red-test-AC-2: a story with an open departure is delegated' }, () => {
  beforeDelegating('Nor is one delegated with a line in force that is not settled: the line goes out at once as the next round, and the story is delegated after it is settled.');
});

test("P23a: the reviewer is passed each story's list cN, after the compound rules", { skip: 'red-test-TC-1: the reviewer is passed no list' }, () => {
  const all = blocks(delegate());
  const at = indexIn(all, (b) => b === '- Per story, the `cN` of its `# Departures` comment in force.', 'the list item on the `# Departures` cN');
  assert.ok(at > indexIn(all, (b) => b.startsWith('- Where the compound rules are:'), 'the compound rules item'), 'it does not follow the compound rules item');
});

test('P23b: the fallback paste holds the list, the writes, their questions and answers, and the step entries', { skip: 'red-test-TC-1: the fallback paste holds no departure' }, () => {
  const item = paragraph(delegate(), '- Whether it can read Leeway', 'PI "Delegate"');
  saysAfter(item, "Paste too each story's `# Departures` comment in force, its `# Departure written` comments, the question comment and the answer of each escalation those name, and the story's `thread` entries of kind `step`.", '**If it cannot,', 'the last list item of "Delegate"');
});

// Pinned as designed, open in LWY-418.2's round-0 brief: "the one text of yours" leaves out the question and "Departure written" comments the fallback pastes.
test('P23d: the list is the one text of the planner the reviewer is given', { skip: 'red-test-TC-1: "Never your summary" names no exception' }, () => {
  const own = paragraph(delegate(), '**Never your summary.**', 'PI "Delegate"');
  saysAfter(own, 'The `# Departures` list is the one text of yours the reviewer is given, by its `cN`: it quotes clauses and what the plan would do, and says nothing of which task covers what.', 'The previous report is not your account', '"Never your summary."');
});

// Post the full report, and Done when.

test('P24: a story\'s comment holds its ## Departures read rows', { skip: 'red-test-TC-1: the divided report drops ## Departures read' }, () => {
  const at = saysAfter(post(), "S's comment also holds the rows that name S in `## Departures read`.", '- from `## Sweeps read`', 'PI "Post the full report"');
  assert.ok(at < indexIn(sentences(post()), (s) => s.startsWith('**No row, line or paragraph that names another story'), '"No row, line or paragraph"'), 'it does not come before "No row, line or paragraph"');
});

const NEVER_FIX = '**A departure is never a wording fix.**';
const NEVER_LISTED = 'A BLOCKER for a clause the plan would not deliver as worded, for a story with no list in force, or for a `# Departure written` no accepted answer backs opens a decision, so it is never listed in a `# BLOCKERs fixed` reply: the story stays at the plan gate with its report, and the next plan asks it ("The departures").';
const departureBlocker = () => paragraph(post(), NEVER_FIX, 'PI "Post the full report"');

test('P25a: a departure is never a wording fix, said after the loop', { skip: 'red-test-TC-4: the wording loop may fix a departure' }, () => {
  says(departureBlocker(), NEVER_FIX, 'that paragraph');
  const all = blocks(post());
  assert.ok(all.indexOf(departureBlocker()) > indexIn(all, (b) => b.startsWith('For each round, edit the items'), 'the loop\'s second paragraph'), 'it does not follow the loop');
});

// Pinned as designed, open in LWY-418.2's round-0 brief: "the next plan asks it" has nothing to ask where the line already has its question.
test('P25b: it is never in # BLOCKERs fixed and the next plan asks it', { skip: 'red-test-TC-4: the wording loop may fix a departure' }, () => {
  says(departureBlocker(), NEVER_LISTED, 'the paragraph on a departure BLOCKER');
});

test('P26: it returns no other story', { skip: 'red-test-TC-4: a departure may return another story' }, () => {
  says(departureBlocker(), 'It is the BLOCKER of the story it names and returns no other story.', 'the paragraph on a departure BLOCKER');
});

test('P27: done means a list before the design doc and every line settled', { skip: 'red-test-AC-1: "Done when" asks for no list' }, () => {
  saysAfter(doneWhen(), 'Every planned story has a `# Departures` comment, posted before its design doc, and every line in force of it settled ("The departures").', 'Every planned story, a new one too, has a `# Interview closed`', 'PI "Done when"');
});

// PROCESS.

const tableRows = (heading) => present(section(process_, heading), `PROCESS "${heading}"`).split('\n').filter((l) => l.startsWith('|')).map(norm);
const rowOpening = (heading, opening) => {
  const rows = tableRows(heading);
  return rows[indexIn(rows, (r) => r.startsWith(opening), `the PROCESS row opening ${opening}`)];
};

test('P28a: the plan row lists a departure and asks it before the design doc', { skip: 'red-test-AC-2: PROCESS has no departure in the plan step' }, () => {
  const cell = rowOpening('## The process, read at runtime', '| `plan` |').split(' | ')[1];
  const at = says(cell, 'A clause the plan would not deliver as worded is a departure: it is listed on the story in a comment opening `# Departures` and asked before the design doc (`plan-implementation`, "The departures").', 'the `plan` row');
  assert.ok((sentences(cell)[at - 1] || '').endsWith('sends any gap back as one comment.'), 'it does not follow "sends any gap back as one comment."');
});

test('P28b: the owner row lets one clause be written on a yes', { skip: 'red-test-TC-2: PROCESS lets only shaping write an AC' }, () => {
  assert.equal(rowOpening('## Before the plan: shaping', '| The body down to *Open questions for dev*'),
    "| The body down to *Open questions for dev*: scope, `AC-n`, `OPEN:` lines | the product owner | `shape-feature`, or by hand in the same shape; one clause at a time by `plan-implementation` as `<alias>/agent`, on a yes to the wording a departure's question showed |");
});

const gateItem = () => {
  const item = paragraph(present(section(process_, '## The plan gate'), 'PROCESS "The plan gate"'), '1. The divergence reviewer', 'PROCESS "The plan gate"');
  holds(item, 're-review', 'gate item 1');
  holds(item, 'previous report', 'gate item 1');
  return item;
};

test("P28c-a: gate item 1 gives the reviewer each story's list cN", { skip: 'red-test-TC-1: PROCESS gives the reviewer no list' }, () => {
  saysAfter(gateItem(), 'It is also given, per story, the `cN` of the `# Departures` comment: a list of quoted clauses, not an account of coverage.', 'A re-review also gets', 'gate item 1');
});

test('P28c-b: a departure the reviewer finds is a BLOCKER, never fixed as wording', { skip: 'red-test-TC-4: PROCESS does not say what a departure is at the gate' }, () => {
  saysAfter(gateItem(), 'A departure it finds is a BLOCKER and is never fixed as wording.', 'A re-review also gets', 'gate item 1');
});

test('P28d: the Records row departures names the three openings', { skip: 'red-test-TC-1: PROCESS records no departure' }, () => {
  const rows = tableRows('## Records');
  const at = indexIn(rows, (r) => r.startsWith('| departures |'), 'the Records row departures');
  assert.equal(rows[at], '| departures | the list as a comment on the story by `<alias>/planner` opening `# Departures`, latest wins; one comment per departure opening `# Departure question <n>: <ref>` with one escalation on it; an accepted wording written into the criterion with `issue update <story> --stdin description` as `<alias>/agent`, then a comment opening `# Departure written` |');
  assert.ok(at > indexIn(rows, (r) => r.startsWith('| technical criteria a story body points to |'), 'the technical criteria row'), 'it does not follow the technical criteria row');
});
