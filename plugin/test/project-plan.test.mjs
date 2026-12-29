// LWY-440.2: a project with no Plan record issue is planned on the project's own plan. PROCESS.md says which way a
// project is served and what each use of the Plan record becomes; plan-implementation (PI), the divergence reviewer
// (DR) and sdlc-install follow it. P1 to P48 are the pins of
// docs/archive/lwy-440-the-plugin-uses-the-project-s-plan-in-pl.md, "The pins"; a letter splits one into its
// conditions. P38, P45 and P48 guard what already holds: they are not red tests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (...path) => readFileSync(join(plugin, ...path), 'utf8').replace(/\r\n/g, '\n');
const processDoc = load('PROCESS.md');
const skill = load('skills', 'plan-implementation', 'SKILL.md');
const reviewer = load('agents', 'sdlc-divergence-reviewer.md');
const scaffold = load('skills', 'sdlc-install', 'scaffold', 'leeway.md.tmpl');
const install = load('skills', 'sdlc-install', 'SKILL.md');

// One line, straight apostrophes: a phrase wrapped across lines still matches.
const norm = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim();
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
// The lines from the one opening with `start` up to the one opening with `end`; both must be there.
function between(text, start, end) {
  const lines = text.split('\n');
  const from = lines.findIndex((line) => line.startsWith(start));
  assert.ok(from >= 0, `no line opening: ${start}`);
  const to = lines.findIndex((line, i) => i > from && line.startsWith(end));
  assert.ok(to >= 0, `no line opening "${end}" after "${start}"`);
  return lines.slice(from, to).join('\n');
}
function block(text, head) {
  const found = blocks(text).find((b) => b.startsWith(head));
  assert.ok(found !== undefined, `no paragraph or item opening: ${head}`);
  return found;
}
function holds(text, ...phrases) {
  for (const phrase of phrases) assert.ok(plain(text).includes(plain(phrase)), `does not say: ${phrase}`);
}
// The whole sentence, so that a word put into it or before it fails the pin.
function says(text, sentence) {
  assert.ok(sentences(text).includes(sentence), `no sentence: ${sentence}`);
}
function sentenceWith(text, phrase) {
  const found = sentences(text).find((s) => s.includes(phrase));
  assert.ok(found !== undefined, `no sentence holding: ${phrase}`);
  return found;
}

// ---------------------------------------------------------------------------------------------------------------
// PROCESS: the section and its rule.

const HEADING = "## A project's plan, or its Plan record";
const rule = () => section(processDoc, HEADING);
const opens = (head) => block(rule(), head);
const lead = () => opens('Every project has one place');
const which = () => opens('**Which way is read');
const byRecord = () => opens('- **By its Plan record**');
const byPlan = () => opens('- **By its plan**');
const after = () => opens('The way holds');
const server = () => opens('**A project served by its plan needs a server that has one.**');
const refused = () => opens('**A refused plan write');
const nevers = () => opens('**Three things the plugin never does on a plan:**');

const PLACES =
  "A ref is named for it in one of three places: the last line of the project's description " +
  "(`Plan record: <ref>`), the project's row in the *Nit collectors* table of `.sdlc/leeway.md`, or an issue " +
  "titled `Plan record` in the project's `issue list`.";
const COUNTS = 'The ref counts only when `issue get <ref>` answers an issue whose `project.id` is this project.';
const BY_PLAN =
  'By its plan, only when none of the three names a ref that counts: a project this session creates, a project ' +
  'nobody gave a Plan record, and a project whose every named ref answers `not_found` or names an issue of ' +
  'another project.';
const NOTHING_MADE =
  'No issue titled `Plan record` is created for it, no `Plan record:` line is written, and no row is added to the ' +
  'table.';
const NEVERS =
  'Three things the plugin never does on a plan: post an update tagged `question` without its escalation, drop or ' +
  "reword a line of the body that is not the planner's own, and write to the plan of a project that has a Plan " +
  'record.';

test('P1: the section stands once, between the escalations and the Records', { skip: 'red-test-TC-1: PROCESS.md has no section on the plan of a project' }, () => {
  const headings = processDoc.split('\n').filter((line) => line.startsWith('## '));
  const at = headings.indexOf(HEADING);
  assert.ok(at >= 0, `heading not found: ${HEADING}`);
  assert.equal(headings.filter((h) => h === HEADING).length, 1);
  assert.equal(headings[at - 1], '## Questions to the human are escalations');
  assert.equal(headings[at + 1], '## Records');
});

test('P2: a project is served one way only', { skip: 'red-test-AC-4: the section is absent' }, () => {
  says(lead(), 'A project planned before 0.3.3 has an issue titled `Plan record` instead, and keeps it.');
  says(lead(), 'A project is served one way only.');
});

test('P3: which way is read from Leeway, before the first write', { skip: 'red-test-TC-1: the section is absent' }, () => {
  says(which(), 'Which way is read from Leeway at the start of every invocation, before its first write.');
});

test('P4a: a ref is named by the last line of the description', { skip: 'red-test-TC-1: the section is absent' }, () => {
  says(byRecord(), PLACES);
});

