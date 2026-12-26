import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-417.2: plan-implementation (PI) runs a seam review at the plan gate and holds the stories it names, and
// PROCESS.md records it. G1 to G31d are the pins of docs/archive/lwy-417-the-plan-gate-checks-the-seams-between-a.md,
// "The pins"; a letter or a number splits one into its conditions. G32 holds the subsection whole, so that a
// sentence put beside the pinned ones fails too. G28 alone states an absence that already holds: it is a guard,
// not a red test.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (...path) => readFileSync(join(plugin, ...path), 'utf8').replace(/\r\n/g, '\n');
const skill = load('skills', 'plan-implementation', 'SKILL.md');
const processDoc = load('PROCESS.md');
const runSkill = load('skills', 'run', 'SKILL.md');

// The lines from the line that opens with `start` up to the line that opens with `end`, or to the end of the file
// when `end` is null; each line named must be there.
function between(text, start, end) {
  const lines = text.split('\n');
  const from = lines.findIndex((line) => line.startsWith(start));
  assert.ok(from >= 0, `no line opening: ${start}`);
  if (end === null) return lines.slice(from).join('\n');
  const to = lines.findIndex((line, i) => i > from && line.startsWith(end));
  assert.ok(to >= 0, `no line opening "${end}" after "${start}"`);
  return lines.slice(from, to).join('\n');
}

// One line, straight apostrophes: a phrase wrapped across lines still matches.
const norm = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim();
// A part as paragraphs, list items and table rows.
const blocks = (text) => text.split(/\n\n|\n(?=\s*(?:- |\d+\. |\|))/).map(norm).filter(Boolean);
// Whole sentences of one paragraph or list item, its list marker dropped. A closing "**" stays with its sentence.
const sentences = (b) => b.replace(/^(?:- |\d+\. )/, '').split(/(?<=[.!?](?:\*\*)?)\s+/);
// The cells of the table rows of a part.
const tableRows = (text) => text.split('\n').map(norm).filter((l) => l.startsWith('|'))
  .map((l) => l.replace(/^\| | \|$/g, '').split(' | '));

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
const sentenceOpening = (paragraph, head, where) =>
  pick(sentences(paragraph), (s) => s.startsWith(head), `in ${where}, the sentence opening ${head}`);

const item2 = () => between(skill, '2. **Who writes.**', '3. **The process');
const item4 = () => between(skill, '4. **Start where shaping ends.**', '5. **Where the human is asked.**');
const HEADING = '### The seam review';
const subsection = () => between(skill, HEADING, '### Post the full report');
const post = () => between(skill, '### Post the full report', '### The QUESTIONs');
const questions = () => between(skill, '### The QUESTIONs', '## Done when');
const doneWhen = () => between(skill, '## Done when', null);
const gatePart = () => between(processDoc, '## The plan gate', '## The loop');

// ---------------------------------------------------------------------------------------------------------------
// The texts pinned whole, one line each as norm() leaves them.

const RETURNED_TEXT = '**A seam BLOCKER returns its story too.** Where the window holds a coverage report and an open seam BLOCKER ' +
  'names the story (step 8, "The seam review"), the story was returned from the gate, whatever the title line ' +
  'of its latest coverage report says. With none counted, or with one or two, handle it as the case "One or ' +
  'two": read the latest report, the comment on the story opening `# Seam findings of` and the comments since, ' +
  'fix what the seam BLOCKERs name together with the report\'s own, and gate it again (step 8). A seam BLOCKER ' +
  'that a `# BLOCKERs fixed` reply to the latest report already lists is not fixed twice. Where what a seam ' +
  'BLOCKER names was changed in the other story of the seam, a story of another project included, nothing is ' +
  'changed here: gating the story again gives it a newer report, and the seam review that report makes due ' +
  'reads the other story as it now stands. One whose fix needs a decision nobody was asked goes out first as ' +
  'the interview\'s next round ("Where it stands, from Leeway alone"). Step 3 reads such a story as one that ' +
  'came back from the plan gate ("The design review"). The count itself is not changed: a seam BLOCKER adds no ' +
  'report to it, and with three or more counted, "Three RETURNs" comes first.';

