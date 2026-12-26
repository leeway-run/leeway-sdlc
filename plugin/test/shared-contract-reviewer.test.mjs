import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-416.1: the divergence reviewer (DR) checks a shared contract in the mode `contract`, and shared names at the
// plan gate. Text pins on DR alone. D1 to D32 are the pins of
// docs/archive/lwy-416-a-project-s-shared-contract-is-written-a.md, "The pins"; a letter splits one into its
// conditions; D33 on are sentences and places of its section 3 with no row there.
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
const sentence = (text, head) => pick(sentences(text), (s) => s.startsWith(head), `the sentence opening ${head}`);
const skip = (criterion, what) => ({ skip: `red-test-${criterion}: ${what}` });

const receives = () => present(section(reviewer, '## What you receive, and what you must not'), 'DR "What you receive"');
const reReview = () => present(section(reviewer, '## Re-review'), 'DR "Re-review"');
const MODE_HEADING = '## Mode contract: the shared contract alone';
const mode = () => present(section(reviewer, MODE_HEADING), `DR "${MODE_HEADING}"`);
const step1 = () => present(section(reviewer, '### 1. Read everything before judging anything'), 'DR step 1');
const step6 = () => present(section(reviewer, '### 6. Look for what is missing, not only what is mismapped'), 'DR step 6');
const findings = () => present(section(reviewer, '## Findings'), 'DR "Findings"');
const report = () => present(section(reviewer, '## The report'), 'DR "The report"');

// ---------------------------------------------------------------------------------------------------------------
// The description.

const description = () => pick(reviewer.split('\n'), (line) => line.startsWith('description: '), 'the description')
  .slice('description: '.length);
const USE = 'Use at the plan gate, once per plan and again after every RETURN, and for the other plan reviews ' +
  'plan-implementation names by mode.';

test('D1a: the description says when the agent is used, at the gate and by mode', skip('TC-1', 'the description'), () => {
  says(description(), USE, 'the description');
});

test('D1b: the description no longer says at the end of plan-implementation', skip('TC-1', 'the description'), () => {
  assert.doesNotMatch(description(), /at the end of plan-implementation/i);
});

test('D1c: the new description is at most 1,024 characters', skip('TC-1', 'the description'), () => {
  holds(description(), 'for the other plan reviews plan-implementation names by mode', 'the description');
  assert.ok(description().length <= 1024, `the description is ${description().length} characters`);
});

// ---------------------------------------------------------------------------------------------------------------
// What you receive.

const firstInputs = () => block(receives(), 'Your prompt carries the **item id(s)**');
const PATH_INPUT = "and the **shared contract's path**, or `none`";

test("D2: the reviewer receives the shared contract's path, or none", skip('TC-1', 'the input'), () => {
  holds(firstInputs(), PATH_INPUT, 'the first paragraph of DR "What you receive"');
});

test('D33: that input follows the compound rules inside the list "Nothing else" closes', skip('TC-1', 'the input'), () => {
  const text = firstInputs();
  const rules = text.indexOf('**where the compound rules are**');
  const path = text.indexOf(PATH_INPUT);
  const closed = text.indexOf('Nothing else, ');
  assert.ok(rules >= 0 && path >= 0 && closed >= 0, 'a marker of the first paragraph is missing');
  assert.ok(rules < path && path < closed, 'the path is not between the compound rules and "Nothing else"');
  // Both joins, so that nothing is put between the input and its neighbours.
  holds(text, `opening \`# Sweeps\`), ${PATH_INPUT}, and, per story, the **\`cN\``, 'the first paragraph of DR "What you receive"');
});

const MODES_OPENING = '**A mode other than `full` or `re-review` has its own inputs, and nothing else.**';
const modes = () => block(receives(), MODES_OPENING);
const GIVEN = 'The mode is given as `mode: <name>`.';
const INPUTS = "`contract`: the project id, the refs of the plan's stories with the held ones named, the shared " +
  "contract's path, and how to read Leeway (where you cannot, the stories' verbatim bodies, each with its repository).";
const ABSENT = 'No design doc, no sweeps, no compound rules, no `# Departures` `cN`, no previous report and no ' +
  'task-size guidance come with it, and their absence is not a finding.';
const inputsSentence = () => sentence(modes(), '`contract`: ');
// Found by its place, so a change inside it fails only its own condition.
const after = (text, head) => {
  const all = sentences(text);
  const at = indexIn(all, (s) => s.startsWith(head), `the sentence opening ${head}`) + 1;
  assert.ok(at < all.length, `no sentence follows the one opening ${head}`);
  return all[at];
};
const absentSentence = () => after(modes(), '`contract`: ');

test('D3a: a mode other than full or re-review has its own inputs, and nothing else', skip('TC-3', 'the modes'), () => {
  says(modes(), MODES_OPENING, 'the paragraph on modes');
});

test('D34: that paragraph follows the one on where the sweeps are', skip('TC-3', 'the modes'), () => {
  const all = blocks(receives());
  const sweeps = indexIn(all, (b) => b.startsWith("The sweeps are in the design doc's"), 'the paragraph on the sweeps');
  assert.ok(indexIn(all, (b) => b.startsWith(MODES_OPENING), 'the paragraph on modes') > sweeps,
    'the paragraph on modes does not follow the one on the sweeps');
});

test('D3b: the mode is given as mode: <name>', skip('TC-1', 'the modes'), () => {
  says(modes(), GIVEN, 'the paragraph on modes');
});

test('D3c: the inputs of contract, whole', skip('TC-1', 'the inputs of contract'), () => {
  says(modes(), INPUTS, 'the paragraph on modes');
});