test('P4b: a ref is named by the row of the Nit collectors table', { skip: 'red-test-TC-1: the section is absent' }, () => {
  says(byRecord(), PLACES);
});

test('P4c: a ref is named by an issue titled Plan record', { skip: 'red-test-TC-1: the section is absent' }, () => {
  says(byRecord(), PLACES);
});

test('P5a: a ref counts only when issue get answers an issue', { skip: 'red-test-TC-1: the section is absent' }, () => {
  says(byRecord(), COUNTS);
});

test('P5b: that issue is of this project', { skip: 'red-test-TC-1: the section is absent' }, () => {
  says(byRecord(), COUNTS);
});

test('P5c: one ref that counts is enough, a stale row beside it included', { skip: 'red-test-AC-2: the section is absent' }, () => {
  says(
    byRecord(),
    'One ref that counts is enough, whatever the other two places say: a stale row beside a good description ' +
      'line is still a project with a Plan record.',
  );
});

test('P5d: of two refs that differ, the description wins, then the table', { skip: 'red-test-AC-2: the section is absent' }, () => {
  says(byRecord(), "Where two refs count and differ, the description's wins, then the table's, then the titled issue's.");
});

test('P6: no plan command runs for a project with a Plan record', { skip: 'red-test-AC-2: the section is absent' }, () => {
  says(
    byRecord(),
    'Everything the skills say about the Plan record then holds as written, the collector is that ref, and no ' +
      'plan command is run for the project.',
  );
});

test('P7a: a project this session creates is served by its plan', { skip: 'red-test-AC-1: the section is absent' }, () => {
  says(byPlan(), BY_PLAN);
});

test('P7b: a project nobody gave a Plan record is served by its plan', { skip: 'red-test-AC-1: the section is absent' }, () => {
  says(byPlan(), BY_PLAN);
});

test('P7c: by its plan only when none of the three refs counts', { skip: 'red-test-TC-1: the section is absent' }, () => {
  says(byPlan(), BY_PLAN);
});

test('P8a: no Plan record issue is created for a project served by its plan', { skip: 'red-test-AC-4: the section is absent' }, () => {
  says(byPlan(), NOTHING_MADE);
});

test('P8b: no Plan record line is written', { skip: 'red-test-AC-4: the section is absent' }, () => {
  says(byPlan(), NOTHING_MADE);
});

test('P8c: no row is added to the table', { skip: 'red-test-AC-4: the section is absent' }, () => {
  says(byPlan(), NOTHING_MADE);
});

test('P9: the way holds for every write', { skip: 'red-test-TC-1: the section is absent' }, () => {
  says(after(), 'The way holds for every write of the invocation.');
});

test('P10: a stale row is left and said once', { skip: 'red-test-TC-1: the section is absent' }, () => {
  says(
    after(),
    'A row that names a ref which is no longer an issue is left as it is and said once in the session: Leeway ' +
      "turned that Plan record into the project's plan, and the row can be deleted.",
  );
});

test('P10b: an old Plan record ref is read as the plan address', { skip: 'red-test-TC-1: the section is absent' }, () => {
  says(
    after(),
    "Leeway kept that record's comments and escalations with their numbers, so an old Plan record ref in a " +
      'heading or a `Held on` (`# Seam findings of <old ref> c<N>`, `Held on <old ref> eN`) means the plan\'s ' +
      'address with the same `c<N>` or `eN`, and is read so.',
  );
});

test('P11a: the server is checked before the first write', { skip: 'red-test-TC-2: the section is absent' }, () => {
  says(server(), 'A project served by its plan needs a server that has one.');
  says(server(), 'Before the first write, run `<cli> --server <server> plan ask --help`.');
});

test('P11b: exit 0 goes on', { skip: 'red-test-TC-2: the section is absent' }, () => {
  says(server(), 'Exit 0: go on.');
});

test('P11c: an unknown command writes nothing and stops', { skip: 'red-test-AC-3: the section is absent' }, () => {
  const stop = sentenceWith(server(), '`unknown command`');
  assert.ok(
    stop.startsWith('A non-zero exit whose error holds `unknown command`: write nothing, stop, and say '),
    'the sentence on the old server opens otherwise',
  );
});

test('P11d: the stop sentence, word for word', { skip: 'red-test-AC-3: the section is absent' }, () => {
  holds(
    server(),
    'This Leeway server (`<server>`) has no project plan, and this project has no Plan record issue. Update the ' +
      'server, then run this again. Nothing was created.',
  );
});

test('P11e: any other failure is not an old server', { skip: 'red-test-TC-2: the section is absent' }, () => {
  says(server(), 'Any other failure is a failed Leeway call, not an old server.');
});

test('P11f: a project served by its Plan record is not checked', { skip: 'red-test-AC-3: the section is absent' }, () => {
  says(server(), 'A project served by its Plan record is not checked: it works on any server.');
});

// ---------------------------------------------------------------------------------------------------------------
// PROCESS: the table.

const cells = (line) => norm(line).replace(/^\| ?| ?\|$/g, '').split(' | ');
const table = () => {
  const rows = rule().split('\n').filter((line) => line.trim().startsWith('|') && !/^\s*\|\s*-/.test(line)).map(cells);
  assert.ok(rows.length > 1, 'the section has no table');
  return rows;
};
// The one row whose first cell opens with `head`, as its two cells.
const row = (head) => {
  const found = table().slice(1).filter(([use]) => use.startsWith(head));
  assert.equal(found.length, 1, `rows opening: ${head}`);
  return found[0];
};