const SUBSECTION_TEXT = [
  '**One more review, of the seams only, when more than one story of the project is at the plan gate.** A ' +
    'project with one story gets none. Neither does a story with no project of its own. A `cancelled` issue is ' +
    'not counted, and the Plan record is not a story. It runs after each story\'s own report is posted ("Post the ' +
    'full report", below) and before any story is moved.',
  '**Which review counts.** For a story, the seam review in force is the latest comment on the Plan record ' +
    'opening `# Seam review:` whose read log lists the story with the kind `story`; an earlier one decides ' +
    'nothing for it. A seam BLOCKER on a story is open until a later seam review lists that story so: a review ' +
    'that did not check a story neither closes nor drops its BLOCKER.',
  '**When one is due.** Read the Plan record\'s comments opening `# Seam review:` and each story\'s coverage ' +
    'reports. A seam review is due when either holds:',
  '- more than one story of the project is at the plan gate with a coverage report, and one of those stories ' +
    'has a coverage report newer than the seam review in force for it, or has none in force;',
  '- an open seam BLOCKER names a story of the project still at the plan gate, and that story has a coverage ' +
    'report newer than the review the BLOCKER is of. This one holds for a story alone at the gate too.',
  'A story held at step 1 has no coverage report and is not waited for. A story that reaches the gate alone, ' +
    'with no open seam BLOCKER naming it, gets no seam review.',
  '**Delegate** to a fresh **sdlc-divergence-reviewer**, with the marker as "Delegate to the divergence ' +
    'reviewer" says, and pass: `mode: seams`; the project id; the refs of the project\'s stories at the plan gate ' +
    'that have a coverage report; listed apart as stories to read beside them, each other story that an open seam ' +
    'BLOCKER on one of those names in its row, unless `cancelled`, as a ref with nothing of what was found; the ' +
    'shared contract\'s path, or "none"; the doc map; whether it can read Leeway, and how. If it cannot read ' +
    'Leeway, paste the title and the verbatim description of each of those stories and of every task of each, the ' +
    'latest `# Technical criteria` comment of each story whose body points to one, their blocking relations, and ' +
    'the same for each story they cite and for each story listed beside them, and each story\'s step and status ' +
    'and each task\'s status. **Never your summary**, and here that includes which value you think comes from ' +
    'where: what "Trace it yourself first" mapped stays written nowhere. It gets no design doc path, no task-size ' +
    'guidance, no sweeps\' location, no `# Departures` `cN` and no earlier report. The `## Compound rules` ' +
    'precondition of a plan\'s delegation is not part of this one: no plan is traced. Neither are the two ' +
    'departure preconditions of that section: each story named has passed them for its own report.',
  '**Gate the reply** with the first three checks of "Gate the reply" above: the report is the agent\'s final ' +
    'message with the proof of life and a read log; `git status --short` is what it was; the read log holds every ' +
    'story at the plan gate you named and every task of each, with the titles as Leeway holds them. The two ' +
    'checks that section has for a plan\'s report, **Every finding names a story** and **Every traced story has a ' +
    'verdict**, are not applied: a seam report has no `## Verdict per story`, and its absence is not a truncated ' +
    'report. The seam review has one check of its own: every row of its `## Findings` names, in its `Story` ' +
    'column, a story that is in the read log. A reply that fails one of the three is handled as that section\'s ' +
    'table says. One that fails the seam review\'s own check is re-spawned, as a truncated report is, and is not ' +
    'posted. A second failure of that check is not re-spawned: as after a second failure in that table\'s ' +
    '**Hallucination** row, do not run the review yourself, tell the human the gate degraded and put the hierarchy ' +
    'in front of them to trace by hand.',
  '**Post it twice, in this order.** First the whole report on the Plan record, `--as <alias>/reviewer` ' +
    '(`comment add <record ref> --stdin body`). It opens `# Seam review:`, and its `cN` there is `c<N>` below. A ' +
    'report over the 20,000-character comment cap goes across that comment and a reply to it, never cut. Then, on ' +
    'every story a finding names in its `Story` column, the cited ones too, a reply to that story\'s latest coverage ' +
    'report (`comment ' +
    'add <story> --parent cN --stdin body`, `--as <alias>/reviewer`) with a body opening `# Seam findings of ' +
    '<record ref> c<N>`: the finding rows that name the story and the rows of the report\'s two tables that name ' +
    'it, in the report\'s words. A named story with no coverage report gets it as a top-level comment. A session ' +
    'that ended between the two is seen from Leeway: a finding of the latest seam review names in its `Story` column ' +
    'a story that has no comment opening `# Seam findings of <record ref> c<N>`. Post what is missing, from the report on the Plan ' +
    'record, before anything else. A report that came back and was not posted on the Plan record is lost with its ' +
    'session: the review is still due, and it runs again.',
  '**What it holds.** No story of the project is moved to `ready` while a seam review is due. A story of the ' +
    'project that an open seam BLOCKER names is not moved to `ready`, whatever its own verdict: for the steps ' +
    'below it is a RETURN, and its seam BLOCKERs are BLOCKERs of its latest coverage report. A story no open seam ' +
    'BLOCKER names moves on its own verdict. One story\'s seam BLOCKER never holds a story it does not name. For ' +
    'what is held, the story a BLOCKER names is the one in its row\'s `Story` column: the other story the row gives by ref is not ' +
    'held by that row. A NOTE holds nothing. A BLOCKER that names a story past the gate is a comment on that ' +
    'story and holds nothing while it is there. A story of another project is never held by it: it gets the ' +
    'finding as a comment, and the story of this project that the same finding names stays held.',
  '**After it is posted, the stories it releases go on.** A story of the project at the plan gate is released ' +
    'when no seam review is due and no open seam BLOCKER names it. The stories this session gates go on below, ' +
    'each on its own verdict. A released story that an earlier session gated has no session on it: read its ' +
    'latest coverage report. Where it reads PASS, or PASS WITH DECISIONS with every QUESTION answered and the `# ' +
    'QUESTIONs applied` reply posted, the story is moved to `ready` as "Post the full report" and "The QUESTIONs" ' +
    'say, with the same `# Moved to ready` comment. Any other stays where it is, and step 0 reads it when a ' +
    'session is run on it. This adds no move of its own: it is the move of those two sections, made after the ' +
    'review, and the head of this step holds for it. A session that ended after the posts and before such a move ' +
    'is read by step 0\'s row for the plan gate, as for any story whose session ended before it was moved.',
  '**Fixing one** is the wording loop\'s (below), per story: the same test of what a wording fix is, the same ' +
    'reply `# BLOCKERs fixed` on the story whose items you changed, one line per seam BLOCKER naming the seam ' +
    'review\'s `c<N>` and its number, and the same limit of 2 automatic rounds. A missing order between two ' +
    'existing tasks is a wording fix: a blocking relation between existing tasks. A value no task writes needs a ' +
    'new task or a decision, so its story stays at the plan gate with its report, and the next plan asks it as ' +
    'the interview\'s next round. A fix that belongs to a story of another project is not made here: this session ' +
    'changes no item of another project, and the story of this project stays at the plan gate with its report. ' +
    'Nor is a description, a test or a hazard owner changed in a story of this project that is past the plan ' +
    'gate, and the story held for that fix stays at the plan gate with its report. A blocking relation between such ' +
    'a story and a held one only ever makes the held story\'s task wait. Where the fix belongs to a story of ' +
    'another project, or to one of this project past the plan gate, say in the session which story needs the ' +
    'change, and that the held story can be released once it is changed there, a person has moved the held story ' +
    'back to the plan step and it is gated again. The seam review asks no ' +
    'QUESTION of its own. In the wording loop, only a story whose items changed is reviewed again. Its new report makes a seam review ' +
    'due, and that seam review is what closes the BLOCKER for every story it read as a `story`: no reply, no ' +
    'coverage report and no review that did not read the story closes one. A story returned to the plan step is ' +
    'fixed as step 0 says ("A seam BLOCKER returns its story too"), its seam BLOCKERs with its report\'s own.',
];

