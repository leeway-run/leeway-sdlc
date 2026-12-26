import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-420.2: plan-implementation (PI) has a story's design reviewed before its tasks, and PROCESS.md records it.
// T1 to T45 are the pins of docs/archive/lwy-420-the-design-is-reviewed-before-tasks-are.md, "The pins"; a letter
// splits one into its conditions. T34 alone states an absence that already holds, so it is not a red test.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (...path) => readFileSync(join(plugin, ...path), 'utf8').replace(/\r\n/g, '\n');
const skill = load('skills', 'plan-implementation', 'SKILL.md');
const processDoc = load('PROCESS.md');
const runSkill = load('skills', 'run', 'SKILL.md');

const skip = (criterion, what) => ({ skip: `red-test-${criterion}: ${what}` });

// The lines from the line that opens with `start` up to the line that opens with `end`; both must be there.
function between(text, start, end) {
  const lines = text.split('\n');
  const from = lines.findIndex((line) => line.startsWith(start));
  assert.ok(from >= 0, `no line opening: ${start}`);
  const to = lines.findIndex((line, i) => i > from && line.startsWith(end));
  assert.ok(to >= 0, `no line opening "${end}" after "${start}"`);
  return lines.slice(from, to).join('\n');
}

// One line, straight apostrophes: a phrase wrapped across lines still matches.
const norm = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim();
// A part as paragraphs and list items.
const blocks = (text) => text.split(/\n\n|\n(?=\s*(?:- |\d+\. |\|))/).map(norm).filter(Boolean);
// Whole sentences of one paragraph or list item, its list marker dropped. A closing "**" stays with its sentence.
const sentences = (b) => b.replace(/^(?:- |\d+\. )/, '').split(/(?<=[.!?](?:\*\*)?)\s+/);

const pick = (list, passes, what) => {
  const found = list.find(passes);
  assert.ok(found !== undefined, `${what} is missing`);
  return found;
};
const block = (text, head) => pick(blocks(text), (b) => b.startsWith(head), `the paragraph opening ${head}`);
function holds(text, phrase, where) {
  assert.ok(norm(text).includes(phrase), `${where} does not say: ${phrase}`);
}
// The whole sentence, so that a word put into it or before it fails the pin.
function says(paragraph, sentence, where) {
  assert.ok(sentences(paragraph).includes(sentence), `${where} has no sentence: ${sentence}`);
}