const QUESTION = 'a question several stories share';
const HELD = 'a shared question that is held';
const ONE = 'read one escalation of the Plan record';
const REPORT = 'a report over the 20,000-character cap';

// The rows of the design's table, word for word, each under the opening of its first cell.
const ROWS = {
  'create the issue': [
    "create the issue, write `Plan record: <ref>` into the project's description, append the table row",
    "write the plan's body, and bring it up to date at every planning: `plan edit <KEY> <projectId> --as " +
      '<alias>/planner --stdin body`, built from the body `project get` reads now, the planner\'s own lines ' +
      'replaced and every other line kept (`plan-implementation`, step 5.2)',
  ],
  'a status line': [
    'a status line, a status update, the `# Planning order` comment: `comment add <record> --stdin body`',
    '`plan post <KEY> <projectId> --tag status --stdin body`, the same opening',
  ],
  'a nit:': [
    'a nit: one line as a comment on the collector',
    '`plan post <KEY> <projectId> --tag nit --stdin body`',
  ],
  'a review of the whole plan': [
    'a review of the whole plan posted on the Plan record (`# Shared contract review:`, `# Seam review:`), ' +
      '`--as <alias>/reviewer`',
    '`plan post <KEY> <projectId> --tag status --as <alias>/reviewer --stdin body`, the same opening',
  ],
  [REPORT]: [
    'a report over the 20,000-character cap goes across the comment and a reply',
    'it goes across updates, posted in order. Every part but the last ends with the line `Continues in the next ' +
      'update.`, and every part after the first opens `# Continued from c<N>`, `c<N>` being the first part. A ' +
      'first part with that last line and no later update naming it is a report that was not posted whole: the ' +
      'review is still due',
  ],
  [QUESTION]: [
    'a question several stories share: a comment on the Plan record, then an escalation with `"comment"` set to ' +
      'its `cN`',
    'one call, `<raise> --server <server> --as <alias>/<role> --plan <projectId> <KEY> <fields file> -- <cli>`. ' +
      'The file also holds `"body"`, the text the comment would have had, opening as it would have, and ' +
      '`"covers"`, the refs of the stories it binds, and it holds no `"comment"`. The update and its escalation ' +
      'are written together or not at all',
  ],
  [HELD]: [
    'a shared question that is held: a comment on the Plan record holding `Held on <ref> eN`, with no ' +
      'escalation, raised later "on that comment"',
    'a status update with the same opening and the same `Held on <ref> eN` lines: `plan post <KEY> <projectId> ' +
      '--tag status --stdin body`. Once every escalation it holds on is answered and it is still undecided, it ' +
      'is raised by the one call above, its `"body"` the same text with `Held on` replaced by the line `Raised ' +
      'from c<N>`, `c<N>` being the held update. A held update with no later question naming it so is still held',
  ],
  'read it:': [
    'read it: `issue get <record> --json`, `comments` and `escalations[]`',
    '`project get <KEY> <projectId> --json`: `plan.updates[]`, newest first, and `plan.questions[]`',
  ],
  [ONE]: [
    "read one escalation of the Plan record with `issue get <ref> --json` (the wait's exit 5 and the role to " +
      'answer as, the re-read after an answer, "On resume")',
    '`project get <KEY> <projectId> --json`, `plan.questions[]`: the entry whose `ref` is the address and whose ' +
      '`number` is N, its `by.actor.role` included. A question asked about it is answered with `clarification ' +
      'answer <address> eN qN`',
  ],
  '"the latest comment on the Plan record opening X"': [
    '"the latest comment on the Plan record opening X"',
    'the first entry of `plan.updates` whose `body` opens X',
  ],
  '"after", by `createdAt`': ['"after", by `createdAt`', 'by `at`'],
  'wait on an escalation of the Plan record': [
    'wait on an escalation of the Plan record: `wait-answer \u2026 <record> <eN>`',
    '`wait-answer \u2026 --plan <projectId> <address> <eN>`, the address and `eN` as the raise printed them ' +
      '(`escalation.ref`, `escalation.escalation`)',
  ],
  '`<record ref>` in a heading': [
    '`<record ref>` in a heading or a `Held on <ref> eN`',
    "the plan's address: `# Seam findings of LWY-L1 c12`, `Held on LWY-L1 e2`",
  ],
  "the collector's status": [
    "the collector's status: `in_review` at the plan's end, `done` once the plan has merged into `main`",
    "no status is set. The plan's end posts a status update opening `# Plan status: in review`, and the merge " +
      'one opening `# Plan status: merged into main`; the latest of the two says where the plan stands',
  ],
  '"the Plan record aside"': [
    '"the Plan record aside", "never run the Plan record", "the Plan record is not a story"',
    'nothing to set aside: the plan is not an issue and is in no list',
  ],
};
// The whole row, both cells, so that no condition of it is dropped, reversed or widened.
const isRow = (head) => assert.deepEqual(row(head), ROWS[head]);