const PROCESS_TEXT = '**Where a project has more than one story at the plan gate, one more review reads only the seams.** The ' +
  'divergence reviewer, in mode `seams`, gets the refs and reads the stories and their tasks itself, never the ' +
  'planner\'s account of them. It checks that every value a task reads from another story is written by a task, ' +
  'under the same name, label and shape, and that two tasks of different stories that change the same file are ' +
  'ordered by a blocking relation. It does not trace a story\'s own criteria again. The whole report is a ' +
  'comment on the Plan record opening `# Seam review:`, and each story\'s findings are also a reply to that ' +
  'story\'s latest coverage report, opening `# Seam findings of`, or a comment of their own where the story has ' +
  'no report. A story that a seam BLOCKER names is not moved to `ready` on its own PASS. A NOTE holds no story. ' +
  'A story of another project gets the finding as a comment and is not held. A seam BLOCKER is fixed as a ' +
  'RETURN\'s BLOCKER is, and only a later seam review that read the story closes it. A story that review ' +
  'releases is moved to `ready` by `plan-implementation` where its own verdict lets it. A project with one ' +
  'story gets no seam review.';

// ---------------------------------------------------------------------------------------------------------------
// Step 0: the reviewer's writes, the row and the paragraph.

test('G1: step 0 lists the seam review among the reviewer\'s writes', { skip: 'red-test-AC-2: step 0 does not list the seam review' }, () => {
  says(norm(item2()), "The reviewer's reports (the gate's coverage report, the shared contract's review, the seam review with each story's seam findings, and a story's design review) are the only writes made `--as <alias>/reviewer`.", 'step 0, item 2');
  assert.ok(!norm(item2()).includes('`--as <alias>/reviewer` too'), 'step 0, item 2 adds a second writer "too"');
});

const ROW = 'the plan gate, in a project with a seam review due or with a `# Seam findings of` comment not posted (step 8, "The seam review")';
const CELL = 'carry on at step 8, "The seam review": post what a session left out, delegate and post what is due, and let the stories it releases go on as that section says. This row writes no move of its own. Where the story is then at `ready`, say so and stop; otherwise read this table again, without this row';
const seamRow = () => pick(tableRows(item4()), ([first]) => first === ROW, `the row "${ROW}"`);
const NO_ROW = { skip: 'red-test-TC-2: step 0 has no row for a seam review' };
test('G2a: the row for a seam review due stands above the answered QUESTIONs', { skip: 'red-test-TC-2: step 0 has no row for a seam review' }, () => {
  seamRow();
  const firsts = tableRows(item4()).map(([first]) => first);
  const applied = firsts.findIndex((f) => f.startsWith("the plan gate, or `ready` with no step, with the latest report's QUESTIONs answered and not applied"));
  assert.ok(applied >= 0, 'the row for the QUESTIONs answered and not applied is missing');
  assert.ok(firsts.indexOf(ROW) < applied, 'the seam row is not above the row for the answered QUESTIONs');
});
for (const [id, what, phrase] of [
  ['G2b', 'writes no move', 'This row writes no move of its own.'],
  ['G2c', 'how it ends', 'Where the story is then at `ready`, say so and stop; otherwise read this table again, without this row'],
  ['G2d', 'what it does', 'post what a session left out, delegate and post what is due, and let the stories it releases go on as that section says.'],
]) {
  test(`${id}: the row: ${what}`, NO_ROW, () => {
    holds(seamRow()[1], phrase, 'the seam row');
  });
}
test('G2: the row is exactly its two cells', { skip: 'red-test-TC-2: step 0 has no row for a seam review' }, () => {
  assert.deepEqual(seamRow(), [ROW, CELL]);
});

