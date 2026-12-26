import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-416.2: plan-implementation (PI) writes a plan's shared contract, has it reviewed and holds the stories to it,
// and PROCESS.md records it. S1 to S40 are the pins of
// docs/archive/lwy-416-a-project-s-shared-contract-is-written-a.md, "The pins"; a letter splits one into its
// conditions; S41 on are the rows added there while this task was built, and places of its sections 1, 2 and 4.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (...path) => readFileSync(join(plugin, ...path), 'utf8').replace(/\r\n/g, '\n');
const skill = load('skills', 'plan-implementation', 'SKILL.md');
const processDoc = load('PROCESS.md');
const reviewer = load('agents', 'sdlc-divergence-reviewer.md');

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
// Whole sentences of one paragraph or list item, its list marker dropped. A closing "**" stays with its sentence.
const sentences = (b) => b.replace(/^(?:- |\d+\. )/, '').split(/(?<=[.!?](?:\*\*)?)\s+/);

// A section that is missing or renamed must fail the pin, never satisfy a negative one.
function present(text, name) {
  assert.ok(text, `${name} is missing`);
  return text;
}
const indexIn = (list, passes, what) => {
  const at = list.findIndex(passes);
  assert.ok(at >= 0, `${what} is missing`);
  return at;
};
const pick = (list, passes, what) => list[indexIn(list, passes, what)];
const block = (text, head) => pick(blocks(text), (b) => b.startsWith(head), `the paragraph opening ${head}`);
function holds(text, phrase, where) {
  assert.ok(norm(text).includes(phrase), `${where} does not say: ${phrase}`);
}
// The whole sentence, so that a word put into it or before it fails the pin.
function says(paragraph, sentence, where) {
  assert.ok(sentences(paragraph).includes(sentence), `${where} has no sentence: ${sentence}`);
}
// The sentence stands in the paragraph, somewhere after the one the design puts it after.
function follows(paragraph, after, sentence, where) {
  const all = sentences(paragraph);
  const from = indexIn(all, (s) => s.endsWith(after), `the sentence ending ${after}`);
  assert.ok(all.indexOf(sentence) > from, `${where} has no sentence after "${after}": ${sentence}`);
}

// ---------------------------------------------------------------------------------------------------------------
// The section, its place and its paragraphs.

const HEADING = '## The shared contract';
const contract = () => present(section(skill, HEADING), `PI "${HEADING}"`);
const para = (head) => block(contract(), head);
// One test per whole sentence of a paragraph, and one per condition inside it.
function pinSentences(criterion, what, head, list) {
  for (const [id, sentence] of list) {
    test(`${id}: ${sentence.slice(0, 70)}`, skip(criterion, what), () => {
      says(para(head), sentence, `the paragraph opening ${head}`);
    });
  }
}
function pinPhrases(criterion, what, head, list) {
  for (const [id, label, phrase] of list) {
    test(`${id}: ${label}`, skip(criterion, what), () => {
      holds(para(head), phrase, `the paragraph opening ${head}`);
    });
  }
}

test('S44: the section stands after "Close it" and before step 3', skip('AC-2', 'the place of the section'), () => {
  const lines = skill.split('\n');
  const at = indexIn(lines, (l) => l === HEADING, HEADING);
  assert.ok(at > indexIn(lines, (l) => l === '### Close it', '### Close it'), 'it is not after "Close it"');
  assert.ok(at < indexIn(lines, (l) => l.startsWith('## 3. Write the design doc'), '## 3.'), 'it is not before step 3');
});