test('P12: the table has its header and fifteen rows', { skip: 'red-test-TC-1: the section has no table' }, () => {
  const [header, ...body] = table();
  assert.deepEqual(header, ['For a project with a Plan record', 'For a project served by its plan']);
  assert.equal(body.length, 15);
  says(rule(), 'Where a skill names the Plan record, a project served by its plan does this instead.');
  says(rule(), "The plan's address is `<KEY>-<project key>`: `plan.address`, and the `ref` of each of its questions.");
});

test('P13: creating the issue becomes writing the body at every planning', { skip: 'red-test-TC-7: the section has no table' }, () => {
  isRow('create the issue');
});

test('P14: a status line and the planning order become status updates', { skip: 'red-test-AC-1: the section has no table' }, () => {
  isRow('a status line');
});

test('P15: a nit becomes a nit update', { skip: 'red-test-AC-1: the section has no table' }, () => {
  isRow('a nit:');
});

test('P16: a review of the whole plan becomes a status update as the reviewer', { skip: 'red-test-AC-1: the section has no table' }, () => {
  isRow('a review of the whole plan');
});

test('P17a: every part but the last says the report goes on', { skip: 'red-test-AC-1: the section has no table' }, () => {
  isRow(REPORT);
});

test('P17b: every part after the first names the first', { skip: 'red-test-AC-1: the section has no table' }, () => {
  isRow(REPORT);
});

test('P17c: a first part with no continuation is not a posted report', { skip: 'red-test-AC-1: the section has no table' }, () => {
  isRow(REPORT);
});

test('P18a: a shared question is raised by one call on the plan', { skip: 'red-test-TC-4: the section has no table' }, () => {
  isRow(QUESTION);
});

test('P18b: the body of the question opens as the comment would', { skip: 'red-test-AC-1: the section has no table' }, () => {
  isRow(QUESTION);
});

test('P18c: the question covers the stories it binds', { skip: 'red-test-AC-1: the section has no table' }, () => {
  isRow(QUESTION);
});

test('P18d: the file of a question on a plan holds no comment', { skip: 'red-test-TC-4: the section has no table' }, () => {
  isRow(QUESTION);
});

test('P18e: the update and the escalation are written together', { skip: 'red-test-TC-4: the section has no table' }, () => {
  isRow(QUESTION);
});

test('P18f: a held shared question is a status update', { skip: 'red-test-AC-1: the section has no table' }, () => {
  isRow(HELD);
});

test('P18g: a held question is raised once all it holds on is answered', { skip: 'red-test-AC-1: the section has no table' }, () => {
  isRow(HELD);
});

test('P18h: a held update no question names is still held', { skip: 'red-test-AC-1: the section has no table' }, () => {
  isRow(HELD);
});

test('P19: the record is read as the updates and questions of the plan', { skip: 'red-test-AC-1: the section has no table' }, () => {
  isRow('read it:');
});

test('P19b: one escalation is read from the questions of the plan', { skip: 'red-test-AC-1: the section has no table' }, () => {
  isRow(ONE);
});

test('P19c: a question asked about it is answered at the address', { skip: 'red-test-AC-1: the section has no table' }, () => {
  isRow(ONE);
});

test('P20: the latest comment opening X is the first update opening X', { skip: 'red-test-AC-1: the section has no table' }, () => {
  isRow('"the latest comment on the Plan record opening X"');
});

test('P21: after is told by at', { skip: 'red-test-AC-1: the section has no table' }, () => {
  isRow('"after", by `createdAt`');
});

test('P22: the wait takes the plan form', { skip: 'red-test-TC-4: the section has no table' }, () => {
  isRow('wait on an escalation of the Plan record');
});

test('P23: the record ref is the plan address', { skip: 'red-test-AC-1: the section has no table' }, () => {
  isRow('`<record ref>` in a heading');
});

test('P24: a plan has no status to set', { skip: 'red-test-AC-1: the section has no table' }, () => {
  isRow("the collector's status");
});

test('P25: the plan is not an issue to set aside', { skip: 'red-test-AC-1: the section has no table' }, () => {
  isRow('"the Plan record aside"');
});

test('P26a: a refused plan write is written nowhere else', { skip: 'red-test-TC-5: the section is absent' }, () => {
  says(refused(), 'A refused plan write is never written somewhere else.');
  says(
    refused(),
    '`comment_limit` (500 updates), `escalation_limit` (50 questions), `project_archived` or any other refusal is ' +
      'a failed Leeway call: say the code and handle it as the skill handles any failed write.',
  );
});

test('P26b: never a comment on an issue and never a new Plan record', { skip: 'red-test-TC-5: the section is absent' }, () => {
  says(refused(), 'Never fall back to a comment on an issue, and never create a Plan record for it.');
});

test('P27a: never a question update without its escalation', { skip: 'red-test-TC-4: the section is absent' }, () => {
  says(nevers(), NEVERS);
});

test('P27b: never a line of a person dropped or reworded', { skip: 'red-test-TC-7: the section is absent' }, () => {
  says(nevers(), NEVERS);
});

test('P27c: never the plan of a project that has a Plan record', { skip: 'red-test-AC-4: the section is absent' }, () => {
  says(nevers(), NEVERS);
});