const RETURNED = '**A seam BLOCKER returns its story too.**';
const returned = () => block(item4(), RETURNED);
const NO_RETURN = { skip: 'red-test-TC-2: step 0 does not read a seam BLOCKER as a return' };
for (const [id, what, sentence] of [
  ['G30a', 'the window holds a report and a BLOCKER names the story', 'Where the window holds a coverage report and an open seam BLOCKER names the story (step 8, "The seam review"), the story was returned from the gate, whatever the title line of its latest coverage report says.'],
  ['G30b', 'handled as "One or two", with its findings read and fixed', 'With none counted, or with one or two, handle it as the case "One or two": read the latest report, the comment on the story opening `# Seam findings of` and the comments since, fix what the seam BLOCKERs name together with the report\'s own, and gate it again (step 8).'],
  ['G30d', 'not fixed twice', 'A seam BLOCKER that a `# BLOCKERs fixed` reply to the latest report already lists is not fixed twice.'],
  ['G30g', 'fixed in the other story', 'Where what a seam BLOCKER names was changed in the other story of the seam, a story of another project included, nothing is changed here: gating the story again gives it a newer report, and the seam review that report makes due reads the other story as it now stands.'],
  ['G30e1', 'a decision goes out as the next round', 'One whose fix needs a decision nobody was asked goes out first as the interview\'s next round ("Where it stands, from Leeway alone").'],
  ['G30e2', 'step 3 reads it as returned', 'Step 3 reads such a story as one that came back from the plan gate ("The design review").'],
  ['G30f', 'the count is unchanged', 'The count itself is not changed: a seam BLOCKER adds no report to it, and with three or more counted, "Three RETURNs" comes first.'],
]) {
  test(`${id}: a returned story: ${what}`, NO_RETURN, () => {
    says(returned(), sentence, 'the paragraph on a returned story');
  });
}
for (const [id, what, phrase] of [
  ['G30a1', 'the window', 'Where the window holds a coverage report'],
  ['G30a2', 'the open BLOCKER', 'an open seam BLOCKER names the story'],
  ['G30c1', 'the findings comment', 'the comment on the story opening `# Seam findings of`'],
  ['G30c2', "fixed with the report's own and gated again", "fix what the seam BLOCKERs name together with the report's own, and gate it again (step 8)"],
]) {
  test(`${id}: a returned story: ${what}`, NO_RETURN, () => {
    holds(returned(), phrase, 'the paragraph on a returned story');
  });
}
test('G30: the paragraph, whole, after the count paragraph and before item 5', { skip: 'red-test-TC-2: step 0 does not read a seam BLOCKER as a return' }, () => {
  const list = blocks(item4());
  assert.equal(returned(), RETURNED_TEXT);
  assert.equal(list.indexOf(returned()), list.length - 1, 'the paragraph is not the last of item 4');
  assert.ok(list.at(-2).endsWith('Three or more: do not re-plan; step 8, "Three RETURNs".'), 'the paragraph does not follow the count paragraph');
});

// ---------------------------------------------------------------------------------------------------------------
// The subsection: when a review is due.

test('G3: the subsection stands between "Gate the reply" and "Post the full report"', { skip: 'red-test-AC-1: PI has no seam review' }, () => {
  const headings = between(skill, '## 8. The plan gate', '## Done when').split('\n').filter((l) => l.startsWith('### '));
  const gate = headings.indexOf('### Gate the reply');
  const at = headings.indexOf(HEADING);
  assert.ok(gate >= 0 && at === gate + 1, `${HEADING} does not follow "Gate the reply"`);
  assert.ok((headings[at + 1] || '').startsWith('### Post the full report'), `${HEADING} is not before "Post the full report"`);
});

const para = (head) => block(subsection(), head);
function pins(criterion, reason, head, list) {
  for (const [id, sentence] of list) {
    test(`${id}: ${sentence.slice(0, 70)}`, { skip: `red-test-${criterion}: ${reason}` }, () => {
      says(para(head), sentence, `the paragraph opening ${head}`);
    });
  }
}
function phrases(criterion, reason, head, opening, list) {
  for (const [id, phrase] of list) {
    test(`${id}: ${phrase.slice(0, 70)}`, { skip: `red-test-${criterion}: ${reason}` }, () => {
      const sentence = sentenceOpening(para(head), opening, `the paragraph opening ${head}`);
      holds(sentence, phrase, `the sentence opening ${opening}`);
    });
  }
}

