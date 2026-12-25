import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (...parts) => readFileSync(join(plugin, ...parts), 'utf8').replace(/\r\n/g, '\n');

const reviewer = read('agents', 'sdlc-divergence-reviewer.md');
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
const blocks = (text) => text.split(/\n\n|\n(?=- |\d+\. )/).map(norm);
const sentences = (text) => norm(text).split(/(?<=[.!?;])\s+/);

// A section that is missing or renamed must fail the pin, never satisfy a negative one.
function present(text, name) {
  assert.ok(text, `${name} is missing`);
  return text;
}
function holds(text, phrase, where) {
  assert.ok(norm(text).includes(phrase), `${where} does not say: ${phrase}`);
}
// Ignores case, so a capitalised form is refused too.
function lacks(text, phrase, where) {
  assert.ok(!norm(text).toLowerCase().includes(phrase.toLowerCase()), `${where} still says: ${phrase}`);
}

// The reviewer (DR).
const findings = () => present(section(reviewer, '## Findings'), 'DR "Findings"');
const verdictRules = () => present(section(reviewer, '## Verdict rules'), 'DR "Verdict rules"');
const reReview = () => present(section(reviewer, '## Re-review'), 'DR "Re-review"');
const theReport = () => present(section(reviewer, '## The report'), 'DR "The report"');
const FENCE = /```markdown\n([\s\S]*?)\n```/;
const template = () => present((FENCE.exec(theReport()) || [])[1] || '', 'DR report template');
// The prose of "The report" that follows the fenced template.
const afterTemplate = () => {
  const report = theReport();
  const fence = FENCE.exec(report);
  assert.ok(fence, 'DR report template is missing');
  return present(report.slice(fence.index + fence[0].length).trim(), 'the prose after the DR report template');
};
// The lines of the template from one "## " line up to the next.
const part = (heading) => {
  const lines = template().split('\n');
  const start = lines.indexOf(heading);
  assert.ok(start >= 0, `the report template has no "${heading}" line`);
  const next = lines.findIndex((line, i) => i > start && line.startsWith('## '));
  return { lines: lines.slice(start, next < 0 ? lines.length : next), next: lines[next] };
};

// The planner's skill (PI), step 8 and step 0.
const post = () => present(section(skill, '### Post the full report, then stop at the gate'), 'PI "Post the full report"');
const gateReply = () => present(section(skill, '### Gate the reply'), 'PI "Gate the reply"');
const questions = () => present(section(skill, '### The QUESTIONs'), 'PI "The QUESTIONs"');
const countSpan = () => {
  const from = skill.indexOf('Count its coverage reports');
  const last = 'Three or more: do not re-plan';
  const to = skill.indexOf(last, from);
  assert.ok(from >= 0 && to > from, 'PI step 0 has no coverage report count paragraph');
  return skill.slice(from, to + last.length);
};
// The first list item of "Post the full report" that holds the phrase.
const item = (phrase) => {
  const found = blocks(post()).find((b) => b.startsWith('- ') && b.includes(phrase));
  assert.ok(found, `no list item of "Post the full report" says: ${phrase}`);
  return found;
};
const bullet = (opening) => {
  const found = blocks(gateReply()).find((b) => b.startsWith(opening));
  assert.ok(found, `"Gate the reply" has no bullet opening: ${opening}`);
  return found;
};
const truncatedRow = () => {
  const row = gateReply().split('\n').find((line) => line.startsWith('| **Truncated report** |'));
  assert.ok(row, '"Gate the reply" has no "Truncated report" row');
  return row;
};

// The reviewer names the story.

test('R1: the ## Findings table of the report has a Story column', { skip: 'red-test-TC-1' }, () => {
  assert.ok(part('## Findings').lines.includes('| # | Tag | Story | Finding | Location | What would close it |'),
    'the ## Findings header has no Story column');
});

test('R2: the ## Hazards table of the report has a Story column', { skip: 'red-test-TC-1' }, () => {
  assert.ok(part('## Hazards').lines.some((l) => l.startsWith('| Hazard | Story |')),
    'the ## Hazards header has no Story column after Hazard');
  assert.ok(part('## Hazards').lines.includes('| Hazard | Story | Owning task | Closing check | Status |'),
    'the ## Hazards header is not the whole header of the design');
});

test('R3: the ## Compound rules table of the report has a Story column', { skip: 'red-test-TC-1' }, () => {
  assert.ok(part('## Compound rules').lines.some((l) => l.startsWith('| Rule | Story |')),
    'the ## Compound rules header has no Story column after Rule');
  assert.ok(part('## Compound rules').lines.includes('| Rule | Story | Where in the code | Condition | Isolating check | Status |'),
    'the ## Compound rules header is not the whole header of the design');
});