for (const [id, what, phrase] of [
  ['D3c1', 'the project id', '`contract`: the project id, '],
  ['D3c2', 'the refs, the held ones named', " the refs of the plan's stories with the held ones named, "],
  ['D3c3', "the contract's path", " the shared contract's path, and "],
  ['D3c4', 'how to read Leeway', ' and how to read Leeway ('],
  ['D3c5', 'the pasted bodies and repositories', "(where you cannot, the stories' verbatim bodies, each with its repository)."],
]) {
  test(`${id}: contract is given ${what}`, skip('TC-1', 'the inputs of contract'), () => {
    holds(inputsSentence(), phrase, 'the inputs of `contract`');
  });
}

test('D3d: what does not come with contract is not a finding, whole', skip('TC-3', 'absent inputs'), () => {
  says(modes(), ABSENT, 'the paragraph on modes');
});

for (const [id, what, phrase] of [
  ['D3e', 'no design doc', 'No design doc, '],
  ['D3f', 'no sweeps', ' no sweeps, '],
  ['D3g', 'no compound rules', ' no compound rules, '],
  ['D3h', 'no # Departures cN', ' no `# Departures` `cN`, '],
  ['D3i', 'no previous report', ' no previous report and '],
  ['D3j', 'no task-size guidance', ' and no task-size guidance come with it,'],
  ['D3k', 'their absence is not a finding', ', and their absence is not a finding.'],
]) {
  test(`${id}: ${what}`, skip('TC-3', 'absent inputs'), () => {
    holds(absentSentence(), phrase, 'the sentence on what does not come');
  });
}

// ---------------------------------------------------------------------------------------------------------------
// Mode contract.

const inMode = (s) => says(mode(), s, `DR "${MODE_HEADING}"`);

test('D35: the section stands between "Re-review" and "The process, in order"', skip('TC-3', 'the section'), () => {
  const headings = reviewer.split('\n').filter((line) => line.startsWith('## '));
  const review = indexIn(headings, (line) => line === '## Re-review', '## Re-review');
  const process_ = indexIn(headings, (line) => line === '## The process, in order', '## The process, in order');
  const at = indexIn(headings, (line) => line === MODE_HEADING, MODE_HEADING);
  assert.equal(at, review + 1, 'the section does not follow "Re-review"');
  assert.ok(at < process_, 'the section is not before "The process, in order"');
});

test('D36: in this mode there are no tasks and no design doc yet', skip('TC-3', 'the mode'), () => {
  inMode('When your prompt names the mode `contract`, there are no tasks and no design doc yet.');
});

test('D4: one file against the bodies, and nothing of the process applies', skip('TC-3', 'the mode'), () => {
  inMode('You check one file against the stories\' bodies, and nothing of "The process, in order" applies.');
});

const READ = 'Read the file at the path given, and every story your prompt names, in Leeway: its body, its ' +
  '`issue.repository`, and the latest `# Technical criteria` comment where the body points to one.';
const readSentence = () => sentence(mode(), 'Read the file at the path given');

test('D37a: what is read, whole', skip('AC-2', 'what is read'), () => inMode(READ));

for (const [id, what, phrase] of [
  ['D37b', 'every story the prompt names', ' and every story your prompt names, in Leeway:'],
  ['D37c', "each story's body", ': its body, '],
  ['D37d', "each story's repository", ' its `issue.repository`, '],
  ['D37e', 'the technical criteria comment', ' and the latest `# Technical criteria` comment where the body points to one.'],
]) {
  test(`${id}: it reads ${what}`, skip('AC-2', 'what is read'), () => {
    holds(readSentence(), phrase, 'the sentence on what is read');
  });
}

const NO_COMMENT = 'Read no other comment, but for one thing: whether an issue has a comment opening ' +
  '`# Interview closed`, by its heading alone, never its body.';

test('D5a: no other comment but the heading of # Interview closed, never its body', skip('TC-3', 'the reading'), () => {
  inMode(NO_COMMENT);
});

test('D38: a held story is read and listed, and its names count', skip('AC-1', 'held stories'), () => {
  inMode('A held story is read and listed, and its names count.');
});

const WHOLE = 'Every review in this mode is a whole one: you are given no earlier report and write no `## Earlier findings`.';

test('D5b: every review is whole and no earlier report is given', skip('TC-3', 'no earlier report'), () => {
  inMode(WHOLE);
});

test('D39: the mode writes no ## Earlier findings', skip('TC-3', 'no earlier report'), () => {
  holds(sentence(mode(), 'Every review in this mode'), ' and write no `## Earlier findings`.', 'that sentence');
});

// The plan's stories.

const STORIES_OPENING = "**The plan's stories are the refs your prompt gives.**";
const stories = () => block(mode(), STORIES_OPENING);
const inStories = (s) => says(stories(), s, 'the paragraph on the plan\'s stories');
const LEFT_OUT = 'An issue of the project that is not `cancelled`, has a `# Interview closed` comment or tasks, and ' +
  'is missing from your prompt is a BLOCKER: a planned story was left out.';
const leftOut = () => sentence(stories(), 'An issue of the project that ');

test("D40: the plan's stories are the refs the prompt gives", skip('AC-1', 'which stories count'), () => {
  inStories(STORIES_OPENING);
});

test('D41: they are checked against the project', skip('AC-1', 'which stories count'), () => {
  inStories('Check them against the project (`project get`, `issue list`).');
});