const LEAD = '**One more review, of the seams only';
pins('AC-3', 'PI does not say which project gets no seam review', LEAD, [
  ['G4a', 'A project with one story gets none.'],
  ['G4b', 'Neither does a story with no project of its own.'],
  ['G4c', 'A `cancelled` issue is not counted, and the Plan record is not a story.'],
]);
pins('AC-1', 'PI does not say when the seam review runs', LEAD, [
  ['G5', 'It runs after each story\'s own report is posted ("Post the full report", below) and before any story is moved.'],
]);

const WHICH = '**Which review counts.**';
pins('TC-2', 'PI does not say which review counts', WHICH, [
  ['G6a', 'For a story, the seam review in force is the latest comment on the Plan record opening `# Seam review:` whose read log lists the story with the kind `story`; an earlier one decides nothing for it.'],
  ['G6b', 'A seam BLOCKER on a story is open until a later seam review lists that story so: a review that did not check a story neither closes nor drops its BLOCKER.'],
]);
test('G6c: a review that did not check a story closes nothing', { skip: 'red-test-TC-2: PI does not say which review counts' }, () => {
  holds(para(WHICH), 'a review that did not check a story neither closes nor drops its BLOCKER', 'the paragraph');
});

const DUE = '**When one is due.**';
const due = (head) => pick(blocks(subsection()), (b) => b.startsWith(head), `the bullet opening ${head}`);
const FIRST_DUE = '- more than one story';
const SECOND_DUE = '- an open seam BLOCKER';
pins('TC-2', 'PI does not say when a seam review is due', DUE, [
  ['G7', 'A seam review is due when either holds:'],
]);
for (const [id, head, what, phrase] of [
  ['G7a', FIRST_DUE, 'more than one story at the gate', 'more than one story of the project is at the plan gate with a coverage report'],
  ['G7b', FIRST_DUE, 'a report newer than the review in force, or none', 'one of those stories has a coverage report newer than the seam review in force for it, or has none in force'],
  ['G7c1', SECOND_DUE, 'an open BLOCKER', 'an open seam BLOCKER names a story of the project'],
  ['G7c2', SECOND_DUE, 'a story still at the gate', 'still at the plan gate'],
  ['G7d1', SECOND_DUE, "a report newer than the BLOCKER's review", 'that story has a coverage report newer than the review the BLOCKER is of'],
  ['G7d2', SECOND_DUE, 'alone at the gate too', 'This one holds for a story alone at the gate too.'],
]) {
  test(`${id}: due: ${what}`, { skip: 'red-test-TC-2: PI does not say when a seam review is due' }, () => {
    holds(due(head), phrase, `the bullet opening ${head}`);
  });
}
pins('TC-2', 'PI does not say which story is waited for', 'A story held at step 1', [
  ['G8a', 'A story held at step 1 has no coverage report and is not waited for.'],
  ['G8b', 'A story that reaches the gate alone, with no open seam BLOCKER naming it, gets no seam review.'],
]);

// ---------------------------------------------------------------------------------------------------------------
// The delegation and the gate of the reply.

const DELEGATE = '**Delegate** to a fresh';
const NO_DELEGATION = 'PI delegates no seam review';
pins('AC-1', NO_DELEGATION, DELEGATE, [
  ['G9', '**Delegate** to a fresh **sdlc-divergence-reviewer**, with the marker as "Delegate to the divergence reviewer" says, and pass: `mode: seams`; the project id; the refs of the project\'s stories at the plan gate that have a coverage report; listed apart as stories to read beside them, each other story that an open seam BLOCKER on one of those names in its row, unless `cancelled`, as a ref with nothing of what was found; the shared contract\'s path, or "none"; the doc map; whether it can read Leeway, and how.'],
]);
phrases('AC-1', NO_DELEGATION, DELEGATE, '**Delegate**', [
  ['G9-reviewer', 'a fresh **sdlc-divergence-reviewer**, with the marker as "Delegate to the divergence reviewer" says'],
  ['G9-mode', '`mode: seams`'],
  ['G9-project', 'the project id'],
  ['G9-stories', "the refs of the project's stories at the plan gate that have a coverage report"],
  ['G9-contract', 'the shared contract\'s path, or "none"'],
  ['G9-docs', 'the doc map'],
  ['G9-leeway', 'whether it can read Leeway, and how'],
  ['G9c1', 'listed apart as stories to read beside them, each other story that an open seam BLOCKER on one of those names in its row'],
  ['G9c2', 'unless `cancelled`'],
  ['G9c3', 'as a ref with nothing of what was found'],
]);
pins('AC-3', "PI does not keep the planner's account out of the delegation", DELEGATE, [
  ['G10a', '**Never your summary**, and here that includes which value you think comes from where: what "Trace it yourself first" mapped stays written nowhere.'],
  ['G10b', "It gets no design doc path, no task-size guidance, no sweeps' location, no `# Departures` `cN` and no earlier report."],
]);
pins('TC-2', 'PI does not say which preconditions the delegation lacks', DELEGATE, [
  ['G11', "The `## Compound rules` precondition of a plan's delegation is not part of this one: no plan is traced."],
  ['G11b', 'Neither are the two departure preconditions of that section: each story named has passed them for its own report.'],
]);
const NO_PASTE = 'PI pastes nothing for a reviewer that cannot read Leeway';
phrases('AC-3', NO_PASTE, DELEGATE, 'If it cannot read Leeway, paste', [
  ['G12a', 'the title and the verbatim description of each of those stories and of every task of each'],
  ['G12b', 'the latest `# Technical criteria` comment of each story whose body points to one'],
  ['G12c', 'their blocking relations'],
  ['G12d', 'and the same for each story they cite'],
  ['G12e', 'and for each story listed beside them'],
  ['G12f', "and each story's step and status and each task's status"],
]);
pins('AC-3', NO_PASTE, DELEGATE, [
  ['G12', "If it cannot read Leeway, paste the title and the verbatim description of each of those stories and of every task of each, the latest `# Technical criteria` comment of each story whose body points to one, their blocking relations, and the same for each story they cite and for each story listed beside them, and each story's step and status and each task's status."],
]);

