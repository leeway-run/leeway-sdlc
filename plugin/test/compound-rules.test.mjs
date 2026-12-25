import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-265.2: the `## Compound rules` section, the trace step, the delegation precondition and the reviewer's read.
// Text pins on the planner's skill (PI) and the divergence reviewer (DR). C1 to C15 are the pins of
// docs/archive/lwy-265-make-the-planning-step-smoother.md, "The pins"; C16 on are the rules of its Texts with no row there.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (...parts) => readFileSync(join(plugin, ...parts), 'utf8').replace(/\r\n/g, '\n');

const reviewer = read('agents', 'sdlc-divergence-reviewer.md');
const skill = read('skills', 'plan-implementation', 'SKILL.md');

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

// The planner's skill (PI).
const step4 = () => present(section(skill, '## 4. Two lists, and never one'), 'PI step 4');
const rules = () => present(section(step4(), '### Compound rules'), 'PI step 4 "Compound rules"');
const trace = () => present(section(skill, '### Trace it yourself first'), 'PI "Trace it yourself first"');
const delegation = () => present(section(skill, '### Delegate to the divergence reviewer with ids, not a story'),
  'PI "Delegate to the divergence reviewer"');
const DELEGATE = 'Delegate to the **sdlc-divergence-reviewer** agent';
// The delegation section above the paragraph that delegates.
const beforeDelegating = () => {
  const all = blocks(delegation());
  return all.slice(0, indexIn(all, (b) => b.startsWith(DELEGATE), 'the paragraph that delegates')).join('\n\n');
};
const doneWhen = () => present(section(skill, '## Done when'), 'PI "Done when"');

// The reviewer (DR).
const receives = () => present(section(reviewer, '## What you receive, and what you must not'), 'DR "What you receive"');
const hazardStep = () => present(section(reviewer, '### 5. Work the hazard register'), 'DR step 5');
const findings = () => present(section(reviewer, '## Findings'), 'DR "Findings"');
const tagRow = (tag) => {
  const row = findings().split('\n').find((line) => line.startsWith(`| **${tag}** |`));
  assert.ok(row, `DR "Findings" has no ${tag} row`);
  return row;
};

// The strings of the design's Texts.
const PASS_BULLET = "- Where the compound rules are: the design doc's `## Compound rules` section, or the story comment opening `# Sweeps`.";
const TABLE_HEADER = '| Rule | Where in the code | Condition | The check in which only it fails | Task |';
const FIRST_ROW = '| who may open a report | `<file>:<line>` | the viewer is a member | `<test>`: a non-member, every other condition met | `<task>` |';
const SECOND_ROW = '| | | the report is published | `<test>`: a draft, every other condition met | `<task>` |';
const DONE = 'Every plan has its `## Compound rules` section, the table or "none" with what was read, in the design doc or in the story comment opening `# Sweeps`.';
const MISSING = 'A missing `## Compound rules` section is a BLOCKER, as a missing sweep is.';
const CLAIM = "**The plan's `## Compound rules` section is the planner's claim, not your list.**";

// The precondition of the delegation.

test('C1: the precondition is the first paragraph, directly before the one that delegates', { skip: 'red-test-TC-2: the plan is not delegated without the section' }, () => {
  const all = blocks(delegation());
  assert.ok(all[1]?.startsWith('**No `## Compound rules` section, no delegation**'),
    'the first paragraph of "Delegate to the divergence reviewer" is not the compound-rules precondition');
  assert.ok(all[2]?.startsWith(DELEGATE), 'the precondition is not directly before the paragraph that delegates');
});

test('C2a: a plan with no ## Compound rules section is not delegated', { skip: 'red-test-AC-2: a plan with such a rule and no table is not sent to review' }, () => {
  says(beforeDelegating(), '**No `## Compound rules` section, no delegation**: write it first (step 4).', 'PI, before delegating,');
});

test('C2b: a table with a condition that has no check is not sent', { skip: 'red-test-TC-2: not delegated with a condition that has no check' }, () => {
  says(beforeDelegating(), 'A table with a condition that has no check is not sent.', 'PI, before delegating,');
});