test('D6a: a story is not cancelled, and a done one counts', skip('AC-1', 'which stories count'), () => {
  inStories('Each is an issue of the project that is not `cancelled`; a `done` story is one of them.');
  assert.doesNotMatch(stories().replace(/`/g, ''), /done or cancelled/i);
});

test('D6b: none is the Plan record', skip('AC-1', 'which stories count'), () => inStories('None is the Plan record.'));

test('D6c: a planned story missing from the prompt is a BLOCKER, whole', skip('AC-1', 'a story left out'), () => {
  inStories(LEFT_OUT);
});

for (const [id, what, phrase] of [
  ['D6c1', 'a cancelled issue is not one', 'the project that is not `cancelled`, has '],
  ['D6c2', 'planned is a comment or tasks', ' has a `# Interview closed` comment or tasks, and '],
  ['D6c3', 'missing from the prompt is a BLOCKER', ' and is missing from your prompt is a BLOCKER:'],
]) {
  test(`${id}: ${what}`, skip('AC-1', 'a story left out'), () => holds(leftOut(), phrase, 'the sentence on a story left out'));
}

test('D6d: an issue nobody has started to plan is not one, and is not read', skip('AC-1', 'which stories count'), () => {
  inStories("An issue nobody has started to plan is not one of the plan's stories, and is not read.");
});

test('D6e: where the items were pasted the check is skipped and said', skip('TC-3', 'the pasted case'), () => {
  inStories('Where the items were pasted and you cannot read the project, this check of the prompt against the ' +
    'project is skipped, and you say so under "Not examined".');
});

// The six rules.

const VERDICT_OPENING = 'The file passes when all six hold.';
const TAGS = 'Each one that fails is a BLOCKER, and a finding has only two tags here, BLOCKER and NOTE: the contract ' +
  'holds nothing a person decides, so what would be a QUESTION is a BLOCKER that says a decision is needed.';
const tags = () => sentence(mode(), 'Each one that fails ');

test('D42: the file passes when all six hold', skip('AC-1', 'the six rules'), () => inMode(VERDICT_OPENING));

test('D7: two tags only, and the one QUESTION in the section is turned into a BLOCKER',
  skip('TC-3', 'the tags'), () => {
    inMode(TAGS);
    assert.equal((mode().match(/question/gi) || []).length, 1, 'the section names a QUESTION more than once');
  });

test('D43a: each rule that fails is a BLOCKER', skip('TC-3', 'the tags'), () => {
  holds(tags(), 'Each one that fails is a BLOCKER, and', 'the sentence on the tags');
});

test('D43b: a finding has only the tags BLOCKER and NOTE', skip('TC-3', 'the tags'), () => {
  holds(tags(), ' a finding has only two tags here, BLOCKER and NOTE:', 'the sentence on the tags');
});

test('D43c: what would be a QUESTION is a BLOCKER that says a decision is needed', skip('AC-3', 'no decision'), () => {
  holds(tags(), ' what would be a QUESTION is a BLOCKER that says a decision is needed.', 'the sentence on the tags');
});

const TITLES = [
  '**The section is there.**',
  '**Every name has one writer.**',
  '**Every ref is a story of the plan,**',
  '**No shared name is missing, and no reader.**',
  '**No story words a name differently.**',
  '**It holds no product decision, anywhere in it.**',
];
const rule = (n) => block(mode(), `${n}. `);
const inRule = (n, s) => says(rule(n), s, `rule ${n}`);

test('D44: six numbered rules, in this order', skip('AC-1', 'the six rules'), () => {
  const numbered = blocks(mode()).filter((b) => /^\d+\. /.test(b));
  assert.equal(numbered.length, TITLES.length, 'the section does not have six numbered rules');
  TITLES.forEach((title, i) => assert.ok(numbered[i].startsWith(`${i + 1}. ${title}`), `rule ${i + 1} is not ${title}`));
});

test('D8: rule 1, the section and its header', skip('AC-1', 'rule 1'), () => {
  inRule(1, '`## Names`, with the header `Name | Kind | Written by | Read by`.');
});

test('D9: rule 2, exactly one writer', skip('AC-1', 'rule 2'), () => inRule(2, '`Written by` holds exactly one ref.'));

test('D10a: rule 3, every ref in both columns is a story of the plan', skip('AC-1', 'rule 3'), () => {
  inRule(3, '**Every ref is a story of the plan,** in `Written by` and in `Read by`.');
});

test('D10b: rule 3, a done story is one of them', skip('AC-1', 'rule 3'), () => {
  inRule(3, 'A `done` story of the project is one of them: its tasks are built.');
});

const NOT_STORIES = 'A `cancelled` issue, the Plan record and an issue of another project are not.';

test('D10c: rule 3, what is not a story of the plan, whole', skip('AC-1', 'rule 3'), () => inRule(3, NOT_STORIES));

for (const [id, what, phrase] of [
  ['D10c1', 'a cancelled issue', 'A `cancelled` issue, '],
  ['D10c2', 'the Plan record', ', the Plan record and '],
  ['D10c3', 'an issue of another project', ' and an issue of another project are not.'],
]) {
  test(`${id}: rule 3 refuses ${what}`, skip('AC-1', 'rule 3'), () => {
    holds(pick(sentences(rule(3)), (s) => s.endsWith(' are not.'), 'the sentence on what is not a story'), phrase, 'rule 3');
  });
}

test('D45: rule 4, no name and no reader is missing', skip('AC-1', 'rule 4'), () => inRule(4, TITLES[3]));

const LIST_NAMES = 'List from the bodies yourself the names two stories both use (a field, an option label, a step ' +
  'list, a file shape, an error code).';

test('D46: rule 4, the reviewer lists the shared names from the bodies', skip('AC-1', 'rule 4'), () => {
  inRule(4, LIST_NAMES);
});

for (const [id, kind, phrase] of [
  ['D46a', 'a field', '(a field, '],
  ['D46b', 'an option label', ' an option label, '],
  ['D46c', 'a step list', ' a step list, '],
  ['D46d', 'a file shape', ' a file shape, '],
  ['D46e', 'an error code', ' an error code).'],
]) {
  test(`${id}: ${kind} is a shared name`, skip('AC-1', 'the kinds of name'), () => {
    holds(sentence(rule(4), 'List from the bodies'), phrase, 'the list of kinds');
  });
}

const MISSING = 'One that is not a row is a BLOCKER, unless the code already has it and no story changes it: check the code.';
const missing = () => sentence(rule(4), 'One that is not a row ');

test('D11a: rule 4, a shared name that is not a row is a BLOCKER', skip('AC-1', 'a missing name'), () => {
  inRule(4, MISSING);
});

test('D11b: rule 4, but not one the code has and no story changes', skip('AC-1', 'the code\'s own names'), () => {
  holds(missing(), 'is a BLOCKER, unless the code already has it and no story changes it:', 'that sentence');
});

test('D47: rule 4, that exception is checked in the code', skip('AC-1', 'the code\'s own names'), () => {
  holds(missing(), ' no story changes it: check the code.', 'that sentence');
});

test('D11c: rule 4, a reader that is not listed is a BLOCKER', skip('AC-2', 'a reader not listed'), () => {
  inRule(4, "A story whose body uses a row's name, and that is neither the row's `Written by` nor in its `Read by`, " +
    'is a BLOCKER too.');
});

test('D48: rule 5, no story words a name differently', skip('AC-3', 'rule 5'), () => inRule(5, TITLES[4]));

test('D12: rule 5, another spelling is a finding, not a variant', skip('AC-3', 'rule 5'), () => {
  inRule(5, "A body that spells a row's name another way is a finding, not a variant.");
});

test('D49: rule 6, no product decision anywhere in the file', skip('AC-3', 'rule 6'), () => inRule(6, TITLES[5]));

test('D50: rule 6, a name the user sees is quoted from a criterion', skip('AC-3', 'rule 6'), () => {
  inRule(6, 'A name the user sees is quoted from an acceptance criterion the row names.');
});

const UNWORDED = 'One that no criterion words, or that the file words differently from the criterion, is a BLOCKER.';

test('D13a: rule 6, a name no criterion words that way is a BLOCKER, whole', skip('AC-3', 'rule 6'), () => {
  inRule(6, UNWORDED);
});

test('D13a1: rule 6, one that no criterion words', skip('AC-3', 'rule 6'), () => {
  holds(rule(6), 'One that no criterion words, or ', 'rule 6');
});

test('D13a2: rule 6, one the file words differently from the criterion', skip('AC-3', 'rule 6'), () => {
  holds(rule(6), ' or that the file words differently from the criterion, is a BLOCKER.', 'rule 6');
});

const OTHER_SENTENCE = 'So is any sentence of the file, in the table or in a section after it, that says what the user ' +
  'sees or gets (a cap, a default, a hidden state, a dropped behaviour, who may do it) when no `AC-n` of a story of ' +
  'the plan says it.';
const otherSentence = () => sentence(rule(6), 'So is any sentence ');

test('D13b: rule 6, any other sentence that says what the user gets, whole', skip('AC-3', 'rule 6'), () => {
  inRule(6, OTHER_SENTENCE);
});

for (const [id, what, phrase] of [
  ['D13b1', 'in the table or after it', ' in the table or in a section after it, '],
  ['D13b2', 'what the user sees or gets', ' that says what the user sees or gets ('],
  ['D13b3', 'a cap', '(a cap, '],
  ['D13b4', 'a default', ' a default, '],
  ['D13b5', 'a hidden state', ' a hidden state, '],
  ['D13b6', 'a dropped behaviour', ' a dropped behaviour, '],
  ['D13b7', 'who may do it', ' who may do it)'],
  ['D13b8', 'unless an AC-n says it', ') when no `AC-n` of a story of the plan says it.'],
]) {
  test(`${id}: rule 6, ${what}`, skip('AC-3', 'rule 6'), () => holds(otherSentence(), phrase, 'that sentence'));
}

test('D14: an empty Read by is a NOTE', skip('AC-1', 'the NOTE cases'), () => {
  inMode('A row whose `Read by` is empty is a NOTE: the name is not shared.');
});

test('D15: a name across two repositories is a NOTE naming both', skip('AC-1', 'the NOTE cases'), () => {
  inMode('A name written in one repository and read in another is a NOTE naming both.');
});

test('D16: RETURN on any BLOCKER, PASS otherwise', skip('TC-3', 'the verdict'), () => {
  inMode('**RETURN** on any BLOCKER, **PASS** otherwise.');
});

// The report, as the section states it.

const NOT_USED = 'The `Story` column, `## Verdict per story` and the per-story form of `## Summary` are the coverage ' +
  "report's and are not used here: the contract has one verdict and one summary.";
const notUsed = () => after(mode(), 'A finding names every story');

test("D51: the report is this mode's own", skip('TC-3', 'the report'), () => {
  inMode('**The report is this mode\'s own** ("The report").');
});

test('D17a: a finding names every story it concerns in Stories', skip('TC-3', 'the report'), () => {
  inMode('A finding names every story it concerns in the `Stories` column.');
});

test("D17b: the coverage report's three parts are not used, whole", skip('TC-3', 'the report'), () => inMode(NOT_USED));

for (const [id, what, phrase] of [
  ['D17c', 'no Story column', 'The `Story` column, '],
  ['D17d', 'no ## Verdict per story', ', `## Verdict per story` and '],
  ['D17e', 'no per-story ## Summary', ' and the per-story form of `## Summary` are '],
  ['D17f', 'one verdict and one summary', ': the contract has one verdict and one summary.'],
]) {
  test(`${id}: ${what}`, skip('TC-3', 'the report'), () => holds(notUsed(), phrase, 'that sentence'));
}

const COMPUTE = "Compute the file's fingerprint from its bytes, with the command below, and put it in the report.";

test('D52: the fingerprint is computed from the bytes and reported', skip('TC-2', 'the fingerprint'), () => inMode(COMPUTE));

// The lines of the one fenced block of the section.
const command = () => {
  const lines = mode().split('\n');
  const from = indexIn(lines, (line) => line === '```sh', 'the sh fence of the section');
  const body = lines.slice(from + 1);
  return body.slice(0, indexIn(body, (line) => line === '```', 'the end of the sh fence'));
};
const COMMAND = 'node -e \'console.log(require("crypto").createHash("sha256")' +
  '.update(require("fs").readFileSync(process.argv[1])).digest("hex").slice(0,12))\' <path>';

test('D53: the one fenced block of the section follows that sentence', skip('TC-2', 'the fingerprint'), () => {
  const all = blocks(mode());
  const at = indexIn(all, (b) => b.endsWith(COMPUTE), 'the sentence on the fingerprint');
  assert.ok((all[at + 1] || '').startsWith('```sh '), 'the sh fence does not follow the sentence');
  assert.equal(mode().split('\n').filter((line) => line.startsWith('```')).length, 2, 'there is not exactly one fence');
});

test('D75: the command is the planning skill\'s, byte for byte', skip('TC-2', 'the fingerprint command'), () => {
  assert.deepEqual(command(), [COMMAND]);
});

// Runs the printed command with its <path> replaced by each file.
const fingerprints = (...texts) => {
  const lines = command();
  assert.equal(lines.length, 1, 'the command is not one line');
  assert.ok(lines[0].startsWith('node -e ') && lines[0].endsWith(' <path>'), `not a node -e on <path>: ${lines[0]}`);
  const dir = mkdtempSync(join(tmpdir(), 'shared-contract-'));
  try {
    return texts.map((text, i) => {
      const file = join(dir, `contract-${i}.md`);
      writeFileSync(file, text);
      const run = spawnSync('bash', ['-c', lines[0].replace(/<path>$/, '"$1"'), 'fingerprint', file], { encoding: 'utf8' });
      assert.equal(run.status, 0, run.stderr);
      return run.stdout.trim();
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

test('D18a: the printed command gives the fixed fingerprint of a fixed file', skip('TC-2', 'the fingerprint command'), () => {
  assert.deepEqual(fingerprints('Line one\n'), ['e2748aeafb42']);
});

test('D18b: and another 12 hex characters for another file', skip('TC-2', 'the fingerprint command'), () => {
  const [other] = fingerprints('Line two\n');
  assert.match(other, /^[0-9a-f]{12}$/);
  assert.notEqual(other, 'e2748aeafb42');
});

// ---------------------------------------------------------------------------------------------------------------
// In this mode the read log also has a row for the contract file.

const CONTRACT_ROW = 'In this mode the read log also has a row for the contract file: its path under `Item`, `contract` ' +
  'as its `Kind`, and its fingerprint.';

test("D76: the mode's read log has a row for the contract file", skip('AC-2', 'the row for the file'), () => {
  const all = sentences(block(mode(), "**The report is this mode's own**"));
  const at = indexIn(all, (s) => s === CONTRACT_ROW, CONTRACT_ROW);
  assert.deepEqual([all[at - 1], all[at + 1]], [NOT_USED, COMPUTE]);
});

// ---------------------------------------------------------------------------------------------------------------
// Step 1 and "Re-review".

const CONTRACT_READ = 'and the shared contract, when your prompt gives its path';
const WITH_REVIEWS = `${CONTRACT_READ}, with the comments on the Plan record opening \`# Shared contract review:\``;

// The sentence of step 1 that names the contract.
const step1Sentence = () => pick(sentences(step1()), (s) => s.includes('the shared contract'), 'step 1 on the contract');
const notNegated = (s, phrase) => assert.doesNotMatch(s.slice(0, s.indexOf(phrase)), /\b(?:no|not|never|except|unless)\b/i);

test('D19a: step 1 reads the contract when its path is given', skip('AC-3', 'the read'), () => {
  holds(step1Sentence(), `${CONTRACT_READ}, `, 'step 1');
  notNegated(step1Sentence(), CONTRACT_READ);
});

test("D19b: with the Plan record's review comments", skip('TC-2', 'the read'), () => {
  assert.ok(step1Sentence().endsWith(`${WITH_REVIEWS}.`), `step 1's sentence does not end: ${WITH_REVIEWS}.`);
});

const NO_ROW = '- The shared contract has no row in the read log, so, like the design doc, it is read in full every time.';
const EVERY_TIME = '"Shared names" (step 6) is run against the body, the design doc and every task of every story you ' +
  'trace, changed or not: a changed row, or a writing task that dropped the write, makes an unchanged item wrong.';
const contractBullet = () => block(reReview(), '- The shared contract ');
const runSentence = () => sentence(contractBullet(), '"Shared names" (step 6)');

test('D20a: a re-review reads the contract in full every time', skip('AC-3', 're-review'), () => {
  // says() drops the list marker.
  says(contractBullet(), NO_ROW.slice(2), 'the bullet of "Re-review" on the contract');
});

test('D20b: "Shared names" is run on every traced story, changed or not, whole', skip('AC-3', 're-review'), () => {
  says(contractBullet(), EVERY_TIME, 'the bullet of "Re-review" on the contract');
});

for (const [id, what, phrase] of [
  ['D20c', 'the body', ' is run against the body, '],
  ['D20d', 'the design doc', ' the body, the design doc and '],
  ['D20e', 'every task of every traced story', ' and every task of every story you trace, '],
  ['D20f', 'changed or not', ' you trace, changed or not:'],
  ['D20g', 'why: an unchanged item can be wrong', ': a changed row, or a writing task that dropped the write, makes an unchanged item wrong.'],
]) {
  test(`${id}: on a re-review, ${what}`, skip('AC-3', 're-review'), () => holds(runSentence(), phrase, 'that sentence'));
}

test('D54: that bullet follows the one on the Story column and stays in the re-review list', skip('AC-3', 're-review'), () => {
  const all = blocks(reReview());
  const story = indexIn(all, (b) => b.startsWith('- Each row of `## Earlier findings`'), 'the bullet on the Story column');
  const at = indexIn(all, (b) => b.startsWith('- The shared contract '), 'the bullet on the contract');
  const full = indexIn(all, (b) => b.startsWith('When the mode is `full`'), 'the paragraph on the mode `full`');
  assert.ok(story < at && at < full, 'the bullet is not between the Story column bullet and "When the mode is `full`"');
});

// ---------------------------------------------------------------------------------------------------------------
// Step 6, "Shared names".

const shared = () => block(step6(), '- **Shared names.**');
const inShared = (s) => says(shared(), s, 'the "Shared names" bullet');

test('D57: step 6 has the bullet "Shared names"', skip('AC-3', 'the check'), () => inShared('**Shared names.**'));

test('D58: it follows the "Departures" bullet', skip('AC-3', 'the check'), () => {
  const all = blocks(step6());
  const at = indexIn(all, (b) => b.startsWith('- **Shared names.**'), 'the "Shared names" bullet');
  assert.ok((all[at - 1] || '').startsWith('- **Departures.**'), 'the bullet does not follow "Departures"');
});

test('D59: every traced story is checked against the contract', skip('AC-3', 'the check'), () => {
  inShared('With a shared contract in your prompt, check every story you trace against it.');
});

const UNWRITTEN = "A task that reads a name of the contract when no task of the story its row's `Written by` names " +
  'writes it is a BLOCKER on the reading story, and so it is when that story has no tasks yet.';
const unwritten = () => sentence(shared(), 'A task that reads a name of the contract');

test('D21: a read with no writing task is a BLOCKER, whole', skip('AC-3', 'no writing task'), () => inShared(UNWRITTEN));

test('D21a: it is a BLOCKER on the reading story', skip('AC-3', 'no writing task'), () => {
  holds(unwritten(), "when no task of the story its row's `Written by` names writes it is a BLOCKER on the reading story,",
    'that sentence');
});

test('D21b: and so when the writing story has no tasks yet', skip('AC-3', 'no writing task'), () => {
  holds(unwritten(), ', and so it is when that story has no tasks yet.', 'that sentence');
});

const SPELLED = 'A story body (its `AC-n` and `TC-n`), a design doc or a task that spells a name of the contract ' +
  'another way, or says of it something that contradicts its row or the file, is a BLOCKER: a finding, never a variant.';
const spelled = () => after(shared(), 'A task that reads a name of the contract');

test('D22a: another spelling or a contradiction is a BLOCKER, whole', skip('AC-3', 'a variant'), () => inShared(SPELLED));

for (const [id, what, phrase] of [
  ['D22a1', 'in a story body, AC-n and TC-n', 'A story body (its `AC-n` and `TC-n`), '],
  ['D22a2', 'in a design doc', '), a design doc or '],
  ['D22a3', 'in a task', ' or a task that spells '],
  ['D22a4', 'another spelling', ' that spells a name of the contract another way, or '],
  ['D22a5', 'a contradiction of the row or the file', ' or says of it something that contradicts its row or the file, is a BLOCKER:'],
  ['D22a6', 'a finding, never a variant', ': a finding, never a variant.'],
]) {
  test(`${id}: ${what}`, skip('AC-3', 'a variant'), () => holds(spelled(), phrase, 'that sentence'));
}

test('D22c: the bullet does not count whatever the row does not say', skip('AC-3', 'a variant'), () => {
  assert.doesNotMatch(shared(), /something its row does not/i);
});

test('D22b: saying more about a name than its row holds is not a finding', skip('AC-3', 'no false finding'), () => {
  inShared('Saying more about a name than its row holds is not a finding.');
});

test('D23: a use with no citation is a BLOCKER', skip('AC-2', 'the citation'), () => {
  inShared('A design doc or a task that uses a name of the contract and does not cite the file is a BLOCKER.');
});

const NOT_A_ROW = "A name two stories' tasks both use that is not a row is a BLOCKER on each of the two, unless the " +
  'code already has it and no story of the plan changes it: check the code.';
const notARow = () => sentence(shared(), "A name two stories' tasks both use");

test('D24a: a shared name that is not a row is a BLOCKER on both, whole', skip('AC-1', 'a missing name'), () => {
  inShared(NOT_A_ROW);
});

test('D24b: but not one the code has and no story of the plan changes', skip('AC-1', 'the code\'s own names'), () => {
  holds(notARow(), 'on each of the two, unless the code already has it and no story of the plan changes it:', 'that sentence');
});

test('D24c: that exception is checked in the code', skip('AC-1', 'the code\'s own names'), () => {
  holds(notARow(), ' no story of the plan changes it: check the code.', 'that sentence');
});

test('D25: a story that uses a name and is not in its row is a BLOCKER', skip('AC-2', 'a reader not listed'), () => {
  inShared("A story whose tasks use a row's name when it is neither the row's `Written by` nor in its `Read by` is a " +
    'BLOCKER on that story.');
});

const NO_PATH = 'A plan of more than one story with `none` for the path is a BLOCKER on every story traced.';
const NOT_PASSED = 'So is one whose latest comment on the Plan record opening `# Shared contract review:` is not a ' +
  'PASS: an earlier PASS under a later RETURN does not count.';
const STALE = "So is one whose latest review carries a fingerprint that is not the file's now.";

test('D26a: more than one story and no contract is a BLOCKER', skip('AC-2', 'no contract'), () => {
  inShared(NO_PATH);
  assert.doesNotMatch(sentence(shared(), 'A plan of more than one story'), /\bpass\b|fingerprint/i);
});

test('D26b: a latest review that is not a PASS, an earlier PASS not counting', skip('TC-2', 'the review in force'), () => {
  inShared(NOT_PASSED);
  assert.doesNotMatch(sentence(shared(), 'So is one whose latest comment'), /fingerprint|\bnone\b/i);
});

test('D26c: a latest review of another fingerprint', skip('TC-2', 'the fingerprint'), () => {
  inShared(STALE);
  assert.doesNotMatch(sentence(shared(), 'So is one whose latest review carries'), /\bpass\b|\bnone\b/i);
});

test('D60: "So is one" follows the plan it speaks of', skip('TC-2', 'the review in force'), () => {
  const all = sentences(shared());
  const at = indexIn(all, (s) => s === NO_PATH, NO_PATH);
  assert.deepEqual(all.slice(at + 1, at + 3), [NOT_PASSED, STALE]);
});

const WHICH_COMMAND = 'The file\'s fingerprint is what the command under "Mode contract" prints for it.';

test('D77: the bullet says which command gives the file\'s fingerprint', skip('TC-2', 'the one command'), () => {
  const all = sentences(shared());
  const at = indexIn(all, (s) => s === WHICH_COMMAND, WHICH_COMMAND);
  assert.equal(all[at - 1], STALE);
});

const COUNT = "Count the plan's stories as the planner does: the issues of the project with a `# Interview closed` " +
  'comment or tasks.';

test('D27a: a story is counted by its comment or tasks', skip('AC-1', 'the count'), () => inShared(COUNT));

test('D27b: a cancelled issue is not counted, a done story is', skip('AC-1', 'the count'), () => {
  inShared('A `cancelled` issue is not counted; a `done` story is.');
  assert.doesNotMatch(shared().replace(/`/g, ''), /done or cancelled/i);
});

test('D27c: the Plan record is not counted', skip('AC-1', 'the count'), () => inShared('The Plan record is not counted.'));

test('D27d: pasted items are counted as given', skip('AC-1', 'the count'), () => {
  inShared('Where the items were pasted, count the stories you were given.');
});

test('D28: a restatement that agrees word for word is a NOTE', skip('AC-2', 'a restatement'), () => {
  inShared('A restatement that agrees with its row word for word is a NOTE.');
});

const WRITER = 'To judge the first case, read the tasks of the writing story in Leeway even when it is not a story ' +
  'you were asked to trace, and log them in the read log; where the items were pasted, they come pasted, and a ' +
  'writing story whose tasks you were not given is an item you cannot read.';
const writer = () => sentence(shared(), 'To judge the first case');

test("D29: the writing story's tasks are read, logged or missed, whole", skip('AC-3', 'the writer\'s tasks'), () => {
  inShared(WRITER);
});

for (const [id, what, phrase] of [
  ['D29a', 'read even when not traced', 'read the tasks of the writing story in Leeway even when it is not a story you were asked to trace,'],
  ['D29b', 'logged in the read log', ' and log them in the read log;'],
  ['D29c', 'pasted where the items were', '; where the items were pasted, they come pasted,'],
  ['D29d', 'a missing one is an item it cannot read', ' and a writing story whose tasks you were not given is an item you cannot read.'],
]) {
  test(`${id}: the writing story's tasks are ${what}`, skip('AC-3', 'the writer\'s tasks'), () => {
    holds(writer(), phrase, 'that sentence');
  });
}

test('D61: the first case is the one that sentence comes after', skip('AC-3', 'the writer\'s tasks'), () => {
  const all = sentences(shared());
  const first = indexIn(all, (s) => s === UNWRITTEN, 'the read with no writing task');
  const blockers = indexIn(all, (s) => / is a BLOCKER\b/.test(s), 'a BLOCKER sentence');
  assert.equal(blockers, first, 'the read with no writing task is not the first case');
  assert.ok(indexIn(all, (s) => s.startsWith('To judge the first case'), 'the sentence on the first case') > first);
});

// ---------------------------------------------------------------------------------------------------------------
// "Findings".

const tagRow = (tag) => norm(pick(findings().split('\n'), (line) => line.startsWith(`| **${tag}** |`), `the ${tag} row`));
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const CASES = [
  ['D30a', 'AC-3', 'a contract name a task reads that no task writes'],
  ['D30b', 'AC-3', 'a contract name spelled otherwise than its row, or described in a way that contradicts it'],
  ['D30c', 'AC-2', 'a contract name used with no citation of the file'],
  ['D30d', 'AC-1', 'a shared name the contract lacks'],
  ['D30e', 'AC-2', 'a story that uses a contract name and is not in its row'],
  ['D30f', 'TC-2', 'a plan of more than one story with no shared contract whose latest review passed the file as it is'],
];
// The case ends the cell or the next one follows it.
const rowCase = (text) => assert.match(tagRow('BLOCKER'), new RegExp(`; ${escape(text)}(?:;| \\|)`));

for (const [id, criterion, text] of CASES) {
  test(`${id}: the BLOCKER row names ${text}`, skip(criterion, 'the BLOCKER row'), () => rowCase(text));
}

test('D30g: the QUESTION and NOTE rows name no contract', skip('TC-3', 'the tag rows'), () => {
  rowCase(CASES[0][2]);
  for (const tag of ['QUESTION', 'NOTE']) assert.doesNotMatch(tagRow(tag), /contract/i, `the ${tag} row names a contract`);
});

// ---------------------------------------------------------------------------------------------------------------
// "The report".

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
const fence = (n) => {
  const all = fences();
  assert.ok(all.length > n, `"The report" has no fenced block number ${n + 1}`);
  return all[n];
};

const SHARED_LINE = '**Shared contract:** `<path>` and its fingerprint, or `none`.';
const coverage = () => fence(0).lines;
const at = (lines, line) => indexIn(lines, (l) => l === line, `the line ${line}`);

test('D31a: the coverage report has the Shared contract line', skip('TC-2', 'the coverage report'), () => {
  at(coverage(), SHARED_LINE);
});

test("D31b: that line is under the read log's table", skip('TC-2', 'the coverage report'), () => {
  const lines = coverage();
  const header = at(lines, '| Item | Kind | Title, verbatim | Read via | Criteria found | Fingerprint |');
  assert.ok(at(lines, SHARED_LINE) > header + 1, 'the line is not after the read log table');
});

test('D31c: and before ## Earlier findings', skip('TC-2', 'the coverage report'), () => {
  const lines = coverage();
  assert.ok(at(lines, SHARED_LINE) < at(lines, '## Earlier findings'), 'the line is not before ## Earlier findings');
});

const TITLE = '# Shared contract review: PASS | RETURN — <project id>';
const contract = () => {
  const { lines } = fence(1);
  assert.equal(lines[0], TITLE, 'the second fenced block is not the contract review\'s');
  return lines;
};
// The lines under a heading of the contract template, up to its next heading, blank ones dropped.
const part = (heading) => {
  const lines = contract();
  const body = lines.slice(at(lines, heading) + 1);
  const end = body.findIndex((line) => line.startsWith('## '));
  return (end < 0 ? body : body.slice(0, end)).filter((line) => line.trim());
};

test('D32a: the second fenced block is introduced as the mode\'s report', skip('TC-1', 'the report template'), () => {
  assert.match(fence(1).before, /^In the mode `contract` the report is this instead[.:]?$/);
});

test('D32b: it opens # Shared contract review: PASS | RETURN — <project id>', skip('TC-1', 'the report template'), () => {
  contract();
});

test('D32i: exactly one line of the file opens # Plan coverage:', skip('TC-1', 'no second coverage report'), () => {
  contract();
  assert.equal(reviewer.split('\n').filter((line) => /^\s*# plan coverage:/i.test(line)).length, 1);
});

test('D63: it carries the proof of life', skip('TC-1', 'the report template'), () => {
  at(contract(), '<proof of life output, verbatim>');
});

test('D32c: it carries a Fingerprint', skip('TC-2', 'the report template'), () => {
  holds(contract().join('\n'), '**Fingerprint:**', 'the contract template');
});

test('D64: the Contract line, as the release\'s contract gives it', skip('TC-2', 'the report template'), () => {
  at(contract(), '**Contract:** `<path>` · **Fingerprint:** `<12 hex>`');
});

test('D65: its read log has a Repository and a Fingerprint column', skip('TC-1', 'the report template'), () => {
  assert.deepEqual(part('## Read log'),
    ['| Item | Kind | Title, verbatim | Read via | Repository | Fingerprint |', '|---|---|---|---|---|---|']);
});

const NAMES_HEADER = '| Name | Kind | Written by | Read by | Status |';
const namesRow = () => {
  const lines = part('## Names');
  return pick(lines, (line) => line.startsWith('| | | `<story>` |'), 'the example row of ## Names');
};

test('D66: its ## Names table', skip('AC-1', 'the report template'), () => {
  assert.deepEqual(part('## Names').slice(0, 2), [NAMES_HEADER, '|---|---|---|---|---|']);
});

test('D67: the example row and its statuses, whole', skip('AC-1', 'the report template'), () => {
  assert.equal(namesRow(), '| | | `<story>` | `<story>`, `<story>` | holds / no writer / two writers / not a story of ' +
    'the plan / a reader not listed: `<story>` / worded otherwise in `<story>` / a product decision / not shared |');
});

for (const [id, criterion, status] of [
  ['D67a', 'AC-1', '| holds / '],
  ['D67b', 'AC-1', ' / no writer / '],
  ['D67c', 'AC-1', ' / two writers / '],
  ['D67d', 'AC-1', ' / not a story of the plan / '],
  ['D32d', 'AC-1', ' / a reader not listed: `<story>` / '],
  ['D67e', 'AC-3', ' / worded otherwise in `<story>` / '],
  ['D67f', 'AC-3', ' / a product decision / '],
  ['D67g', 'AC-1', ' / not shared |'],
]) {
  test(`${id}: a status of a name is${status.replace(/\|/g, '')}`, skip(criterion, 'the statuses'), () => {
    holds(namesRow(), status, 'the example row of ## Names');
  });
}

test('D68: it has ## Shared names the contract lacks, with its table', skip('AC-1', 'the report template'), () => {
  assert.deepEqual(part('## Shared names the contract lacks').slice(0, 2),
    ['| Name | Stories | Where each uses it |', '|---|---|---|']);
});

test('D70: with none, the stories read are named', skip('AC-1', 'the report template'), () => {
  assert.equal(part('## Shared names the contract lacks')[2], 'Write "none", with the stories read.');
});

test('D32e: its findings table has a Stories column', skip('TC-3', 'the report template'), () => {
  assert.deepEqual(part('## Findings').slice(0, 2),
    ['| # | Tag | Stories | Finding | Location | What would close it |', '|---|---|---|---|---|---|']);
});

test('D71: a finding is a BLOCKER or a NOTE', skip('TC-3', 'the report template'), () => {
  assert.equal(part('## Findings')[2], '| 1 | BLOCKER / NOTE | | | | |');
});

test('D74: its parts, in order', skip('TC-3', 'the report template'), () => {
  assert.deepEqual(contract().filter((line) => line.startsWith('## ')), [
    '## Read log', '## Names', '## Shared names the contract lacks', '## Findings', '## Not examined', '## Summary',
  ]);
});

for (const [id, heading] of [
  ['D32f', 'Questions for the human'],
  ['D32g', 'Earlier findings'],
  ['D32h', 'Verdict per story'],
]) {
  test(`${id}: the contract template has no ## ${heading}`, skip('TC-3', 'the report template'), () => {
    assert.doesNotMatch(contract().join('\n'), new RegExp(`## ${heading}`, 'i'));
  });
}
