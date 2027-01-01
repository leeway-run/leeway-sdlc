// LWY-506.3: planning writes a story's design as its plan in Leeway, and only where the story needs one. S1 to S19 are
// the pins of the task's negative case; a letter splits one into its conditions. A pin finds its rule by a few key
// terms, in any order, in one sentence, list item or table row, and refuses what reverses or widens it in the paragraph
// that holds it. A failure prints one sentence the pin accepts. An exception written apart from its rule is not caught.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (...path) => readFileSync(join(plugin, ...path), 'utf8').replace(/\r\n/g, '\n');
const skill = load('skills', 'plan-implementation', 'SKILL.md');
const processDoc = load('PROCESS.md');

// One line a block, straight apostrophes, no bold markers. A block is a paragraph, a list item or a table row.
const plain = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
const blocks = (text) => text.split(/\n\s*\n|\n(?=\s*(?:- |\d+\. |\|))/).map(plain).filter(Boolean);
const units = (block) => (/^(\||- )/.test(block) ? [block] : block.split(/(?<=[.!?][)"']?) (?=[A-Z"`(])/));
const rows = (first) => blocks(skill).map((b) => b.split('|').slice(1, -1).map((c) => c.trim())).filter((c) => first.test(c[0] || ''));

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

const step0 = () => section(skill, '## 0. Orient: the binding, the process, the type');
const designReview = () => section(skill, '### The design review');
const planGate = () => section(skill, '### Delegate to the divergence reviewer with ids, not a story');
const step5 = () => section(skill, '## 5. Create the hierarchy');
const doneWhen = () => section(skill, '## Done when');

// "not" or "never" right before one of these verbs, or up to two words before it.
const not = (verbs) => new RegExp(String.raw`(\b(not|never|cannot)\b|n't\b)( [^\s.,;:]+){0,2}? (${verbs})\b`, 'i');
const HEDGE = /\b(except|apart from|as long as|not only|not never|usually|normally|preferably|where possible|(if|when|where) (asked|there is (time|room)))\b/i;
const UNLESS = /\bunless\b/i;

function refuse(text, what, example, patterns) {
  for (const b of blocks(text)) {
    for (const p of patterns) assert.ok(!p.test(b), `${what}: taken back or widened (${p}) in "${b}"; for example: "${example}"`);
  }
}
// The blocks of `text` with a unit that holds every term of one of `sets`.
const holding = (text, sets) => blocks(text).filter((b) => units(b).some((u) => sets.some((set) => set.every((t) => t.test(u)))));
function says(text, what, example, sets, no = []) {
  const held = holding(text, sets);
  assert.ok(held.length > 0, `nothing says ${what}; for example: "${example}"`);
  refuse(held.join('\n\n'), what, example, [HEDGE, UNLESS, ...no]);
}
function writes(text, form, example = form) {
  assert.ok(plain(text).includes(form), `does not write ${form}; for example: "${example}"`);
}

// ---------------------------------------------------------------------------------------------------------------
// S1, S2: where the design is kept, and the server.

test('S1 · the place of a design is read at the start and again just before it is written', { skip: 'red-test-TC-1' }, () => {
  const example = 'Read it as `PROCESS.md`, "Where a design is kept", says, at the start of every invocation, and again for a design just before it is written.';
  writes(step0(), '"Where a design is kept"', example);
  says(step0(), 'step 0 reads it at the start of every invocation', example, [[/\b(every|each) invocation\b/i, /\b(read|look|starts?|begins?)/i]], [not('at|read')]);
  says(skill, 'it is read again before a design is written', example,
    [[/\b(again|once more)\b/i, /\bbefore\b/i, /\bwrit\w+\b[^.;:,]{0,25}\bdesign\b|\bdesign\b[^.;:,]{0,25}\bwrit\w+\b/i]], [not('again|once more|read'), /\bdesign file\b/i]);
});

const HELP = /\bplan write --help\b/;
const COMMAND = '<cli> --server <server> plan write --help';
const RUN_IT = `Where a new design of the project goes to Leeway, run \`${COMMAND}\` before your first write.`;
// The block of step 0 that runs the check, with what follows it up to the next numbered step.
function check() {
  const all = blocks(step0());
  const at = all.findIndex((b) => HELP.test(b));
  assert.ok(at >= 0, `step 0 does not run \`plan write --help\`; for example: "${RUN_IT}"`);
  const end = all.findIndex((b, i) => i > at && /^(\d+\. |\||#)/.test(b));
  return all.slice(at, end < 0 ? all.length : end).join('\n\n');
}

test('S2a · the server check is not run where new designs are files', { skip: 'red-test-TC-2' }, () => {
  says(check(), 'the check is not run where new designs are files', 'It does not run in a project whose new designs are files.',
    [[/\bfiles\b/i, /\b(not|never|skips?)\b/i, /\b(run|runs|skips?|check)\b/i], [/\bgo(es)? to Leeway\b/i, /\brun\b/i]],
    [/\b(also|even)\b[^.]*\bfiles\b|\bfiles\b[^.]*\b(also|as well|too)\b/i, /\b(every|any) project\b(?! (whose|where))|\balways\b|\bplan gate\b|designDoc/i, /\bnot go(es)? to Leeway\b/i]);
});

test('S2b · exit 0 goes on', { skip: 'red-test-TC-2' }, () => {
  says(check(), 'exit 0 goes on', '- Exit 0: go on.',
    [[/\bexit(s|ed)?( code| status)?( with)? 0\b/i, /\b(go(es)? on|continues?|proceeds?|carr(y|ies) on)\b/i]],
    [not('go|goes|continue|proceed'), /\b0 (or|and) \d|\bstop/i]);
});

test('S2c · a failure without `unknown command` is a failed call, not an old server', { skip: 'red-test-TC-2' }, () => {
  says(check(), 'the stop is for an error that holds `unknown command`', 'A non-zero exit whose error holds `unknown command`: write nothing, stop, and say so.',
    [[/`unknown command`/, /\bstops?\b/i]], [not('stop')]);
  says(check(), 'any other failure is a failed call', 'Any other failure is a failed Leeway call, not an old server.',
    [[/\b(other|another|different)\b|\b(without|lacking) `unknown command`/i, /\bfail/i]],
    [not('a failed|failed'), /\b(handle|treat)\w*( it)? (the same|alike)\b|\b(is|means|counts as) an old server\b|\bwrite nothing\b|\bstop/i]);
});

test('S2d · the check runs before the first write, the step move included', { skip: 'red-test-TC-2' }, () => {
  const example = 'It comes before the first step move and the `# Planning started` comment.';
  const no = [not('come|comes|before|included'), /\bno write\b|\bmay (come|go|happen|precede)\b|\bis fine\b|\bexcluded\b|\bneed not\b/i,
    /write of (a|the|its) (story's )?plan\b|\bafter (the )?(first )?(write|step move)\b/i];
  says(check(), 'it runs before the first write', example,
    [[/\b(before|ahead of)\b/i, /\b((first|any|every) (write|step move)|anything is written|writes? anything)\b/i]], no);
  says(check(), 'the step move included', example, [[/\b(before|ahead of)\b/i, /\b(step move|mov(e|ing) the step)\b/i]], no);
});

test('S2e · its sentence word for word, with "Nothing was created."', { skip: 'red-test-AC-5' }, () => {
  const sentence = '"This Leeway server (`<server>`) cannot hold a story\'s plan. Update the server, then run this again. Nothing was created."';
  writes(check(), sentence);
  says(check(), 'nothing is written, planning stops and says it', `Write nothing, stop, and say ${sentence}`,
    [[/\b(writes? nothing|nothing is written|writing anything)\b/i, /\bstops?\b/i, /\b(say(s|ing)?|tells?)\b/i]], [not('stop|say|tell')]);
});

test('S2f · the check is one `--help` call, given at one place', { skip: 'red-test-TC-2' }, () => {
  assert.equal(plain(skill).split(COMMAND).length - 1, 1, `the command is not given exactly once; for example: "${RUN_IT}"`);
});

// ---------------------------------------------------------------------------------------------------------------
// S3: what Leeway cannot hold goes nowhere else.

test('S3a · a design is never posted as a comment, whole or in parts', { skip: 'red-test-AC-1' }, () => {
  says(skill, 'a design is never posted as a comment, whole or in parts', 'A design is never posted as a comment, whole or in parts.',
    [[/\bdesign\b/i, /\bcomment\b/i, /\bparts\b/i, /\b(never|not|no)\b/i]], [/\bmay\b|\bpost (it|them) in\b|\bfor a (bug|short|small)\b/i]);
});

test('S3b · a refused write stops planning at the plan step, and nothing goes to a file, a comment or a second part', { skip: 'red-test-AC-5' }, () => {
  const example = 'A refused write (`invalid_plan`): planning stops and leaves the story at the plan step. It never goes to a file, to a comment or into two parts.';
  const all = blocks(skill);
  const at = all.findIndex((b) => b.includes('`invalid_plan`'));
  assert.ok(at >= 0, `nothing holds \`invalid_plan\`; for example: "${example}"`);
  const text = all.slice(at, at + 3).join('\n\n');
  const no = [/\buntil\b|\bpost (it )?as a comment\b|\bgo(es)? on\b|\bwhen the person is away\b|(?<!\b(not|or) )\bsplit it\b|\bnot stop/i];
  says(text, 'planning stops', example, [[/\b(planning stops|stops? planning)\b/i]], no);
  says(text, 'the story stays at the plan step', example,
    [[/\bstory\b/i, /\bplan step\b/i, /\b(stays?|remains?|left|leaves?|keeps?|not move)\b/i]], no);
  says(text, 'it goes to no file, no comment and no second part', example,
    [[/\bfile\b/i, /\bcomment\b/i, /\b(parts?|split)\b/i, /\b(never|nothing|no|not)\b/i]], no);
});

test('S3c · where the design is in Leeway no Markdown file is made', { skip: 'red-test-AC-1' }, () => {
  const example = 'Where the design is in Leeway it is the story\'s plan, and no Markdown file is made.';
  const here = blocks(skill).filter((b) => /\bdesign\b/i.test(b) && /\bin Leeway\b/i.test(b)).join('\n\n');
  says(here, 'no Markdown file is made for a design in Leeway', example,
    [[/\bMarkdown file\b/, /\b(no|not|never)\b/i]], [/\bnot true\b|\bMarkdown file\b[^.]*\b(for a type|plan gate|contract)\b/i]);
  // Today's rule, that a design is a file in the repo, is not left standing.
  refuse(skill, 'a design in Leeway is no file', example,
    [/\b(every|each) design is (also )?(a )?file\b/i, /\b(a|the) design is (also )?(a file )?in the repo\b/i, /(^|\. )In the repo, versioned/]);
});

test('S3d · the limit of a plan is named, with no number', { skip: 'red-test-AC-5' }, () => {
  const example = 'A body over `PLAN_MAX` characters is refused by Leeway.';
  writes(skill, '`PLAN_MAX`', example);
  refuse(skill, 'the limit has no number', example, [/`PLAN_MAX`[^.]*\d{3}/, /\bbody over [\d,]+ characters\b/i]);
});

// ---------------------------------------------------------------------------------------------------------------
// S4: who gets a design.

test('S4a · a story whose designs are files gets one exactly when its type asks', { skip: 'red-test-AC-3' }, () => {
  says(skill, 'with designs as files, exactly when the type asks', 'A story whose designs are files gets one exactly when its type asks for one, as today.',
    [[/\bfiles?\b/i, /\b(type|designDoc)\b/i, /\b(exactly|precisely|if and only if|only (when|where|if)|as (today|before))\b/i]],
    [not('get|gets|written|exactly'), /\b(also|even)\b|\b(or|and) (when|where|if)\b|\bat least\b|\bleft to say\b|\blist is empty\b|\bplan gate\b/i]);
});

test('S4b · with nothing left to say none is written, whatever the type', { skip: 'red-test-AC-2' }, () => {
  says(skill, 'the list is what the design would say that is not said already',
    'List what the design would say that the story, its criteria and the project\'s plan do not say already.',
    [[/\b(design|would say)\b/i, /\bstory\b/i, /\bcriteria\b/i, /\bproject('s)? plan\b/i, /\b(not|neither|nor)\b/i]]);
  const example = '| `true` | written, unless that list is empty |';
  const cellsOfTrue = rows(/^`true`$/).map((c) => c[1]);
  for (const cell of cellsOfTrue) {
    assert.ok(/^written\b/i.test(cell) && !/\b(also|even|and|or|whether)\b/i.test(cell), `the row is widened or narrowed: "${cell}"; for example: "${example}"`);
  }
  if (!cellsOfTrue.some((c) => /\bunless\b.*\b(empty|nothing)\b|\b(where|when|if)\b.*\b(not empty|something)\b/i.test(c))) {
    says(skill, 'with an empty list none is written', example,
      [[/\b(list is empty|empty list|nothing (is )?(left )?(to say|on the list))\b/i, /\b(whatever|every|any)\b[^.]*\btype\b/i]]);
  }
});

test('S4c · a type that asks for none still gets one when its tasks would share something no other place says', { skip: 'red-test-AC-2' }, () => {
  const example = '| `false` or absent | not written, unless its tasks would share something of that list that no other place says |';
  const found = holding(skill, [[/\b(unless|only|where|when)\b/i, /\bshare\b/i, /\b(no other place|nowhere else)\b/i]]);
  assert.ok(found.length > 0, `nothing says when a type that asks for none gets one; for example: "${example}"`);
  refuse([...found, ...rows(/`false`/).map((c) => c[1])].join('\n\n'), 'the condition', example, [HEDGE, /\b(also|even|whether)\b|\bplan gate\b/i]);
});

// ---------------------------------------------------------------------------------------------------------------
// S5: the three states.

test('S5a · a design makes a story "written"', { skip: 'red-test-TC-1' }, () => {
  const example = '| written | a plan in Leeway, or a design doc file |';
  const shown = rows(/^"?written"?$/);
  for (const c of shown) {
    assert.ok(/plan in Leeway,? or (a )?design( doc)? file/i.test(c[1]) && !/\b(no|not|and|only)\b/i.test(c[1]), `the row is widened or narrowed: "${c[1]}"; for example: "${example}"`);
  }
  if (shown.length === 0) says(skill, 'a plan in Leeway or a file makes a story "written"', example, [[/"written"/, /\bplan in Leeway\b/i, /\bor\b/i, /\bfile\b/i]]);
  says(skill, 'a design written later takes over from the comment', 'A design written later for a story that has the comment takes over.',
    [[/\bcomment\b/i, /\bdesign\b/i, /\b(takes? over|wins|replaces|only while|no longer holds)\b/i]],
    [not('hold'), /\bcomment (still )?(wins|holds over)\b|\bstill holds\b/i]);
});

test('S5b · neither a design nor the comment makes it "not decided yet"', { skip: 'red-test-TC-1' }, () => {
  const example = '| not decided yet | neither, on a story at or before its plan step |';
  const neither = /\b(neither|no design and no)\b/i;
  if (!rows(/^"?not decided yet"?$/).some((c) => neither.test(c[1]) && !/\b(or no|neither or|not neither)\b/i.test(c[1]))) {
    says(skill, 'neither of the two is "not decided yet"', example, [[/"not decided yet"/, neither, /\bcomment\b/i]]);
  }
});

const NONE_WRITTEN = 'Where none is written, whatever the type, post one comment on the story, opening `# No written plan`, that says why and names where the approach is. It is posted before the first task.';

test('S5c · the comment comes before the first task, for every type, and says why and where the approach is', { skip: 'red-test-AC-2' }, () => {
  const text = blocks(skill).filter((b) => b.includes('`# No written plan`') && /\b(posts?|posted|gets?)\b/i.test(b) && !/`full`/.test(b)).join('\n\n');
  const no = [not('post|posted|say|says|name|names'), /\b(may|can|might) (still )?post|\bskip\b|\bplan gate\b|\bfor a (bug|short|feature|small)\b/i,
    /\bafter (the|its) (first )?tasks?\b|\bwithout why\b/i];
  const need = (what, ...set) => says(text, what, NONE_WRITTEN, [set], no);
  need('it is posted where no design is written', /\bcomment\b/i, /\b(posts?|posted|gets?)\b/i, /\b(none is written|no (written )?design|none is needed)\b/i);
  need('for every type', /\b(whatever|every|any|all) (the |its )?types?\b/i, /\b(comment|posts?|posted|none)\b/i);
  need('it says why', /\b(why|reason)\b/i, /\b(say|says|saying|gives?|states?)\b/i);
  need('it names where the approach is', /\bwhere\b/i, /\bapproach\b/i);
  need('before the first task', /\bbefore\b/i, /\bfirst task\b/i);
});

test('S5d · a story past its plan step is not asked again', { skip: 'red-test-TC-1' }, () => {
  const example = 'A story past its plan step is not asked again.';
  if (!rows(/^"?not decided yet"?$/).some((c) => /\bat or before (its|the) plan step\b/i.test(c[1]))) {
    says(skill, 'a story past its plan step is not asked again', example, [[/\b(past|beyond) (its|the) plan step\b/i, /\b(not|never|nobody|no one)\b/i, /\bagain\b/i]]);
  }
  refuse(skill, 'a story past its plan step is not asked again', example, [/\bpast (its|the) plan step is (asked|decided|not only)\b/i,
    /\b(unless|except)\b[^.]*\bpast (its|the) plan step\b|\bpast (its|the) plan step\b[^.]*\b(unless|except)\b/i]);
});

test('S5e · "not decided yet" lets no task, no review and no waiting story start, and a resumed session decides it', { skip: 'red-test-TC-1' }, () => {
  const example = '| not decided yet | neither | nothing: no task, no review, and no story that waits on it starts. A resumed session decides it first |';
  const states = blocks(skill).filter((b) => /\bnot decided yet\b/i.test(b)).join('\n\n');
  const here = states.split('\n\n');
  const lets = [/\bno task\b/i, /\bno (design )?review\b/i, /\bno (waiting story|start|story (waiting|that waits|which waits))\b/i];
  assert.ok(here.some((b) => lets.every((t) => t.test(b))), `nothing says it lets no task, no review and no waiting story start; for example: "${example}"`);
  refuse(states, 'it lets nothing start', example, [HEDGE, UNLESS, /\bstarts? anyway\b|(?<!\bwho )\bmay (start|be)\b/i]);
  says(skill, 'a resumed session decides it', example, [[/\bresum\w*\b/i, /\bdecides? it\b/i]], [not('decide|decides'), /\bas none needed\b/i]);
  const who = section(skill, '### Who may start');
  const passes = 'A story that is "none needed" passes by being past its plan step.';
  says(who, 'a "none needed" story passes by being past its plan step', passes, [[/"none needed"/, /\bpasses\b/i]]);
  refuse(who, 'only a "none needed" story passes that way', passes, [/"not decided yet"( story)? passes\b|\bwrites no design doc passes\b|\bnot how\b/i]);
});

test('S5f · with file designs, a type that asks for none needs no comment and is "none needed"', { skip: 'red-test-AC-3' }, () => {
  const example = 'Where designs are files, a story whose type asks for none needs no comment and is "none needed".';
  const files = [/\b(designs are files|file designs)\b/i, /\basks for (none|no design)\b/i];
  const row = rows(/^"?none needed"?$/).some((c) => files.every((t) => t.test(c[1])));
  if (!row) says(skill, 'it needs no comment and is "none needed"', example, [[...files, /"none needed"/]]);
  refuse([...holding(skill, [files])].join('\n\n'), 'it needs no comment', example,
    [/\bfiles\b[^|]*\b(needs|with|and) (a|the) (`# No written plan` )?comment\b/i, /\bnot without\b/i]);
});

test('S5g · "none needed" lets its tasks through, by the comment where designs are in Leeway', { skip: 'red-test-AC-2' }, () => {
  const example = '| none needed | a `# No written plan` comment and no design | its tasks |';
  says(skill, 'the comment and no design make it "none needed"', example,
    [[/\bnone needed\b/, /`# No written plan` comment\b/, /\bno design\b/i]], [/\bnot no\b/i]);
  const through = rows(/^"?none needed"?$/).map((c) => c.at(-1)).filter((c) => /^its tasks\b/i.test(c));
  if (through.length === 0) says(skill, '"none needed" lets its tasks through', example, [[/"none needed"/, /\blets its tasks\b/i]]);
  for (const cell of through) assert.doesNotMatch(cell.split('.')[0], /\b(after|once|review|nothing|only)\b/i, `the tasks wait for something; for example: "${example}"`);
});

test('S5h · a halted or returned story that goes on is decided by its state', { skip: 'red-test-TC-1' }, () => {
  const example = 'Where it is "none needed" there is none to review, and its tasks follow.';
  const order = section(skill, '## Planning order');
  says(order, 'a "none needed" story goes on to its tasks', example, [[/"none needed"/, /\btasks\b/i]], [/\bso does not\b|\bnot clear\b/i]);
  refuse(order, 'the state decides, not the type', example, [/\bwrites no design doc\b/i, /"not decided yet"[^.]*\btasks follow\b/i]);
});

// The one pin of absence: the sentences that decide by the type where the three states now decide.
test('S5i · no place in the skill or PROCESS still decides a story by whether its type writes a design doc', { skip: 'red-test-TC-1' }, () => {
  const old = /\btype (writes|whose plan step writes) (a|no) design doc\b|\btype's `plan` step writes (a|no) design doc\b|\bstep writes (a|no) design doc\b|\ba `plan` step with `params\.designDoc: true` \||`designDoc` is false or absent, write none|\bpath to the design doc\b/gi;
  const found = [...plain(`${skill}\n${processDoc}`).matchAll(old)].map((m) => m[0]);
  assert.deepEqual(found, [], 'decides by the type, not the state; for example: "Where the story\'s design is written, read where its design review stands."');
});

// ---------------------------------------------------------------------------------------------------------------
// S6, S7: a write of a plan.

test("S6 · a person's words may be changed where a finding or an answer needs it, and the session names them", { skip: 'red-test-TC-3' }, () => {
  const example = "A person's words in a story's plan may be changed where a finding or an answer needs it. The session then names each one: the old line, the new one and why.";
  says(skill, "a person's words in a story's plan may be changed for a finding or an answer", example,
    [[/\bperson's words\b/i, /\bstory's plan\b/i, /\b(may|can)\b/i, /\bfinding\b/i, /\banswer\b/i]], [/\b(never|not)( be)? changed\b|\bmay (never|not)\b|\bneed not\b/i]);
  says(skill, 'the session names the old line, the new one and why', example,
    [[/\b(old line|which line)\b/i, /\b(new|says now)\b/i, /\b(why|reason)\b/i, /\b(names?|says)\b/i]], [not('name|names|say|says')]);
  refuse(skill, "a person's words may be changed", example, [/\bstory's plan\b[^.]*\b(are|is) never (changed|reworded)\b/i]);
});

const WRITE = '`plan write <story> --stdin body`';
const STEP1 = 'Read the newest version just before (`plan get`), and change that text, never a copy kept from before. A plan that a person already wrote for the story is that text.';
const STEP3 = 'Where the version is not the one read plus one (or 1, where there was no plan), someone saved in between: the session says so, the version in between is read with `--number`, its change is brought in, and the text is written once more.';
const STEP4 = 'Read it back and compare. Where it differs, go back to 1, once. A second difference is said and left to the next planning.';

// The parts of the skill, heading to heading, that give the command every write of a story's plan goes by.
function way() {
  const parts = [[]];
  let fenced = false;
  for (const line of skill.split('\n')) {
    if (/^\s*```/.test(line)) fenced = !fenced;
    if (!fenced && /^#+ /.test(line)) parts.push([]);
    parts.at(-1).push(line);
  }
  const found = parts.map((p) => p.join('\n')).filter((p) => plain(p).includes('plan write <story> --stdin body'));
  assert.ok(found.length > 0, `the skill does not give ${WRITE}; for example: "Every write of a plan goes one way: ${WRITE}, the first text included."`);
  return found.join('\n\n');
}

test('S7a · a write starts from the newest version', { skip: 'red-test-TC-3' }, () => {
  const no = [not('read'), /\bmay (read|change)\b|\bor a copy\b/i];
  says(way(), 'the newest version is read just before', STEP1, [[/\bversion\b/i, /`plan get`|\bnewest\b/i, /\bbefore\b/i]], no);
  says(way(), 'that text is changed, never a copy kept from before', STEP1, [[/\bcopy\b/i, /\b(never|not)\b/i]], no);
});

test('S7b · a version that is not the one read plus one means a save in between', { skip: 'red-test-TC-3' }, () => {
  const no = [/\bignored\b|\bnever say so\b/i, not('say')];
  says(way(), 'a version other than the one read plus one is a save in between', STEP3,
    [[/\bplus (one|1)\b/i, /\b(not|other than|differs? from|anything but)\b/i, /\b(in between|meanwhile)\b/i]], no);
  says(way(), 'the session says so', STEP3, [[/\bsays? so\b/i, /\b(version|in between)\b/i]], no);
  says(way(), 'a first text answers version 1', STEP3, [[/\b(1|one)\b/i, /\b(no plan|first (plan|text|write))\b/i]], no);
});

test('S7c · that version is read and its change brought in', { skip: 'red-test-TC-3' }, () => {
  const no = [not('brought|merge|merged|fold|written|write'), /\b(ignored|dropped|discarded|left out)\b|\boverwrit/i];
  says(way(), 'the version in between is read and its change brought in', STEP3,
    [[/\b(version in between|that version)\b/i, /\bread\b/i, /\b(change|merg)/i]], no);
  says(way(), 'the text is written once more', STEP3, [[/\b(once more|again)\b/i, /\b(write|writes|written)\b/i]], no);
});

test('S7d · a read-back that differs sends the write round again', { skip: 'red-test-TC-3' }, () => {
  says(way(), 'the plan is read back and compared', STEP4, [[/\bread (it|the plan|the text) back\b/i, /\bcompar/i]], [not('read|compare')]);
  says(way(), 'a difference sends it round again', STEP4,
    [[/\bdiffer/i, /\b(back to|again (at|from)|return to|start over|repeat from)\b/i]], [not('go|goes|start|even')]);
});

test('S7e · once and not twice', { skip: 'red-test-TC-3' }, () => {
  const no = [/\b(at least|not just) once\b|\bmore than once\b|\bsecond (one|difference)[^.]*\bback to\b/i];
  says(way(), 'it goes round once', STEP4, [[/\b(back|again|return|repeat)\b/i, /\b(once\b(?! more)|not twice|one time)/i]], no);
  says(way(), 'a second difference is said and left', STEP4, [[/\bsecond\b/i, /\bnext planning\b/i]], [...no, not('said|left|say|leave')]);
});

test('S7f · a plan a person already wrote is the text to start from', { skip: 'red-test-TC-3' }, () => {
  says(way(), "a person's plan is that text", STEP1,
    [[/\bperson\b/i, /\bplan\b/i, /\b(text|(start|begin)s? (from|with))\b/i]], [/\breplaced\b|\bnot that text\b/i]);
});

// ---------------------------------------------------------------------------------------------------------------
// S8: a type that asks for a design and has no plan gate.

const NO_GATE = 'A type that asks for a design and has no plan gate: a story of it with a `# No written plan` comment is reviewed in mode `full` before it moves, and moves on a PASS.';
const AFTER_PASS = 'On PASS WITH DECISIONS its QUESTIONs are handled as at the plan gate, and the story moves once they are applied. On a RETURN it stays at its plan step, and planning goes on.';

// The paragraph that has such a story reviewed in mode `full`.
function noGate() {
  const found = blocks(skill).filter((b) => /`full`/.test(b) && /no plan gate|`# No written plan`/i.test(b));
  assert.ok(found.length > 0, `nothing has a story with no written plan reviewed in mode \`full\`; for example: "${NO_GATE}"`);
  return found.join('\n\n');
}
function condition(what, ...set) {
  const no = [/\basks for a design or\b|\bnot ask\b|\bwith or without\b|\bwhatever (the|its) type\b|\b(every|each) story of it\b|\b(may|can|not) (be )?reviewed\b/i,
    /\b(without|no) (a )?`# No written plan` comment\b|\bhas or has no plan gate\b|\bfor a (feature|bug)\b/i,
    /\b(asks for no design|with a plan gate)\b[^.]*\b(too|also|as well)\b/i];
  says(noGate(), what, NO_GATE, [set], no);
  says(noGate(), 'it is reviewed in mode `full`', NO_GATE, [[/\breviewed in mode `full`/i]], no);
}
const ASKING = [/\btypes?\b/i, /\basks? for a design\b|designDoc: true/, /\bno plan gate\b/i];

test('S8a · only a type that asks for a design', { skip: 'red-test-AC-2' }, () => {
  condition('the type asks for a design', ...ASKING);
});

test('S8b · only a type with no plan gate', { skip: 'red-test-AC-2' }, () => {
  condition('the type has no plan gate', ...ASKING);
});

test('S8c · only a story with the comment', { skip: 'red-test-AC-2' }, () => {
  condition('the story has the comment', /\bstor(y|ies)\b/i, /`# No written plan`\s+comment\b/, /\breviewed\b/i);
});

test('S8d · what follows a PASS WITH DECISIONS and a RETURN', { skip: 'red-test-AC-2' }, () => {
  const no = [/\banyway\b|\bat once\b|\bon a PASS (or|and) (a )?RETURN\b|\bbefore (they are|it is) applied\b/i, not('move|moves|go|goes')];
  const need = (what, ...set) => says(noGate(), what, `${NO_GATE} ${AFTER_PASS}`, [set], no);
  need('it is reviewed before it moves', /`full`/, /\bbefore\b/i, /\b(moves?|moved)\b|`--status ready`/i);
  need('it moves on a PASS', /\bPASS\b(?! WITH)/, /\b(moves?|moved)\b/i);
  need('the QUESTIONs of a PASS WITH DECISIONS are handled as at the plan gate', /\bPASS WITH DECISIONS\b/, /\bQUESTIONs\b/, /\bplan gate\b|"The QUESTIONs"/);
  need('it moves once they are applied', /\bapplied\b/i, /\b(moves?|moved)\b/i);
  need('on a RETURN it stays at its plan step and planning goes on', /\bRETURN\b/, /\bplan step\b/i, /\bplanning (goes|carries|continues)\b/i);
});

// ---------------------------------------------------------------------------------------------------------------
// S9 to S12, S16: what points at a design, the sweeps, and the states after a review.

const LINES = ['`- <ref>: in its Plan tab`', '`- <ref>: no written plan`', '`- <ref>: <path>`', '`- <ref>: not written yet`'];

test('S9 · the four forms of a line under `## Design docs`, and a description that links files only', { skip: 'red-test-AC-1' }, () => {
  const example = "A story's line is `- <ref>: in its Plan tab` where its design is its plan, and `- <ref>: no written plan` where it needs none; `- <ref>: <path>` is for a file, and `- <ref>: not written yet` for one still to come.";
  for (const form of LINES) writes(step5(), form, example);
  // Each form stands in one clause with its own condition and not the other one's.
  const clauses = blocks(step5()).flatMap((b) => b.split(/(?<=[.;]) |,(?= (?:and )?`)/));
  const isPlan = /\bdesign\b.*\b(plan|Plan tab)\b|\bhas a plan\b/i;
  const needsNone = /\b(needs none|needs no|none (is )?needed|no (written )?design is needed)\b/i;
  const tied = (form, own, other) => clauses.some((c) => {
    const rest = c.replace(form, '');
    return rest !== c && own.test(rest) && !other.test(rest) && !/\b(is not|does not need)\b/i.test(rest);
  });
  assert.ok(tied(LINES[0], isPlan, needsNone), `nothing says a design that is the plan is "in its Plan tab"; for example: "${example}"`);
  assert.ok(tied(LINES[1], needsNone, isPlan), `nothing says a story that needs none is "no written plan"; for example: "${example}"`);
  const links = 'The description links design docs only when they are files.';
  says(step5(), "a project's description links design docs only when they are files", links,
    [[/\bdescription\b/i, /\blinks?\b/i, /\bfiles?\b/i, /\bonly\b/i]], [/\bor (a |the )?plans?\b/i]);
  refuse(step5(), 'only design files are linked', links, [/\bThe description links the design doc,/i]);
});

test('S10 · with no written design, `## Hazards` is in the `# Sweeps` comment', { skip: 'red-test-AC-2' }, () => {
  says(skill, 'a section `## Hazards` of the `# Sweeps` comment', 'With none, the `# Sweeps` comment also has a section `## Hazards` with the same table.',
    [[/`## Hazards`/, /\bcomment\b/i]],
    [not('has|gains|holds|carries'), /\bwrites no design doc\b|designDoc|\bwith a plan gate\b|\b(every|each) story\b|\bwith a design or\b|\bno `## Hazards`/i]);
});

test('S10b · the three sweeps are placed by the state, not by the type', { skip: 'red-test-AC-2' }, () => {
  const example = 'Where the story has no written design, they are in a story comment opening `# Sweeps`.';
  const text = section(skill, '### The three sweeps');
  says(text, 'with no written design they are in the `# Sweeps` comment', example, [[/\bno written design\b|"none needed"/i, /`# Sweeps`/]]);
  refuse(text, 'the state places the sweeps', example, [/\bwrites no design doc\b/i]);
});

test('S10c · and so are the compound rules', { skip: 'red-test-AC-2' }, () => {
  const example = 'Where the story has no written design, it is a section of the story comment opening `# Sweeps`.';
  const text = section(skill, '### Compound rules');
  says(text, 'with no written design they are in the `# Sweeps` comment', example,
    [[/\bno written design\b|"none needed"/i, /`# Sweeps`/, /\b(section|table)\b/i]], [not('a section')]);
  refuse(text, 'the state places the table', example, [/\bwrites no design doc\b/i]);
});

const BLOCKED_AT_GATE = 'A RETURN on "needs a written design" is never a wording fix. The story stays at the plan gate, the comment no longer holds and the story is "not decided yet". The next planning writes the design, has it reviewed and brings the tasks in line.';
// The rule stands in or after a paragraph that names the BLOCKER, and none of those takes it back.
function after(what, set, no) {
  const all = blocks(skill);
  const named = all.flatMap((b, i) => (b.includes('"needs a written design"') ? [i] : []));
  assert.ok(named.length > 0, `nothing holds "needs a written design"; for example: "${BLOCKED_AT_GATE}"`);
  const near = [...new Set(named.flatMap((i) => [i, i + 1]))].map((i) => all[i] ?? '').join('\n\n');
  says(near, what, BLOCKED_AT_GATE, [set]);
  refuse(named.map((i) => all[i]).join('\n\n'), what, BLOCKED_AT_GATE, [HEDGE, UNLESS, ...no]);
}

test('S11 · a RETURN on "needs a written design" is no wording fix', { skip: 'red-test-AC-2' }, () => {
  const no = [/\bis a wording fix\b|\bnot stay\b|(?<!\b(never|not) (listed in (a )?)?)`# BLOCKERs fixed` reply lists it/i];
  after('it is no wording fix', [/\bwording fix\b/i, /\b(never|not|no)\b/i], no);
  after('the story stays at the plan gate', [/\bstory\b/i, /\bplan gate\b/i, /\b(stays?|remains?|left|keeps?)\b/i], no);
});

test('S16a · after it the comment no longer holds', { skip: 'red-test-AC-2' }, () => {
  const no = [/\bnever stops?\b|\bstill holds\b|\bplan gate\b[^.]*\btype\b|\bnot "not decided yet"/i, not('stop')];
  after('the comment no longer holds', [/\b(comment|it)\b/i, /\b(no longer holds?|does not hold|stops holding|holds no longer)\b/i], no);
  after('the story is "not decided yet"', [/\bstory\b/i, /"not decided yet"/], no);
});

test('S16b · the next planning writes the design, and it is reviewed, before a task is changed', { skip: 'red-test-AC-2' }, () => {
  after('the design is written and reviewed, and then the tasks',
    [/\b(next (planning|plan-implementation)|before (its|the) tasks?)\b/i, /\bwrit\w*\b.*\breview\w*\b.*\btasks?\b/i],
    [not('reviewed|be reviewed|have|written')]);
});

test('S12 · a written design is reviewed before any task, whatever its type', { skip: 'red-test-AC-1' }, () => {
  const example = 'A written design is reviewed before any task, whatever its type. No task before the review passes.';
  says(designReview(), 'a written design is reviewed, whatever the type', example,
    [[/written design|"written"|design is written/i, /\breview/i, /\b(whatever|any|every|all) (the |its )?types?\b/i, /\btasks?\b/i]],
    [not('reviewed'), /\bneeds no (design )?review\b|\bfor a (bug|short)\b|\bplan gate\b/i]);
  says(skill, 'no task before the review passes', example, [[/\btasks?\b/i, /\breview\b/i, /\bpasses\b/i, /\b(no|until|wait|only after)\b/i]], [/\bneed not\b/i]);
  refuse(skill, 'the review comes first', example, [/\btasks? (may|can) be (written|created) before\b[^.]*\breview/i, /\btasks need not wait\b/i]);
  refuse(designReview(), 'the state decides the review', example, [/\bOnly where the type's `plan` step has `params\.designDoc: true`/,
    /\bwrites no design doc gets no design review\b/i, /\breviewed after (the|its) tasks\b/i]);
});

test('S12b · "Done when" asks a passed review of every written design', { skip: 'red-test-AC-1' }, () => {
  const example = 'Every planned story with a written design has a design review that passed.';
  says(doneWhen(), 'every story with a written design has a passed review', example,
    [[/written design|"written"|design is written/i, /\breview\b/i, /\bpass/i]], [not('have|has|passed'), /\bneed not\b/i]);
  refuse(doneWhen(), 'the state decides "Done when"', example, [/\bwhose type writes a design doc\b|\bwhere the type asks for one\b/i]);
});

// ---------------------------------------------------------------------------------------------------------------
// S13, S14, S17: what a reviewer is given.

const DESIGN_FORMS = ['`design: <path>`', '`design: the plan of <ref>, version <n>`', '`design: none`'];
const PASSED = "Pass the design's line: `design: <path>`, `design: the plan of <ref>, version <n>` or `design: none`.";
const NOT_PASSED = [not('pass|give|send'), /\bwithout (a |the |its )?version\b|\bno version\b/i];

test('S13a · the design review passes `design:` in its three forms, with the version', { skip: 'red-test-AC-1' }, () => {
  for (const form of DESIGN_FORMS) writes(designReview(), form, PASSED);
  says(designReview(), "the design's line is passed", PASSED, [[/`design: <path>`/]], NOT_PASSED);
});

test('S13b · and so does the plan gate', { skip: 'red-test-AC-1' }, () => {
  const cited = [/`design: …`/, /\bversion\b/i];
  if (holding(planGate(), [cited]).length === 0) for (const form of DESIGN_FORMS) writes(planGate(), form, PASSED);
  says(planGate(), "the design's line is passed", PASSED, [[/`design: <path>`/], cited], NOT_PASSED);
});

// The design pasted whole and word for word, where the reviewer cannot reach Leeway.
function pastes(text) {
  const example = 'Where it cannot read Leeway, paste too the design, whole and word for word.';
  const here = blocks(text).filter((b) => /\b(cannot|can't) (reach|read) (it|Leeway)\b|\bif it cannot\b/i.test(b)).join('\n\n');
  says(here, 'the design is pasted whole for a reviewer that cannot reach Leeway', example,
    [[/\b(paste|include)\b/i, /\bdesign\b/i, /\b(whole|entire|full)\b/i]], [not('paste|include'), /\b(where|if|when) it fits\b|\bsummary\b|\btoo long\b/i]);
  says(here, 'it is pasted word for word', example, [[/\b(word for word|exactly as read|verbatim)\b/i]]);
}

test('S14a · the design review pastes the design whole where the reviewer cannot reach Leeway', { skip: 'red-test-AC-1' }, () => {
  pastes(designReview());
});

test('S14b · and so does the plan gate', { skip: 'red-test-AC-1' }, () => {
  pastes(planGate());
});

test('S17 · the read log of a design review is checked for the version', { skip: 'red-test-AC-1' }, () => {
  says(designReview(), 'the read log takes the version', 'For a plan, the read log takes its version in place of the path.',
    [[/\bversion\b/i, /\bread log\b|\bwhere it takes the path\b/i]],
    [not('take|takes|checked|taken'), /\bnot the version\b|\bpath in place of\b/i]);
});

// ---------------------------------------------------------------------------------------------------------------
// S15, S18, S19.

test("S15a · step 5.2's write of the project's plan goes the one way, version check and read-back included", { skip: 'red-test-TC-3' }, () => {
  says(way(), "the project's plan goes the same way, with `plan edit`", 'The project\'s plan is written with `plan edit`.', [[/\bproject\b/i, /`plan edit`/]]);
  const example = 'The version it answers and the read-back are held by the one way of "A write of a plan".';
  says(step5(), 'step 5.2 writes by the one way', example,
    [[/\bone way\b|\bevery write of a plan\b|"A write of a plan"|\bsame way as (a|every)\b[^.]{0,20}\bplan\b/i]],
    [not('held|the one way|one way'), /\b(without|skip)\b[^.]*\b(version check|read-back|reading it back)\b|\bno version check\b/i]);
  refuse(step5(), 'the comparison stands once', example, [/\bbuild again from the read-back and write once more\b/i, /\bsecond read-back differs too\b/i]);
});

test("S15b · so does every write of a story's plan", { skip: 'red-test-TC-3' }, () => {
  const example = `Every write of a plan goes one way: ${WRITE}, the first text included. It is the same for a design review's BLOCKERs, an answer, the hazard table, the compound rules, the sweeps and a re-plan.`;
  // A list stays with the line that leads it in.
  const joined = way().replace(/:\n\n?(?=\s*- )/g, ': ').replace(/\n\s*- /g, '; ');
  const named = [/\bBLOCKERs?\b|\bfix(es)?\b/i, /\banswers?\b/i, /\bhazard/i, /\bcompound rules?\b/i, /\bsweeps\b/i, /\bre-?plan\b/i];
  const listed = blocks(joined).filter((b) => /\b(same|one way)\b/i.test(b) && named.every((p) => p.test(b)));
  assert.ok(listed.length > 0, `a fix, an answer, the hazards, the compound rules, the sweeps and a re-plan are not named; for example: "${example}"`);
  refuse(listed.join('\n\n'), 'all of them go one way', example, [HEDGE, UNLESS, /\bbut not\b|\bnot (for|the same)\b/i]);
  says(way(), 'the first text too', example, [[/`plan write <story> --stdin body`/, /\bfirst (text|write|one|time)\b/i]], [not('included')]);
});

test("S18 · a task cites `<ref>'s plan, \"<heading>\"`, or the file", { skip: 'red-test-AC-1' }, () => {
  says(section(skill, '## 6. What a task description contains'), 'how a task cites the design',
    'A task cites the design as `<ref>\'s plan, "<heading>"`, or the file where the design is a file.',
    [[/\bcites?\b/i, /`<ref>'s plan, "<heading>"`/, /\bfile\b/i]], [not('cite|cites|a file'), /\bwhichever\b/i]);
});

// S19: PROCESS says a design is in Leeway or a file, and where the rule is, at three places.
test('S19 · PROCESS\'s table of kinds, its cast and "The plan gate" say "in Leeway or a file" and point at the section', { skip: 'red-test-AC-3' }, () => {
  const example = 'A design is written in Leeway or a file ("Where a design is kept").';
  const kind = section(processDoc, '## The process, read at runtime').split('\n').find((l) => l.startsWith('| `plan` |'));
  assert.ok(kind, `no \`plan\` row in the table of kinds; for example: "${example}"`);
  for (const text of [kind, section(processDoc, '## The cast'), section(processDoc, '## The plan gate')]) {
    says(text, 'a design is in Leeway or a file', example,
      [[/\bdesign\b/i, /\bin Leeway or (in )?a file\b/i]], [/\bonly (in Leeway|a file)\b|\bnot in Leeway\b/i]);
    writes(text, '"Where a design is kept"', example);
  }
});