const GATE = '**Gate the reply** with';
pins('TC-2', 'PI does not gate the seam reply', GATE, [
  ['G15', '**Gate the reply** with the first three checks of "Gate the reply" above: the report is the agent\'s final message with the proof of life and a read log; `git status --short` is what it was; the read log holds every story at the plan gate you named and every task of each, with the titles as Leeway holds them.'],
  ['G14', "The two checks that section has for a plan's report, **Every finding names a story** and **Every traced story has a verdict**, are not applied: a seam report has no `## Verdict per story`, and its absence is not a truncated report."],
]);
phrases('TC-2', 'PI does not gate the seam reply', GATE, '**Gate the reply** with the first three checks of "Gate the reply" above', [
  ['G15a', "the report is the agent's final message with the proof of life and a read log"],
  ['G15b', '`git status --short` is what it was'],
  ['G15c', 'the read log holds every story at the plan gate you named and every task of each, with the titles as Leeway holds them'],
]);
pins('AC-2', 'PI does not check the seam reply', GATE, [
  ['G13', 'The seam review has one check of its own: every row of its `## Findings` names, in its `Story` column, a story that is in the read log.'],
  ['G13b1', "A reply that fails one of the three is handled as that section's table says."],
  ['G13b2', "One that fails the seam review's own check is re-spawned, as a truncated report is, and is not posted."],
  ['G13b3', "A second failure of that check is not re-spawned: as after a second failure in that table's **Hallucination** row, do not run the review yourself, tell the human the gate degraded and put the hierarchy in front of them to trace by hand."],
]);

// ---------------------------------------------------------------------------------------------------------------
// The two posts.

const POST = '**Post it twice, in this order.**';
const NO_POST = { skip: 'red-test-AC-2: PI posts no seam finding' };
pins('AC-2', 'PI posts no seam finding', POST, [
  ['G16a', POST],
  ['G16b1', 'First the whole report on the Plan record, `--as <alias>/reviewer` (`comment add <record ref> --stdin body`).'],
  ['G16b2', 'It opens `# Seam review:`, and its `cN` there is `c<N>` below.'],
  ['G19', 'A report over the 20,000-character comment cap goes across that comment and a reply to it, never cut.'],
  ['G16c', "Then, on every story a finding names in its `Story` column, the cited ones too, a reply to that story's latest coverage report (`comment add <story> --parent cN --stdin body`, `--as <alias>/reviewer`) with a body opening `# Seam findings of <record ref> c<N>`: the finding rows that name the story and the rows of the report's two tables that name it, in the report's words."],
  ['G17', 'A named story with no coverage report gets it as a top-level comment.'],
  ['G18a', 'A session that ended between the two is seen from Leeway: a finding of the latest seam review names in its `Story` column a story that has no comment opening `# Seam findings of <record ref> c<N>`.'],
  ['G18', 'Post what is missing, from the report on the Plan record, before anything else.'],
  ['G18b', 'A report that came back and was not posted on the Plan record is lost with its session: the review is still due, and it runs again.'],
]);
test('G16d: a story named by a NOTE alone gets its comment too', NO_POST, () => {
  const sentence = sentenceOpening(para(POST), 'Then, on every story', 'the posting');
  holds(sentence, 'on every story a finding names in its `Story` column, the cited ones too', 'the second post');
  assert.ok(!sentence.split("a reply to that story's latest coverage report")[0].includes('BLOCKER'), 'the second post is limited to a BLOCKER');
});
test('G16e: the Plan record is posted first', { skip: 'red-test-AC-2: PI posts no seam finding' }, () => {
  const list = sentences(para(POST));
  const first = list.findIndex((s) => s.startsWith('First the whole report on the Plan record'));
  const then = list.findIndex((s) => s.startsWith('Then, on every story'));
  assert.ok(first >= 0 && then > first, "the report on the Plan record does not come before the stories' comments");
});

// ---------------------------------------------------------------------------------------------------------------
// What it holds, and what it releases.