// ---------------------------------------------------------------------------------------------------------------
// PI: step 0 and the interview.

const item1 = () => between(skill, '1. **The binding.**', '2. **Who writes.**');
const item3 = () => between(skill, "3. **The process, and the story's type.**", '4. **Start where shaping ends.**');
const entry = () => block(item3(), "**The project's plan, or its Plan record.**");
const interview = () => section(skill, '## The developer interview');
const newStory = () => block(interview(), '**A story that does not exist yet is created first');
const oneIssue = () => block(interview(), '**Each question lives on one issue');

test('P28: step 0 item 3 decides the way, before item 4, and cites PROCESS', { skip: 'red-test-TC-2: step 0 says nothing of the plan of a project' }, () => {
  assert.match(entry(), /PROCESS(?:\.md)?`?, "A project's plan, or its Plan record"/);
});

test('P29: the server check runs before anything is written', { skip: 'red-test-TC-2: step 0 has no server check' }, () => {
  assert.match(plain(entry()), /for a project served by its plan,? run the server check there before anything is written/i);
});

test('P30: a story in no project goes into one served by its plan', { skip: 'red-test-AC-1: step 0 says nothing of the plan of a project' }, () => {
  says(entry(), 'A story in no project yet goes into a project this skill creates, which is served by its plan.');
});

test('P30b: a new story is checked for before its project is created', { skip: 'red-test-TC-2: the path of a new story has no server check' }, () => {
  const all = sentences(newStory());
  const check = all.findIndex((s) => s.startsWith('Before that, ') && s.includes('run the server check'));
  assert.ok(check >= 0, 'no sentence opening "Before that," that runs the server check');
  const step = all.findIndex((s) => s.startsWith('Then step 5.1'));
  assert.ok(step >= 0, 'no sentence opening "Then step 5.1"');
  assert.ok(check < step, 'the check does not stand before "Then step 5.1"');
  assert.equal(
    all[check],
    "Before that, where the story's project is one this skill creates or one with no Plan record, run the server " +
      'check (`PROCESS.md`, "A project\'s plan, or its Plan record"): on a server with no project plan nothing is ' +
      'created.',
  );
});

test('P31: where the skill names the Plan record, the table stands in', { skip: 'red-test-TC-1: step 0 says nothing of the plan of a project' }, () => {
  holds(entry(), "wherever this skill names the Plan record, a project served by its plan does what that section's table gives in its place");
});

test('P31b: an escalation at a plan address is read as the table says', { skip: 'red-test-AC-1: step 0 says nothing of the plan of a project' }, () => {
  holds(entry(), "wherever it reads an escalation with `issue get <ref>` and the ref is a plan's address, it reads as that table says");
});

test('P32: the table holds a row only for a project with a Plan record', { skip: 'red-test-AC-4: step 0 item 1 does not say which projects have a row' }, () => {
  holds(item1(), '*Nit collectors* table (a row only for a project that has a Plan record)');
});

test('P33: a question that binds several stories goes on the plan', { skip: 'red-test-AC-1: the interview puts a shared question only on the Plan record' }, () => {
  says(
    oneIssue(),
    'In a project served by its plan it goes on the plan, in one call (`PROCESS.md`, "A project\'s plan, or its ' +
      'Plan record"): its `"body"` opens as the comment would and its `"covers"` are the same stories, all of this ' +
      'project.',
  );
});

// ---------------------------------------------------------------------------------------------------------------
// PI: step 5.

const step5 = () => section(skill, '## 5. Create the hierarchy');
const intro = () => between(step5(), '## 5.', '1. **The project: adopt');
const step51 = () => between(step5(), '1. **The project: adopt', '2. **');
const LEAD = "2. **The project's plan, or its Plan record, now, once:**";
const step52 = () => between(step5(), LEAD, '3. **The stories**');
// Step 5.2 under whatever lead it has, for what must stay.
const second = () => between(step5(), '2. **', '3. **The stories**');
// The list item of step 5.2 on one of the planner's sections.
const owned = (name) => block(step52(), `- \`## ${name}\`:`);

test('P34: step 5 and step 5.1 name the plan beside the Plan record', { skip: 'red-test-AC-1: step 5 knows only the Plan record' }, () => {
  holds(intro(), "plus the project's plan, or, for a project that has one, its **Plan record** issue (the nit collector)");
  holds(step51(), 'its status updates are comments on the Plan record, or status updates on its plan');
  assert.ok(!plain(intro()).includes('plus the Plan record issue'), 'the intro still gives every project a Plan record');
});

test('P34b: the description of a project served by its plan has no status line', { skip: 'red-test-AC-4: step 5.1 puts the first status line in every description' }, () => {
  const sentence = "For a project served by its plan the description carries no status line: the first one is the plan's first status update (step 5.2).";
  says(step51(), sentence);
  const all = sentences(step51());
  const first = all.findIndex((s) => s.endsWith('and carries the first status line.'));
  assert.ok(first >= 0 && all.indexOf(sentence) > first, 'not after "and carries the first status line."');
});

test('P35: step 5.2 is led by the plan or the Plan record', { skip: 'red-test-AC-1: step 5.2 is led by the Plan record alone' }, () => {
  assert.ok(step5().split('\n').some((line) => line.startsWith(LEAD)), `no line opening: ${LEAD}`);
  // The two branches, by the words that name them.
  holds(step52(), 'erved by its plan', 'erved by its Plan record');
  assert.ok(!step5().includes('2. **The Plan record, now, once'), 'the old lead of step 5.2 remains');
});

test('P36a: the body is written every time the step is reached and at step 8', { skip: 'red-test-TC-7: step 5.2 writes no body' }, () => {
  says(
    step52(),
    "Write the plan's body, or bring it up to date, every time this step is reached, and once more at step 8 " +
      'before any story moves, whoever wrote it last.',
  );
  says(step52(), 'Read `project get` now: `plan.body`, or nothing while `plan` is `null`.');
});

test('P36b: an empty body starts with a heading and a paragraph written once', { skip: 'red-test-TC-7: step 5.2 writes no body' }, () => {
  says(
    step52(),
    'A body that is empty or missing starts with `# Plan: <project name>` and one paragraph: what the plan ' +
      'delivers, and that its status lines, nits and shared questions are the updates below.',
  );
  says(step52(), "That heading and paragraph are written once: after that they are a person's text like any other.");
});

test('P36c: the first status line is posted once', { skip: 'red-test-AC-1: step 5.2 posts no status update on a plan' }, () => {
  const first = 'post the first status line with `plan post --tag status`, unless the plan has a status update already.';
  assert.ok(sentenceWith(step52(), 'post the first status line').endsWith(first), `no sentence ending: ${first}`);
});

test('P36d: no issue, no description line and no table edit', { skip: 'red-test-AC-4: step 5.2 has no path that creates nothing for a new project' }, () => {
  says(step52(), 'No issue is created, the description gets no `Plan record:` line, and `.sdlc/leeway.md` is not edited.');
});

test('P36e: the planner owns four sections by their headings', { skip: 'red-test-TC-7: step 5.2 names no section of the body' }, () => {
  says(step52(), 'The planner owns four sections, by their headings: `## Stories`, `## Build order`, `## Design docs` and `## Plan branch`.');
});

test('P36f: a section ends at the next heading', { skip: 'red-test-TC-7: step 5.2 names no section of the body' }, () => {
  says(step52(), 'A section runs from its heading to the next line that opens `# ` or `## `, or to the end of the body.');
});

test('P36g: a second heading of the same name is a person\'s', { skip: 'red-test-TC-7: step 5.2 names no section of the body' }, () => {
  says(step52(), "Where a heading stands twice, the first is the planner's and the others are a person's.");
});

test('P36h: the planner lines are told by four openings', { skip: 'red-test-TC-7: step 5.2 names no line of the planner' }, () => {
  says(
    step52(),
    "In those sections the planner's lines are the ones that open `- <KEY>-<number>`, `- Shared contract:`, " +
      '`- No story waits on another.` or `- Branch:`.',
  );
  says(step52(), "Every other line of the body is a person's.");
});

test('P36i: the line form of each section', { skip: 'red-test-TC-7: step 5.2 gives no line form' }, () => {
  says(
    owned('Stories'),
    '`## Stories`: `- <ref> <title>: <what it delivers, in one line>`, one per story of the project that is ' +
      'planned or being planned, a `cancelled` one left out.',
  );
  says(
    owned('Build order'),
    '`## Build order`: `- <B> waits on <A>`, one per pair of stories of the project where B, or a task of B, is ' +
      'blocked by A or by a task of A, as Leeway holds it, or the one line `- No story waits on another.`',
  );
  says(
    owned('Design docs'),
    '`## Design docs`: `- <ref>: <path>`, or `- <ref>: not written yet`, one per story, then `- Shared contract: ' +
      '<path>` or `- Shared contract: none`.',
  );
  says(owned('Plan branch'), '`## Plan branch`: `- Branch: <name> in <owner/repo>`, one per repository, or `- Branch: none`.');
});

const BUILD =
  "In each of the four sections, put today's lines in place of the planner's lines, and keep every other line of " +
  'the section, in its order, after them.';

test('P36j: the planner lines are replaced by those of today', { skip: 'red-test-TC-7: step 5.2 builds no body' }, () => {
  says(step52(), BUILD);
});

test('P36k: every other line of a section is kept after them', { skip: 'red-test-TC-7: step 5.2 builds no body' }, () => {
  says(step52(), BUILD);
});

test('P36l: everything outside the four sections is kept', { skip: 'red-test-TC-7: step 5.2 builds no body' }, () => {
  says(step52(), 'Keep everything outside the four sections as it is, character for character.');
});

test('P36m: a missing section is added at the end', { skip: 'red-test-TC-7: step 5.2 builds no body' }, () => {
  says(step52(), 'A section the body lacks is added at its end, in the order above.');
});

test('P36n: the text of a person is never dropped or reworded', { skip: 'red-test-TC-7: step 5.2 builds no body' }, () => {
  says(step52(), "A person's text is never dropped or reworded.");
});

test('P36o: a change inside a planner line is written over', { skip: 'red-test-TC-7: step 5.2 builds no body' }, () => {
  says(
    step52(),
    "A person's change inside one of the planner's lines is not kept: that line says what Leeway and the repo " +
      'hold, and it is written again from them.',
  );
});

test('P36p: the session says each line changed or removed', { skip: 'red-test-TC-7: step 5.2 builds no body' }, () => {
  says(step52(), "Say in the session each of the planner's lines the write changed or removed, the old line and the new.");
});

test('P36q: only a body that differs is written', { skip: 'red-test-TC-7: step 5.2 writes no body' }, () => {
  says(step52(), 'Write only a body that differs from the one read.');
});

test('P36r: nothing comes between the read and the write', { skip: 'red-test-TC-7: step 5.2 writes no body' }, () => {
  says(
    step52(),
    'Write it with `plan edit <KEY> <projectId> --as <alias>/planner --stdin body`, with nothing done between the ' +
      'read and the write.',
  );
});

test('P36s: a read-back that differs is built from and written once more', { skip: 'red-test-TC-7: step 5.2 writes no body' }, () => {
  says(step52(), 'Then read it back.');
  says(step52(), 'A read-back that is not the body sent means someone wrote meanwhile: build again from the read-back and write once more.');
});

test('P36t: there is no third write', { skip: 'red-test-TC-7: step 5.2 writes no body' }, () => {
  says(step52(), 'If the second read-back differs too, say so and go on: the next planning brings it up to date.');
});

test('P36u: nothing of a person is cut to fit', { skip: 'red-test-TC-7: step 5.2 writes no body' }, () => {
  says(step52(), 'A body over 20,000 characters is refused by Leeway.');
  says(step52(), "Nothing of a person's is cut to make it fit: it is a failed write.");
});

test('P36x: both comparisons leave out white space at the ends', { skip: 'red-test-TC-7: step 5.2 compares no body' }, () => {
  says(step52(), 'Leeway trims a body, so both comparisons of this paragraph leave out white space at the start and at the end.');
});

test('P37: PI creates no issue titled Plan record', { skip: 'red-test-TC-3: step 5.2 still holds the create command' }, () => {
  assert.ok(step5().includes('issue create <KEY>'), 'step 5 has no issue create command, so the absence proves nothing');
  assert.ok(!skill.includes('--title "Plan record"'), 'PI still holds --title "Plan record"');
  // What goes with the command: its sentence and the three bullets under "Then:".
  for (const gone of [
    'Create it with the plan',
    'write its ref into the project description',
    'append `| <projectId> | <ref> |` to the *Nit collectors* table',
    "post the plan's first status line: `comment add <ref> --stdin body`",
  ]) assert.ok(!plain(second()).includes(gone), `step 5.2 still says: ${gone}`);
});

// Holds today: the path of a project that has a Plan record stays.
test('P38: the adoption, the description of the record and the choice of type are kept', () => {
  holds(
    second(),
    'Adopting a project that already has a Plan record (a row there, or the interview made it): use that collector, ' +
      'and create nothing, adding a missing row and a missing `Plan record: <ref>` line; when its ' +
      "`issue.summary` is empty, fill one in the same way as an adopted story's (step 3).",
    'Its description says what it is: one comment per nit and per status update, and any interview question that ' +
      'binds several stories, never an edit to its body. It stays `backlog` while the plan runs: it is not work anyone picks up.',
  );
  holds(second(), '`chore` when the process has it and it has no `shape`, `plan` or `gate` step');
  holds(second(), 'else the first type in `process get` with none of the three');
  holds(second(), "else the process's default type");
});

// ---------------------------------------------------------------------------------------------------------------
// PI: step 8 and "Done when".

const step8 = () => section(skill, '## 8. The plan gate');
const gateHead = () => between(step8(), '## 8.', '### Trace it yourself first');
const BODY = "**The plan's body is brought up to date before any story moves.**";
const delegate = () => section(step8(), '### Delegate to the divergence reviewer with ids, not a story');
const planLine = () => {
  const found = blocks(delegate()).find((b) => b.startsWith('- ') && b.includes('`plan: <KEY> <projectId> (<address>)`'));
  assert.ok(found !== undefined, 'no item of "Delegate" passes the plan: line');
  return found;
};

test('P36v: step 8 writes the body again before any story moves', { skip: 'red-test-TC-7: step 8 writes no body' }, () => {
  const list = blocks(gateHead());
  const at = (head) => {
    const i = list.findIndex((b) => b.startsWith(head));
    assert.ok(i >= 0, `no paragraph opening: ${head}`);
    return i;
  };
  assert.ok(at('**No story moves with a departure not settled.**') < at(BODY), 'not after the departures');
  assert.ok(at(BODY) < at('**A type without a plan gate**'), 'not before "A type without a plan gate"');
  says(
    list[at(BODY)],
    'For a project served by its plan, write the body once more as step 5.2 says: by now the stories, their tasks ' +
      'and blocking relations, the design docs and the plan branch exist.',
  );
});

test('P36w: a re-plan writes the body too', { skip: 'red-test-TC-7: step 8 writes no body' }, () => {
  says(block(gateHead(), BODY), 'This holds on a re-plan too, which comes back to this step without passing step 5.');
});

test('P39: the delegation passes the plan line', { skip: 'red-test-AC-1: no delegation says the project has a plan' }, () => {
  says(planLine(), 'For a project served by its plan, the line `plan: <KEY> <projectId> (<address>)`.');
  says(planLine(), 'A delegation without it is of a project with a Plan record.');
});

test('P39b: the plan line is passed in every mode', { skip: 'red-test-AC-1: no delegation says the project has a plan' }, () => {
  says(
    planLine(),
    'It is passed in every delegation to the reviewer, in every mode (`contract`, `design`, `seams`, `full`, ' +
      '`re-review`), also where a section says to pass only what it lists.',
  );
});

test('P40: a reviewer that cannot read Leeway is pasted the updates', { skip: 'red-test-AC-1: only comments of the Plan record are pasted' }, () => {
  const paste = block(delegate(), '- Whether it can read Leeway');
  assert.match(
    plain(paste),
    /the plan's updates opening `# Shared contract review:` are pasted as the Plan record's comments would be/i,
  );
});

test('P41: Done when names the plan beside the Plan record', { skip: 'red-test-AC-1: "Done when" asks for a Plan record of every project' }, () => {
  holds(
    section(skill, '## Done when'),
    'the Plan record with its ref in the project description and a row in `.sdlc/leeway.md`, or, for a project ' +
      "served by its plan, the plan's body written and its first status update posted, with no issue titled " +
      '`Plan record` in the project and no row for it, branch names read back',
  );
});

// ---------------------------------------------------------------------------------------------------------------
// DR.

const receives = () => section(reviewer, '## What you receive, and what you must not');
const noRecord = () => block(receives(), '**A project with no Plan record.**');

test('P42: the reviewer reads the plan by the same openings', { skip: 'red-test-AC-1: DR is not told of the plan of a project' }, () => {
  says(
    noRecord(),
    'When your prompt holds a line `plan: <KEY> <projectId> (<address>)`, the project has no Plan record issue: ' +
      'what the sections below read on the Plan record, you read from `<cli> --server <server> --json project get ' +
      '<KEY> <projectId>`, in `plan.updates[]`, newest first, by the same openings.',
  );
  says(noRecord(), '`<record ref>` is `<address>`.');
});

test('P42b: the reviewer reads an escalation in the questions of the plan', { skip: 'red-test-AC-1: DR is not told of the plan of a project' }, () => {
  says(
    noRecord(),
    'An escalation a section lets you read on the Plan record is in `plan.questions[]` of the same read: the entry ' +
      'whose `ref` is `<address>` and whose `number` is N.',
  );
  says(noRecord(), '`issue get` answers `not_found` to that address.');
});

test('P42c: the plan line is given in every mode', { skip: 'red-test-AC-1: DR is not told of the plan of a project' }, () => {
  says(noRecord(), 'The line is given in every mode.');
});

test('P43: a continued update is not a report of its own', { skip: 'red-test-AC-1: DR knows no continued update' }, () => {
  says(noRecord(), 'An update opening `# Continued from c<N>` is the rest of the report at `c<N>`, not a report of its own.');
});

test('P44: with no plan line nothing changes', { skip: 'red-test-AC-2: DR has no paragraph on the plan line' }, () => {
  says(noRecord(), 'With no such line, nothing changes.');
});

// Holds today: no report opens so that did not before.
test('P45: one template of DR opens with # Plan coverage:', () => {
  const lines = reviewer.split('\n');
  let fenced = false;
  let templates = 0;
  lines.forEach((line, i) => {
    if (!/^\s*```/.test(line)) return;
    fenced = !fenced;
    if (fenced && lines[i + 1]?.trim().startsWith('# Plan coverage:')) templates++;
  });
  assert.equal(templates, 1);
});

// ---------------------------------------------------------------------------------------------------------------
// sdlc-install.

test('P46: the scaffold says which projects have a row', { skip: 'red-test-AC-4: the scaffold gives every project a row' }, () => {
  const collectors = section(scaffold, '## Nit collectors');
  says(collectors, 'One row per project that has a Plan record issue, which is a project planned before leeway-sdlc 0.3.3.');
  says(collectors, "A project planned since has no row: its status, nits and shared questions are on the project's plan in Leeway.");
  says(collectors, 'Empty at install.');
  assert.ok(collectors.split('\n').includes('| Project id | Nit collector |'), 'the header row changed');
  assert.ok(!norm(collectors).includes('appended by `plan-implementation`'), 'the old sentence remains');
});

test('P47: the install skill says which projects have a row', { skip: 'red-test-AC-4: the install skill has plan-implementation append every project' }, () => {
  const item = block(install, '- `.sdlc/leeway.md` from');
  holds(item, 'an empty nit-collector table, which holds a row only for a project that has a Plan record issue.');
  assert.ok(!plain(item).includes('that `plan-implementation` appends to'), 'the old clause remains');
});

// Holds today: the interview keeps its two sentences.
test('P48: a question of one story stays on it, and the record is still made for a shared one', () => {
  says(oneIssue(), 'A question that binds one story goes on that story.');
  says(oneIssue(), 'With neither and such a question to raise, run step 5.1 and step 5.2 now.');
});
