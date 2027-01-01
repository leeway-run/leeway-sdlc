// LWY-506.3: planning writes a story's design as its plan in Leeway, and only where the story needs one. S1 to S19 are
// the pins of the task's negative case; a letter splits one into its conditions. A pin matches a rule as a phrase, in
// one of a few forms, and refuses what reverses or widens it in the paragraph that holds it. ` ~ ` in a form stands for
// a few words, none of them a negation.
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
const cells = (block) => block.split('|').slice(1, -1).map((c) => c.trim());
const rows = (name) => blocks(skill).map(cells).filter((c) => name.test(c[0] || ''));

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

const step0 = () => section(skill, '## 0. Orient: the binding, the process, the type');
const designReview = () => section(skill, '### The design review');
const planGate = () => section(skill, '### Delegate to the divergence reviewer with ids, not a story');
const step5 = () => section(skill, '## 5. Create the hierarchy');
const doneWhen = () => section(skill, '## Done when');

// The blocks that hold `anchor`, each with the `after` blocks that follow it.
function near(text, anchor, after = 0) {
  const all = blocks(text);
  const found = all.flatMap((b, i) => (anchor.test(b) ? all.slice(i, i + after + 1) : []));
  assert.ok(found.length > 0, `nothing holds ${anchor}`);
  return [...new Set(found)].join('\n\n');
}

const WORD = String.raw`(?:(?!(?:not|never|no|nor|neither|cannot|without|need|\w+n't)\b)[^\s;]*[^\s;.!?]\s+)`;
// A form never matches right after a "not" or a "never".
const phrase = (form) => new RegExp(String.raw`(?<!\b(?:not|never) )(?:` + form.source.replaceAll(' ~ ', () => String.raw`\s+${WORD}{0,8}?`) + ')', 'i');
const holds = (text, forms) => blocks(text).filter((b) => forms.some((f) => phrase(f).test(b)));
// No rule here has an exception or a hedge. "only" is left free: these rules are conditions.
const HEDGE = /\b(unless|except|apart from|as long as|not only|usually|normally|preferably|where possible|(if|when|where) (asked|there is (time|room)))\b/i;
function unsaid(text, ...patterns) {
  for (const b of blocks(text)) for (const p of patterns) assert.ok(!p.test(b), `taken back by ${p}: ${b}`);
}
// One of `forms` stands in `text`, and nothing in `no` stands in a paragraph that holds it.
function rule(text, what, forms, no = []) {
  const held = holds(text, forms);
  assert.ok(held.length > 0, `nothing says ${what}`);
  unsaid(held.join('\n\n'), HEDGE, ...no);
}
function quoted(text, form) {
  assert.ok(plain(text).includes(form), `does not write: ${form}`);
}

// ---------------------------------------------------------------------------------------------------------------
// S1, S2: where the design is kept, and the server.

test('S1 · the place of a design is read at the start and again just before it is written', { skip: 'red-test-TC-1' }, () => {
  assert.match(plain(step0()), /"Where a design is kept"/, 'step 0 does not cite the rule');
  rule(step0(), 'step 0 reads it at the start of every invocation',
    [/at the start of (every|each) invocation/, /(every|each) invocation (starts|opens|begins) ~ read/]);
  rule(skill, 'it is read again before a design is written', [
    /(again|once more) (for a design )?(just )?before (a|the|that|each) design is written/,
    /(again|once more) for a design just before it is written/,
    /reads? it (again|once more) before writing (a|the|that|each) design/,
  ], [/\b(not|never) (read (it )?)?(again|once more)\b/i]);
});