pins('AC-2', 'PI holds no story on a seam BLOCKER', '**What it holds.**', [
  ['G20a', 'No story of the project is moved to `ready` while a seam review is due.'],
  ['G20b', 'A story of the project that an open seam BLOCKER names is not moved to `ready`, whatever its own verdict: for the steps below it is a RETURN, and its seam BLOCKERs are BLOCKERs of its latest coverage report.'],
  ['G20c', 'A story no open seam BLOCKER names moves on its own verdict.'],
  ['G20d', "One story's seam BLOCKER never holds a story it does not name."],
  ['G20h', "For what is held, the story a BLOCKER names is the one in its row's `Story` column: the other story the row gives by ref is not held by that row."],
  ['G20e', 'A NOTE holds nothing.'],
  ['G20f', 'A BLOCKER that names a story past the gate is a comment on that story and holds nothing while it is there.'],
  ['G20g', 'A story of another project is never held by it: it gets the finding as a comment, and the story of this project that the same finding names stays held.'],
]);

const AFTER = '**After it is posted, the stories it releases go on.**';
pins('AC-2', 'PI releases no story', AFTER, [
  ['G31a', 'A story of the project at the plan gate is released when no seam review is due and no open seam BLOCKER names it.'],
  ['G31', 'The stories this session gates go on below, each on its own verdict.'],
  ['G31b', 'A released story that an earlier session gated has no session on it: read its latest coverage report.'],
]);
pins('TC-3', 'PI does not move a released story by the existing moves', AFTER, [
  ['G31c1', 'Where it reads PASS, or PASS WITH DECISIONS with every QUESTION answered and the `# QUESTIONs applied` reply posted, the story is moved to `ready` as "Post the full report" and "The QUESTIONs" say, with the same `# Moved to ready` comment.'],
  ['G31c2', 'Any other stays where it is, and step 0 reads it when a session is run on it.'],
  ['G31d1', 'This adds no move of its own: it is the move of those two sections, made after the review, and the head of this step holds for it.'],
  ['G31d2', "A session that ended after the posts and before such a move is read by step 0's row for the plan gate, as for any story whose session ended before it was moved."],
]);

// ---------------------------------------------------------------------------------------------------------------
// Fixing one.

const FIXING = "**Fixing one** is the wording loop's";
pins('TC-2', 'PI does not say how a seam BLOCKER is fixed', FIXING, [
  ['G21a', "**Fixing one** is the wording loop's (below), per story: the same test of what a wording fix is, the same reply `# BLOCKERs fixed` on the story whose items you changed, one line per seam BLOCKER naming the seam review's `c<N>` and its number, and the same limit of 2 automatic rounds."],
  ['G21b', 'A missing order between two existing tasks is a wording fix: a blocking relation between existing tasks.'],
  ['G21c', "A value no task writes needs a new task or a decision, so its story stays at the plan gate with its report, and the next plan asks it as the interview's next round."],
  ['G21d', 'The seam review asks no QUESTION of its own.'],
  ['G21e', 'In the wording loop, only a story whose items changed is reviewed again.'],
  ['G21f', 'Its new report makes a seam review due, and that seam review is what closes the BLOCKER for every story it read as a `story`: no reply, no coverage report and no review that did not read the story closes one.'],
  ['G21g', 'A story returned to the plan step is fixed as step 0 says ("A seam BLOCKER returns its story too"), its seam BLOCKERs with its report\'s own.'],
]);
pins('AC-2', 'PI does not keep the session off items it may not change', FIXING, [
  ['G21h', 'A fix that belongs to a story of another project is not made here: this session changes no item of another project, and the story of this project stays at the plan gate with its report.'],
  ['G21i', 'Nor is a description, a test or a hazard owner changed in a story of this project that is past the plan gate, and the story held for that fix stays at the plan gate with its report.'],
  ['G21j', "A blocking relation between such a story and a held one only ever makes the held story's task wait."],
]);
pins('AC-2', 'PI does not tell the person where the fix belongs', FIXING, [
  ['G21k', 'Where the fix belongs to a story of another project, or to one of this project past the plan gate, say in the session which story needs the change, and that the held story can be released once it is changed there, a person has moved the held story back to the plan step and it is gated again.'],
]);

test('G32: the subsection holds these paragraphs and no other', { skip: 'red-test-AC-1: PI has no seam review' }, () => {
  assert.deepEqual(blocks(subsection()), [HEADING, ...SUBSECTION_TEXT]);
});

// ---------------------------------------------------------------------------------------------------------------
// The other places of PI.

const MOVES = '**In a project with more than one story at the gate, the seam review comes before any move**';
test('G22: "Post the full report" puts the seam review before any move', { skip: 'red-test-AC-2: "Post the full report" does not name the seam review' }, () => {
  const list = blocks(post());
  const paragraph = block(post(), MOVES);
  assert.equal(paragraph, `${MOVES} ("The seam review", above). The moves and the loop below read the story's own verdict and its open seam BLOCKERs together: a story a seam BLOCKER names is a RETURN.`);
  const own = list.findIndex((b) => b.startsWith('**Each story is moved on its own verdict.**'));
  assert.ok(own >= 0, 'the paragraph "Each story is moved on its own verdict" is missing');
  assert.equal(list.indexOf(paragraph), own + 1, 'the new paragraph is not directly after "Each story is moved on its own verdict"');
});