test('R4: the ## Earlier findings table of the report has a Story column', { skip: 'red-test-TC-1' }, () => {
  assert.ok(part('## Earlier findings').lines.includes('| Finding | Story | Status | Why |'),
    'the ## Earlier findings header has no Story column');
});

test('R5: the report has ## Verdict per story directly before ## Findings', { skip: 'red-test-TC-1' }, () => {
  const verdicts = part('## Verdict per story');
  assert.ok(verdicts.lines.includes('| Story | BLOCKERs | QUESTIONs | Verdict |'), 'the verdict table header is missing');
  assert.equal(verdicts.next, '## Findings');
});

test('R6: every finding names exactly one story', { skip: 'red-test-TC-1' }, () => {
  holds(findings(), 'Every finding names exactly one story of the plan', 'DR "Findings"');
});

test('R7: a shared finding is written once per story it holds back, never for all stories', { skip: 'red-test-AC-1' }, () => {
  holds(findings(), 'once per story it holds back', 'DR "Findings"');
  holds(findings(), 'what in that story is affected', 'DR "Findings"');
  const all = sentences(reviewer).filter((s) => s.toLowerCase().includes('all stories'));
  assert.ok(all.length > 0, 'DR no longer mentions "all stories"');
  for (const s of all) assert.ok(s.includes('never'), `a sentence allows "all stories": ${s}`);
});

test('R8: a shared finding that holds back no story is a NOTE on the first traced story', { skip: 'red-test-AC-1' }, () => {
  holds(findings(), 'A shared finding that holds back no story is a NOTE on the first traced story of the read log', 'DR "Findings"');
});

// The verdict per story.

test('R9a: a story with a BLOCKER of its own is RETURN', { skip: 'red-test-TC-1' }, () => {
  holds(verdictRules(), 'A story with a BLOCKER of its own is RETURN.', 'DR "Verdict rules"');
});

test('R9b: no BLOCKER and a QUESTION of its own is PASS WITH DECISIONS', { skip: 'red-test-TC-1' }, () => {
  holds(verdictRules(), 'A story with no BLOCKER and a QUESTION of its own is PASS WITH DECISIONS.', 'DR "Verdict rules"');
});

test('R9c: a story with neither is PASS whatever another story\'s verdict is', { skip: 'red-test-TC-1' }, () => {
  holds(verdictRules(), "A story with neither is PASS, whatever another story's verdict is.", 'DR "Verdict rules"');
});

test('R10: the title line carries the worst verdict', { skip: 'red-test-AC-1' }, () => {
  holds(verdictRules(), 'The title line carries the worst of them.', 'DR "Verdict rules"');
});

// The prose of a report on several stories.

test('R11: ## Summary is one paragraph per story with none about the plan as a whole', { skip: 'red-test-AC-1' }, () => {
  holds(afterTemplate(), "one paragraph per story, each opening with that story's ref", 'DR "The report"');
  holds(afterTemplate(), 'no paragraph about the plan as a whole', 'DR "The report"');
  holds(afterTemplate(), "saying only that story's verdict and what in it must change", 'DR "The report"');
});

test('R12: a line of the sweeps or the limits says whose it is', { skip: 'red-test-AC-1' }, () => {
  assert.ok(sentences(afterTemplate()).some((s) => s.includes('a line about one story') && s.includes("opens with that story's ref")),
    "DR \"The report\" does not say a line about one story opens with that story's ref");
  holds(afterTemplate(), "a line about the whole review opens with no ref and gives no story's result", 'DR "The report"');
});

test('R13: finding numbers are never restarted per story', { skip: 'red-test-AC-1' }, () => {
  holds(afterTemplate(), 'never restarted per story', 'DR "The report"');
});

test('R14: an earlier finding\'s story is the one whose previous report it was read from', { skip: 'red-test-AC-1' }, () => {
  holds(reReview(), 'the story whose previous report (`cN`) the finding was read from', 'DR "Re-review"');
});

test('R15: a previous report with no Story column is read as before', { skip: 'red-test-AC-1' }, () => {
  holds(reReview(), 'A previous report with no `Story` column', 'DR "Re-review"');
  holds(reReview(), 'is read as before', 'DR "Re-review"');
});

test('R16: how the Story column of ## Hazards and ## Compound rules is filled', { skip: 'red-test-AC-1' }, () => {
  holds(afterTemplate(), "In `## Hazards`, the story is the owning task's", 'DR "The report"');
  holds(afterTemplate(), 'a hazard with no owner names the story that its BLOCKER names', 'DR "The report"');
  holds(afterTemplate(), 'In `## Compound rules`, the story is the one whose criterion depends on the rule', 'DR "The report"');
});

// The reviewer's text the pins above leave open.

test('R17: a rule two stories depend on has its rows once per story', { skip: 'red-test-TC-1' }, () => {
  holds(afterTemplate(), 'a rule that criteria of two stories depend on has its rows once per story', 'DR "The report"');
});