const HELP = /\bplan write --help\b/;
const COMMAND = '<cli> --server <server> plan write --help';
// The block of step 0 that runs the check, with what follows it up to the next numbered step.
function check() {
  const all = blocks(step0());
  const at = all.findIndex((b) => HELP.test(b));
  assert.ok(at >= 0, 'step 0 does not run `plan write --help`');
  const end = all.findIndex((b, i) => i > at && /^(\d+\. |\||#)/.test(b));
  return all.slice(at, end < 0 ? all.length : end).join('\n\n');
}

test('S2a · the server check is not run where new designs are files', { skip: 'red-test-TC-2' }, () => {
  rule(check(), 'the check is not run where new designs are files', [
    /(where|when|if) (a )?new designs? (of the project )?(goes|go|is kept|are kept) (to|in) Leeway,? ~ run/,
    /(does not run|is not run|never runs|is skipped) (in (a|the) project |where )(whose )?new designs are files/,
    /project whose new designs are files,? (skips it|it is not run|it does not run|it is skipped)/,
  ], [/\bfiles\b[^.]*\b(as well|too)\b|\b(also|even)\b[^.]*\bfiles\b/i, /\b(every|any) project\b(?! (whose|where))|\balways\b|\bplan gate\b|designDoc/i, /\bnot go(es)? to Leeway\b/i]);
});

test('S2b · exit 0 goes on', { skip: 'red-test-TC-2' }, () => {
  rule(check(), 'exit 0 goes on', [/exit(s| code| status)?( with)? 0\b[,:]? ~ (go(es)? on|carr(y|ies) on|continues?|proceeds?)/],
    [/\b0 (or|and) \d|\bstop/i]);
});

test('S2c · a failure without `unknown command` is a failed call, not an old server', { skip: 'red-test-TC-2' }, () => {
  rule(check(), 'the stop is for an error that holds `unknown command`', [/error (holds|has|contains|says) `unknown command`[,:]? ~ stops?\b/]);
  rule(check(), 'any other failure is a failed call', [
    /((any|every) other (failure|error|non-zero exit)|(failure|error|non-zero exit) (without|lacking) `unknown command`) is (a )?failed (Leeway )?(call|command)/,
  ], [/handled? (it )?(the same|alike)|treat(ed)? (it )?(the same|alike|as )|(?<!\bnot )\ban old server\b|\bwrite nothing\b|\bstop/i]);
});

test('S2d · the check runs before the first write, the step move included', { skip: 'red-test-TC-2' }, () => {
  const no = [/write of (a|the|its) (story's )?plan\b|\bno write\b|\bmay (come|go|happen|precede)\b|\bbefore it is fine\b/i,
    /\bafter (the )?(first )?(write|step move)\b|\b(not|never) before\b|\bnot included\b|\bexcluded\b|\bneed not\b/i];
  rule(check(), 'it runs before the first write', [
    /before (the |its |your |planning's |any )?(first )?(write|step move)\b/, /before (anything is written|(it|planning) writes anything)/,
  ], no);
  rule(check(), 'the step move included', [
    /before (the |its |your |planning's |any )?(first )?step move\b/,
    /before (the |its |your |any )?((first )?write|anything is written),? (and )?(the step move (included|too)|a step move (included|too))/,
  ], no);
});

const OLD_SERVER = '"This Leeway server (`<server>`) cannot hold a story\'s plan. Update the server, then run this again. Nothing was created."';

test('S2e · its sentence word for word, with "Nothing was created."', { skip: 'red-test-AC-5' }, () => {
  quoted(check(), OLD_SERVER);
  rule(check(), 'nothing is written, planning stops and says it',
    [/(writes? nothing|nothing is written)[,.]? (and )?(planning )?stops?[,.]? (and )?says?\b/]);
});

test('S2f · the check is one `--help` call, given at one place', { skip: 'red-test-TC-2' }, () => {
  assert.equal(plain(skill).split(COMMAND).length - 1, 1, 'the command is not given once');
});

// ---------------------------------------------------------------------------------------------------------------
// S3: what Leeway cannot hold goes nowhere else.

test('S3a · a design is never posted as a comment, whole or in parts', { skip: 'red-test-AC-1' }, () => {
  rule(skill, 'a design is never posted as a comment, whole or in parts', [
    /design is never (posted|put) (as|in) a comment,? whole or (split )?in(to)? parts/,
    /never (post|put) (a|the) design (as|in) a comment,? whole or (split )?in(to)? parts/,
    /no design is (ever )?posted as a comment,? whole or in parts/,
  ], [/\bmay be\b|\bpost (it|them) in\b|\bfor a (bug|short|small)\b|\bas well\b/i]);
});

test('S3b · a refused write stops planning at the plan step, and nothing goes to a file, a comment or a second part', { skip: 'red-test-AC-5' }, () => {
  const text = near(skill, /`invalid_plan`/, 2);
  const no = [/\buntil\b|\bpost (it )?as a comment\b|\bgo(es)? on\b|\bwhen the person is away\b|\bsplit it\b|\bnot stop/i];
  rule(text, 'planning stops', [/planning stops|stops? planning/], no);
  rule(text, 'the story stays at the plan step', [
    /(leaves?|keeps?) the story (at|in) (the|its) plan step/, /story (stays|remains|is left) (at|in) (the|its) plan step/,
    /does not move the story past (the|its) plan step/,
  ], no);
  rule(text, 'it goes to no file, no comment and no second part', [
    /(never goes|nothing (of it )?goes) (to|into) a file, (to )?a comment,? (or|nor) (into )?(two parts|a second part)/,
  ], no);
});

test('S3c · where the design is in Leeway no Markdown file is made', { skip: 'red-test-AC-1' }, () => {
  const here = blocks(skill).filter((b) => /\bdesign\b/i.test(b) && /\bin Leeway\b/i.test(b)).join('\n\n');
  rule(here, 'no Markdown file is made for a design in Leeway',
    [/no Markdown file (of it |for it )?is (made|created|written)/, /(make|create|write)s? no Markdown file/],
    [/\bno Markdown file\b[^.]*\b(for a type|plan gate|contract)\b/i]);
  // Today's rule, that a design is a file in the repo, is not left standing.
  unsaid(skill, /\b(every|each) design\b(?! file)[^.]*\bfiles?\b/i, /\b(a|the) design is (also )?(a file )?in the repo\b/i, /(^|\. )In the repo, versioned/);
});

test('S3d · the limit of a plan is named, with no number', { skip: 'red-test-AC-5' }, () => {
  quoted(skill, '`PLAN_MAX`');
  unsaid(skill, /`PLAN_MAX`[^.]*\d{3}/, /\bbody over [\d,]+ characters\b/i);
});

// ---------------------------------------------------------------------------------------------------------------
// S4: who gets a design.

test('S4a · a story whose designs are files gets one exactly when its type asks', { skip: 'red-test-AC-3' }, () => {
  rule(skill, 'with designs as files, exactly when the type asks', [
    /(designs are files|file designs),? ~ (gets one|gets a design|is written) (exactly|just|precisely) (when|where|if) ~ (type|designDoc)/,
    /(designs are files|file designs),? ~ (gets one|is written) (when,? and only when|if and only if),? ~ (type|designDoc)/,
    /(designs are files|file designs),? ~ (gets one|is written) when ~ type[^.]{0,40}as (today|before)/,
  ], [/\b(also|even)\b|\b(or|and) (when|where|if)\b|\bat least\b|\bleft to say\b|\blist is empty\b|\bplan gate\b/i]);
});

// A row of the `designDoc` table holds no condition but its own; the condition stands in the row or in a sentence.
function leans(head, cell, condition, sentences) {
  const found = rows(head).map((c) => c[1]);
  for (const then of found) assert.match(then, cell, `the row is widened or narrowed: ${then}`);
  if (!found.some((then) => condition.test(then))) rule(skill, 'the condition, in its row or in a sentence', sentences);
}

test('S4b · with nothing left to say none is written, whatever the type', { skip: 'red-test-AC-2' }, () => {
  rule(skill, 'the list is what the design would say that is not said already', [
    /design would say that the story, its criteria and the project('s)? plan do not (say|state) already/,
    /design would say that neither the story, its criteria nor the project's plan (says|states)/,
  ]);
  leans(/^`true`$/, /^written(,? (unless (that|the) list is empty|where (that|the) list is not empty))?\.?$/,
    /list is (not )?empty/, [/(list is empty|nothing (is )?(left )?to say),? (no design is written|none is written|write none),? whatever the type/]);
});

test('S4c · a type that asks for none still gets one when its tasks would share something no other place says', { skip: 'red-test-AC-2' }, () => {
  leans(/`false`/, /^not written(,? unless its tasks would share something( of that list)? that no other place (says|states))?\.?$/,
    /unless its tasks/, [/asks for (none|no design) (still )?gets (one|a design) (where|when|if) its tasks (would )?share something ~ (no other place (says|states)|(said|stated) nowhere else)/]);
});

// ---------------------------------------------------------------------------------------------------------------
// S5: the three states.

test('S5a · a design makes a story "written"', { skip: 'red-test-TC-1' }, () => {
  if (!rows(/^"?written"?$/).some((c) => /^a plan in Leeway,? or a design( doc)? file\.?$/i.test(c[1]))) {
    rule(skill, 'a plan in Leeway or a file makes a story "written"', [/is "written" (when|where|if) (it has|there is) a plan in Leeway or a design( doc)? file/]);
  }
  rule(skill, 'a design written later takes over from the comment', [
    /design written later ~ (takes over|wins)/, /comment holds only while there is no design/, /comment no longer holds once (a|the) design/,
  ], [/\bcomment (still )?(wins|holds over)\b|\bstill holds\b|\bnot hold\b/i]);
});

test('S5b · neither a design nor the comment makes it "not decided yet"', { skip: 'red-test-TC-1' }, () => {
  if (!rows(/^"?not decided yet"?$/).some((c) => /^(neither\b|no design and no (`# No written plan` )?comment\b)(?!.*\bor no\b)/i.test(c[1]))) {
    rule(skill, 'neither of the two is "not decided yet"', [
      /(neither a design nor|no design and no) (the |a |its )?(`# No written plan` )?comment is "not decided yet"/,
      /"not decided yet" (where|when|if) it has neither a design nor (the|a) (`# No written plan` )?comment/,
    ]);
  }
});

const posting = () => blocks(skill).filter((b) => b.includes('`# No written plan`') && /\bpost(s|ed)?\b/i.test(b)).join('\n\n');

test('S5c · the comment comes before the first task, for every type, and says why and where the approach is', { skip: 'red-test-AC-2' }, () => {
  const no = [/\b(may|can|might) (still )?post|\bskip\b|\bplan gate\b|\bfor a (bug|short|feature|small)\b/i,
    /\bafter (the|its) (first )?tasks?\b|\b(not|never|no) (be )?(post|name|say|why)|\bwithout why\b/i];
  const need = (what, ...forms) => rule(posting(), what, forms, no);
  need('it is posted where no design is written', /none is written,?:? (whatever (the|its) type, )?(the planner )?posts? (one|a) comment/,
    /gets no (written )?(design|plan)( doc)? gets (one|a) comment/);
  need('for every type', /(whatever|for every|for any) (the |its )?type/);
  need('it says why', /(says|saying|say) why/);
  need('it names where the approach is', /(names|naming|why and) where the approach (is|stands)/);
  need('before the first task', /posted before (the|its) first task/, /why and where the approach is, before the first task/);
});

test('S5d · a story past its plan step is not asked again', { skip: 'red-test-TC-1' }, () => {
  if (!rows(/^"?not decided yet"?$/).some((c) => /\bat or before (its|the) plan step\b/i.test(c[1]))) {
    rule(skill, 'a story past its plan step is not asked again', [
      /past (its|the) plan step is (not|never) (asked|decided) again/, /"not decided yet" ~ at or before (its|the) plan step/,
    ]);
  }
  unsaid(skill, /\bpast (its|the) plan step is (asked|decided) again\b/i,
    /\b(unless|except)\b[^.]*\bpast (its|the) plan step\b|\bpast (its|the) plan step\b[^.]*\b(unless|except)\b/i);
});

test('S5e · "not decided yet" lets no task, no review and no waiting story start', { skip: 'red-test-TC-1' }, () => {
  const here = blocks(skill).filter((b) => /\bnot decided yet\b/i.test(b)).join('\n\n');
  rule(here, 'it lets no task, no review and no waiting story start', [
    /no task( is created)?(,| and) no (design )?review( is delegated)?[,.]? (and )?no (story (that |which )?waits( on it)?|waiting story|story waiting on it) (on it )?(starts|may start)/,
  ], [/\bstarts? anyway\b|\bmay (start|be)\b/i]);
  const who = section(skill, '### Who may start');
  rule(who, 'a "none needed" story passes by being past its plan step', [/"none needed"( story)? passes/]);
  unsaid(who, /"not decided yet"( story)? passes\b|\bwrites no design doc passes\b|\bnot how\b/i);
});

test('S5f · with file designs, a type that asks for none needs no comment and is "none needed"', { skip: 'red-test-AC-3' }, () => {
  const row = /designs are files:? (a )?type (that )?asks for (none|no design),? (and|which gets|which needs|needs) no (`# No written plan` )?comment/i;
  if (!rows(/^"?none needed"?$/).some((c) => row.test(c[1]))) {
    rule(skill, 'it needs no comment and is "none needed"', [/designs are files, a (story whose )?type asks for none needs no comment and is "none needed"/]);
  }
  unsaid(skill, /\bdesigns are files\b[^.]*\btype\b[^.]*\bneeds (a|the) comment\b/i);
});

test('S5g · "none needed" lets its tasks through, by the comment where designs are in Leeway', { skip: 'red-test-AC-2' }, () => {
  quoted(skill, '`# No written plan` comment and no design');
  const through = rows(/^"?none needed"?$/).map((c) => c.at(-1)).filter((c) => /^its tasks\b/i.test(c));
  if (through.length === 0) rule(skill, '"none needed" lets its tasks through', [/"none needed" ~ lets its tasks through/]);
  for (const cell of through) assert.doesNotMatch(cell.split('.')[0], /\b(after|once|review|nothing|only)\b/i, 'the tasks wait for something');
});

test('S5h · a halted or returned story that goes on is decided by its state', { skip: 'red-test-TC-1' }, () => {
  const order = section(skill, '## Planning order');
  rule(order, 'a "none needed" story goes on to its tasks', [/"none needed",? ~ tasks\b/, /tasks ~ "none needed"/]);
  unsaid(order, /\bwrites no design doc\b/i, /"not decided yet"[^.]*\btasks follow\b/i);
});

// ---------------------------------------------------------------------------------------------------------------
// S6, S7: a write of a plan.

test("S6 · a person's words may be changed where a finding or an answer needs it, and the session names them", { skip: 'red-test-TC-3' }, () => {
  rule(skill, "a person's words in a story's plan may be changed for a finding or an answer", [
    /(person's words in a story's plan (may|can) be changed|(may|can) change a person's words in a story's plan) (where|when|if) (a|the) finding or (a|an|the) answer (needs|calls for|asks for|requires)/,
  ], [/\bneed not (name|say)\b/i]);
  rule(skill, 'the session names the old line, the new one and why',
    [/session (then )?(names|says)( each one| which| each change)?:? the old line, the new (one|line) and why/]);
  unsaid(skill, /\bstory's plan\b[^.]*\b(are|is) never (changed|reworded)\b/i);
});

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
  assert.ok(found.length > 0, 'the skill does not give `plan write <story> --stdin body`');
  return found.join('\n\n');
}

test('S7a · a write starts from the newest version', { skip: 'red-test-TC-3' }, () => {
  const no = [/\b(do not|need not) read\b|\bmay (read|change)\b/i];
  rule(way(), 'the newest version is read just before', [
    /read the newest version (just|immediately|right) before/, /starts? from the (newest )?version `plan get` reads (just|immediately|right) before/,
  ], no);
  rule(way(), 'that text is changed, never a copy kept from before', [/(change|from) that text, (never|not) (from )?a copy (kept|held) from before/], no);
});

test('S7b · a version that is not the one read plus one means a save in between', { skip: 'red-test-TC-3' }, () => {
  const no = [/\bignored\b|\b(not|never) say so\b/i];
  rule(way(), 'a version other than the one read plus one is a save in between', [
    /(not|other than|differs from) the one read plus (one|1)( \([^)]*\))?, (someone saved|a save was made|someone wrote|there was a save) in between/,
  ], no);
  rule(way(), 'the session says so', [/(the session says|\bsay) so\b/], no);
  rule(way(), 'a first text answers version 1', [/or (1|one),? where there was no plan/, /where there was no plan,? the write answers (1|one)/], no);
});

test('S7c · that version is read and its change brought in', { skip: 'red-test-TC-3' }, () => {
  const no = [/\b(ignored|dropped|discarded|left out)\b|\boverwrit/i];
  rule(way(), 'the version in between is read and its change brought in', [
    /(version in between|that version) is read( with `--number`)?, (its change is (brought in|folded into (your|the) text|added to yours|taken in|merged in)|you keep its change)/,
    /read that version and (merge|bring|fold|take) its change (in|into)/,
  ], no);
  rule(way(), 'the text is written once more', [/(the text is written|write the text) (once more|again)/], no);
});

test('S7d · a read-back that differs sends the write round again', { skip: 'red-test-TC-3' }, () => {
  rule(way(), 'the plan is read back and compared', [/read (it|the plan|the text) back and compare/]);
  rule(way(), 'a difference sends it round again', [
    /difference is [^.:]*: (say so (and|then) )?go(es)? back to (step )?1/,
    /(where|if) (it|they) differs?, (then )?(go(es)? back to (step )?1|start (again|over))/,
  ], [/\bnot even once\b/i]);
});

test('S7e · once and not twice', { skip: 'red-test-TC-3' }, () => {
  const no = [/\bat least once\b|\bmore than once\b|\bsecond (one|difference)[^.]*\bback to\b/i];
  rule(way(), 'it goes round once', [/(back to (step )?1|again from step 1),? (but )?(once\b(?! every)|not twice|one time)/], no);
  rule(way(), 'a second difference is said and left', [
    /a second (one|difference) is (said|named) and left to the next planning/, /leaves? a second (one|difference) to the next planning/,
  ], no);
});

test('S7f · a plan a person already wrote is the text to start from', { skip: 'red-test-TC-3' }, () => {
  rule(way(), "a person's plan is that text", [
    /plan (that )?a person (has )?(already )?wrote (for the story )?is that text/,
    /(starts?|begins?) (from|with) (a|the) plan a person (has )?(already )?wrote/,
  ], [/\breplaced\b/i]);
});

// ---------------------------------------------------------------------------------------------------------------
// S8: a type that asks for a design and has no plan gate.

// The paragraph that has such a story reviewed in mode `full`.
function noGate() {
  const found = blocks(skill).filter((b) => /`full`/.test(b) && /no plan gate|`# No written plan`/i.test(b));
  assert.ok(found.length > 0, 'nothing has a story with no written plan reviewed in mode `full`');
  return found.join('\n\n');
}
function condition(what, ...forms) {
  const no = [/\basks for a design or\b|\bwith or without\b|\bwhatever (the|its) type\b|\b(every|each) story of it\b|\b(may|can|not) be reviewed\b/i,
    /\bfor a (feature|bug)\b|\basks for no design\b[^.]*\b(too|also|as well)\b|\bwith a plan gate\b[^.]*\b(too|also|as well)\b/i];
  rule(noGate(), what, forms, no);
  rule(noGate(), 'it is reviewed in mode `full`', [/reviewed in mode `full`/], no);
}

test('S8a · only a type that asks for a design', { skip: 'red-test-AC-2' }, () => {
  condition('the type asks for a design', /type (that )?(asks for a design|with `(params\.)?designDoc: true`) and (has )?no plan gate/,
    /type with no plan gate (that|which) asks for a design/);
});

test('S8b · only a type with no plan gate', { skip: 'red-test-AC-2' }, () => {
  condition('the type has no plan gate', /type (that )?asks for a design (and has no|with no|and no) plan gate/, /type with no plan gate/);
});

test('S8c · only a story with the comment', { skip: 'red-test-AC-2' }, () => {
  condition('the story has the comment', /story (of it|of such a type) (with|that has) (a|the) `# No written plan` comment is reviewed/);
});

test('S8d · what follows a PASS WITH DECISIONS and a RETURN', { skip: 'red-test-AC-2' }, () => {
  const no = [/\banyway\b|\bat once\b|\bon a PASS (or|and) (a )?RETURN\b|\bbefore (they are|it is) applied\b/i];
  const need = (what, ...forms) => rule(noGate(), what, forms, no);
  need('it is reviewed before it moves', /reviewed in mode `full` before (it moves|it is moved|the story moves|`--status ready`)/);
  need('it moves on a PASS', /moves on a PASS\b(?! (or|and) )/, /on a PASS it moves/);
  need('the QUESTIONs of a PASS WITH DECISIONS are handled as at the plan gate',
    /PASS WITH DECISIONS,? its QUESTIONs (are handled|go) (as at the plan gate|as "The QUESTIONs" says)/);
  need('it moves once they are applied', /(the story moves|it is moved|it moves) (once|when|after) (they|those) are applied/);
  need('on a RETURN it stays at its plan step and planning goes on',
    /RETURN,? (it|the story) (is still|stays|is left|remains) at (its|the) plan step,? and planning (goes|carries) on/);
});

// ---------------------------------------------------------------------------------------------------------------
// S9 to S12, S16: what points at a design, the sweeps, and the states after a review.

const LINES = ['`- <ref>: in its Plan tab`', '`- <ref>: no written plan`', '`- <ref>: <path>`', '`- <ref>: not written yet`'];

test('S9 · the four forms of a line under `## Design docs`, and a description that links files only', { skip: 'red-test-AC-1' }, () => {
  for (const form of LINES) quoted(step5(), form);
  rule(step5(), 'a story whose design is its plan is "in its Plan tab"', [
    /`- <ref>: in its Plan tab`,? (where|when|if|for a story whose) (its design is (its|the story's) plan|the story has a plan|its design is in Leeway)/,
    /(design is (its|the story's) plan|story has a plan|design is in Leeway)[,:]? `- <ref>: in its Plan tab`/,
  ]);
  rule(step5(), 'a story that needs none is "no written plan"', [
    /`- <ref>: no written plan`,? (where|when|if) (it needs none|none is needed|it needs no (written )?design|it is "none needed")/,
    /(needs none|"none needed")[,:]? `- <ref>: no written plan`/,
  ]);
  rule(step5(), "a project's description links design docs only when they are files", [
    /description links (the )?design docs only when they are files/, /description links only (the )?design docs that are files/,
  ], [/\bor (a |the )?plans?\b|\balso\b/i]);
  unsaid(step5(), /\bThe description links the design doc,/i);
});

test('S10 · with no written design, `## Hazards` is in the `# Sweeps` comment', { skip: 'red-test-AC-2' }, () => {
  rule(near(skill, /`## Hazards`/), 'a section `## Hazards` of the `# Sweeps` comment', [
    /(with none|where (the story has no written design|there is none)),? (that comment|the `# Sweeps` comment) (also )?(has|gains|holds) a section `## Hazards`/,
    /(with none|where there is none),? (they|the hazards) are in the `# Sweeps` comment, which (also )?(gains|has|holds) a section `## Hazards`/,
    /no (written )?design keeps its hazards in a section `## Hazards` of the `# Sweeps` comment/,
  ], [/\bplan step writes no design doc\b|designDoc|\bwith a plan gate\b|\b(every|each) story\b/i]);
});

test('S10b · the three sweeps are placed by the state, not by the type', { skip: 'red-test-AC-2' }, () => {
  const text = section(skill, '### The three sweeps');
  rule(text, 'with no written design they are in the `# Sweeps` comment',
    [/(where the story has no written design|with no written design|"none needed"),? in a (story )?comment opening `# Sweeps`/]);
  unsaid(text, /\bwrites no design doc\b/i);
});

test('S10c · and so are the compound rules', { skip: 'red-test-AC-2' }, () => {
  const text = section(skill, '### Compound rules');
  rule(text, 'with no written design they are in the `# Sweeps` comment', [
    /(where the story has no written design|with no written design|story is "none needed"),? (it|the table) is a section of the (story )?comment opening `# Sweeps`/,
  ]);
  unsaid(text, /\bwrites no design doc\b/i);
});

const BLOCKER = /"needs a written design"/;
// The rule stands in or after a paragraph that names the BLOCKER, and none of those takes it back.
function after(what, forms, no) {
  rule(near(skill, BLOCKER, 1), what, forms);
  unsaid(near(skill, BLOCKER), HEDGE, ...no);
}

test('S11 · a RETURN on "needs a written design" is no wording fix', { skip: 'red-test-AC-2' }, () => {
  const no = [/\bis a wording fix\b|\bnot stay\b|(?<!\b(never|not) (listed in (a )?)?)`# BLOCKERs fixed` reply lists it/i];
  after('it is no wording fix', [/is (never|not) a wording fix/], no);
  after('the story stays at the plan gate', [/story (stays|remains|is left) at the plan gate/], no);
});

test('S16a · after it the comment no longer holds', { skip: 'red-test-AC-2' }, () => {
  const no = [/\bnever stops?\b|\bstill holds\b|\bplan gate\b[^.]*\btype\b/i];
  after('the comment no longer holds', [
    /comment( `# No written plan`)? (then )?(no longer holds|does not hold|holds no longer|stops holding)/,
    /it (stops holding|no longer holds) (too )?when a (later )?coverage report/,
  ], no);
  after('the story is "not decided yet"', [/story is (then )?"not decided yet"/], no);
});

test('S16b · the next planning writes the design, and it is reviewed, before a task is changed', { skip: 'red-test-AC-2' }, () => {
  after('the design is written and reviewed, and then the tasks', [
    /next (planning|plan-implementation) writes the (design|plan)( doc)?(, asks [^,.]*)?(,| and) has (the design|it) reviewed(, (and (after that )?)?brings the tasks| and after that brings the tasks| before (it touches|touching|it changes) (the|its|a) tasks?)/,
    /design is written and reviewed before (its|the) tasks? (are|is) (touched|changed)/,
  ], [/\b(need )?not (be )?reviewed\b|\bdesign is written before (its|the) tasks\b/i]);
});

test('S12 · a written design is reviewed before any task, whatever its type', { skip: 'red-test-AC-1' }, () => {
  rule(designReview(), 'a written design is reviewed, whatever the type', [
    /written design is reviewed before any task, whatever its type/,
    /every written design gets its design review, of any type, before a task is created/,
    /story that is "written" has its design reviewed, whatever the type, before any task/,
    /whatever (its|the) type, a written design is reviewed before any task/,
  ], [/\bneeds no (design )?review\b|\bnot reviewed\b|\bfor a (bug|short)\b|\bplan gate\b/i]);
  rule(skill, 'no task before the review passes', [/no task( is (written|created))? before (the|its) review passes/]);
  unsaid(skill, /\btasks? (may|can) be (written|created) before\b[^.]*\breview/i);
  unsaid(designReview(), /\bOnly where the type's `plan` step has `params\.designDoc: true`/,
    /\bwrites no design doc gets no design review\b/i, /\breviewed after (the|its) tasks\b/i);
});

test('S12b · "Done when" asks a passed review of every written design', { skip: 'red-test-AC-1' }, () => {
  rule(doneWhen(), 'every story with a written design has a passed review', [
    /story (with a written design|that is "written") has a (design review that passed|passed design review)/,
    /written design has a design review that passed/,
  ]);
  unsaid(doneWhen(), /\bwhose type writes a design doc\b|\bwhere the type asks for one\b/i);
});

// ---------------------------------------------------------------------------------------------------------------
// S13, S14, S17: what a reviewer is given.

const DESIGN_FORMS = ['`design: <path>`', '`design: the plan of <ref>, version <n>`', '`design: none`'];
const NOT_PASSED = [/\b(not|never) (pass|give|send)\b|\bwithout (a |the |its )?version\b|\bno version\b/i];
const LINE = /(design's line|the line),? (per story: )?`design: <path>`/;

test('S13a · the design review passes `design:` in its three forms, with the version', { skip: 'red-test-AC-1' }, () => {
  for (const form of DESIGN_FORMS) quoted(designReview(), form);
  rule(designReview(), "the design's line is passed", [LINE], NOT_PASSED);
});

test('S13b · and so does the plan gate', { skip: 'red-test-AC-1' }, () => {
  const cited = [/the line `design: …` with the version, as "The design review"/];
  if (holds(planGate(), cited).length === 0) for (const form of DESIGN_FORMS) quoted(planGate(), form);
  rule(planGate(), "the design's line is passed", [LINE, ...cited], NOT_PASSED);
});

// The design pasted whole, where the reviewer cannot reach Leeway.
function pastes(text) {
  const here = blocks(text).filter((b) => /\bcannot (reach|read) (it|Leeway)\b|\bcan(not|'t) (reach|read) Leeway\b|\bif it cannot\b/i.test(b)).join('\n\n');
  rule(here, 'the design is pasted whole for a reviewer that cannot reach Leeway',
    [/paste (too |also )?(the|each story's) design,? (too,? )?(whole|in full)/],
    [/\b(do not|never|not) paste\b|\b(where|if|when) it fits\b|\bsummary\b|\btoo long\b/i]);
}

test('S14a · the design review pastes the design whole where the reviewer cannot reach Leeway', { skip: 'red-test-AC-1' }, () => {
  pastes(designReview());
});

test('S14b · and so does the plan gate', { skip: 'red-test-AC-1' }, () => {
  pastes(planGate());
});

test('S17 · the read log of a design review is checked for the version', { skip: 'red-test-AC-1' }, () => {
  rule(designReview(), 'the read log takes the version', [
    /read log takes (its|the|the plan's) version (in place of|instead of) the path/,
    /design doc's path,? or,? for a plan,? its version/, /takes the version where it takes the path/,
  ], [/\bnot the version\b|\bnot (checked|taken)\b/i]);
});

// ---------------------------------------------------------------------------------------------------------------
// S15, S18, S19.

test("S15a · step 5.2's write of the project's plan goes the one way, version check and read-back included", { skip: 'red-test-TC-3' }, () => {
  rule(way(), "the project's plan goes the same way, with `plan edit`", [/project's plan,? ~ (with|by) `plan edit`/]);
  rule(step5(), 'step 5.2 writes by the one way', [
    /(held by|go(es)? (as|by)|written (as|by)) (the )?(one way|every write of a plan|"A write of a plan"|same way as (a|every) (story's )?plan)/,
  ], [/\b(without|skip)\b[^.]*\b(version check|read-back|reading it back)\b|\bno version check\b/i]);
  unsaid(step5(), /\bbuild again from the read-back and write once more\b/i, /\bsecond read-back differs too\b/i);
});

test("S15b · so does every write of a story's plan", { skip: 'red-test-TC-3' }, () => {
  // A list stays with the line that leads it in.
  const joined = way().replace(/:\n\n?(?=\s*- )/g, ': ').replace(/\n\s*- /g, '; ');
  const all = [/\bBLOCKERs?\b|\bfix(es)?\b/i, /\banswers?\b/i, /\bhazard/i, /\bcompound rules?\b/i, /\bsweeps\b/i, /\bre-?plan\b/i];
  const listed = blocks(joined).filter((b) => /\bthe same for\b|\bevery write of a plan goes one way\b/i.test(b) && all.every((p) => p.test(b)));
  assert.ok(listed.length > 0, 'a fix, an answer, the hazards, the compound rules, the sweeps and a re-plan are not named');
  unsaid(listed.join('\n\n'), HEDGE, /\bbut not\b|\bnot (for|the same)\b/i);
  rule(way(), 'the first text too', [/`plan write <story> --stdin body`, (the first (text|write) included|and so is the first)/]);
});

test("S18 · a task cites `<ref>'s plan, \"<heading>\"`, or the file", { skip: 'red-test-AC-1' }, () => {
  rule(section(skill, '## 6. What a task description contains'), 'how a task cites the design', [
    /cites? (the design as )?`<ref>'s plan, "<heading>"`,? or,? (the file (where|when|if) (the design|it) is (a )?files?|(for|where) a design (that )?is a file, (the )?file|the file as (today|before))/,
  ], [/\bwhichever\b|\b(never|not) cite\b/i]);
});

// S19: PROCESS says a design is in Leeway or a file, and where the rule is, at three places.
test('S19 · PROCESS\'s table of kinds, its cast and "The plan gate" say "in Leeway or a file" and point at the section', { skip: 'red-test-AC-3' }, () => {
  const kind = section(processDoc, '## The process, read at runtime').split('\n').find((l) => l.startsWith('| `plan` |'));
  assert.ok(kind, 'no `plan` row in the table of kinds');
  const places = [kind, section(processDoc, '## The cast'), section(processDoc, '## The plan gate')];
  for (const text of places) {
    rule(text, 'a design is in Leeway or a file', [/design( is written)?,? \(?in Leeway or a file/], [/\bonly (in Leeway|a file)\b/i]);
    assert.match(plain(text), /"Where a design is kept"/, 'it does not point at the section');
  }
});