const MAIN = '**A plan of more than one story gets one shared contract';
pinSentences('AC-1', 'which plans get one and which issues count', MAIN, [
  ['S45', '**A plan of more than one story gets one shared contract, written and reviewed before any of its stories is designed.**'],
  ['S2', "The plan's stories are the project's issues that this session plans or that are planned already: one with a `# Interview closed` comment, or with tasks."],
  ['S2b', 'A `cancelled` issue is not counted; a `done` story is.'],
  ['S2c', 'The Plan record is not counted.'],
  ['S2d', 'A story of the project that nobody has started to plan is not counted yet: its names come into the contract when it is planned ("A change is made in the file first").'],
  ['S1', 'With one story there is none: this section is skipped, and nothing else in this skill changes.'],
]);
pinPhrases('AC-1', 'which issues count', MAIN, [
  ['S2a1', 'a story this session plans counts', 'the project\'s issues that this session plans or that '],
  ['S2a2', 'one planned already counts', ' or that are planned already: '],
  ['S2a3', 'planned is a closed interview or tasks', 'one with a `# Interview closed` comment, or with tasks.'],
  ['S2b1', 'a cancelled issue is not counted', 'A `cancelled` issue is not counted;'],
  ['S2b2', 'a done story is counted', '; a `done` story is.'],
  ['S2d1', 'one nobody has started to plan is not counted', 'nobody has started to plan is not counted yet'],
  ['S1a', 'a plan of one story changes nothing', 'this section is skipped, and nothing else in this skill changes'],
]);
test('S2e: no "done or cancelled" is left in the section', skip('AC-1', 'which issues count'), () => {
  assert.doesNotMatch(norm(contract()).replace(/`/g, ''), /done or cancelled/i);
});

const WHEN = '**When.**';
pinSentences('AC-2', 'when the contract is written', WHEN, [
  ['S3a', 'Once every story this session plans that step 1 does not hold has its `# Interview closed`.'],
  ['S3b', 'A story this session does not plan is not waited for and is not interviewed here.'],
  ['S3c', 'Until then no design doc is written for any story this session plans.'],
  ['S3d', 'Where the project has a contract already, read each story this session plans against it first and make the changes it needs ("A change is made in the file first").'],
]);

const WHAT = '**What it is.**';
const PATH = '`<dir>/<first 8 hex of the project id>-shared-contract.md`';
pinSentences('TC-1', 'the file', WHAT, [
  ['S4a', `A file in the repo, versioned with the code, beside the design docs: ${PATH}, \`<dir>\` being the *Plans directory*, whatever the plan step's \`designDoc\` says.`],
  ['S4b', 'With no project yet, run step 5.1 and step 5.2 now: the path needs the project id, and the review is posted on the Plan record.'],
  ['S42', 'In a project that has no Plan record, run step 5.2 now.'],
  ['S4c', 'Its required section is `## Names`:'],
]);
pinPhrases('TC-1', 'the file', WHAT, [
  ['S4a1', 'the path', PATH],
  ['S4a2', 'the Plans directory', '`<dir>` being the *Plans directory*,'],
  ['S4a3', "whatever the plan step's designDoc says", ", whatever the plan step's `designDoc` says."],
]);
test('S4: the header of the Names table', skip('TC-1', 'the file'), () => {
  const lines = contract().split('\n');
  const at = indexIn(lines, (l) => l === '| Name | Kind | Written by | Read by |', 'the Names header');
  assert.equal(lines[at + 1], '|---|---|---|---|', 'the header has no rule line under it');
});

const ROW = '- **One row per name two stories share**';
pinSentences('AC-1', 'one row per name', ROW, [
  ['S5', '**One row per name two stories share**, spelled exactly as it will be written: a field, an option label, a step list, a file shape, an error code.'],
  ['S5a', '`Kind` is one of those five, or `other: <what>`.'],
]);
pinPhrases('AC-1', 'the kinds of name', ROW, [
  ['S5b', 'spelled exactly', ', spelled exactly as it will be written:'],
  ['S5c', 'a field', ': a field, '],
  ['S5d', 'an option label', ' an option label, '],
  ['S5e', 'a step list', ' a step list, '],
  ['S5f', 'a file shape', ' a file shape, '],
  ['S5g', 'an error code', ' an error code.'],
  ['S5h', 'another kind is named', 'or `other: <what>`.'],
]);

const WRITER = '- **`Written by` holds one story ref:**';
pinSentences('AC-1', 'the writer and the readers', WRITER, [
  ['S6', '**`Written by` holds one story ref:** the story whose tasks build the name or change it.'],
  ['S7', '**`Read by` holds the ref of every other story that uses it.**'],
]);
pinPhrases('AC-1', 'the writer and the readers', WRITER, [
  ['S6a', 'one story ref', '`Written by` holds one story ref'],
  ['S7a', 'every other story that uses it', '`Read by` holds the ref of every other story that uses it'],
]);
pinSentences('AC-1', 'a name only read', '- A name the code already has', [
  ['S8', 'A name the code already has, that no story of the plan changes, is not a row: it is read from the code.'],
]);

const PRODUCT = '- **It holds no product decision.**';
pinSentences('AC-3', 'no product decision', PRODUCT, [
  ['S9', '**It holds no product decision.**'],
  ['S9a', 'A name the user sees (an option label, a step list, an error text) is in it only as an acceptance criterion already words it, quoted, with its story and `AC-n`.'],
  ['S9b', 'Where two stories word it differently, or none words it, the contract does not settle it: it is a departure ("The departures") or a product gap (step 1) on the story whose words would change.'],
]);
pinPhrases('AC-3', 'no product decision', PRODUCT, [
  ['S9c', 'only as a criterion words it', 'is in it only as an acceptance criterion already words it,'],
  ['S9d', 'quoted with story and AC-n', ', quoted, with its story and `AC-n`.'],
  ['S9e', 'two wordings are not settled', 'Where two stories word it differently, '],
  ['S9f', 'no wording is not settled', ' or none words it, the contract does not settle it:'],
  ['S9g', 'the departure route', 'it is a departure ("The departures")'],
  ['S9h', 'the product gap route', 'or a product gap (step 1) on the story whose words would change.'],
]);
const FREE = '- What else the stories must agree on';
pinSentences('AC-3', 'no product decision in a free section', FREE, [
  ['S10a', 'What else the stories must agree on (an order, a file two of them edit) may follow in sections of its own.'],
  ['S10', 'It restates no story, and it holds no product decision either.'],
]);

const REVIEW = '**Have it reviewed, alone.**';
const DELEGATE = "Delegate to the **sdlc-divergence-reviewer**, fresh, with the marker and the way to read Leeway as step 8, \"Delegate to the divergence reviewer\", says, and pass only: `mode: contract`; the project id and the refs of the plan's stories, the held ones named as held; the contract's path; whether it can read Leeway.";
const PASTE = 'Where it cannot, paste the verbatim description of every story of the plan, each with its repository, and the latest `# Technical criteria` comment of every story whose body points to one.';
const NOT_PASSED = "No design doc, no sweeps, no `# Departures` `cN`, no previous report and no task-size guidance: none belongs to this review, and step 8's preconditions for a coverage review, its `## Compound rules` section among them, are not this mode's.";
pinSentences('TC-1', 'the delegation', REVIEW, [['S11', DELEGATE], ['S11a', PASTE], ['S11b', NOT_PASSED]]);
pinPhrases('TC-1', 'the delegation', REVIEW, [
  ['S11c', 'fresh', '**sdlc-divergence-reviewer**, fresh,'],
  ['S11d', 'the mode', 'pass only: `mode: contract`;'],
  ['S11e', 'the project id and refs, the held named', " the project id and the refs of the plan's stories, the held ones named as held;"],
  ['S11f', "the contract's path", " the contract's path;"],
  ['S11g', 'whether it can read Leeway', ' whether it can read Leeway.'],
  ['S11h', 'every description with its repository is pasted', 'paste the verbatim description of every story of the plan, each with its repository,'],
  ['S11i', 'the technical criteria comments are pasted', ' and the latest `# Technical criteria` comment of every story whose body points to one.'],
  ['S11j', 'no design doc', 'No design doc, '],
  ['S11k', 'no sweeps', ' no sweeps, '],
  ['S11l', 'no # Departures cN', ' no `# Departures` `cN`, '],
  ['S11m', 'no previous report', ' no previous report and '],
  ['S11n', 'no task-size guidance', ' and no task-size guidance:'],
  ['S11o', 'the Compound rules precondition is not this mode\'s', ", its `## Compound rules` section among them, are not this mode's."],
]);

const GATE = 'Gate the reply by the first three checks';
pinSentences('AC-2', 'the gate of the reply', GATE, [
  ['S12', 'Gate the reply by the first three checks of step 8, "Gate the reply": the report is the agent\'s final message with its proof of life and a read log, `git status --short` is what it was, and the read log holds every story of the plan and the contract file.'],
  ['S41', 'The third check asks for no other row here: a project, a task or a `# Technical criteria` comment with no row is no fault.'],
  ['S12a', "The checks **Every finding names a story** and **Every traced story has a verdict** are the coverage report's and are not applied: this report has one verdict and names its stories in a `Stories` column, and that is not a truncated report."],
]);
pinPhrases('AC-2', 'the gate of the reply', GATE, [
  ['S12b', 'the first three checks', 'by the first three checks of step 8, "Gate the reply":'],
  ['S12c', 'final message, proof of life, read log', "the report is the agent's final message with its proof of life and a read log,"],
  ['S12d', 'git status', ' `git status --short` is what it was,'],
  ['S12e', 'every story and the contract file', ' and the read log holds every story of the plan and the contract file.'],
  ['S12f', 'the two checks are not applied', "**Every finding names a story** and **Every traced story has a verdict** are the coverage report's and are not applied:"],
  ['S12g', 'not truncated', ', and that is not a truncated report.'],
]);

const POST = 'Post the report whole on the Plan record';
pinSentences('TC-1', 'the post', POST, [
  ['S13', 'Post the report whole on the Plan record, `--as <alias>/reviewer` (`comment add <Plan record> --stdin body`).'],
  ['S14', 'One over the 20,000-character comment cap goes across the comment and a reply (`comment add <Plan record> --parent cN --stdin body`), never cut.'],
  ['S13a', "It opens `# Shared contract review: PASS — <project id>` or `# Shared contract review: RETURN — <project id>`, and carries the file's fingerprint."],
]);

const VERDICT = '**The verdict decides.**';
pinSentences('TC-2', 'the verdict decides', VERDICT, [
  ['S15', "No story's design doc, technical criteria or task is written unless the latest comment on the Plan record opening `# Shared contract review:` is a PASS whose fingerprint is the file's now."],
  ['S16', 'An earlier PASS under a later RETURN does not count.'],
]);
pinPhrases('TC-2', 'the verdict decides', VERDICT, [
  ['S15a', 'design doc, criteria and task', "No story's design doc, technical criteria or task is written unless"],
  ['S15b', 'the latest review', 'unless the latest comment on the Plan record opening `# Shared contract review:`'],
  ['S15c', 'a PASS', ' is a PASS whose '],
  ['S15d', "the file's fingerprint now", " whose fingerprint is the file's now."],
]);

const STANDS = '**Where it stands, from the Plan record and the file.**';
pinSentences('TC-2', 'the fingerprint', STANDS, [
  ['S46', "The fingerprint is the first 12 hex characters of the SHA-256 of the file's bytes:"],
]);
pinSentences('TC-2', 'the review in force', 'The latest comment on the Plan record', [
  ['S17', 'The latest comment on the Plan record opening `# Shared contract review:` is the review in force.'],
  ['S17a', 'The first row that fits decides:'],
]);

const tableRows = () => {
  const lines = contract().split('\n');
  const at = indexIn(lines, (l) => l === '| The plan has | So |', 'the state table');
  assert.equal(lines[at + 1], '|---|---|', 'the state table has no rule line');
  const rows = [];
  for (let i = at + 2; i < lines.length && lines[i].startsWith('|'); i++) {
    rows.push(lines[i].slice(1, -1).split(/(?<!\\)\|/).map(norm));
  }
  return rows;
};
const RETURN_ROW = [
  "fix in the file what its BLOCKERs name, then have it reviewed again.",
  "A `TC-n` that words a name otherwise than a row that is right is corrected in the story's body, not taken into the row: that correction is written before the pass.",
  'Where the story\'s `TC-n` are in a `# Technical criteria` comment, they are moved to the body with that correction, as "A story whose criteria are in a comment" says.',
  "The design doc and the tasks of a story whose `TC-n` is corrected this way are read again and brought in line too.",
  "A BLOCKER that needs a technical decision is not fixed alone: its question goes out as the interview's next round, on the Plan record, naming the stories it binds.",
  'One that needs a product decision is never settled in the file: it goes the way "It holds no product decision" gives, on the story whose words would change.',
  'After two reviews in a row that returned it, with no PASS and no answer on the Plan record between them, no BLOCKER of the next RETURN is fixed alone: each is asked one of those two ways',
];
const TABLE = [
  ['S18a', 'one story', 'no contract: carry on at step 3'],
  ['S18b', 'no contract file', 'write it'],
  ['S18c', 'a file, and no review on the Plan record', 'have it reviewed'],
  ['S18d', "a review in force whose fingerprint is not the file's", 'the file changed since: have it reviewed again, by a fresh reviewer'],
  ['S18e', "a review in force that is a RETURN, with the file's fingerprint", RETURN_ROW.join(' ')],
  ['S18f', "a review in force that is a PASS, with the file's fingerprint", 'carry on at step 3'],
];
const rowOf = (first) => pick(tableRows(), (r) => r[0] === first, `the row "${first}"`);
test('S18: the state table has six rows', skip('TC-2', 'the state table'), () => {
  assert.equal(tableRows().length, TABLE.length);
});
TABLE.forEach(([id, first, then], i) => {
  test(`${id}1: row ${i + 1} is "${first}"`, skip('TC-2', 'the state table'), () => {
    assert.equal(tableRows()[i]?.[0], first);
  });
  test(`${id}2: what "${first}" leads to`, skip('TC-2', 'the state table'), () => {
    assert.deepEqual(rowOf(first).slice(1), [then]);
  });
});
test('S18g: only the first and the last row carry on at step 3', skip('TC-2', 'the state table'), () => {
  const rows = tableRows();
  assert.deepEqual(rows.flatMap((r, i) => (/carry on at step 3/.test(r[1]) ? [i] : [])), [0, 5]);
});

const RETURNED = TABLE[4][1];
for (const [id, label, phrase] of [
  ['S19c', 'what the BLOCKERs name is fixed in the file', RETURN_ROW[0]],
  ['S19', 'a technical decision is not fixed alone, and where it is asked', RETURN_ROW[4]],
  ['S19a', 'a technical decision is not fixed alone', 'A BLOCKER that needs a technical decision is not fixed alone:'],
  ['S19d', 'the next round, on the Plan record, naming the stories', " its question goes out as the interview's next round, on the Plan record, naming the stories it binds."],
  ['S19e', 'a product decision goes its own way', RETURN_ROW[5]],
  ['S19b', 'a product decision is never settled in the file', 'One that needs a product decision is never settled in the file:'],
  ['S20', 'the bound, whole', RETURN_ROW[6]],
  ['S47', 'a TC-n that words a name otherwise is corrected on the story, before the pass', RETURN_ROW[1]],
  ['S47a', 'technical criteria kept in a comment move to the body with the correction', RETURN_ROW[2]],
  ['S47b', 'the design doc and tasks of a story so corrected are brought in line', RETURN_ROW[3]],
  ['S20a', 'two reviews in a row', 'After two reviews in a row that returned it,'],
  ['S20b', 'no PASS between them', ', with no PASS and '],
  ['S20c', 'no answer between them', ' and no answer on the Plan record between them,'],
  ['S20d', 'no BLOCKER of the next RETURN is fixed alone', ' no BLOCKER of the next RETURN is fixed alone:'],
  ['S20e', 'each is asked', ' each is asked one of those two ways'],
]) {
  test(`${id}: the RETURN row: ${label}`, skip('TC-2', 'a returned review'), () => {
    holds(rowOf(RETURNED)[1], phrase, 'the RETURN row');
  });
}

const LOST = 'A report that came back and was not posted';
pinSentences('TC-2', 'a lost report', LOST, [
  ['S21', 'A report that came back and was not posted is lost with its session.'],
  ['S21a', 'The table then reads as if the review never ran, and it runs again.'],
]);

const AFTER = '**After the pass the contract is cited, never restated.**';
pinSentences('AC-2', 'cited, never restated', AFTER, [
  ['S22', AFTER],
  ['S22a', 'A design doc (step 3) and a task (step 6) that use a shared name cite the file by its name and spell the name exactly as its row does.'],
  ['S22b', 'Neither repeats what the row says.'],
  ['S22c', 'A story of another repository cites it as `<owner/repo>: <path>`.'],
  ['S22d', 'Before it carries on at step 3 on a PASS, a session reads the design doc and the tasks that a story of the plan already has against the file and brings them in line: each shared name spelled as its row does, and the file cited.'],
  ['S22e', 'No name in a `done` task, or in the design doc or the tasks of a `done` story, is respelled, here, after a correction or on a change: they record what was built.'],
  ['S22f', "Where a row spells a name otherwise than a `done` story or task built it, the row takes the built spelling, or a task still to be built renames it and the row's `Written by` holds that task's story."],
]);

const CHANGE = '**A change is made in the file first.**';
pinSentences('AC-2', 'a change is made in the file', CHANGE, [
  ['S23', CHANGE],
  ['S23a', 'Change the row, and add a line under `## Changes`: the date, the name, what changed, and the stories of its `Read by`.'],
  ['S23b', 'Then read the design doc, the technical criteria and the tasks of each story named again and bring them in line.'],
  ['S43', "The design doc, the technical criteria and the tasks of the story in the row's `Written by` are read again and brought in line too."],
  ['S23c', 'The fingerprint no longer matches, so the table above has it reviewed again.'],
  ['S23d', 'A name found to be shared only later is a change too.'],
  ['S24', "A story planned into the project after the contract passed is a change too: add its ref to the `Read by` of every row whose name it uses, and a row for each name it shares with another story that is not one yet."],
  ['S24a', 'Where it uses no shared name the file is not changed, and the review in force stands.'],
]);
pinPhrases('AC-2', 'what a change records and reaches', CHANGE, [
  ['S23e', 'the date', '`## Changes`: the date, '],
  ['S23f', 'the name', ' the name, what changed,'],
  ['S23g', 'the stories that read it', ' and the stories of its `Read by`.'],
  ['S24b', 'its ref in every row it uses', 'add its ref to the `Read by` of every row whose name it uses,'],
  ['S24c', 'a new row for a newly shared name', ' and a row for each name it shares with another story that is not one yet.'],
]);

test('S35a: the section has no ### heading', skip('TC-4', 'the interview keeps its parts'), () => {
  assert.doesNotMatch(contract(), /^### /m);
});
test("S35b: the skill keeps one table of the interview's state", skip('TC-4', 'the interview keeps its table'), () => {
  contract();
  const lines = skill.split('\n');
  const first = lines.filter((l, i) => l.startsWith('|') && /^\|---/.test(lines[i - 1] ?? '')
    && norm(l.split('|')[1]) === 'a question comment after its latest `# Interview closed`, if any, with no escalation and no `Held on`');
  assert.equal(first.length, 1);
});

// ---------------------------------------------------------------------------------------------------------------
// The fingerprint command.

const fences = (text) => [...text.matchAll(/^```sh\n([\s\S]*?)\n```$/gm)].map((m) => m[1]);
const command = () => {
  const all = fences(contract());
  assert.equal(all.length, 1, 'the section does not have one sh fence');
  return all[0];
};

test("S25a: the command is the reviewer's, byte for byte", skip('TC-2', 'the fingerprint command'), () => {
  const theirs = fences(section(reviewer, '## Mode contract: the shared contract alone'));
  assert.deepEqual([command()], theirs);
});

test('S25b: the printed command prints the fingerprint of a fixed file', skip('TC-2', 'the fingerprint command'), () => {
  const line = command();
  assert.ok(line.startsWith('node -e ') && line.endsWith(' <path>'), `not a node -e on <path>: ${line}`);
  const dir = mkdtempSync(join(tmpdir(), 'shared-contract-'));
  try {
    const file = join(dir, 'contract.md');
    writeFileSync(file, 'Line one\n');
    const run = spawnSync('bash', ['-c', line.replace(/<path>$/, '"$1"'), 'fingerprint', file], { encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
    assert.equal(run.stdout.trim(), 'e2748aeafb42');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------------------------------------------
// The rest of PI.

const step = (heading) => present(section(skill, heading), `PI "${heading}"`);
const STEP3 = '## 3. Write the design doc, then the technical criteria';

const whoWrites = () => block(step('## 0. Orient: the binding, the process, the type'), '2. **Who writes.**');
for (const [id, label, phrase] of [
  ['S26a', "the reviewer's reports, the coverage report first", "The reviewer's reports (the gate's coverage report"],
  ['S26b', "the contract's review is one", "the shared contract's review"],
  ['S26c', 'they are the only writes in that role', 'are the only writes made `--as <alias>/reviewer`.'],
]) {
  test(`${id}: ${label}`, skip('TC-1', 'who writes'), () => holds(whoWrites(), phrase, 'step 0, item 2'));
}
// Only what stands inside the brackets is open to a later story, so that no exception is put around them.
test('S26e: the sentence says nothing outside its brackets', skip('TC-1', 'who writes'), () => {
  const whole = /^The reviewer's reports \([^()]*\) are the only writes made `--as <alias>\/reviewer`\.$/;
  assert.ok(sentences(whoWrites()).some((s) => whole.test(s)), 'step 0, item 2 has no such sentence');
});
test('S26d: the coverage report is no longer the one write', skip('TC-1', 'who writes'), () => {
  assert.doesNotMatch(whoWrites(), /is the one write made/);
});

test('S27: the guard of step 3 holds until the contract passed', skip('AC-2', 'step 3 guard'), () => {
  follows(block(step(STEP3), '**Not while the interview is open.**'), '("The departures").',
    'Nor, in a plan of more than one story, before the shared contract passed its review ("The shared contract").',
    "step 3's guard");
});

test('S28: the design doc cites the contract and restates none of it', skip('AC-2', 'the design doc'), () => {
  follows(block(step(STEP3), '**The design doc, when the type'), 'Nothing in it is left open.',
    'Where the plan has a shared contract, the doc cites it by file name for every shared name it uses, and restates none of it.',
    "step 3's design doc paragraph");
});

test('S29: no task before the contract passed', skip('AC-2', 'step 5'), () => {
  follows(block(step('## 5. Create the hierarchy'), '5. **The tasks**'), 'a sub-issue has no children.',
    'In a plan of more than one story no task is created before the shared contract passed its review.', 'step 5, item 5');
});

test('S30: a task cites the contract and spells the name as it does', skip('AC-2', 'step 6'), () => {
  follows(block(step('## 6. What a task description contains'), 'Four of those headings'), 'by number and story.',
    'A task that uses a shared name cites the shared contract by file name under *What to build*, and spells the name as the contract does.',
    'step 6');
});

test('S31: the planner traces every shared name to a writing task', skip('AC-3', 'the planner traces'), () => {
  const all = sentences(block(step('### Trace it yourself first'), 'Before you delegate'));
  const at = indexIn(all, (s) => s === "In a plan with a shared contract, every shared name a task reads has a task that writes it in the story its row's `Written by` names.",
    'the sentence on shared names');
  assert.ok(at < indexIn(all, (s) => s.startsWith('The mapping is written nowhere'), '"The mapping is written nowhere"'),
    'it is not before "The mapping is written nowhere"');
});

const delegate = () => blocks(step('### Delegate to the divergence reviewer with ids, not a story'));
const item = (passes, what) => pick(delegate(), passes, what);
test("S32: the contract's path, or none, follows the design doc's in the list", skip('TC-1', 'the gate delegation'), () => {
  const all = delegate();
  const doc = indexIn(all, (b) => b.startsWith('- The **path to the design doc**'), "the design doc's item");
  const path = indexIn(all, (b) => b === "- The **shared contract's path**, or `none` for a plan of one story.", "the contract's item");
  assert.ok(path > doc, "it is not after the design doc's item");
});
test('S32a: the mode is passed as mode: <name>', skip('TC-1', 'the gate delegation'), () => {
  const mode = item((b) => b.includes("that story's previous report `cN` and the mode"), 'the mode item');
  assert.ok(mode.startsWith('- The mode is passed as `mode: <name>`. '), 'the mode item does not open with the sentence');
});
const pasted = () => item((b) => b.startsWith('- Whether it can read Leeway'), 'the item on reading Leeway');
const PASTE_TOO = "In a plan with a shared contract, paste too the latest comment on the Plan record opening `# Shared contract review:`, and the description of every task of each story a row's `Written by` names.";
test('S32b: a reviewer that cannot read Leeway is pasted the review and the writing tasks', skip('AC-3', 'the paste'), () => {
  follows(pasted(), 'entries of kind `step`.', PASTE_TOO, 'the item on reading Leeway');
});
for (const [id, label, phrase] of [
  ['S32c', 'the latest contract review is pasted', 'paste too the latest comment on the Plan record opening `# Shared contract review:`,'],
  ['S32d', 'the writing stories\' tasks are pasted', " the description of every task of each story a row's `Written by` names."],
]) {
  test(`${id}: ${label}`, skip('AC-3', 'the paste'), () => holds(pasted(), phrase, 'the item on reading Leeway'));
}

test("S33: the Shared contract line is in every story's comment", skip('TC-1', 'the divided report'), () => {
  follows(block(step('### Post the full report, then stop at the gate'), '**No row, line or paragraph that names another story'),
    'A report on one story is posted whole.',
    "The line `**Shared contract:**` under the read log is shared: it is in every story's comment.", 'that paragraph');
});

test('S34: done means the contract passed for the file as it is', skip('AC-2', 'done when'), () => {
  holds(step('## Done when'), "its design doc linked from it where the type asks for one, its shared contract in the *Plans directory* with the latest `# Shared contract review:` on the Plan record a PASS whose fingerprint is the file's, where the plan has more than one story and its plan branch named where", '"Done when"');
});

// ---------------------------------------------------------------------------------------------------------------
// PROCESS.md.

const part = (heading) => present(section(processDoc, heading), `PROCESS "${heading}"`);
const cells = (line) => line.slice(1, -1).split(/(?<!\\)\|/).map(norm);
const tableRow = (heading, first) =>
  cells(pick(part(heading).split('\n'), (l) => l.startsWith('|') && cells(l)[0] === first, `the row "${first}"`));

test("S36: the divergence reviewer also reviews the shared contract", skip('TC-1', 'the cast'), () => {
  // A later story appends "and, before …" or "and, where …"; nothing else may follow.
  assert.match(tableRow('## The cast', 'Divergence reviewer')[2],
    /a recommended verdict; for a plan of more than one story, the review of its shared contract before any story is designed(?:$|[;,]? and,? )/);
});

test("S37: the divergence reviewer's reports are written as reviewer", skip('TC-1', 'the cast'), () => {
  holds(part('## The cast'), "(planning as `<alias>/planner`, the divergence reviewer's reports as `<alias>/reviewer`);", 'PROCESS "The cast"');
});

test('S38: the plan step writes the shared contract first', skip('AC-2', 'the plan row'), () => {
  follows(tableRow('## The process, read at runtime', '`plan`')[1], '"The departures").',
    'A plan of more than one story first writes one shared contract of the names its stories share, and has it reviewed, before any design doc (`plan-implementation`, "The shared contract").',
    'the plan row');
});

const GATE_HEAD = '**A plan of more than one story passes one review before that.**';
const gatePara = () => block(part('## The plan gate'), GATE_HEAD);
test('S39: the gate paragraph stands before the numbered list', skip('AC-2', 'the plan gate'), () => {
  const all = blocks(part('## The plan gate'));
  assert.ok(indexIn(all, (b) => b.startsWith(GATE_HEAD), 'the paragraph') < indexIn(all, (b) => b.startsWith('1. '), 'item 1'));
});
for (const [id, sentence] of [
  ['S39a', GATE_HEAD],
  ['S39b', 'Its shared contract, a file of every name two stories share with the story that writes each and the stories that read it, is reviewed alone by the divergence reviewer in the mode `contract`, before any design doc or task.'],
  ['S39c', 'The report is a comment on the Plan record opening `# Shared contract review:`, and the latest one decides.'],
  ['S39d', 'At the plan gate a task that reads a shared name no task writes, and a name spelled otherwise than the contract spells it, are BLOCKERs.'],
]) {
  test(`${id}: ${sentence.slice(0, 70)}`, skip('AC-2', 'the plan gate'), () => {
    says(gatePara(), sentence, 'the gate paragraph');
  });
}

test('S40: the record of the shared contract', skip('TC-1', 'records'), () => {
  assert.equal(tableRow('## Records', 'shared contract')[1],
    "the file `<plans directory>/<first 8 hex of the project id>-shared-contract.md`, for a plan of more than one story; its review a comment on the Plan record by `<div>/reviewer` opening `# Shared contract review:`, carrying the file's fingerprint, latest wins");
});