test('C2c: a table with one check for two conditions is not sent', { skip: 'red-test-TC-2: not delegated with one check serving two conditions' }, () => {
  says(beforeDelegating(), 'A table with one check for two conditions is not sent.', 'PI, before delegating,');
});

test('C3: the precondition holds for every delegation, a re-review included', { skip: 'red-test-TC-2: a precondition of every delegation' }, () => {
  says(beforeDelegating(), 'This holds for every delegation of this section, a re-review included.', 'PI, before delegating,');
});

test('C4: the pass list tells the reviewer where the compound rules are', { skip: 'red-test-TC-2: the reviewer is told where the section is' }, () => {
  const all = blocks(delegation());
  const pass = indexIn(all, (b) => b.startsWith(DELEGATE), 'the paragraph that delegates');
  assert.ok(all.slice(pass + 1).includes(PASS_BULLET), `the pass list has no item: ${PASS_BULLET}`);
});

test('C24: that item of the pass list follows the one on the sweeps', { skip: 'red-test-TC-2: the reviewer is told where the section is' }, () => {
  const all = blocks(delegation());
  const sweeps = indexIn(all, (b) => b.startsWith('- Where the sweeps are:'), 'the pass list item on the sweeps');
  assert.equal(all[sweeps + 1], PASS_BULLET);
});

// The section the plan writes.

test('C16: "Compound rules" follows the hazard list paragraph and precedes "The three sweeps"', { skip: 'red-test-AC-2: each rule made of conditions is tabled' }, () => {
  const all = blocks(step4());
  const at = indexIn(all, (b) => b === '### Compound rules', 'the "Compound rules" heading in step 4');
  assert.ok(all[at - 1].startsWith('**Do not turn the hazard list into the task list.**'),
    '"Compound rules" does not follow the paragraph on the hazard list');
  const headings = step4().split('\n').filter((line) => line.startsWith('### '));
  assert.equal(headings[headings.indexOf('### Compound rules') + 1], '### The three sweeps');
});

test('C18: the design doc has ## Compound rules after the hazard table and before ## Sweeps', { skip: 'red-test-TC-2: the design doc has ## Compound rules' }, () => {
  says(rules(), 'The design doc has a section `## Compound rules`, after the hazard table and before `## Sweeps`.', 'PI "Compound rules"');
});

test('C6: a type with no design doc has the section in the # Sweeps comment', { skip: 'red-test-TC-2: or the # Sweeps comment where the type has no design doc' }, () => {
  says(rules(), "Where the type's plan step writes no design doc, it is a section of the story comment opening `# Sweeps`.", 'PI "Compound rules"');
});

test('C13a: the table has one row per condition, never one row per rule', { skip: 'red-test-AC-2: one row per condition' }, () => {
  says(rules(), 'It holds this table, with one row per condition, never one row per rule:', 'PI "Compound rules"');
});

test('C13b: the table has its five columns', { skip: 'red-test-TC-2: the condition, the check in which only it fails and the task that writes it' }, () => {
  const lines = rules().split('\n');
  const at = indexIn(lines, (line) => line === TABLE_HEADER, 'the table header of "Compound rules"');
  assert.equal(lines[at + 1], '|---|---|---|---|---|');
});

test('C19a: the example gives the first condition of a rule a row, with a check that fails on it alone', { skip: 'red-test-AC-2: the check in which only that condition fails' }, () => {
  const lines = rules().split('\n');
  const at = indexIn(lines, (line) => line === TABLE_HEADER, 'the table header of "Compound rules"');
  assert.equal(lines[at + 2], FIRST_ROW);
});

test('C19b: the example gives the second condition of the same rule its own row', { skip: 'red-test-AC-2: one row per condition' }, () => {
  const lines = rules().split('\n');
  const at = indexIn(lines, (line) => line === TABLE_HEADER, 'the table header of "Compound rules"');
  assert.equal(lines[at + 3], SECOND_ROW);
});

test('C5a: the conditions are listed from the code, not from the story', { skip: 'red-test-TC-2: one row per condition, from the code' }, () => {
  says(rules(), 'List the conditions from the code (the predicate, the gate method, the query), not from the story.', 'PI "Compound rules"');
});

