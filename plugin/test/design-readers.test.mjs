// LWY-506.2: the plan reviewer, the builder, the code reviewer and the build run read a design and the shared
// contract from where the prompt's `design:` and `contract:` lines say, a plan in Leeway included. R1a to R10 are the
// pins of the task's negative case; a letter splits one into its conditions. A rule is found by what it must name, in
// the paragraph or list item that states it; the line forms are word for word.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (...path) => readFileSync(join(plugin, ...path), 'utf8').replace(/\r\n/g, '\n');
const planReviewer = load('agents', 'sdlc-divergence-reviewer.md');
const implementer = load('agents', 'sdlc-implementer.md');
const reviewer = load('agents', 'sdlc-reviewer.md');
const run = load('skills', 'run', 'SKILL.md');

// One line, straight apostrophes, no bold markers.
const plain = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
const blocks = (text) => text.split(/\n\s*\n|\n(?=\s*(?:- |\d+\. |\|))/).map(plain).filter(Boolean);
const split = (block) => block.replace(/^(?:- |\d+\. )/, '').split(/(?<=[.!?]["*]{0,2})\s+/);
const sentences = (text) => blocks(text).flatMap(split);

// The text from a heading line to the next heading of the same or a higher level. A missing heading fails the pin.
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

const holds = (s, patterns) => patterns.every((p) => p.test(s));
const lacks = (s, patterns) => !patterns.some((p) => p.test(s));
// A sentence of `text` that holds every pattern of `yes` and none of `no`.
function stated(text, what, yes, no = []) {
  assert.ok(sentences(text).some((s) => holds(s, yes) && lacks(s, no)), `no sentence says ${what}`);
}
// A paragraph or list item that holds every pattern of `yes`, with none of `no` in any of its sentences.
function ruled(text, what, yes, no = []) {
  assert.ok(
    blocks(text).some((b) => holds(b, yes) && split(b).every((s) => lacks(s, no))),
    `no paragraph says ${what}`,
  );
}
// No sentence of `text` matches, so that a later sentence does not take the rule back.
function unsaid(text, ...patterns) {
  for (const s of sentences(text)) {
    for (const p of patterns) assert.ok(!p.test(s), `the rule is taken back: ${s}`);
  }
}
function written(text, ...forms) {
  for (const form of forms) assert.ok(plain(text).includes(`\`${form}\``), `does not write: ${form}`);
}

const EXCEPT = /\b(unless|except|until|as long as|apart from|other than)\b|(?<![-\w])only\b/i;
const NARROW = [EXCEPT, /\bPlan record\b/, /(?<!\b(also|even) )\b(if|when|where) (there is(?! both\b)|(the|a|its|your) (story|project|task)\b(?! (still )?(names|cites) (a|the) (old )?file\b))/i];

const DESIGN_FORMS = ['design: <path>', 'design: the plan of <ref>, version <n>', 'design: none'];
const CONTRACT_FORMS = ['contract: <path>', 'contract: the plan of <address>', 'contract: none'];
const READ = /\bplan get <ref> --number <n>/;

// R1a to R1c: the plan reviewer takes the `design:` line, in each of three modes.
function takesDesign(mode) {
  written(planReviewer, ...DESIGN_FORMS);
  assert.match(plain(planReviewer), READ, 'does not say how a version is read');
  stated(
    planReviewer,
    `the design is read in mode ${mode}`,
    [/`design:|\bthe design\b(?! (doc|review))/i, new RegExp(`\`${mode}\``)],
    NARROW,
  );
  unsaid(planReviewer, /`seams`[^.]*(?<!\bno )(?<!\bnot )\b(takes?|gets?|holds?|with) (a |the |one )?`design:/i);
}

test('R1a · the plan reviewer takes the `design:` line in mode `design`', { skip: 'red-test-TC-5' }, () => {
  takesDesign('design');
});

test('R1b · and in mode `full`', { skip: 'red-test-TC-5' }, () => {
  takesDesign('full');
});

test('R1c · and in mode `re-review`, where the text is read whole again', { skip: 'red-test-TC-5' }, () => {
  takesDesign('re-review');
  const again = [...blocks(planReviewer), ...blocks(section(planReviewer, '## Re-review')).map((x) => `re-review: ${x}`)];
  assert.ok(
    again.some((x) =>
      /\bre-?(review|read)/i.test(x) &&
      split(x).some((y) =>
        holds(y, [/\b(whole|in full)\b/i, /\b(design|plan|text)\b(?! (doc|review|coverage))|\bit is read\b/i, /\bre-?(review|read)|\bagain\b/i]) &&
        lacks(y, [/\bnot (read )?(whole|again|in full)\b/i, /\bonly (the|what) (change|differ)/i, /\bdesign doc\b/i]))),
    'no paragraph says a plan is read whole again on a re-review',
  );
});

test('R1d · the plan reviewer takes the `contract:` line in its three forms, in every mode', { skip: 'red-test-TC-5' }, () => {
  written(planReviewer, ...CONTRACT_FORMS);
  assert.match(plain(planReviewer), /`## Shared contract`/, 'does not say which section of the plan');
  stated(
    planReviewer,
    'the contract is read in every mode',
    [/`contract:|\b(shared )?contract\b/i, /\b(every|each|all( five)?) modes?\b|\bwhatever the mode\b/i],
    [...NARROW, /\bmodes? (but|besides|save)\b/i],
  );
  unsaid(planReviewer, /\bno `contract:` line\b/i, /\bneither line\b/i);
});

// R2: both lines in both prompts, found by PROCESS, "Where a design is kept".
test('R2 · `run` puts both lines in the prompt of the implementer and of the reviewer', { skip: 'red-test-TC-5' }, () => {
  const sub = section(run, '## Run a sub-issue');
  written(sub, ...DESIGN_FORMS, ...CONTRACT_FORMS);
  assert.match(plain(sub), /"Where a design is kept"/, 'does not say how the place is found');
  const lines = [/`design:/, /`contract:/];
  const not = [...NARROW, /\b(after a FAIL|in round 0|on (a (later )?|the first )round)\b/i, /\b(never|not) (put|pass|given|sent)\b|\bno `(design|contract):/i];
  unsaid(sub, /\b(on|in) the first round\b[^.]*`(design|contract):/i);
  const both = sentences(sub).some((s) => holds(s, [...lines, /\bboth prompts\b|\b(implementer|builder)\b.*\breviewer\b|\breviewer\b.*\b(implementer|builder)\b/i]) && lacks(s, not));
  for (const heading of ['### 1. Delegate to the implementer', '### 3. Delegate to the reviewer']) {
    const here = blocks(section(run, heading)).some((b) => holds(b, lines) && lacks(b, not));
    assert.ok(here || both, `${heading}: the prompt does not get both lines`);
  }
});

// R3a, R3b: a reader of code opens what the lines name.
function opens(text) {
  ruled(
    text,
    'the place each line names is opened',
    [/`design:/, /`contract:/, /\b(open|read)s?\b/i],
    [...NARROW, /\b(do not|never|need not) (open|read) (it|them|what)\b/i],
  );
  assert.match(plain(text), READ, 'does not say how a version is read');
  unsaid(text, /\bor (the |its )?(latest|newest|current) version\b/i);
  assert.match(plain(text), /\bfile\b[^.]*\bworktree\b|\bworktree\b[^.]*\bfile\b/i, 'does not say where a file is opened');
}

test('R3a · the implementer opens the place the lines name', { skip: 'red-test-TC-5' }, () => {
  opens(implementer);
});

test('R3b · the reviewer of code opens the place the lines name', { skip: 'red-test-TC-5' }, () => {
  opens(reviewer);
});

// R4a, R4b: a file the task still names does not win over the text the line names.
function overTheFile(text) {
  ruled(
    text,
    'a cited heading is read in the named text, also where the task names a file',
    [
      /\bheading\b/i,
      /\btask\b/i,
      /\b(read|open)\w*\b/i,
      /\b(also|even) (where|when|if|though)\b[^.]*\b(file|path)\b|\b(file|path)\b[^.]*\b(no longer used|not (opened|read))\b|\b(never|not) (open|read)\b[^.]*\bfile\b|\b(cites|names) the file\b[^.]*\bsame heading\b|\bnot in the (old )?file\b/i,
    ],
    [EXCEPT, /\b(newer|older)\b/i, /\bPlan record\b/],
  );
  unsaid(
    text,
    /\b(read|open) (both|the file (too|as well|also))\b/i,
    /\bfile (the|your) task (names|cites) (wins|comes first|is read)\b/i,
    /\bfile is (also (read|opened)|(read|opened) (too|as well))\b/i,
  );
}

test('R4a · the implementer reads a cited heading in Leeway, not in the old file the task names', { skip: 'red-test-AC-4' }, () => {
  overTheFile(implementer);
});

test('R4b · and so does the reviewer of code', { skip: 'red-test-AC-4' }, () => {
  overTheFile(reviewer);
});

// R5a to R5d: the one case of the BLOCKER "needs a written design", in the paragraph that names the comment.
function needsDesign() {
  const rule = blocks(planReviewer).filter((b) => b.includes('`# No written plan`')).join('\n\n');
  assert.match(rule, /"needs a written design"/, 'no rule "needs a written design" on a `# No written plan` comment');
  assert.match(rule, /\bBLOCKER\b/);
  for (const s of sentences(rule)) {
    assert.doesNotMatch(s, /\b(unless|except|until|as long as|apart from)\b/i, `the BLOCKER has an exception: ${s}`);
    assert.doesNotMatch(s, /\b(is|as|raise) (only )?a (NOTE|QUESTION)\b/, `not a BLOCKER: ${s}`);
    assert.doesNotMatch(s, /(?<![-\w])only\b(?! (on|for|in|where|when) (a story|the modes?\b|`full`))/i, `narrowed: ${s}`);
  }
  return rule;
}

test('R5a · "needs a written design" is for a story with a `# No written plan` comment', { skip: 'red-test-AC-2' }, () => {
  stated(
    needsDesign(),
    'the story has the comment',
    [/\bstory\b[^.]*`# No written plan`|`# No written plan`[^.]*\bstory\b/i],
    [/\b(no|without|lacks) (a |an )?(comment (opening )?)?`# No written plan`/i, /\b(or|whether or not)\b[^.]*\bcomment\b/i, /\b(whatever|regardless|with or without|whether or not)\b/i, /`# No written plan`( comment)?,? or\b/i],
  );
});

test('R5b · tasks rest on a choice that is stated nowhere', { skip: 'red-test-AC-2' }, () => {
  stated(
    needsDesign(),
    'the choice is stated nowhere: story, criteria, project plan, tasks',
    [
      /\bchoice\b/i,
      /\bnowhere\b|\bneither\b|\bnone of\b|\bnot (stated |said )?(in|by) \b/i,
      /\bstory\b/i,
      /\bcriteria\b/i,
      /\bproject's plan\b/i,
      /\bproject's plan,? (and |or |nor )?(in )?(the |its |any )?tasks?\b|\btasks themselves\b/i,
    ],
  );
});

test('R5c · or two tasks state it differently', { skip: 'red-test-AC-2' }, () => {
  stated(
    needsDesign(),
    'or two tasks differ',
    [/\btwo\b[^.]*\btasks\b/i, /\bdiffer/i, /\b(or|so (is|does)|also|as is|same BLOCKER)\b/i],
  );
});

test('R5d · in the modes `full` and `re-review`', { skip: 'red-test-AC-2' }, () => {
  const rule = needsDesign();
  stated(rule, 'both modes', [/`full`/, /`re-review`/], [/`(design|seams|contract)`/]);
});

test("R6 · `run` breaks a tie by the breakdown in the story's design, else by `position`, and writes no plan", { skip: 'red-test-TC-5' }, () => {
  for (const heading of ['### The task order', '## Run a project']) {
    const text = section(run, heading);
    stated(
      text,
      `the tie, under ${heading}`,
      [/\bbreakdown in the story's design\b/i, /\b(else|otherwise)\b[^.]*`position`/i],
      [EXCEPT, /\b(if|when|where(?! it has one)|file)\b/i],
    );
    unsaid(text, /\bbreakdown in the design doc\b/i);
  }
  stated(
    run,
    'the run writes no plan',
    [/\b(never|not) writes? (a|any) plan\b|\bwrites? no plan\b|\bnever runs? `plan write`/i],
    [EXCEPT, /\b(if|when|where)\b/i],
  );
});

// R7a to R7c: a design or a contract read in part.
function readInPart(text, what, outcome) {
  const yes = [/\bdesign\b/i, /\bcontract\b/i, /\bto (its|the) end\b|\bin part\b/i, outcome];
  ruled(text, what, yes, [/\bunless\b|\bexcept\b|\bas long as\b|\b(may|can) (still )?(give|judge)\b|\bthe part you (did )?read\b|\bon the rest\b/i, /\brests? on (the|that) (unread )?part\b|(\bno verdict|\bBLOCKED\b`?) (on|for) (what|a criterion|the (unread )?parts?|that part)\b/i]);
  for (const b of blocks(text).filter((x) => holds(x, yes))) {
    for (const s of split(b).filter((x) => outcome.test(x))) {
      assert.doesNotMatch(s, EXCEPT, `the outcome is narrowed: ${s}`);
      assert.doesNotMatch(s, /\bin mode\b|`(full|re-review)`|\balone\b/i, `the outcome is narrowed: ${s}`);
    }
  }
}
const NO_VERDICT = /\bno verdict\b/i;

test('R7a · the plan reviewer gives no verdict on a design or contract read in part', { skip: 'red-test-TC-5' }, () => {
  readInPart(planReviewer, 'read in part, no verdict', NO_VERDICT);
});

test('R7b · nor does the reviewer of code', { skip: 'red-test-TC-5' }, () => {
  readInPart(reviewer, 'read in part, no verdict', NO_VERDICT);
});

test('R7c · and the implementer returns BLOCKED', { skip: 'red-test-TC-5' }, () => {
  readInPart(implementer, 'read in part, BLOCKED', /\b(returns?|reports?|is) (`Status: )?`?BLOCKED\b/i);
});

test('R8 · an agent that cannot reach Leeway gets the text whole, word for word, never an account of it', { skip: 'red-test-TC-5' }, () => {
  ruled(
    run,
    'the text is pasted whole and word for word',
    [
      /\bcannot (reach|read) Leeway\b/i,
      /\bpaste/i,
      /^(?=.*\bdesign\b)(?=.*\bcontract\b)|\bthe text pasted\b/i,
      /\bwhole\b|\bin full\b/i,
      /\bword for word\b|\bverbatim\b/i,
      /\b(never|not)\b[^.]{0,20}\b(account|summary)\b/i,
    ],
    [EXCEPT, /\b(too long|when it is short|or a summary|may summari[sz]e)\b/i, /\b(when|where|if) (it|they|both) fits?\b|\bheadings\b[^.]*\btask\b/i],
  );
});

test('R9 · the report of the plan reviewer names the version it read', { skip: 'red-test-TC-5' }, () => {
  stated(
    planReviewer,
    'the report names the version read',
    [/\bversion\b/i, /\breport\b/i, /\b(you|it) read\b|\bread version\b/i],
    [EXCEPT, /\b(if|when)\b/i, /\b(no|not|never)\b/i],
  );
});

test('R10 · with `design: none` the story is traced from its tasks and `# Sweeps`, `## Hazards` included', { skip: 'red-test-AC-2' }, () => {
  ruled(
    planReviewer,
    'how a story with `design: none` is traced',
    [/`design: none`/, /\btrace/i, /\btasks\b/i, /`# Sweeps`/, /`## Hazards`/],
    [EXCEPT, /\b(not|no|without)\b[^.]{0,20}`## Hazards`/i, /\b(not|never) traced\b/i],
  );
});