test('R18: a story\'s verdict comes from the findings that name it and from nothing else', { skip: 'red-test-TC-1' }, () => {
  holds(verdictRules(), "a story's verdict comes from the findings that name it and from nothing else", 'DR "Verdict rules"');
});

test('R19: the verdict table applies the rules to the story\'s own findings', { skip: 'red-test-TC-1' }, () => {
  holds(part('## Verdict per story').lines.join('\n'),
    "One row per story traced, the verdict rules applied to that story's own findings.", 'the template\'s ## Verdict per story');
});

test('R20: a held story has no row in the verdict table', { skip: 'red-test-TC-1' }, () => {
  holds(part('## Verdict per story').lines.join('\n'), 'A held story has no row.', 'the template\'s ## Verdict per story');
});

test('R21: an old report\'s findings are listed under the story whose cN it was read from', { skip: 'red-test-AC-1' }, () => {
  holds(reReview(), 'by its finding numbers: every finding of it is listed under the story whose `cN` it was read from', 'DR "Re-review"');
});

test('R22: an old report\'s one verdict is its title line\'s', { skip: 'red-test-AC-1' }, () => {
  holds(reReview(), "its one verdict is its title line's", 'DR "Re-review"');
});

test('R23: the template\'s ## Summary asks for one paragraph per story', { skip: 'red-test-AC-1' }, () => {
  holds(part('## Summary').lines.join('\n'),
    'With more than one story: one paragraph per story, opening with its ref.', 'the template\'s ## Summary');
});

// The planner divides the report.

test('P1: each story\'s comment holds that story\'s own part, not every finding', { skip: 'red-test-TC-1' }, () => {
  holds(post(), "each story's comment holds that story's own part", 'PI "Post the full report"');
  lacks(post(), 'every finding', 'PI "Post the full report"');
});

test('P2: the comment\'s title line carries the story\'s verdict and ref', { skip: 'red-test-AC-1' }, () => {
  item("the title line, with S's verdict from `## Verdict per story` and S's ref");
});

test('P3a: the comment holds the proof of life', { skip: 'red-test-AC-1' }, () => {
  item('the proof of life');
});

test('P3b: the comment holds the read-log rows of the story, its tasks and what is shared', { skip: 'red-test-TC-1' }, () => {
  item("from the read log: the rows of S, of S's tasks, and of what is shared");
});

test('P3c: the comment holds the rows that name the story in each table', { skip: 'red-test-TC-1' }, () => {
  const rows = item("`## Tasks serving no criterion` whose task is S's");
  for (const name of ['the rows that name S in', '`## Earlier findings`', '`## Coverage`', '`## Hazards`',
    '`## Compound rules`', '`## Verdict per story`', '`## Findings`']) {
    assert.ok(rows.includes(name), `the list item of the tables does not say: ${name}`);
  }
});

test('P3d: the comment holds the story\'s QUESTIONs', { skip: 'red-test-AC-1' }, () => {
  item("S's QUESTIONs under `## Questions for the human`");
});

test('P3e: the comment holds the lines that open with the story\'s ref', { skip: 'red-test-AC-1' }, () => {
  const lines = item('`## Sweeps read`, `## Not examined` and `## Summary`');
  assert.ok(lines.includes("the lines and paragraphs that open with S's ref"), "the lines opening with S's ref are not listed");
});

test('P3f: the comment holds the lines that open with no ref', { skip: 'red-test-AC-1' }, () => {
  const lines = item('`## Sweeps read`, `## Not examined` and `## Summary`');
  assert.ok(lines.includes('those that open with no ref'), 'the lines opening with no ref are not listed');
});

test('P4: nothing that names another story is in the comment', { skip: 'red-test-TC-1' }, () => {
  holds(post(), "No row, line or paragraph that names another story is in S's comment.", 'PI "Post the full report"');
});

test('P5: every row lands on the story it names', { skip: 'red-test-AC-1' }, () => {
  holds(post(), 'Nothing is dropped: every row of the report lands on the story it names', 'PI "Post the full report"');
});

test('P6: a finding keeps its number', { skip: 'red-test-AC-1' }, () => {
  holds(post(), 'a finding keeps the number the report gave it', 'PI "Post the full report"');
});

test('P7: a report on one story is posted whole', { skip: 'red-test-AC-1' }, () => {
  holds(post(), 'A report on one story is posted whole.', 'PI "Post the full report"');
});

test('P8: every story\'s comment is posted before any story is moved', { skip: 'red-test-AC-1' }, () => {
  holds(post(), "Post every story's comment before you move any story.", 'PI "Post the full report"');
});

test('P21: the planner attributes no row itself', { skip: 'red-test-TC-1' }, () => {
  holds(post(), 'You divide by what it wrote and attribute nothing yourself.', 'PI "Post the full report"');
});