test('C21: a rule the plan builds is listed from the design, with its task', { skip: 'red-test-TC-2: each condition with the task that writes it' }, () => {
  says(rules(), 'A rule the plan builds is listed from the design, with the task that builds it in place of a line.', 'PI "Compound rules"');
});

test('C13c: no test or fixture serves two conditions', { skip: 'red-test-TC-2: not with one check serving two conditions' }, () => {
  says(rules(), 'Each condition has a test or fixture of its own, and no test or fixture serves two conditions.', 'PI "Compound rules"');
});

test('C7: "none" comes with the criteria checked and the files read', { skip: 'red-test-TC-2: or "none" with what was read' }, () => {
  says(rules(), 'With no such rule, the section holds the one word "none", followed by the criteria that were checked and the files read for them.',
    'PI "Compound rules"');
});

test('C22: the table lists rules and their checks', { skip: 'red-test-AC-2: each rule with its check' }, () => {
  says(rules(), 'The table lists rules and their checks.', 'PI "Compound rules"');
});

test('C23: the table is not the criterion-to-task mapping, which is still written nowhere', { skip: 'red-test-AC-3: nothing else about planning changes' }, () => {
  says(rules(), 'It is not the criterion-to-task mapping of step 8, which is still written nowhere.', 'PI "Compound rules"');
});

// The hazard register's paragraph on compound rules.

test('C15: the compound-rule paragraph sends its rows to ## Compound rules and keeps its sentences', { skip: 'red-test-AC-2: the rows are tabled' }, () => {
  const all = blocks(step4());
  const at = indexIn(all, (b) => b.startsWith('**A rule made of conditions gets one row per condition.**'), 'the compound-rule paragraph');
  assert.equal(all[at], '**A rule made of conditions gets one row per condition.** When a criterion depends on a rule built from N ' +
    'conditions — an access gate, a status filter, an eligibility check — list the conditions from the code, not from ' +
    'the story, and give each its own row, proven by a check in which **only that condition fails**. A fixture that ' +
    'fails two conditions proves neither. The rows go in `## Compound rules`, below.');
});

// Trace it yourself first.

test('C5b: the trace names the rule in the code for every AC and TC clause', { skip: 'red-test-TC-2: one row per condition, from the code' }, () => {
  holds(trace(), 'Then name, for every AC and TC clause, the rule in the code it depends on:', 'PI "Trace it yourself first"');
});

test('C14: in the trace, a rule of more than one condition has a row per condition', { skip: 'red-test-AC-2: one row per condition before the first review' }, () => {
  holds(trace(), 'it depends on: a rule with more than one condition has a row per condition in `## Compound rules` (step 4),',
    'PI "Trace it yourself first"');
});

test('C20: in the trace, each row has a test of its own', { skip: 'red-test-TC-2: not with one check serving two conditions' }, () => {
  holds(trace(), '(step 4), and each row has a test of its own.', 'PI "Trace it yourself first"');
});

test('C25: the new sentence follows the sweeps one, and "written nowhere" stays last', { skip: 'red-test-AC-3: the mapping is still written nowhere' }, () => {
  const all = sentences(trace());
  const sweeps = indexIn(all, (s) => s.startsWith('Check your own three sweeps the same way (step 4):'), 'the sentence on the three sweeps');
  assert.ok(all[sweeps + 1]?.startsWith('Then name, for every AC and TC clause,'), 'the new sentence does not follow the sweeps sentence');
  assert.equal(all.length, sweeps + 3, 'one sentence, and only one, follows the new one');
  assert.ok(all[sweeps + 2].startsWith('The mapping is written nowhere:'), '"The mapping is written nowhere" is not last');
  assert.ok(!norm(trace()).includes('The check in which only it fails'), 'the section quotes the table\'s column header');
});

// Done when.

test('C8: "Done when" asks for the section, the table or "none" with what was read', { skip: 'red-test-TC-2: the design doc or the # Sweeps comment has ## Compound rules' }, () => {
  says(doneWhen(), DONE, 'PI "Done when"');
});

test('C26: that sentence of "Done when" follows the one on the sweeps', { skip: 'red-test-TC-2: the design doc or the # Sweeps comment has ## Compound rules' }, () => {
  const all = sentences(doneWhen());
  const sweeps = indexIn(all, (s) => s.startsWith('Plus: Every plan has its three sweeps recorded:'), 'the sentence on the sweeps');
  assert.equal(all[sweeps + 1], DONE);
});