test('G23: answered QUESTIONs move no story a seam BLOCKER names', { skip: 'red-test-AC-2: "The QUESTIONs" does not hold a named story' }, () => {
  const paragraph = block(questions(), '**The move follows `# QUESTIONs applied`, not the answer.**');
  assert.equal(sentences(paragraph).at(-1), 'A story that an open seam BLOCKER names is not moved by this either ("The seam review").');
});

test('G24: "Done when" holds the seam review', { skip: 'red-test-AC-2: "Done when" does not name the seam review' }, () => {
  const sentence = 'In a project with more than one story at the gate, the seam review is posted on the Plan record, each named story has its findings under its coverage report or in a comment of their own, no story it holds was moved to `ready`, and each story it released whose own report lets it move is at `ready`.';
  assert.ok(blocks(doneWhen()).some((b) => sentences(b).includes(sentence)), `"Done when" has no sentence: ${sentence}`);
});

test('G29: the new texts set no step and no status', { skip: 'red-test-TC-3: the new texts are not there yet' }, () => {
  const added = [
    ['the subsection', subsection()],
    ['the paragraph in "Post the full report"', block(post(), MOVES)],
    ['the sentence in "The QUESTIONs"', pick(blocks(questions()).flatMap(sentences), (s) => s.includes('seam BLOCKER'), 'the sentence on a seam BLOCKER')],
    ['the step 0 row', seamRow().join(' ')],
    ['the step 0 paragraph', returned()],
  ];
  for (const [where, text] of added) {
    for (const flag of ['--step', '--status']) assert.ok(!text.includes(flag), `${where} holds ${flag}`);
  }
});

// ---------------------------------------------------------------------------------------------------------------
// PROCESS, and run.

test('G25: the cast gives the divergence reviewer the seam review', { skip: 'red-test-AC-1: the cast does not name the seam review' }, () => {
  const cast = between(processDoc, '## The cast', '## How the plugin reaches Leeway');
  const owns = pick(tableRows(cast), ([role]) => role === 'Divergence reviewer', "the cast's row for the divergence reviewer")[2];
  assert.ok(owns.endsWith('; and, where a project has more than one story at the plan gate, the seam review'), `the "Owns" cell ends otherwise: ${owns.slice(-90)}`);
});

const SEAMS = '**Where a project has more than one story at the plan gate, one more review reads only the seams.**';
const seams = () => block(gatePart(), SEAMS);
for (const [id, criterion, phrase] of [
  ['G26a', 'AC-1', 'one more review reads only the seams'],
  ['G26b', 'AC-3', "never the planner's account of them"],
  ['G26c', 'AC-3', "It does not trace a story's own criteria again."],
  ['G26d', 'AC-2', 'or a comment of their own where the story has no report'],
  ['G26e', 'AC-2', 'is not moved to `ready` on its own PASS. A NOTE holds no story.'],
  ['G26f', 'AC-3', 'A project with one story gets no seam review.'],
  ['G26g', 'AC-2', 'A story of another project gets the finding as a comment and is not held.'],
  ['G26h', 'AC-2', 'only a later seam review that read the story closes it'],
  ['G26i', 'AC-2', 'A story that review releases is moved to `ready` by `plan-implementation` where its own verdict lets it.'],
]) {
  test(`${id}: PROCESS: ${phrase.slice(0, 60)}`, { skip: `red-test-${criterion}: PROCESS has no paragraph on the seam review` }, () => {
    holds(seams(), phrase, 'the paragraph on the seam review');
  });
}
test('G26: the paragraph, whole, after the design review\'s and before "Why"', { skip: 'red-test-AC-2: PROCESS has no paragraph on the seam review' }, () => {
  const list = blocks(gatePart());
  assert.equal(seams(), PROCESS_TEXT);
  const design = list.findIndex((b) => b.startsWith('**The design review comes first, inside the plan step.**'));
  assert.ok(design >= 0, "the design review's paragraph is missing");
  const at = list.indexOf(seams());
  assert.ok(at > design && (list[at + 1] || '').startsWith('**Why.**'), 'the paragraph is not between the design review\'s and "Why"');
});

test('G27: the Records table has the seam review', { skip: 'red-test-AC-2: Records has no seam review row' }, () => {
  const records = between(processDoc, '## Records', '## Where a finding goes');
  const row = pick(tableRows(records), ([first]) => first === 'seam review', 'the Records row "seam review"');
  assert.deepEqual(row, ['seam review', 'the whole report as a comment on the Plan record by `<div>/reviewer`, opening `# Seam review:`, latest wins; each named story\'s findings as a reply to its latest coverage report by `<div>/reviewer`, or a top-level comment where it has none, opening `# Seam findings of <record ref> c<N>`; no step and no status is set']);
});

test('G28: run does not speak of the seam review', () => {
  assert.ok(runSkill.includes('\n# '), 'the run skill has no heading: nothing was inspected');
  assert.ok(!runSkill.includes('Seam'), 'the run skill holds "Seam"');
});
