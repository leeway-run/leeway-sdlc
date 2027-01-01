// LWY-506.4: the shared contract is the section `## Shared contract` of the project's plan. C1 to C16 are the pins of
// the task's negative case (C15: what LWY-506.2 carried over; C16: no old sentence is left). C4 runs the command the
// skill prints. A text pin finds its rule by a few key terms, in any order, in one sentence, list item or table row,
// and refuses what reverses or widens it. A failure prints one sentence the pin accepts. An exception written apart
// from its rule is not caught, and neither is a table row of the file form that does not name the section.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (...path) => readFileSync(join(plugin, ...path), 'utf8').replace(/\r\n/g, '\n');
const skill = load('skills', 'plan-implementation', 'SKILL.md');
const reviewer = load('agents', 'sdlc-divergence-reviewer.md');
const processDoc = load('PROCESS.md');

// One line a block, straight apostrophes, no bold markers. A block is a paragraph, a list item or a table row.
const plain = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
const blocks = (text) => text.split(/\n\s*\n|\n(?=\s*(?:- |\d+\. |\|))/).map(plain).filter(Boolean);
const sentences = (block) => block.split(/(?<=[.!?][)"']?) (?=[A-Z"`(])/);
const units = (block) => (/^(\||- )/.test(block) ? [block] : sentences(block));

// The text from a heading line to the next heading of the same or a higher level.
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

const shared = () => section(skill, '## The shared contract');
const designDoc = () => section(skill, '## 3. Write the design doc, then the technical criteria');
const step5 = () => section(skill, '## 5. Create the hierarchy');
const tasks = () => section(skill, '## 6. What a task description contains');
const designReview = () => section(skill, '### The design review');
const planGate = () => section(skill, '### Delegate to the divergence reviewer with ids, not a story');
const seamReview = () => section(skill, '### The seam review');
const contractMode = () => section(reviewer, '## Mode contract: the shared contract alone');
const seamsMode = () => section(reviewer, '## Mode seams: where the stories meet');

const where = (text, ...terms) => blocks(text).filter((b) => terms.every((t) => t.test(b))).join('\n\n');
// "not" or "never" right before one of these verbs, or up to two words before it.
const not = (verbs) => new RegExp(String.raw`(\b(not|never|cannot)\b|n't\b)( [^\s.,;:]+){0,2}? (${verbs})\b`, 'i');
const HEDGE = /\b(except|apart from|as long as|not only|not never|usually|normally|preferably|where possible|(if|when|where) (asked|there is (time|room)))\b/i;
const EXCEPTION = [HEDGE, /\bunless\b/i];
// For a rule whose own condition reads "as long as".
const CONDITIONAL = new RegExp(HEDGE.source.replace('as long as|', ''), 'i');

function refuse(text, what, example, patterns) {
  for (const b of blocks(text)) {
    for (const p of patterns) assert.ok(!p.test(b), `${what}: taken back or widened (${p}) in "${b}"; for example: "${example}"`);
  }
}
// A unit of `text` holds every term of one of `sets`. `no` is refused in its paragraph, an exception in the unit.
function says(text, what, example, sets, no = [], exception = EXCEPTION) {
  const hit = (u) => sets.some((set) => set.every((t) => t.test(u)));
  const held = blocks(text).filter((b) => units(b).some(hit));
  assert.ok(held.length > 0, `nothing says ${what}; for example: "${example}"`);
  refuse(held.join('\n\n'), what, example, no);
  for (const u of held.flatMap(units).filter(hit)) {
    for (const p of exception) assert.ok(!p.test(u), `${what}: an exception (${p}) in "${u}"; for example: "${example}"`);
  }
}
function writes(text, form, example = form) {
  assert.ok(plain(text).includes(form), `does not write ${form}; for example: "${example}"`);
}

const SECTION = /`## Shared contract`/;
const A_SECTION = /`## Shared contract`|\b(that|the|this|no such) section\b|\bcontract('s)? section\b|\bsection of the (shared )?contract\b/i;

// ---------------------------------------------------------------------------------------------------------------
// C1 to C3: the section, how it is cited, and the review's line.

test('C1 · the contract is the section with `### Names` and `### Changes`, and no file is made', { skip: 'red-test-AC-1' }, () => {
  const is = "Where the contract is in Leeway it is the section `## Shared contract` of the project's plan, and no file is made.";
  for (const form of ['`## Shared contract`', '`### Names`', '`### Changes`']) writes(shared(), form, is);
  const shape = 'Its table is under `### Names`, its changes under `### Changes`, and any other part under a `###` heading.';
  const shapes = blocks(shared()).flatMap(units);
  assert.ok(shapes.some((u) => u.includes('`### Names`') && !/\bplanning order\b/i.test(u)), `the section's table is not under \`### Names\`; for example: "${shape}"`);
  assert.ok(shapes.some((u) => u.includes('`###`') && /\b(other|else|further|more|extra|rest)\b/i.test(u)), `no other part goes under a \`###\` heading; for example: "${shape}"`);
  says(shared(), "it is a section of the project's plan", is, [[SECTION, /\bproject's plan\b/i, /\bsection\b/i]], [not('the section|a section')]);
  says(shared(), 'no file is made', is,
    [[/\bno ((contract|Markdown|new) )?file is (ever )?(made|written|created)\b|\b(make[sd]?|write[sn]?|create[sd]?) no ((contract|Markdown|new) )?file\b|\bnever a file\b|\bnothing of it is a file\b/i]],
    [/\b(file|copy) is (also |still )(made|written|created|kept)\b|\balso (make|write|create|keep)s? (a |the )?(file|copy)\b/i]);
  const lines = 'None of its own lines opens `# ` or `## `, in a code block either.';
  says(shared(), 'none of its lines opens `# ` or `## `', lines,
    [[/`# ?`/, /`## ?`/, /\b(no|none|never|not)\b/i, /\b(open|start|begin)(s|ing)?\b/i],
      [/\b(no|none|never|not)\b/i, /\b(open|start|begin)(s|ing)?\b/i, /\b(that way|like (that|this))\b/i]], [/(?<!\b(no|none|never|not)\b[^.]*)\bmay (open|start|begin)\b|\bnot none\b/i]);
  const inFence = where(shared(), /`# ?`/, /`## ?`/);
  assert.match(inFence, /\bcode block|\bfence/i, `the line rule does not hold in a code block; for example: "${lines}"`);
  refuse(inFence, 'in a code block too', lines,
    [/\b(outside|except|other than|apart from)\b[^.]{0,20}(code block|fence)|(code block|fence\w*)[^.]{0,30}\b(is fine|is allowed|(does|do) not count)\b/i]);
  const names = "In a section the planning order reads `### Names` inside it.";
  const order = [section(skill, '### Find what each story builds on'), where(shared(), /\bplanning order\b/i)].join('\n\n');
  says(order, "the planning order reads the section's names", names,
    [[/`### Names`/, /\b(section|Leeway|plan)\b/i]], [not('read|reads|under')]);
  const row = "| shared contract | the section `## Shared contract` of the project's plan, or the file `…-shared-contract.md` |";
  const record = where(section(processDoc, '## Records'), /^\| shared contract \|/);
  says(record, 'the Records row names the section', row, [[SECTION, /\bproject's plan\b/i, /\bfile\b/i]], [/\bnot (in )?the section\b/i]);
});

const CITE = 'the shared contract in the plan of <address>, "## Shared contract"';
const CITED = /the shared contract in the plan of <address>, "## Shared contract"/;
const CITING = `It cites the shared contract, by its file name or, in Leeway, as \`${CITE}\`.`;

test('C2 · the citing form stands in three places of the skill and in the plan reviewer', { skip: 'red-test-AC-1' }, () => {
  const places = [
    ['"After the pass"', where(shared(), /^After the pass\b/)],
    ['step 3', designDoc()],
    ['step 6', tasks()],
  ];
  const term = [/\bcit(e|es|ed)\b/i, CITED, /\b(file name|by its name|is a file)\b/i];
  for (const [at, text] of places) says(text, `${at} cites it both ways`, CITING, [term], [not('cite|cites|cited'), /\b(may|need not) cite\b/i]);
  const bullet = where(reviewer, /^- Shared names\./);
  const blocker = `A design doc or a task that does not cite the contract, by its file name or as \`${CITE}\`, is a BLOCKER.`;
  const held = sentences(bullet).filter((s) => CITED.test(s) && /\bcit(e|es|ed)\b/i.test(s) && /\b(file|by its name)\b/i.test(s) && /\bBLOCKER\b/.test(s));
  assert.ok(held.length > 0, `the plan reviewer's BLOCKER does not hold both forms; for example: "${blocker}"`);
  for (const s of held) {
    assert.doesNotMatch(s, /\bNOTE\b|\bnot a BLOCKER\b|\bneed not\b|\b(unless|except)\b/i, `the BLOCKER is taken back; for example: "${blocker}"`);
  }
  const other = 'It is cited the same in a design, in a task and from another repository.';
  says(shared(), 'it is cited the same from another repository', other,
    [[/\b(another|other) repository\b/i, /\bsame\b/i]], [not('the same|cited the same'), /\bnot from another\b/i]);
});

const LINE = 'Contract: <address>, "## Shared contract" · Fingerprint: <12 hex>';
const FILE_LINE = 'Contract: <path> · Fingerprint: <12 hex>';
const bare = (s) => plain(s).replace(/`/g, '');

test("C3 · the review's line holds the address and the fingerprint, in the skill and in the plan reviewer", { skip: 'red-test-TC-4' }, () => {
  const example = `Its review carries the line \`**Contract:** <address>, "## Shared contract" · **Fingerprint:** <12 hex>\`.`;
  const all = blocks(shared());
  const at = all.findIndex((b) => bare(b).includes(LINE));
  assert.ok(at >= 0, `the skill does not give the review's line; for example: "${example}"`);
  const near = [all[at - 1], all[at]].join(' ');
  assert.match(near, /\b(review|report)\b/i, `the line is not the review's; for example: "${example}"`);
  assert.doesNotMatch(all[at], /\b(need not|may) (carry|hold)\b|\bnot carr\w+\b/i, `the line is optional; for example: "${example}"`);
  assert.ok(bare(reviewer).includes(LINE), `the plan reviewer does not give the review's line; for example: "${example}"`);
  assert.ok(bare(reviewer).includes(FILE_LINE), `the plan reviewer lost the line of a file; for example: "${FILE_LINE}"`);
});

// ---------------------------------------------------------------------------------------------------------------
// C4: the command, taken out of the skill and run on made-up bodies.

const commands = (text) => [...text.matchAll(/^ *```(?:sh|bash|shell)\n([\s\S]*?)\n *```$/gm)].map((m) => m[1].trim()).filter((c) => c.includes('plan get <address> --json'));
function command() {
  const found = commands(skill);
  assert.equal(found.length, 1, 'the skill does not print one command that reads `plan get <address> --json`; for example: "<cli> --server <server> plan get <address> --json | node -e \'…\'"');
  return found[0];
}
const SHELLS = [['sh', []], ['zsh', ['-f']]].filter(([shell, flags]) => spawnSync(shell, [...flags, '-c', 'true']).status === 0);

// What the command prints for a `plan get` that answers `plan`, the same in every shell of this machine.
function printed(plan) {
  const dir = mkdtempSync(join(tmpdir(), 'contract-'));
  try {
    const stub = join(dir, 'cli.cjs');
    writeFileSync(join(dir, 'answer.json'), JSON.stringify({ plan }));
    writeFileSync(stub, `const a = process.argv.slice(2).join(' ');
if (a !== '--server https://leeway.example plan get ABC-L1 --json') { console.error('called as: ' + a); process.exit(2); }
process.stdout.write(require('fs').readFileSync(${JSON.stringify(join(dir, 'answer.json'))}, 'utf8'));`);
    const line = command().replace('<cli>', () => `'${process.execPath}' '${stub}'`)
      .replace('<server>', 'https://leeway.example').replace('<address>', 'ABC-L1');
    const env = { ...process.env, PATH: `${dirname(process.execPath)}${delimiter}${process.env.PATH}` };
    const out = SHELLS.map(([shell, flags]) => {
      const run = spawnSync(shell, [...flags, '-c', line], { encoding: 'utf8', env });
      assert.equal(run.status, 0, `the command fails in ${shell}: ${run.stderr}`);
      return run.stdout.trim();
    });
    assert.equal(new Set(out).size, 1, `the shells print different values: ${out.join(', ')}`);
    return out[0];
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
const of = (...bodyLines) => printed({ body: bodyLines.join('\n'), version: 1 });
const hash = (lines) => createHash('sha256').update(lines.join('\n').trimEnd()).digest('hex').slice(0, 12);

const HEAD = ['# Plan: x', '', 'What it delivers.', '', '## Stories', '- ABC-1 one', '', '## Design docs', '- Shared contract: in this plan', ''];
const NAMES = ['## Shared contract', '', '### Names', '', '| Name | Kind | Written by | Read by |', '|---|---|---|---|', '| `a` | field | ABC-1 | ABC-2 |', '', '### Changes', ''];
const TAIL = ['## Plan branch', '- Branch: x'];
const value = () => of(...HEAD, ...NAMES, ...TAIL);

test('C4 · the plan reviewer prints the same command, and it gives 12 hex of the section in every shell', { skip: 'red-test-TC-4' }, () => {
  assert.deepEqual(commands(reviewer), [command()], 'the plan reviewer does not print the command of the skill, character for character');
  assert.equal(value(), hash(NAMES), 'the value is the first 12 hex of the SHA-256 of the section');
  const spaced = ['## Shared contract  ', ...NAMES.slice(1)];
  assert.equal(of(...HEAD, ...spaced, ...TAIL), hash(spaced), 'a heading with white space behind it is still the section');
});

test('C4a · no section and no plan print `none`', { skip: 'red-test-TC-4' }, () => {
  assert.equal(of(...HEAD, ...TAIL), 'none', 'no section prints `none`');
  assert.equal(printed(null), 'none', 'a plan that is null prints `none`');
  assert.equal(of(''), 'none', 'an empty body prints `none`');
  assert.equal(of(...HEAD, '## Shared contract notes', 'x'), 'none', 'another heading that starts the same prints `none`');
});

test('C4b · an edit of another section keeps the value, and a change in the section does not', { skip: 'red-test-TC-4' }, () => {
  const was = value();
  assert.equal(of(...HEAD, '- ABC-9 another story', '', ...NAMES, ...TAIL, '', '## Added', 'x'), was, 'an edit elsewhere keeps the value');
  assert.equal(of(...HEAD, ...NAMES, '# Notes', 'x'), was, 'a `# ` line ends the section');
  const renamed = NAMES.map((l) => l.replace('`a`', '`b`'));
  assert.notEqual(of(...HEAD, ...renamed, ...TAIL), was, 'a changed name changes the value');
  assert.notEqual(of(...HEAD, ...NAMES, '- 2027-01-01 `a`: renamed, ABC-2', ...TAIL), was, 'a new line under `### Changes` changes the value');
  for (const inside of ['### Order', '#not a heading']) {
    const lines = [...NAMES, inside, 'first'];
    assert.equal(of(...HEAD, ...lines, ...TAIL), hash(lines), `\`${inside}\` does not end the section`);
  }
});

test('C4c · the section last in the body', { skip: 'red-test-TC-4' }, () => {
  const last = [...NAMES, '- 2027-01-01 `a`: renamed, ABC-2'];
  assert.equal(of(...HEAD, ...last), hash(last), 'last in the body, the section is read to its last line');
  assert.equal(of(...NAMES, ...TAIL), value(), 'first in the body keeps the value');
});

test('C4d · Windows line ends keep the value', { skip: 'red-test-TC-4' }, () => {
  assert.equal(printed({ body: [...HEAD, ...NAMES, ...TAIL].join('\r\n') }), value(), 'Windows line ends keep the value');
});

test('C4e · white space at the end of the section keeps the value', { skip: 'red-test-TC-4' }, () => {
  assert.equal(of(...HEAD, ...NAMES, '', '   ', '', ...TAIL), value(), 'white space before the next heading keeps the value');
  assert.equal(of(...HEAD, ...NAMES, '  ', '\t', ''), value(), 'white space at the end of the body keeps the value');
});

// ---------------------------------------------------------------------------------------------------------------
// C5 to C10: how the section is changed, kept and bounded.

test("C5 · a change is made in the contract first, and a review holds while its fingerprint is the section's", { skip: 'red-test-TC-4' }, () => {
  const first = '**A change is made in the contract first.**';
  writes(shared().replace(/\*\*/g, ''), 'A change is made in the contract first.', first);
  refuse(shared(), 'the contract comes first', first, [/\bcontract (last|afterwards)\b|\bnot made in the contract\b|\bneed not be made\b/i]);
  const holds = "A review holds only while its fingerprint is the section's.";
  says(shared(), "a review holds only while its fingerprint is the section's", holds,
    [[/\b(PASS|review\w*)\b/i, /\bfingerprint\b/i, /\bsection('s)?\b/i, /\b(only|while|unless|whose|again|no longer|stops)\b/i]],
    [/\b(still|also) (holds|counts)\b|\bholds (even|also|after|whatever|although)\b|\bregardless\b|\bneed not\b|\bfingerprint is not the section's, (it|the review) holds\b/i,
      /\beven (where|when|if|though|after)\b|\bor (the|its) file's\b|\bwhatever\b|\bor no\b|\bfingerprint (is|matches) (still )?(that of )?the (plan('s)?(?! section)|body)\b/i],
    [CONDITIONAL]);
});

test('C6a · step 5.2 carries the section over as it stands and never builds it again', { skip: 'red-test-TC-3' }, () => {
  const example = 'Step 5.2 carries `## Shared contract` over as it stands and never builds it again.';
  const no = [not('carr\\w+|keeps?|kept|copy|copied'), /\bmay (be )?(re)?(build|built|writ\w+)\b|\b(built|rebuilt|written) again (when|where|if)\b/i,
    /\b(though|but|then|and) (it )?(drops|removes|sorts|adds|updates|reorders)\b[^.]*\b(rows?|names?|lines?)\b/i];
  says(step5(), 'the section is carried over as it stands', example,
    [[A_SECTION, /\b(carr\w+|keeps?|kept|cop(y|ies|ied))\b/i, /\b(as it stands|unchanged|as it is|as is|character for character)\b/i, /\bcontract\b/i]], no);
  says(step5(), 'it is never built again', example,
    [[/\b(contract|section)\b/i, /\b(never|not)\b/i, /\b(buil(d|ds|t)|writ(e|es|ten)) (it |the section )?(again|anew|afresh)\b|\brebuil(d|ds|t)\b/i]], [no[1]]);
});

test('C6b · it is the fifth section, after `## Design docs`, whose line reads `in this plan`', { skip: 'red-test-AC-1' }, () => {
  const example = "`## Shared contract` is the planner's fifth section, after `## Design docs`.";
  says(step5(), 'it is the fifth section, after `## Design docs`', example,
    [[/\bfifth\b/i, A_SECTION, /\b(after|follows) `## Design docs`/i]], [not('the fifth|a fifth|fifth'), /\bbefore `## Design docs`|\bwherever\b/i]);
  const lines = 'Then `- Shared contract: in this plan`, `- Shared contract: <path>` or `- Shared contract: none`.';
  for (const form of ['`- Shared contract: in this plan`', '`- Shared contract: <path>`', '`- Shared contract: none`']) writes(step5(), form, lines);
  refuse(step5(), 'the line reads `in this plan`', lines, [/\bnever `- Shared contract: in this plan`|`- Shared contract: <the (section|address)/i]);
});

const ASK = "Where the review returns on a line a person wrote there, planning does not change it: it asks that person by an escalation, with the line, the finding and the wording it proposes.";

test('C7a · a review that returns on a line a person wrote is asked, not changed', { skip: 'red-test-TC-3' }, () => {
  const no = [not('asks?|asked|raised?'), /\bmay (change|reword|fix|correct)\b|\bis (fixed|reworded|changed) (first|anyway)\b/i,
    /\b(where|if|when) (it|that|the (line|finding|change|wording)) (is|concerns|changes|touches|matters)\b|\bonly (where|if|when|for)\b|\bproduct (decision|question|choice)\b/i];
  says(shared(), 'the person is asked by an escalation', ASK, [[/\b(person|its (writer|author))\b/i, /\bline\b/i, /\b(escalation|asks|asked)\b/i]], no);
  says(shared(), 'with the line, the finding and the proposed wording', ASK,
    [[/\bline\b/i, /\b(finding|found)\b/i, /\b(wording|it proposes|proposed)\b/i]], no);
  says(shared(), 'planning does not change it', ASK,
    [[/\bperson\b/i, /\b(not|never)\b/i, /\b(chang|reword|fix|correct)(e|es|ed)?\b/i],
      [/\bleaves? (the |that )?(line|it) (as it is|as it stands|unchanged)\b/i, /\bescalation\b/i],
      [/\b(do not|never) (reword|change|fix|correct) (it|the line)\b/i, /\bescalation\b/i]], no);
});

test("C7b · the planner's own line is corrected as today", { skip: 'red-test-TC-3' }, () => {
  const example = "The planner's own line is corrected as today.";
  says(shared(), "the planner's own line is corrected", example,
    [[/\b(planner's own line|lines? (that )?((the )?planner|you) wrote|planner's line|your own lines?\b|the ones (the planner|you) wrote\b)/i, /\b(fix(es|ed)?|correct(s|ed)?|chang(es|ed))\b/i]],
    [/\b(planner|you wrote)\b[^.]*?(?<!\b(no|not|without|without an) )\b(asked|escalation)\b/i], [...EXCEPTION, not('fix|fixed|corrects?|corrected|changed?')]);
});

const KEEPS = "A project with a Plan record keeps the file, unless a person put that section in the project's plan: then planning edits that section alone, writes nothing else of that plan, and posts the review on the Plan record as today.";
const recordOf = (text) => where(text, /\bPlan record\b/, A_SECTION);

test('C8a · in a project with a Plan record and no such section the contract is the file', { skip: 'red-test-TC-6' }, () => {
  // The condition may stand in the next sentence of the paragraph.
  const held = where(shared(), /\bPlan record\b/, A_SECTION, /\b(unless|no|without|until|only|apart|exception)\b|\b(should|if|where|when|once) (a person|someone)\b/i);
  says(held, 'the contract stays a file there', KEEPS, [[/\bPlan record\b/, /\bfile\b/i, /\b(keeps?|stays?|remains?|is)\b/i]],
    [not('keeps?|stays?|a file|the file'), /\b(also|even) (where|when|if|with)\b|\balways\b|\bkeeps? no file\b|\bmay (keep|use|move|write)\b/i,
      // The way out is a section that a person put there, not one that planning adds or a plan that lacks one.
      /\b(unless|until)\b(?![^.:;]{0,60}\b(a person|someone|already)\b)|\bunless\b[^.:;]{0,60}\b(person (asks|wants)|wanted)\b|\bfile or (the|a|that) section\b/i],
    [CONDITIONAL]);
});

test('C8b · with the section there only that section is written, and PROCESS names that one exception twice', { skip: 'red-test-TC-6' }, () => {
  const more = [/\b(also|as well)\b[^.]*\b(writes?|edits?|brings?)\b|\b(writes?|edits?|brings?)\b[^.]*\b(as well|too)\b|\bwhole (plan|body)\b/i, not('alone'),
    /(\b(and|with|plus|along with|together with|as well as) (also )?(the |its )?)(`- Shared contract|`## Design docs`|design docs? line|`?Shared contract:?`? line|status line)/i,
    /\b(sets?|writes?|updates?|edits?) (the |its )?(`- Shared contract|`## Design docs`)/i];
  says(recordOf(shared()), 'only that section is written', KEEPS,
    [[/\b(only|alone|is all)\b/i, /\bsection\b/i, /\b(edit|writ)(e|es|ed|ten)?s?\b/i], [/\bnothing else\b/i, /\bplan\b/i, /\b(edit|writ)\w*/i]], more, [HEDGE]);
  const exception = "The one exception is the section `## Shared contract` that a project's plan already has.";
  for (const sentence of ['no plan command is run for the project.', 'write to the plan of a project that has a Plan record.']) {
    const block = blocks(section(processDoc, "## A project's plan, or its Plan record")).find((b) => b.includes(sentence));
    assert.ok(block, `PROCESS no longer says "${sentence}"`);
    const after = block.slice(block.indexOf(sentence) + sentence.length);
    const held = sentences(after).filter((s) => SECTION.test(s));
    assert.ok(held.length > 0, `no exception follows "${sentence}"; for example: "${exception}"`);
    const text = held.join(' ');
    assert.match(text, /\b(except(ion)?|but for|apart from|other than|unless)\b/i, `not an exception: "${text}"; for example: "${exception}"`);
    assert.match(text, /\b(already|has|holds|put|is there)\b/i, `not for a section that is there: "${text}"; for example: "${exception}"`);
    assert.doesNotMatch(after, /\bany plan command\b|\bwhole (plan|body)\b|\bevery section\b|\bother sections? (too|as well)\b|\bno exception\b/i,
      `the exception is widened or taken back after "${sentence}"; for example: "${exception}"`);
  }
});

test('C8c · its review goes on the Plan record', { skip: 'red-test-TC-6' }, () => {
  says(recordOf(shared()), 'the review is posted on the Plan record', KEEPS,
    [[/\breview\b/i, /\bPlan record\b/, /\b(post(s|ed)?|goes|stays?|keeps|is a comment)\b/i]],
    [not('posts?|posted|goes|go|stays?|keeps?|a comment'), /\bplan post\b|\bon the (project's )?plan\b(?! record)|\b(not|no longer) (on|to) the Plan record\b/i], [HEDGE]);
});

test("C9 · with the section in the body, no number is named for the body's limit", { skip: 'red-test-AC-5' }, () => {
  const example = "The section `## Shared contract` is part of the plan's body, which Leeway refuses over `PLAN_MAX` characters.";
  writes(shared(), '`## Shared contract`', example);
  writes(skill, '`PLAN_MAX`', example);
  refuse(skill, 'the limit has no number', example,
    [/`PLAN_MAX`[^.]*\d{3}/, /\b(body|section|contract)\b[^.]*\b(over|longer than|above|up to|at most|of) \d[\d,]*\d{3} characters\b/i]);
  refuse(shared(), 'the section is never split', example, [/(?<!\b(not|never) )\bsplit (it|the section|the contract) (over|across|into)\b/i]);
});

// "An issue's plan never holds a contract", said with the plan or the contract first.
const ITS_PLAN = String.raw`(\b(issue|story)'s plan|\bplan of an? (issue|story))\b`;
const NEVER_THERE = new RegExp([
  String.raw`${ITS_PLAN}[^.]{0,30}\b(never|not)\b[^.]{0,20}\b(holds?|has|have|carry|carries|contains?|keeps?|gets?)\b[^.]{0,20}\bcontract\b`,
  String.raw`${ITS_PLAN}[^.]{0,20}\b(holds?|has|carries|contains|keeps|gets) no (shared )?contract\b`,
  String.raw`\bno (issue|story)('s)? plan\b[^.]{0,30}\bcontract\b|\bno plan of an? (issue|story)\b[^.]{0,30}\bcontract\b`,
  String.raw`\b(no (shared )?contract|never (put|write|keep) (a|the) (shared )?contract)\b[^.]{0,30}${ITS_PLAN}`,
  String.raw`\bcontract (is )?never\b[^.]{0,20}\b(in|into) (an? |the )?(issue|story)'s plan\b`,
  String.raw`\bonly (a|the) project's plan (holds|has|carries) (a|the) (shared )?contract\b`,
].join('|'), 'i');

test("C10 · an issue's plan never holds a contract", { skip: 'red-test-TC-6' }, () => {
  const example = "An issue's plan never holds a contract.";
  says(skill, "an issue's plan never holds a contract", example,
    [[NEVER_THERE]], [/\b(may|can) (also )?(hold|have|carry)\b[^.]*\bcontract\b/i]);
});

// ---------------------------------------------------------------------------------------------------------------
// C11: the plan reviewer reads the names inside the section.

const HEADER = '`Name | Kind | Written by | Read by`';
const IN_BOTH = `The section is there. \`## Names\` in a file, and \`### Names\` inside \`## Shared contract\` in a plan, with the header ${HEADER}.`;
const firstCheck = () => {
  const item = blocks(contractMode()).find((b) => /^1\. /.test(b));
  assert.ok(item, `the mode \`contract\` has no first check; for example: "1. ${IN_BOTH}"`);
  return item;
};

test('C11a · "The section is there" passes on `### Names` in the section, with the same header', { skip: 'red-test-TC-4' }, () => {
  for (const form of ['`### Names`', '`## Shared contract`', HEADER]) writes(firstCheck(), form, IN_BOTH);
  refuse(firstCheck(), 'the section needs `### Names` with the header', IN_BOTH,
    [/\b(optional|need not|may (be )?(missing|left out)|any header|no header)\b/i, not('needs?|has|have'), ...EXCEPTION,
      /\b(where|when|if) (the planner|one|it) (wrote|has|is)\b|\b(where|if) (there is (one|any)|present)\b|\bheader\b[^.]*\bits own\b/i]);
  const headerForBoth = /\b(same|that) header\b|\bheader is the same\b|\bboth\b[^.]*\bheader\b/i.test(firstCheck());
  for (const s of headerForBoth ? [] : sentences(firstCheck()).filter((u) => u.includes(HEADER))) {
    assert.ok(!/\bfile\b/i.test(s) || /\b(plan|section|either|both)\b|`### Names`/i.test(s), `the header is not a file's alone: "${s}"; for example: "${IN_BOTH}"`);
  }
  const changes = 'In a plan the changes of the section `## Shared contract` are under `### Changes`.';
  const read = where(reviewer, /`### Changes`/, A_SECTION);
  assert.ok(read, `the reviewer does not read \`### Changes\` inside the section; for example: "${changes}"`);
  refuse(read, 'the changes are read too', changes, [/\b(not|never) (read|take)s?\b[^.]*`### Changes`|`### Changes`[^.]*\b(not read|skipped|ignored)\b/i]);
});

test('C11b · the seam review reads the names there', { skip: 'red-test-TC-4' }, () => {
  const example = 'In a plan the table is under `### Names` inside the section.';
  // The seams section, or a paragraph elsewhere in the reviewer that says it for `seams`.
  const outside = blocks(reviewer).flatMap(sentences).filter((s) => /\bseams\b/.test(s) && /`### Names`/.test(s));
  const text = [seamsMode(), ...outside].join('\n\n');
  says(text, 'the seam review reads `### Names` inside the section', example,
    [[/`### Names`/, /\b(section|plan)\b|`## Shared contract`/i]], [/\bskip\b|\bonly in a file\b/i],
    [...EXCEPTION, not('read|reads|under|inside')]);
});

test('C11c · a file still needs `## Names`', { skip: 'red-test-TC-6' }, () => {
  says(firstCheck(), 'a file needs `## Names`', IN_BOTH, [[/`## Names`/, /\bfile\b/i], [/\bthat is (a|the) file('s)?\b/i]], 
    [/\bno file\b|\bfile\b[^.]*\b(need not|optional)\b|\bfile\b[^.;:]{0,30}`## Names`,? or `### Names`/i]);
  for (const clause of firstCheck().split(/[.;:]|,? (?:and|or) /)) {
    assert.ok(!(/\bfile\b/i.test(clause) && /`### Names`/.test(clause) && !/`## Names`/.test(clause)), `a file passes on \`### Names\`: "${clause}"; for example: "${IN_BOTH}"`);
  }
});

// ---------------------------------------------------------------------------------------------------------------
// C12, C13: what every delegation of the plan reviewer passes.

const FORMS = ['`contract: <path>`', '`contract: the plan of <address>`', '`contract: none`'];
const PASS_IT = "Pass the contract's line: `contract: <path>`, `contract: the plan of <address>` or `contract: none`.";
const PLACES = {
  a: ["the contract's review", () => where(shared(), /`mode: contract`/), /`contract`|every mode(?! \()/],
  b: ['the design review', () => where(designReview(), /`mode: design`/), /`design`|every mode(?! \()/],
  c: ['the plan gate', planGate, /./],
  d: ['the seam review', () => where(seamReview(), /`mode: seams`/), /`seams`|every mode(?! \()/],
};
const EVERY = /\bevery delegation\b|\bin every mode\b/i;
for (const [letter, [name, place, mode]] of Object.entries(PLACES)) {
  test(`C12${letter} · ${name} passes \`contract:\``, { skip: 'red-test-TC-5' }, () => {
    for (const form of FORMS) writes(skill, form, PASS_IT);
    // One rule of the plan gate's section, whose "every delegation" sentence names this one's mode.
    const everywhere = blocks(planGate()).filter((b) => /`contract: /.test(b) &&
      sentences(b).some((s) => EVERY.test(s) && mode.test(s) && !CANNOT.test(s))).join('\n\n');
    says([place(), everywhere].join('\n\n'), `${name} passes the contract's line`, PASS_IT, [[/`contract: (…|the plan of <address>)`/]],
      [not('pass|passes|passed|give|send'), /\bonly (for|where it is) a file\b|`contract: none`,? (only )?(where|if|when) (there is|it is) a file\b/i],
      // A seam review's list of inputs is one long sentence, so an exception counts within its own part of it.
      [HEDGE, /`contract: [^;]*\b(unless|except)\b|\b(unless|except)\b[^;]*`contract: /i]);
    if (!everywhere) refuse(place(), 'a line and not a path', PASS_IT, [/\b(shared )?contract's path\b/i]);
  });
}

const PASTE = "Where it cannot read Leeway, paste too the contract's section, whole and word for word.";
const CANNOT = /\b(cannot|can't) (reach|read) (it|Leeway)\b|\b(if|where) it cannot\b/i;
for (const [letter, [name, , mode]] of Object.entries(PLACES)) {
  test(`C13${letter} · ${name} pastes the section whole where the reviewer cannot reach Leeway`, { skip: 'red-test-TC-5' }, () => {
    const text = { a: () => shared(), b: designReview, c: planGate, d: seamReview }[letter]();
    const paste = [/\b(paste[sd]?|includes?)\b/i, /\bcontract('s)? section\b|`## Shared contract`|\bsection of the (shared )?contract\b/i,
      /\b(whole|entire|word for word|verbatim)\b|(?<!`)\bfull\b(?!`)/i];
    const every = sentences(plain(planGate())).filter((s) => EVERY.test(s) && mode.test(s) && CANNOT.test(s));
    says([...blocks(where(text, CANNOT)).flatMap(sentences), ...every].join('\n\n'), `${name} pastes the contract's section whole`, PASTE, [paste],
      [not('paste[sd]?|includes?'), /\b(where|if|when) (it|the section) (fits|is (short|small))\b|\btoo long\b|\bin part\b|\ba summary of (it|the section)\b/i,
        // A part of the section, in place of the whole of it.
        /(\b(rows?|table|names|lines|part|address|link|heading|fingerprint)|`### (Names|Changes)`)( table)? (of|from|in|to) (the |its )?(contract('s)? )?(section\b|`## Shared contract`)|\bsection\b[^.;]{0,20}\b(without|but not|minus)\b/i]);
  });
}

// ---------------------------------------------------------------------------------------------------------------
// C14 to C16.

const ONE_WAY = /"A write of a plan"|\bone way\b|\bevery write of a plan\b/i;

test('C14 · a write of the section goes the one way, also in a project with a Plan record', { skip: 'red-test-TC-3' }, () => {
  const example = 'In every project, one with a Plan record too, the section is written by the one way of "A write of a plan".';
  const text = [shared(), section(skill, '### A write of a plan')].join('\n\n');
  const no = [/\b(without|skips?|no)\b[^.]{0,30}\b(version check|read-back|reading it back)\b|\bwithout reading\b/i, not('goes|go|written|held'), /\b(not (by|in)|outside|apart from|other than|instead of|rather than) (the )?(one way|"A write)/i];
  says(text, 'the section is written the one way', example, [[A_SECTION, ONE_WAY]], no, [HEDGE]);
  says(where(text, /\bPlan record\b/, A_SECTION), 'in a project with a Plan record too', example, [[ONE_WAY]], no, [HEDGE]);
});

test('C15 · a cited design file of a story with a plan is read in the plan', { skip: 'red-test-TC-5' }, () => {
  const example = 'Where it cites a design file of a story for which that command answers a plan, read the heading in the plan and not in the file.';
  says(where(reviewer, /\bseams\b/, /plan get <ref> --json/), 'the heading is read in the plan and not in the file', example,
    [[/\bdesign file\b|\bfile of (a|the) design\b/i, /\b(answers? a plan|has a plan|with a plan)\b/i, /\bheading\b|\bwhat (it|is) cite[sd]\b/i,
      /\b(not|never) (in |from )?(the|that) file\b|\b(instead of|rather than) (in |from )?(the|that) file\b|\bfile is no longer used\b|\bleave the file\b/i]],
    [/\b(or|also) (in )?the file\b|\bin the file and not\b|\bmay read\b|(\bnot|n't)( be)? read\b[^.:;,]{0,30}\bplan\b/i]);
});

const OLD = [
  /change is made in the file first/i,
  /What it is\. A file in the repo/,
  /\bcites? (the file|it|the shared contract|the contract) by (its )?(file )?name\b/i,
  /\bthe file cited\b|\bdoes not cite the file\b/i,
  /shared contract, a file of every name/i,
  /shared contract in the \*?Plans directory/i,
  /^\| shared contract \| the file /,
];
const ALTERNATIVE = /\bin the plan of\b|\bLeeway\b(?!\.md)|`## Shared contract`|\bproject's plan or\b|\bcontract that is a file\b|\b[Ww]here (it|the contract) is a file\b|\bkeeps (files|the file)\b/;

test('C16 · no sentence still says the contract is always a file or cited by its file name', { skip: 'red-test-TC-6' }, () => {
  const found = [skill, reviewer, processDoc].flatMap(blocks).flatMap((b) => (/^\|/.test(b) ? [b] : sentences(b).map((s, i, all) =>
    // "What it is." and the sentence after it are one.
    (all[i - 1] === 'What it is.' ? `What it is. ${s}` : s))))
    .filter((u) => OLD.some((p) => p.test(u)) && !ALTERNATIVE.test(u));
  assert.deepEqual(found, [], `says the contract is always a file; for example: "${CITING}"`);
});