// The reviewer.

test('C9: the reviewer receives where the compound rules are, after the sweeps, and nothing else', { skip: 'red-test-TC-2: the reviewer is told where the section is' }, () => {
  const added = "**where the compound rules are** (the design doc's `## Compound rules` section or the story comment opening `# Sweeps`)";
  holds(receives(), added, 'DR "What you receive"');
  assert.match(norm(receives()), /\*\*where the sweeps are\*\* \([^)]*\),? and \*\*where the compound rules are\*\* \([^)]*\)\. Nothing else, /,
    'the new item does not follow the sweeps inside the list that "Nothing else" closes');
});

test('C27: the reviewer is told, beside the sweeps, where the compound rules are', { skip: 'red-test-TC-2: the reviewer is told where the section is' }, () => {
  const paragraph = blocks(receives()).find((b) => b.startsWith('The sweeps are in the design doc'));
  assert.ok(paragraph, 'DR "What you receive" has no paragraph on where the sweeps are');
  says(paragraph, "The compound rules are in the design doc's `## Compound rules` section or in that `# Sweeps` comment, where your prompt says.",
    'DR\'s paragraph on where the sweeps are');
});

test('C28: the plan\'s section is the planner\'s claim, not the reviewer\'s list', { skip: 'red-test-TC-2: one row per condition, from the code' }, () => {
  says(hazardStep(), CLAIM, 'DR step 5');
});

test('C29: the reviewer lists the conditions from the code itself and compares', { skip: 'red-test-TC-2: one row per condition, from the code' }, () => {
  says(hazardStep(), 'Read it where your prompt says, list the conditions from the code yourself as above, and compare.', 'DR step 5');
});

test('C10: a missing ## Compound rules section is a BLOCKER, and step 5 still reads the code', { skip: 'red-test-TC-2: the reviewer reports a missing section as a BLOCKER' }, () => {
  says(hazardStep(), MISSING, 'DR step 5');
  says(hazardStep(), "List its conditions from there, not from the plan's description of it.", 'DR step 5');
});

test('C30: that paragraph closes step 5, after the one on a condition with no check', { skip: 'red-test-TC-2: the reviewer reports a missing section as a BLOCKER' }, () => {
  const all = blocks(hazardStep());
  const at = indexIn(all, (b) => b.startsWith("**The plan's `## Compound rules` section"), 'the paragraph on the plan\'s section');
  assert.ok(all[at - 1].endsWith('**A condition with no isolating check is a BLOCKER.**'),
    'the paragraph does not follow "A condition with no isolating check is a BLOCKER."');
  assert.equal(at, all.length - 1, 'the paragraph does not close step 5');
});

test('C11: ## Sweeps read in the report says whether ## Compound rules is there', { skip: 'red-test-TC-2: a missing section is reported' }, () => {
  const lines = reviewer.split('\n');
  const from = indexIn(lines, (line) => line === '## Sweeps read', 'the template\'s ## Sweeps read');
  const length = indexIn(lines.slice(from), (line) => line === '## Compound rules', 'the template\'s ## Compound rules');
  says(lines.slice(from + 1, from + length).join('\n'), "Then the plan's `## Compound rules` section: present / missing.",
    'the template\'s ## Sweeps read');
});

test('C12: the BLOCKER row names a missing section, and no other row names the compound rules', { skip: 'red-test-TC-2: the reviewer reports a missing section as a BLOCKER' }, () => {
  holds(tagRow('BLOCKER'), 'a missing `## Compound rules` section', 'the BLOCKER row');
  for (const tag of ['QUESTION', 'NOTE']) {
    assert.ok(!norm(tagRow(tag)).includes('Compound rules'), `the ${tag} row names the compound rules`);
  }
});

test('C31: the missing section is the last of the BLOCKER row\'s cases', { skip: 'red-test-TC-2: the reviewer reports a missing section as a BLOCKER' }, () => {
  assert.ok(norm(tagRow('BLOCKER')).endsWith('a blast-radius item with no owner or reason; a missing `## Compound rules` section |'),
    'the BLOCKER row does not end with the missing section');
});
