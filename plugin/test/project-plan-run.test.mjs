// LWY-440.3: run (RUN) serves a project that has no Plan record issue on the project's own plan, and three lines of
// PROCESS.md say the same. U1 to U13 are the pins of
// docs/archive/lwy-440-the-plugin-uses-the-project-s-plan-in-pl.md, "The pins"; a letter splits one into its
// conditions. U14 to U16 pin three sentences of plan-implementation (PI), carried over from the review of LWY-440.2.
// U9, U13, U15 and U16 guard what already holds: they are not red tests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (...path) => readFileSync(join(plugin, ...path), 'utf8').replace(/\r\n/g, '\n');
const processDoc = load('PROCESS.md');
const run = load('skills', 'run', 'SKILL.md');
const planning = load('skills', 'plan-implementation', 'SKILL.md');

// The merge's opening holds a name in backticks inside backticks, which Markdown can be written several ways, and
// PROCESS's table writes it with none inside: all are read as one.
const MERGED = '`# Plan status: merged into main`';
const merged = (s) => s.replace(/`+ ?# Plan status: merged into `?main`?(?: ?`+)?/g, MERGED);
// One line, straight apostrophes: a phrase wrapped across lines still matches.
const norm = (s) => merged(s.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim());
// The same with no bold markers.
const plain = (s) => norm(s.replace(/\*\*/g, ''));
// A part as paragraphs, list items and table rows.
const blocks = (text) => text.split(/\n\s*\n|\n(?=\s*(?:- |\d+\. |\|))/).map(norm).filter(Boolean);
// Whole sentences of every paragraph and list item of a part, list markers and bold markers dropped.
const sentences = (text) =>
  blocks(text).flatMap((b) => plain(b).replace(/^(?:- |\d+\. )/, '').split(/(?<=[.!?]["*]{0,2})\s+/));

// The text from a heading line to the next heading of the same or a higher level. A line inside a ``` fence is never
// a heading. A missing heading fails the pin, so that no pin passes on an empty slice.
function section(text, heading) {
  const level = /^#+/.exec(heading)[0].length;
  const lines = text.split('\n');
  const start = lines.indexOf(heading);
  assert.ok(start >= 0, `heading not found: ${heading}`);
  let end = lines.length;
  let fenced = false;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) { fenced = !fenced; continue; }
    const m = !fenced && /^(#+) /.exec(lines[i]);
    if (m && m[1].length <= level) { end = i; break; }
  }
  return lines.slice(start, end).join('\n');
}
// The text from `start` up to `end`; both must be there.
function between(text, start, end) {
  const from = text.indexOf(start);
  assert.ok(from >= 0, `not found: ${start}`);
  const to = text.indexOf(end, from + start.length);
  assert.ok(to >= 0, `no "${end}" after "${start}"`);
  return text.slice(from, to);
}
// The index of the one block of a list that opens with `head`.
function at(list, head) {
  const i = list.findIndex((b) => b.startsWith(head));
  assert.ok(i >= 0, `no paragraph or item opening: ${head}`);
  return i;
}
const block = (text, head) => {
  const list = blocks(text);
  return list[at(list, head)];
};
// The whole sentence, so that a word put into it or before it fails the pin.
function says(text, sentence) {
  assert.ok(sentences(text).includes(sentence), `no sentence: ${sentence}`);
}
const cells = (line) => norm(line).replace(/^\| ?| ?\|$/g, '').split(' | ');
// The one table row of a part whose first cell is `use`, as its cells.
function row(text, use) {
  const found = text.split('\n').filter((line) => line.startsWith('|')).map(cells).filter(([first]) => first === use);
  assert.equal(found.length, 1, `rows of: ${use}`);
  return found[0];
}

// ---------------------------------------------------------------------------------------------------------------
// RUN: "What the ref is".

const whatTheRefIs = () => section(run, '## What the ref is');
// The numbered item 3, joined onto one line, and its bullets.
const refusals = () => norm(between(whatTheRefIs(), '3. **Refuse what is not work**', '4. **Then run it as what it is:**'));
const bulletsOf = () => refusals().split(/ - (?=\*\*)/).slice(1);
const OLD_SERVER = '**a project with no Plan record issue, on a server with no project plan**';
const third = () => {
  const bullet = bulletsOf()[2];
  assert.ok(bullet !== undefined, 'item 3 has no third bullet');
  return bullet;
};

test('U1: item 3 refuses a project with no Plan record on a server with no project plan', { skip: 'red-test-AC-3: item 3 has no third bullet' }, () => {
  assert.ok(third().startsWith(`${OLD_SERVER}:`), `the third bullet does not open: ${OLD_SERVER}`);
});

test('U2: the bullet cites PROCESS, says the sentence given there and stops', { skip: 'red-test-TC-2: item 3 has no third bullet' }, () => {
  assert.equal(
    third(),
    `${OLD_SERVER}: decide which way the ref's project is served and, for one served by its plan, run the server ` +
      'check (`PROCESS.md`, "A project\'s plan, or its Plan record"). Where it fails as an old server, say the ' +
      'sentence given there and stop.',
  );
});

test('U3: the refusal writes nothing and is not one of a done or cancelled ref', { skip: 'red-test-AC-3: item 3 has no third bullet' }, () => {
  assert.ok(refusals().includes('**Refuse what is not work**, saying why and writing nothing:'), 'the lead of item 3 changed');
  assert.doesNotMatch(third(), /`done`|`cancelled`/);
});

const AFTER_TABLE =
  "The project's plan, or its Plan record. From here on, wherever this skill names the Plan record or the nit " +
  'collector, a project served by its plan does what the table in that section of `PROCESS.md` gives in its place, ' +
  "and wherever it reads an escalation with `issue get <ref>` and the ref is a plan's address (\"Wait, then carry " +
  'on", the wait\'s exit 5, "On resume"), it reads as that table says.';
const RECORD_PARA = "**The project's plan, or its Plan record.**";

test('U4: after the table of item 4, the plan takes the place of the Plan record', { skip: 'red-test-TC-1: "What the ref is" has no paragraph on the plan' }, () => {
  const list = blocks(whatTheRefIs());
  const lastRow = at(list, '| `project get` answers');
  assert.ok(at(list, RECORD_PARA) > lastRow, 'the paragraph does not stand after the table of item 4');
  assert.equal(plain(list[at(list, RECORD_PARA)]), AFTER_TABLE);
});

test('U4b: an escalation at a plan address is read as the table says, in the three places', { skip: 'red-test-AC-1: "What the ref is" has no paragraph on the plan' }, () => {
  const paragraph = block(whatTheRefIs(), RECORD_PARA);
  says(
    paragraph,
    'From here on, wherever this skill names the Plan record or the nit collector, a project served by its plan ' +
      'does what the table in that section of `PROCESS.md` gives in its place, and wherever it reads an escalation ' +
      "with `issue get <ref>` and the ref is a plan's address (\"Wait, then carry on\", the wait's exit 5, \"On " +
      'resume"), it reads as that table says.',
  );
});

// ---------------------------------------------------------------------------------------------------------------
// RUN: the nit.

test('U5: under the follow-ups table, a nit goes on the plan and on no issue', { skip: 'red-test-AC-4: no nit update is named under the follow-ups table' }, () => {
  const followUps = section(run, '#### What a deferred finding becomes');
  const under = followUps.slice(followUps.lastIndexOf('\n| Anything else |') + 1);
  assert.ok(under.startsWith('| Anything else |'), 'the follow-ups table has no last row "Anything else"');
  says(
    under,
    'In a project served by its plan the line is a nit update on the plan, `leeway plan post <KEY> <project.id> ' +
      '--as <alias>/agent --tag nit --stdin body <nit.md`, and nothing is written to an issue.',
  );
});

// ---------------------------------------------------------------------------------------------------------------
// RUN: "The plan's end".

const PLAN_PARA = '**In a project served by its plan**';
const planEnd = () => section(run, "### The plan's end");
const planPara = () => block(planEnd(), PLAN_PARA);
const NO_ISSUE =
  'In a project served by its plan there is no issue to set, so step 1 of the first list is left out and no status ' +
  'is written.';
const UPDATE =
  'The status update is a status update on the plan whose body opens `# Plan status: in review`, posted unless the ' +
  "plan's latest status update already opens so and names the same pull requests and follow-ups.";
const ASK =
  'The ask for the pull request is read first in `plan.questions`, and asked with the plan form of the raise, ' +
  'covering no story, then waited on with the plan form of the wait.';
const FINAL = `With no plan branch and every story merged, the final status update opens ${MERGED}.`;
const READ =
  'Where this section or "Run a project" reads a status off the collector, read the opening of the plan\'s latest ' +
  'status update of these two instead, and none of them as not started.';

test('U6a: a plan has no status to set, said in one paragraph before the status update', { skip: "red-test-AC-4: The plan's end has no paragraph for a project served by its plan" }, () => {
  const list = blocks(planEnd());
  assert.ok(at(list, PLAN_PARA) < at(list, '**Before the status update**'), 'not before "Before the status update"');
  says(planPara(), NO_ISSUE);
  // The paragraph whole, so that no sentence is added that takes one of them back.
  assert.equal(plain(planPara()), [NO_ISSUE, UPDATE, ASK, FINAL, READ].join(' '));
});

test('U6b: the status update opens "# Plan status: in review"', { skip: "red-test-AC-1: The plan's end has no paragraph for a project served by its plan" }, () => {
  says(planPara(), UPDATE);
});

test('U6c: the status update is not posted twice', { skip: "red-test-AC-1: The plan's end has no paragraph for a project served by its plan" }, () => {
  says(planPara(), UPDATE);
  assert.match(plain(planPara()), /posted unless the plan's latest status update already opens so\b/);
  assert.match(plain(planPara()), /already opens so and names the same pull requests and follow-ups\./);
});

test('U6d: the ask for the pull request is read before it is raised', { skip: "red-test-AC-1: The plan's end has no paragraph for a project served by its plan" }, () => {
  says(planPara(), ASK);
});

test('U6e: it is asked with the plan form of the raise, covering no story', { skip: "red-test-AC-1: The plan's end has no paragraph for a project served by its plan" }, () => {
  says(planPara(), ASK);
});

test('U6f: it is waited on with the plan form of the wait', { skip: "red-test-AC-1: The plan's end has no paragraph for a project served by its plan" }, () => {
  says(planPara(), ASK);
});

test('U6g: with no plan branch the final update says merged into main', { skip: "red-test-AC-1: The plan's end has no paragraph for a project served by its plan" }, () => {
  says(planPara(), FINAL);
});

test('U6h: where the plan stands is read off its latest status update, none as not started', { skip: "red-test-AC-1: The plan's end has no paragraph for a project served by its plan" }, () => {
  says(planPara(), READ);
});

// ---------------------------------------------------------------------------------------------------------------
// RUN: the merge and "Done when".

const merge = () => section(run, '## When the plan merges into `main`');

test('U7: at the merge the final status update goes on the plan and no issue is moved', { skip: 'red-test-AC-4: step 3 of the merge names no final update on the plan' }, () => {
  const step = between(merge(), '3. **Only then close the Plan record:**', 'The person may close the Plan record');
  const parts = step.split(/^[ \t]*```.*$/m);
  assert.equal(parts.length, 3, 'step 3 does not hold one code block');
  says(
    parts[2],
    'In a project served by its plan the final status update is `leeway plan post <KEY> <project> --as ' +
      `<alias>/agent --tag status --stdin body <status.md\`, its body opening ${MERGED}, and no issue is moved.`,
  );
});

test('U8: Done when names the two status updates and no Plan record issue', { skip: "red-test-AC-4: Done when, At the plan's end, says nothing of the plan" }, () => {
  const done = block(section(run, '## Done when'), "**At the plan's end:**");
  assert.equal(
    sentences(done).at(-1),
    "In a project served by its plan the same two points are the plan's status updates opening `# Plan status: " +
      `in review\` and ${MERGED}, and no issue titled \`Plan record\` exists in the project.`,
  );
});

// Holds today: run never writes the body.
const isRun = () => {
  assert.match(run, /^---\nname: run\n/);
  merge();
};

test('U9: run holds no command that writes the body of a plan', () => {
  isRun();
  assert.doesNotMatch(norm(run), /plan edit/);
});

// ---------------------------------------------------------------------------------------------------------------
// PROCESS: the three lines.

test('U10: Records puts a nit on the plan where the project has no Plan record', { skip: 'red-test-AC-1: the Records row "nits / friction" names the collector only' }, () => {
  assert.deepEqual(row(section(processDoc, '## Records'), 'nits / friction'), [
    'nits / friction',
    "comments on the project's nit collector, or nit updates on the project's plan where it has no Plan record " +
      '("A project\'s plan, or its Plan record") / one issue of type chore per item in the product\'s friction ' +
      'project (`friction-project:` in `.sdlc/leeway.md`)',
  ]);
});

test('U11: a nit is a line on the collector or on the plan, and never an issue', { skip: 'red-test-AC-4: "Anything else" names the collector only' }, () => {
  assert.deepEqual(row(section(processDoc, '## Where a finding goes'), 'Anything else'), [
    'Anything else',
    "**One line, as a comment on the nit collector, or as a nit update on the project's plan where the project has " +
      'no Plan record.** No issue',
  ]);
});

test('U12: Definition of done says what stands for the two states of a plan', { skip: 'red-test-AC-1: Definition of done has no sentence for a project served by its plan' }, () => {
  const all = sentences(section(processDoc, '## Definition of done'));
  const before = all.findIndex((s) => s.endsWith('and `in_review` until then (`run`, "The plan\'s end").'));
  assert.ok(before >= 0, 'the last sentence on the plan is not there');
  assert.equal(
    all[before + 1],
    'A project served by its plan has no issue to move: the two states are the status updates opening `# Plan ' +
      `status: in review\` and ${MERGED}, posted at the same two points.`,
  );
});

// Holds today: the count plan-ends-at-main.test.mjs holds.
test('U13: two lines of run set done something that is not a story or a task', () => {
  isRun();
  const closes = run
    .split('\n')
    .filter((line) => line.includes('--status done') && !/<(ref|story)>( --as \S+)? --status done/.test(line));
  assert.equal(closes.length, 2);
});

// ---------------------------------------------------------------------------------------------------------------
// PI: carried over from the review of LWY-440.2.

const step52 = () => between(section(planning, '## 5. Create the hierarchy'), '\n2. **', '\n3. **The stories**');

test('U14: a row added for a project with a Plan record is staged', { skip: 'red-test-AC-2: step 5.2 does not say that the added row is staged' }, () => {
  const step = step52();
  const branch = step.slice(step.indexOf('**Served by its Plan record:**'));
  assert.ok(branch.startsWith('**Served by its Plan record:**'), 'step 5.2 has no branch "Served by its Plan record"');
  const all = sentences(branch);
  const adoption = all.indexOf(
    'Adopting a project that already has a Plan record (a row there, or the interview made it): use that ' +
      'collector, and create nothing, adding a missing row and a missing `Plan record: <ref>` line; when its ' +
      "`issue.summary` is empty, fill one in the same way as an adopted story's (step 3).",
  );
  assert.ok(adoption >= 0, 'the adoption sentence changed');
  assert.equal(
    all[adoption + 1],
    "A row it adds to `.sdlc/leeway.md` holds an id and a ref and nothing else: stage it for the orchestrator's commit.",
  );
});

// Holds today.
test('U15: planning says that run never writes the body', () => {
  says(between(step52(), '**Served by its plan**', '**Served by its Plan record:**'), '`run` never writes the body.');
});

// Holds today.
test('U16: several stories in several projects are decided per project', () => {
  const item3 = between(planning, "3. **The process, and the story's type.**", '4. **Start where shaping ends.**');
  says(block(item3, RECORD_PARA), 'Several stories in several projects are decided per project.');
});