const HEADING = '### The design review';
const subsection = () => between(skill, HEADING, '## 4. Two lists, and never one');
const para = (head) => block(subsection(), head);
const inPara = (head, sentence) => says(para(head), sentence, `the paragraph opening ${head}`);
function pinSentences(criterion, what, head, list) {
  for (const [id, sentence] of list) {
    test(`${id}: ${sentence.slice(0, 70)}`, skip(criterion, what), () => inPara(head, sentence));
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Step 0.

const item2 = () => between(skill, '2. **Who writes.**', '3. **The process');
const item3 = () => between(skill, '3. **The process', '4. **Start where shaping ends.**');
const item4 = () => between(skill, '4. **Start where shaping ends.**', '5. **Where the human is asked.**');
const item5 = () => between(skill, '5. **Where the human is asked.**', '## Does this need planning at all?');

test('T1: step 0 lists a design review among the reviewer\'s writes', skip('AC-1', 'the report is the reviewer\'s write'), () => {
  holds(item2(), "and a story's design review) are the only writes made `--as <alias>/reviewer`.", 'step 0, item 2');
});

test('T2: the designDoc row has the design reviewed before any task', skip('AC-1', 'reviewed before any task'), () => {
  const row = item3().split('\n').map(norm).find((l) => l.startsWith('| a `plan` step with `params.designDoc: true` |'));
  assert.equal(row, '| a `plan` step with `params.designDoc: true` | step 3 writes the design doc, and has it reviewed before any task is created ("The design review") |');
});

const replan = () => block(item4(), 'A story at the plan step that already has tasks or technical criteria is a re-plan');
test('T3a: a story whose design has not passed gets no task yet', skip('AC-3', 'no task before a pass, on a re-plan'), () => {
  says(replan(), 'Where its type writes a design doc, read where its design review stands as well (step 3, "The design review"): a story with criteria and a design that has not passed gets no task yet.', 'step 0, item 4');
});
test('T3b: a gate return fixes the design before the review and the tasks after', skip('AC-3', 'the old design is not the one reviewed'), () => {
  says(replan(), 'On a return from the plan gate, the fixes its report names in the design doc and the technical criteria come before the design review, and the fixes it names in tasks come after the pass.', 'step 0, item 4');
});

test('T37: the escalation of a design out of rounds is a blocker', skip('TC-2', 'typed blocker'), () => {
  holds(item5(), 'and `blocker` for "Three RETURNs" and for a design out of rounds, where planning the story has stopped.', 'step 0, item 5');
});

// ---------------------------------------------------------------------------------------------------------------
// The subsection: when it applies, what it does not set, what it is given and what comes back.

test('the subsection stands after the criteria in a comment and before step 4', skip('AC-1', 'its place'), () => {
  assert.ok(between(skill, '### A story whose criteria are in a comment', '## 4.').includes(`\n${HEADING}\n`), `${HEADING} is not the end of step 3`);
});

const WHEN = "**Only where the type's `plan` step has `params.designDoc: true`.**";
pinSentences('AC-3', 'a type with no design doc gets no design review', WHEN, [
  ['T4a', WHEN],
  ['T4b', 'A type whose plan step writes no design doc gets no design review: its tasks are written from the technical criteria, as before.'],
]);
test('T5: its tasks are written as before', skip('AC-3', 'no design doc, tasks as before'), () => {
  holds(para(WHEN), 'its tasks are written from the technical criteria, as before.', 'the condition');
});

const HOLD = '**At the plan step, no task is created';
pinSentences('AC-3', 'no task before a pass', HOLD, [
  ['T6', '**At the plan step, no task is created and no existing task is changed for a story whose design has not passed.**'],
  ['T44', 'Where another part of this skill has you recheck or change a task such a story already has, do that after its design has passed.'],
]);
pinSentences('AC-1', 'when the design is reviewed, and by whom', HOLD, [
  ['T6b', 'Once the design doc and the technical criteria are written, a fresh **sdlc-divergence-reviewer** reads them against the story in mode `design`, delegated as `HARNESS.md` describes, with the governed-agent marker as in step 8.'],
]);
pinSentences('AC-2', 'the verdict decides, with no step and no approval', HOLD, [
  ['T7a', 'The verdict decides, inside the plan step: the story stays at the plan step whatever the verdict, no step and no status is set here, no person approves the design, and no escalation asks for the verdict.'],
  ['T7b', 'The one escalation of this subsection ("Out of rounds") asks only how to go on once the automatic rounds are used up.'],
]);
for (const [id, phrase] of [['T7c', 'no step and no status is set here'], ['T7d', 'no person approves the design'], ['T7e', 'no escalation asks for the verdict']]) {
  test(`${id}: ${phrase}`, skip('AC-2', phrase), () => holds(para(HOLD), phrase, 'the rule'));
}
for (const [id, flag] of [['T7f', '--step'], ['T7g', '--status']]) {
  test(`${id}: the subsection holds no ${flag}`, skip('TC-3', `no ${flag} write is added`), () => {
    assert.ok(!subsection().includes(flag), `the subsection holds ${flag}`);
  });
}

const DEPARTURES = '**No `# Departures` comment, no delegation.**';
pinSentences('AC-1', 'no delegation without a departures list', DEPARTURES, [
  ['T8a', DEPARTURES],
  ['T8b', 'A story whose interview closed before it had one gets it now, written as "The departures" says: the list, or the one word `None`.'],
  ['T8c', 'A departure on it is asked as that section says, and the design is reviewed after its answer.'],
]);

const FLOOR = '**Link the floor answers first.**';
pinSentences('AC-1', 'a decided floor question reads as decided', FLOOR, [
  ['T40', 'Before you delegate, the design doc links, as `<ref> eN`, each answered floor question (step 5) that binds the story: where no `AC-n` states the point, a design review reads it as decided only through that link.'],
]);

const PASSED = 'Pass: `mode: design`;';
pinSentences('AC-1', 'what the reviewer is given', PASSED, [
  ['T9', 'Pass: `mode: design`; the story ref; the path to the design doc; the `cN` of the story\'s `# Departures` comment; the shared contract\'s path, or "none"; the doc map with each doc\'s state; how it reads Leeway, as step 8 says; and, on a later round, the `cN` of the previous design review.'],
  ['T10', '**Never your summary**, as in step 8: not why the design is right, not what you fixed.'],
  ['T11', "The task-size guidance, the sweeps' location and step 8's `## Compound rules` precondition are not part of this delegation: those are written in step 4, after the design has passed."],
]);
for (const [id, what, phrase] of [
  ['T9a', 'the mode', 'Pass: `mode: design`;'],
  ['T9b', 'the departures comment', "the `cN` of the story's `# Departures` comment;"],
  ['T9c', 'the shared contract', 'the shared contract\'s path, or "none";'],
  ['T9d', 'the previous review', 'on a later round, the `cN` of the previous design review.'],
]) {
  test(`${id}: the delegation passes ${what}`, skip('TC-2', `the delegation passes ${what}`), () => holds(para(PASSED), phrase, 'the delegation'));
}

const UNREAD = '**Where it cannot read Leeway**';
pinSentences('AC-1', 'what a reviewer that cannot read is given', UNREAD, [
  ['T41a', "**Where it cannot read Leeway**, step 8's list of what to paste is not used."],
  ['T41b', "Paste instead the story's title and body, its latest `# Technical criteria` comment where the body points to one, its `# Departures` comment, each escalation the design doc links (its question, options, answer and who answered) and, on a later round, the previous design review."],
  ['T41c', 'No task is pasted.'],
]);

const GATE = 'Gate the reply by';
pinSentences('AC-1', 'the reply is gated and the report posted', GATE, [
  ['T12a', 'Gate the reply by the first three checks of step 8, "Gate the reply", with this read log: the story, with its title as Leeway holds it, the `# Technical criteria` comment where the body points to one, and the design doc\'s path.'],
  ['T12b', "The checks **Every finding names a story** and **Every traced story has a verdict** are the coverage report's and are not applied: a design review is about one story, and having no `Story` column and no `## Verdict per story` is not a truncated report."],
  ['T13', 'A read log that lists a task is re-spawned: no task is read in this mode.'],
  ['T14a', 'Post the whole report on the story `--as <alias>/reviewer` (`comment add <story> --stdin body`).'],
  ['T14b', 'It opens `# Design review:`.'],
]);

// ---------------------------------------------------------------------------------------------------------------
// Where it stands: the window and the table.

const STANDS = '**Where it stands, from Leeway alone.**';
pinSentences('TC-2', 'the window a review counts in', STANDS, [
  ['T15a', "A story's design reviews are its comments opening `# Design review:` posted since the latest of step 0's four marks and its latest coverage report (`# Plan coverage:`)."],
  ['T15b', "That is the design's window."],
  ['T15c', 'The first row that fits decides:'],
]);

// The table's rows after its header and rule, as [first cell, second cell].
const rows = () => {
  const lines = subsection().split('\n').map(norm).filter((l) => l.startsWith('|'));
  assert.equal(lines[0], '| In the window, the story has | So |', 'the table header');
  return lines.slice(2).map((l) => l.replace(/^\| | \|$/g, '').split(' | '));
};
const FIRST = [
  'no design review',
  'a latest design review that reads PASS',
  'a latest that reads PASS WITH DECISIONS',
  'a latest that reads RETURN, with a reply opening `# Design BLOCKERs fixed`',
  'a latest that reads RETURN with no such reply, and fewer than 2 design reviews of the window with one',
  'a latest that reads RETURN with no such reply, and 2 design reviews of the window with one',
];
const row = (i) => pick(rows(), ([first]) => first === FIRST[i], `the row "${FIRST[i]}"`)[1];
test('T16: exactly six rows, in order', skip('TC-2', 'the six states'), () => {
  assert.deepEqual(rows().map(([first]) => first), FIRST);
});
const CELLS = [
  'write the design doc and the technical criteria where they are not written. Where the story came back from the plan gate (step 0 counted one or two coverage reports), first make in the design doc and the technical criteria the changes that report\'s BLOCKERs name; the changes they name in tasks wait for the pass. Where a `# Re-plan requested` comment opened the window after a design out of rounds, first do what "Fixing a RETURN" says for the last design review before it, without its `# Design BLOCKERs fixed` reply. Then delegate',
  'the design has passed: carry on at step 4',
  'its QUESTIONs go out, are waited on and are applied as step 8, "The QUESTIONs", says, with the design review as the report (`# QUESTION <n> of c<report>`, then the reply `# QUESTIONs applied`). They move nothing. With every one answered and that reply posted, the design has passed',
  'a session ended between the reply and the next review: delegate again now, change nothing first and post no second reply',
  'fix it (below), reply, and delegate again',
  'the design is out of rounds: fix nothing and delegate nothing, and ask the person how to go on ("Out of rounds", below)',
];
CELLS.forEach((cell, i) => {
  test(`T16 row ${i + 1}: the whole of "${FIRST[i].slice(0, 50)}"`, skip('TC-2', 'what the state leads to'), () => {
    assert.equal(row(i), cell);
  });
});
for (const [id, i, what, phrase] of [
  ['T16a', 0, 'no review leads to the delegation', 'Then delegate'],
  ['T16b1', 0, 'the gate fixes to the design come first', "first make in the design doc and the technical criteria the changes that report's BLOCKERs name"],
  ['T16b2', 0, 'the gate fixes to tasks wait', 'the changes they name in tasks wait for the pass'],
  ['T16h', 0, 'a reopened window fixes the last review first', 'first do what "Fixing a RETURN" says for the last design review before it, without its `# Design BLOCKERs fixed` reply'],
  ['T16c', 1, 'a PASS carries on', 'carry on at step 4'],
  ['T16d1', 2, 'its QUESTIONs move nothing', 'They move nothing.'],
  ['T16d2', 2, 'it passes on both conditions', 'With every one answered and that reply posted, the design has passed'],
  ['T16e', 3, 'a replied RETURN is only reviewed again', 'change nothing first and post no second reply'],
  ['T16f', 4, 'fewer than 2 rounds are fixed', 'fix it (below), reply, and delegate again'],
  ['T16g1', 5, 'two rounds end it', 'fix nothing and delegate nothing'],
  ['T16g2', 5, 'the person is asked', '("Out of rounds", below)'],
]) {
  test(`${id}: ${what}`, skip('TC-2', what), () => holds(row(i), phrase, `the row "${FIRST[i]}"`));
}
test('T16an: the row with no review does not name step 4', skip('AC-3', 'no task with no review'), () => {
  assert.doesNotMatch(row(0), /step 4/);
});
for (const [id, i] of [['T16e', 3], ['T16f', 4], ['T16g', 5]]) {
  test(`${id}n: a RETURN row does not name step 4`, skip('AC-3', 'a RETURN never leads to the tasks'), () => {
    assert.doesNotMatch(row(i), /step 4/);
  });
}

const BOTH = '**PASS WITH DECISIONS passes on two conditions';
pinSentences('AC-3', 'PASS WITH DECISIONS passes on two conditions', BOTH, [
  ['T17', '**PASS WITH DECISIONS passes on two conditions, and one alone is not enough.**'],
  ['T17a', 'With every QUESTION answered and no `# QUESTIONs applied` reply, the design has not passed: apply the answers and post the reply.'],
  ['T17b', 'With that reply posted and a QUESTION of the review still open (one held for a later round), the design has not passed: wait on it.'],
]);

// ---------------------------------------------------------------------------------------------------------------
// Fixing a RETURN and the limit.

const FIXING = '**Fixing a RETURN.**';
pinSentences('AC-2', 'a RETURN\'s QUESTIONs are asked before the next round', FIXING, [
  ['T18a', 'Its QUESTIONs first: where the returned review has any, they go out, are waited on and are applied as step 8, "The QUESTIONs", says, with the design review as the report, before the fix is replied to and before the next review is delegated.'],
  ['T18b', 'With one still open no round starts: wait on it.'],
  ['T18c', 'Answers that a `# QUESTIONs applied` reply to the review already lists are not applied again.'],
]);
pinSentences('TC-2', 'what the fix changes, writes and passes on', FIXING, [
  ['T19', 'Then read the design doc and the criteria again: a BLOCKER a session already fixed is listed in the reply, not fixed twice.'],
  ['T20', 'Change the design doc, or your *Technical criteria* as this step writes them, and nothing else.'],
  ['T22a', 'Then reply to the review (`comment add <story> --parent cN --stdin body`) with a body opening `# Design BLOCKERs fixed`: one line per BLOCKER, its number and the change.'],
  ['T22b', "Then delegate again, to a fresh reviewer given that review's `cN`."],
]);
pinSentences('AC-2', 'a fix that needs a decision is asked', FIXING, [
  ['T21', 'A BLOCKER whose fix needs a decision nobody was asked is not decided here: a departure is asked as "The departures" says, any other product one is a step 1 gap, a technical one goes out as the interview\'s next round, and the fix follows the answer.'],
]);

pinSentences('TC-2', 'a third automatic round never starts', "**The plan gate's limit applies.**", [
  ['T23', 'At most 2 automatic rounds follow the first design review of the window, and a third never starts.'],
]);

// ---------------------------------------------------------------------------------------------------------------
// Out of rounds.

const OUT = '**Out of rounds.**';
const AGAIN = '- *Review the design once more*';
const DROP = '- *Stop planning it*';
pinSentences('TC-2', 'the question of a design out of rounds', OUT, [
  ['T35', 'Where it has no escalation yet (`comments[].escalation` is null), **raise one escalation on the story for the returned design**, typed `blocker` (step 0), with `"comment"` set to that review\'s `cN`, asking the person how to go on: *"The design of `<ref>` is still returned after its two automatic rounds: how do we go on?"* Wait on it (step 0, "Wait, then read").'],
  ['T35g', 'The latest design review is the one the question is tied to.'],
  ['T35h', 'Give it two options, each naming what plan-implementation does on the answer:'],
]);
for (const [id, what, phrase] of [
  ['T35a', 'one escalation on the story', '**raise one escalation on the story for the returned design**'],
  ['T35b', 'typed blocker', '**raise one escalation on the story for the returned design**, typed `blocker`'],
  ['T35c', 'tied to that review', 'with `"comment"` set to that review\'s `cN`'],
]) {
  test(`${id}: ${what}`, skip('TC-2', what), () => holds(para(OUT), phrase, 'Out of rounds'));
}
test('T35d: the wait comes after the raise and before the options', skip('TC-2', 'the question is waited on'), () => {
  const text = norm(subsection());
  const at = [
    '**raise one escalation on the story for the returned design**',
    'Wait on it (step 0, "Wait, then read")',
    '*Review the design once more*: post',
  ].map((phrase) => text.indexOf(phrase));
  assert.ok(at[0] >= 0 && at[0] < at[1] && at[1] < at[2], `raise, wait and options are at ${at.join(', ')}`);
});
pinSentences('AC-2', 'the answer that reviews the design once more', AGAIN, [
  ['T35e1', '*Review the design once more*: post the `# Re-plan requested` comment step 8 describes, naming who asked, which starts a fresh window.'],
  ['T35e2', 'Then fix what that review\'s BLOCKERs name, as "Fixing a RETURN" says without its `# Design BLOCKERs fixed` reply, and delegate: the window has its first review and 2 automatic rounds again.'],
]);
pinSentences('AC-2', 'the answer that stops', DROP, [
  ['T35e3', '*Stop planning it*: say the story is stopped, and write nothing more.'],
  ['T35e4', 'To plan it again the person asks in a session, and the same `# Re-plan requested` comment is posted then.'],
]);
test('T24: once more posts the re-plan comment and starts a fresh window', skip('TC-2', 'the window is reopened'), () => {
  const option = para(AGAIN);
  holds(option, '`# Re-plan requested`', 'the option');
  holds(option, 'starts a fresh window', 'the option');
});

const PICK = 'The order above is not a pick';
pinSentences('TC-2', 'the pick, the context and the resume', PICK, [
  ['T35i', 'The order above is not a pick: put first and mark the one you pick, or mark none and say so in Advice, as step 0 says.'],
  ['T35f', 'The context gives one line per open BLOCKER of that review.'],
  ['T36', '**Where it stands, on a re-invoke:** with no escalation on that review, a session ended before the question was asked, and it is asked now; with one open, wait on it and write nothing; with one answered *Review the design once more* and no `# Re-plan requested` after it, post that comment and carry on; with one answered *Stop planning it*, say so and write nothing, unless the person asks in this session to plan the story again: then post that comment and carry on.'],
  ['T36e', 'The question is never asked twice for the same review.'],
]);
for (const [id, what, phrase] of [
  ['T36a', 'not asked yet, asked now', 'with no escalation on that review, a session ended before the question was asked, and it is asked now;'],
  ['T36b', 'open, waited on', 'with one open, wait on it and write nothing;'],
  ['T36c', 'once more, not acted on', 'with one answered *Review the design once more* and no `# Re-plan requested` after it, post that comment and carry on;'],
  ['T36d', 'stopped', 'with one answered *Stop planning it*, say so and write nothing, unless the person asks in this session to plan the story again: then post that comment and carry on.'],
]) {
  test(`${id}: on a re-invoke, ${what}`, skip('TC-2', `on a re-invoke, ${what}`), () => holds(para(PICK), phrase, 'Where it stands, on a re-invoke'));
}

pinSentences('AC-3', 'the plan gate still runs', '**It does not replace the plan gate.**', [
  ['T25a', '**It does not replace the plan gate.**'],
  ['T25b', 'Step 8 still runs on the finished task list.'],
  ['T25c', 'A design review is never counted as a coverage report: it does not open with `# Plan coverage:`.'],
]);
pinSentences('AC-2', 'each story has its own review', 'Each story has its own design review', [
  ['T26', "Each story has its own design review: one story's review neither holds nor moves another."],
]);
pinSentences('AC-3', 'a story whose design has not passed is not gated', 'Each story has its own design review', [
  ['T43a', 'A story of the plan at the plan step, whose type writes a design doc and whose design has not passed, has no finished task list: this skill does not move it to the plan gate or to `ready`.'],
  ['T43b', 'The other stories do not wait for it: step 8 runs for those that have their tasks and are still to be gated, with this one named to the reviewer as held, and where there is none, step 8 does not run.'],
  ['T43c', 'Once its design has passed, its tasks are written and it goes through step 8 as any story does.'],
]);
pinSentences('AC-2', 'a design question does not hold the other stories', 'Each story has its own design review', [
  ['T45a', 'Each question a design review leads to (a QUESTION, the decision a BLOCKER\'s fix needs, or how to go on once out of rounds) is posted and asked as this skill says, and however soon that part says to wait, the wait starts only once all that can be done for the plan\'s other stories is done, on a re-invoke too.'],
  ['T45b', 'Then each answer already in is acted on, and every question still open is waited on together: that wait does no other work of the plan (step 0, "Wait, then read").'],
]);

// ---------------------------------------------------------------------------------------------------------------
// The sentences around the subsection, and run.

test('T27: step 5 creates no task before the design has passed', skip('AC-3', 'no task before a pass'), () => {
  const item = block(between(skill, '5. **The tasks**', '6. **Order is the blocking relation**'), '5. **The tasks**');
  says(item, 'Where the type writes a design doc, not before the story\'s design has passed (step 3, "The design review").', 'step 5, item 5');
});

const QUESTIONS = "**A design review's QUESTIONs**";
const questions = () => block(between(skill, '### The QUESTIONs', '## Done when'), QUESTIONS);
for (const [id, criterion, sentence] of [
  ['T28a', 'AC-2', '**A design review\'s QUESTIONs** (step 3, "The design review"), of a PASS WITH DECISIONS or of a RETURN, are posted, waited on and applied by this section, with the design review as the report.'],
  ['T28b', 'AC-3', 'They move no story: the story stays at the plan step, and its tasks are written once its design has passed.'],
  ['T28c', 'AC-2', "Say that in the session in place of this section's sentence on `ready`."],
  ['T38', 'AC-2', "Its verdict is its title line's, and every QUESTION in it is the story's."],
  ['T39', 'AC-1', 'Applying an answer also writes it into the design doc with its `<ref> eN`, whether or not it changes what the doc says: where no `AC-n` states the point, a later design review reads it as decided only through that link.'],
]) {
  test(`${id}: ${sentence.slice(0, 70)}`, skip(criterion, 'the QUESTIONs of a design review'), () => {
    says(questions(), sentence, 'the paragraph on a design review\'s QUESTIONs');
  });
}

test('T29: done when every such story has a passed design review', skip('AC-3', 'done only after a passed review'), () => {
  const done = between(`${skill}\n## end`, '## Done when', '## end');
  assert.ok(blocks(done).flatMap(sentences).includes('Every planned story whose type writes a design doc has a design review that passed, posted before its first task.'), '"Done when" does not name the passed review');
});

test('T34: run does not name the design review', () => {
  assert.ok(!runSkill.includes('Design review'), 'run/SKILL.md names the design review');
});

// ---------------------------------------------------------------------------------------------------------------
// PROCESS.md.

const tableRow = (part, head) => pick(part.split('\n').map(norm), (l) => l.startsWith(head), `the row opening ${head}`);

test('T30: the reviewer owns the design review', skip('AC-1', 'the cast names it'), () => {
  const row = tableRow(between(processDoc, '## The cast', '## How the plugin reaches Leeway'), '| Divergence reviewer |');
  // Another review may follow in the cell; words that qualify this one may not.
  assert.match(row.split(' | ')[2], /; and, before a story's tasks exist, the design review of its design doc($|; and, where )/);
});

test('T31: the plan step has the design reviewed', skip('AC-1', 'the plan row names it'), () => {
  holds(tableRow(between(processDoc, '## The process, read at runtime', '## Before the plan: shaping'), '| `plan` |'),
    'Where the step writes a design doc, the divergence reviewer reviews it against the story before any task is created, and its verdict decides inside this step ("The plan gate").', 'the plan row');
});

const gatePara = () => {
  const gate = between(processDoc, '## The plan gate', '## The loop');
  return block(between(gate, '## The plan gate', '**Why.**'), '**The design review comes first');
};
for (const [id, criterion, sentence] of [
  ['T32a', 'AC-1', '**The design review comes first, inside the plan step.**'],
  ['T32b', 'AC-1', 'For a type whose plan step writes a design doc, the divergence reviewer reads the story, the design doc and the technical criteria in mode `design` before any task is created.'],
  ['T32c', 'AC-1', 'Its report is a comment on the story opening `# Design review:`, posted as the reviewer.'],
  ['T32d', 'AC-2', 'On a PASS the planner writes the tasks at once.'],
  ['T32e', 'AC-2', 'On a RETURN it fixes the design, replies `# Design BLOCKERs fixed` and has it reviewed again, at most 2 times, and no task is written meanwhile.'],
  ['T32f', 'TC-2', 'A design still returned after that is put to the person as one escalation on the story, typed `blocker`, tied to the latest design review.'],
  ['T32g', 'AC-2', "Its QUESTIONs, on either verdict that has them, are posted, waited on and applied as the plan gate's are, before the next review."],
  ['T42', 'AC-2', 'A PASS WITH DECISIONS passes once they are applied, with no further review.'],
  ['T32h', 'AC-3', "No step is added, no person approves the design, and the plan gate's review still runs on the finished task list."],
]) {
  test(`${id}: ${sentence.slice(0, 70)}`, skip(criterion, 'PROCESS records the design review'), () => {
    says(gatePara(), sentence, 'PROCESS, "The plan gate"');
  });
}

test('T33: Records has the design review row', skip('TC-2', 'what is recorded'), () => {
  assert.equal(tableRow(between(processDoc, '## Records', '## Where a finding goes'), '| design review |'),
    "| design review | the report as a comment on the story by `<div>/reviewer`, opening `# Design review:`; the planner's fix as a reply to it opening `# Design BLOCKERs fixed`; its QUESTIONs as the plan gate's; a design out of rounds as one `blocker` escalation tied to the latest design review's comment; no step and no status is set |");
});