// Each story is moved on its own verdict.

test('P9: each story is moved on its own verdict, never the worst of the report', { skip: 'red-test-TC-1' }, () => {
  const own = blocks(post()).find((b) => b.includes('Each story is moved on its own verdict.'));
  assert.ok(own, 'no paragraph of "Post the full report" says each story is moved on its own verdict');
  assert.ok(own.includes('`## Verdict per story`'), 'the paragraph does not name `## Verdict per story`');
  assert.ok(own.includes('never the worst verdict of the whole report'), 'the paragraph allows the worst verdict of the report');
});

test('P10: the RETURN paragraph says the RETURN is the story\'s own', { skip: 'red-test-AC-1' }, () => {
  const returned = blocks(post()).find((b) => b.startsWith('A RETURN is not moved to `ready`'));
  assert.ok(returned, '"A RETURN is not moved" paragraph is missing');
  assert.ok(returned.includes("The RETURN is the story's own"), "the paragraph does not say the RETURN is the story's own");
  assert.ok(returned.includes('a BLOCKER that names another story returns that story'),
    'the paragraph does not say another story\'s BLOCKER returns that story');
});

test('P11: a QUESTION is posted on the story it names', { skip: 'red-test-AC-1' }, () => {
  holds(questions(), "The verdict is the story's own row of `## Verdict per story`", 'PI "The QUESTIONs"');
  holds(questions(), 'posted on the story it names and on no other', 'PI "The QUESTIONs"');
});

// The gate on the reply.

test('P12: a bullet of "Gate the reply" says every finding names a story', { skip: 'red-test-TC-1' }, () => {
  const named = bullet('- **Every finding names a story.**');
  holds(named, 'has, in its `Story` column, the ref of a story the reviewer traced', 'the bullet on findings');
  lacks(named, 'Verdict per story', 'the bullet on findings');
});

test('P13: a bullet of "Gate the reply" says every traced story has a verdict', { skip: 'red-test-TC-1' }, () => {
  const verdicts = bullet('- **Every traced story has a verdict.**');
  assert.ok(verdicts.includes('`## Verdict per story`'), 'the bullet does not name `## Verdict per story`');
  holds(verdicts, 'has one row for each story you passed that is not held', 'the bullet on verdicts');
  lacks(verdicts, 'finding', 'the bullet on verdicts');
});

test('P14a: the "Truncated report" row names a finding with no story', { skip: 'red-test-TC-1' }, () => {
  holds(truncatedRow(), 'a finding names no story', 'the "Truncated report" row');
});

test('P14b: the "Truncated report" row names a traced story with no verdict row', { skip: 'red-test-TC-1' }, () => {
  holds(truncatedRow(), 'or a traced story has no row in `## Verdict per story`', 'the "Truncated report" row');
});

// Which reports are counted as returns.

test('P15: a report whose title line is not RETURN is not counted', { skip: 'red-test-AC-1' }, () => {
  assert.ok(sentences(countSpan()).some((s) => s.includes('title line') && s.includes('other than RETURN') &&
    s.includes('is not counted') && !s.includes('`# BLOCKERs fixed`')),
    'no sentence of step 0 says, without a reply, that a title line other than RETURN is not counted');
});

test('P16: of two reports that differ only in the verdict, one is counted', { skip: 'red-test-AC-1' }, () => {
  holds(countSpan(), 'neither with a `# BLOCKERs fixed` reply, one titled RETURN and one titled PASS WITH DECISIONS, count as one', 'PI step 0');
});

test('P17: a report from before the change is read by its title line', { skip: 'red-test-AC-1' }, () => {
  holds(countSpan(), 'a report from before the reports were divided by story has only the one verdict', 'PI step 0');
});

test('P18: a window with reports and none counted is not planned afresh', { skip: 'red-test-AC-1' }, () => {
  holds(countSpan(), 'Where the window holds reports and none is counted, do not plan it afresh', 'PI step 0');
  holds(countSpan(), 'do not plan it afresh: read the latest report and the comments since it, and gate it again (step 8).', 'PI step 0');
});

test('P19: PROCESS.md posts each story its own part, not the full report', { skip: 'red-test-AC-1' }, () => {
  const gate = present(section(process_, '## The plan gate'), 'PROCESS.md "The plan gate"');
  holds(gate, 'posts each story its own part of the report as a comment on that story', 'PROCESS.md "The plan gate"');
  lacks(gate, '**full** report', 'PROCESS.md "The plan gate"');
});

test('P20: a report titled RETURN, without a reply, is counted', { skip: 'red-test-AC-1' }, () => {
  holds(countSpan(), 'A report titled RETURN, without a `# BLOCKERs fixed` reply, is counted.', 'PI step 0');
  lacks(countSpan(), 'A report without a `# BLOCKERs fixed` reply is counted', 'PI step 0');
});
