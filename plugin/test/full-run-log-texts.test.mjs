import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-493.1: the rules on the builder's log that are words, not commands (those are full-run-log.test.mjs).
// Each test names the wrong text it catches. Tests marked "guard" already hold before the change.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (path) => readFileSync(join(plugin, path), 'utf8').replace(/\r\n/g, '\n');
const IMPL = load('agents/sdlc-implementer.md');
const RUN = load('skills/run/SKILL.md');
const BRIEF = load('skills/run/templates/BRIEF.md');
const PROCESS = load('PROCESS.md');

function section(text, heading) {
  const level = /^#+/.exec(heading)[0].length;
  const lines = text.split('\n');
  const start = lines.indexOf(heading);
  assert.ok(start >= 0, `no heading "${heading}"`);
  let end = lines.length;
  let fenced = false;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) { fenced = !fenced; continue; }
    const m = !fenced && /^(#+) /.exec(lines[i]);
    if (m && m[1].length <= level) { end = i; break; }
  }
  return lines.slice(start, end).join('\n');
}
const norm = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\*/g, '').replace(/\s+/g, ' ').trim();
// Paragraphs and list items.
const blocks = (text) => text.split(/\n\s*\n|\n(?=\s*(?:- |\d+\. ))/).map(norm).filter(Boolean);
const sentences = (text) => blocks(text).flatMap((b) => b.split(/(?<=[.!?])\s+/));
const some = (list, ...patterns) => list.some((item) => patterns.every((p) => p.test(item)));
const has = (list, what, ...patterns) => assert.ok(some(list, ...patterns), what);

const delegate = () => section(RUN, '### 1. Delegate to the implementer');
const gate = () => section(RUN, '### 2. Gate, commit, push, record');
const LOG = /\b(the|that) log\b|\bfull[- ]run log\b|<log>/i;

// Catches: the brief written before the run, or the run made before the work is staged.
test('the builder stages, then makes the full run, then writes the brief', { skip: 'red-test-AC-3: the builder\'s text knows no full run' }, () => {
  assert.match(norm(IMPL), /\bstag(e|es|ed|ing)\b[\s\S]{0,200}?\b(full run|every lane)\b[\s\S]{0,200}?\bbrief\b/i);
});

// Catches: a log of content the builder changed afterwards.
test('a change after the full run is staged and the run is made again', { skip: 'red-test-AC-3: the builder\'s text knows no full run' }, () => {
  has(blocks(IMPL), 'no passage says that a later change is staged and run again', /\bchang\w*/i, /\bstag\w*/i, /\b(again|re-?run|new run)\b/i, /\brun\b|\blog\b/i);
});

// Catches: round 0 left without a full run or a log.
test('the full run and its log hold in round 0 too', { skip: 'red-test-AC-3: the builder\'s text knows no full run' }, () => {
  has(blocks(IMPL), 'no passage ties round 0 to the full run or its log', /\bround 0\b/i, /\bfull run\b|\bthe log\b/i);
  assert.ok(!some(sentences(IMPL), /\b(except|not|never)\b( in)? round 0\b/i, /\bfull run\b|\blog\b/i), 'round 0 is left out');
  assert.ok(!some(sentences(IMPL), /\bround 0\b/i, /\bno (log|full run)\b/i), 'round 0 has no full run or no log');
});

// Catches: a builder that chooses where the log goes.
test('the builder takes the log\'s path from its prompt', { skip: 'red-test-AC-3: the builder\'s text knows no log' }, () => {
  has(blocks(IMPL), 'no passage says the prompt gives the log\'s path', /\bprompt\b/i, /\bpath\b/i, /\bfull[- ]run log\b|\blog's\b|\bthe log\b|<log>/i);
});

// Catches: a relative path, which the lane's own `cd` would put inside the worktree.
test('the prompt gives the log\'s absolute path', { skip: 'red-test-TC-2: run names no log' }, () => {
  has(sentences(delegate()), 'no sentence says the log\'s path is absolute', /\babsolute\b/i, /\blog\b|-full-run\.log/i);
});

// Catches: a builder with no leave, or unlimited leave, to write outside its worktree.
test('the log is the one file the builder writes outside its worktree', { skip: 'red-test-TC-2: the builder\'s text knows no log' }, () => {
  has(sentences(IMPL), 'no sentence says so', /\b(one|only) file\b/i, /\boutside\b[^.]*\bworktree\b/i);
});

// Catches: the log staged with the work, so that it is committed.
test('the builder never stages the log', { skip: 'red-test-TC-2: the builder\'s text knows no log' }, () => {
  // The negation is about the log: "what was not staged", which the log's first line counts, is something else.
  has(blocks(IMPL).filter((b) => LOG.test(b)), 'no passage on the log says it is not staged',
    /\b(never|not)\b stages? (it|the log)\b|\b(the log|it) is (never|not) staged\b|\bneither staged\b|\bnothing( of it)? is staged\b/i);
});

// Catches: the log pasted into a comment or a prompt, or posted to Leeway.
test('the log is never posted', { skip: 'red-test-TC-2: no text says anything of posting the log' }, () => {
  const passages = [IMPL, delegate(), gate()].flatMap(blocks).filter((b) => /\blog\b/i.test(b) && /full[- ]run|\bthe log\b/i.test(b));
  has(passages, 'no passage on the log says it is not posted', /\b(never|not|nor|neither|nothing)\b[^.]{0,60}\bpost(ed|s)?\b/i);
});

// Catches: the log in the worktree or a temp directory, or a path the builder cannot write to.
test('run names the log in its own folder, which exists before the builder starts', { skip: 'red-test-TC-2: run names no log' }, () => {
  const text = norm(delegate());
  assert.ok(text.includes('<ref>-r<N>-full-run.log'), 'the log\'s name');
  assert.match(text, /\.worktrees\/\.run|Where `run`'s own files go/);
  has(blocks(delegate()), 'the folder exists before the builder starts', /\bexists?\b/i, /\bbefore\b/i, /\b(folder|directory)\b/i);
});

// Catches: a full run narrowed to the lane that owns the test, or a set other than the one run after a task lands.
test('the prompt says what the full run is: the gate and every Lanes row the change touches that the gate does not cover', { skip: 'red-test-TC-1: run names no full run' }, () => {
  has(blocks(delegate()), 'the set, with a Lanes table', /\bfull run\b/i, /\bgate command\b/i, /\bLanes\b/, /Owns which changes/, /\btouch\w*/i, /\bcover\w*/i);
});

// Catches: a project with no Lanes table left with the gate alone, or with nothing.
test('with no Lanes table, the full run is every lane the prompt lists', { skip: 'red-test-TC-1: run names no full run' }, () => {
  has(blocks(delegate()), 'the set, with no table', /\b(no|without)\b[^.]{0,40}\btable\b/i, /\b(every|all)\b[^.]{0,30}\blanes?\b|\ball of them\b/i);
});

// Catches: a builder told to leave out a lane it cannot run, so that its block is missing.
test('the prompt says a lane that cannot run here is marked in the log, the gate command being the exception', { skip: 'red-test-TC-1: run names no full run' }, () => {
  has(blocks(delegate()), 'the not-run block and the gate', /# exit not run: <why>/, /\bgate command\b/i);
});

// Catches: the check given the set from this round's commit, or from what the builder says it ran.
test('run works out the set from the task\'s whole diff', { skip: 'red-test-TC-1: run checks no log' }, () => {
  has(sentences(gate()), 'the set comes from the whole diff', /\bwhole\b[^.]{0,30}\bdiff\b|\bdiff\b[^.]{0,30}\bwhole\b/i);
});

// Catches: an unrun lane that the reviewer is never told of.
test('a lane that was not run goes into the reviewer\'s line', { skip: 'red-test-AC-3: run has no line for the reviewer' }, () => {
  assert.ok(norm(gate()).includes('; not run here: <lane>, <why>'));
});

// Catches: a red lane accepted because the command printed checked.
test('a failure outside Known-red makes the log not checked', { skip: 'red-test-TC-1: run reads no log for failures' }, () => {
  has(blocks(gate()), 'no passage holds a red exit to Known-red', /Known-red/, /\bexit\b|\bfail\w*/i);
  assert.ok(gate().includes('not checked: <why>'), 'what fails is not checked');
});

const TOTALS = /\btotals?\b/i;
const NONE = /\bran (none|no tests?|zero)\b|\bnone ran\b/i;

// Catches: a log whose totals are not the brief's.
test('totals that are not the ones in the brief\'s lane line make the log not checked', { skip: 'red-test-TC-1: run reads no totals in the log' }, () => {
  has(blocks(gate()), 'no passage holds the log\'s totals to the brief\'s lane line', TOTALS, /\blane line\b/i, /\bbrief/i);
});

// Catches: a lane that has tests, ran none and passed.
test('a lane that has tests and ran none makes the log not checked', { skip: 'red-test-TC-1: run reads no log for a lane that ran nothing' }, () => {
  has(blocks(gate()), 'no passage fails a lane with tests that ran none', NONE, /\b(has|have|with)\b[^.]{0,20}\btests\b/i);
});

// A limit to the lanes that ran counts by where it stands: in a sentence on both conditions, in a phrase that opens the
// sentence, or in the clause that states the rule. "a lane that ran none" limits nothing.
const RAN = /\b(that|which) ran\b(?! (none|no |zero))/i;
const ON_BOTH = /\b(both|6 and 7)\b[^.]{0,60}\b(that|which) ran\b(?! (none|no |zero))/i;
const OPENING = /^(and |but )?(only )?(over|for|in|among|across|of) [^,:;]*?\b(that|which) ran\b[^,:;]{0,20}[,:]/i;
const CLAUSE = /;|,? \b(?:and|or)\b (?=(?:no|a|an|any|every|each|the)\b)/i;
// "each exit is 0" also speaks of a lane that was not run, whose exit is not 0.
const EVERY_EXIT = /\b(each|every|all)\b[^.;]{0,50}\bexits?\b[^.;]{0,30}\b(is|are|be) 0\b/i;
function unlimited(text) {
  const list = sentences(text);
  if (list.some((s) => ON_BOTH.test(s))) return [];
  const held = (s, rule) => OPENING.test(s) || s.split(CLAUSE).some((c) => rule.test(c ?? '') && RAN.test(c));
  const out = [TOTALS, NONE].filter((rule) => !list.some((s) => rule.test(s) && held(s, rule))).map(String);
  if (list.some((s) => EVERY_EXIT.test(s) && !OPENING.test(s) && !s.split(';').some((c) => EVERY_EXIT.test(c) && RAN.test(c)))) out.push(String(EVERY_EXIT));
  return out;
}

// Guard. Catches: a matcher that passes a rule with its limit on one half only, or refuses the design's and the task's words.
test('guard: the limit to lanes that ran is held for each half', () => {
  const rules = 'A red exit that Known-red does not name fails it. So do totals that are not the brief\'s, and a lane with tests that ran none.';
  for (const good of [
    '6. each exit of a lane that ran is 0, or its only failures are named in *Known-red*;\n7. over the lanes that ran, its totals are the ones in the brief\'s lane line, and no lane that has tests ran none. A lane that was not run is judged by 5 alone.',
    `${rules} Conditions 6 and 7 are read in the log, both only over the lanes that ran, and when either fails the result is \`not checked: <why>\`, whatever the command printed.`,
    'For the lanes that ran: every exit is 0, the totals are the brief\'s, and no lane with tests ran none.',
    'The log is not checked where a lane that ran and has tests ran none, or the totals of the lanes that ran differ from the brief\'s lane line.',
  ]) assert.deepEqual(unlimited(good), [], good);
  for (const wrong of [
    'each exit is 0 or the only failures are named in *Known-red*; and the totals of the lanes that ran are the ones in the brief\'s lane line, and no lane that has tests ran none.',
    'The totals of the lanes that ran are the brief\'s, and no lane that has tests ran none.',
    'The totals are the brief\'s, and no lane that ran and has tests ran none.',
    'No lane that has tests ran none; each exit is 0, and the totals of the lanes that ran are the brief\'s.',
    rules,
  ]) assert.notDeepEqual(unlimited(wrong), [], wrong);
});

// Catches: a condition 6 or 7 that fails a log for a lane marked not run that is not the gate command (e4).
test('the totals, the ran-none rule and the exits speak only of lanes that ran', { skip: 'red-test-TC-1: run has no condition on totals' }, () => {
  for (const rule of [TOTALS, NONE]) assert.ok(blocks(gate()).some((b) => rule.test(b)), `${rule} is not stated`);
  assert.deepEqual(unlimited(gate()), [], 'not limited to lanes that ran');
  const wrong = sentences(gate()).filter((s) => /\bnot run\b/i.test(s) && (TOTALS.test(s) || NONE.test(s) || /\bno totals?\b/i.test(s))
    && /\bnot checked\b/i.test(s) && !/\b(alone|gate|never|cannot|does not|not judged)\b/i.test(s));
  assert.deepEqual(wrong, [], 'a lane that was not run fails the log for its totals');
});

// Catches: the command's "checked" taken as the last word.
test('a condition read in the log overrides what the command printed', { skip: 'red-test-AC-3: run reads nothing in the log' }, () => {
  has(blocks(gate()), 'no passage says the result is not checked whatever the command printed', /\bnot checked\b/i,
    /\b(whatever|regardless of|even (when|where|if|though)|overrid\w*)\b[^.]{0,40}\b(command|print\w*)/i);
});

// Catches: a round stopped, or counted as stalled, for a log that did not check.
test('not checked is no stop and no stalled round', { skip: 'red-test-TC-1: run checks no log' }, () => {
  has(blocks(gate()), 'no passage says so', /\bnot checked\b/i, /\b(no|not|never)\b[^.]{0,20}\bstop\b|\bstops nothing\b/i, /\bstall/i);
  assert.ok(!some(sentences(gate()), /\b(but|and) (it )?(counts?|is) (as )?(a )?stalled\b/i), 'it counts as stalled');
});

// Catches: a template with no place for the log, or none for why there is none.
test('the brief\'s Iteration block has a Full run log line: the path and the tree, or none and why', { skip: 'red-test-AC-3: the template has no such line' }, () => {
  const line = blocks(section(BRIEF, '## Iteration')).find((b) => /^- Full run log\b/.test(b));
  assert.ok(line, 'no Full run log line');
  for (const part of [/\bpath\b/i, /\btree\b/i, /\bnone\b/, /\bwhy\b/i]) assert.match(line, part);
});

// Catches: the process text left silent on the log.
test('PROCESS.md, "The loop", item 2 says the log is checked', { skip: 'red-test-AC-3: the loop says nothing of a log' }, () => {
  const item = blocks(section(PROCESS, '## The loop')).find((b) => b.startsWith('2. '));
  assert.match(item ?? '', /\blog\b/i);
  assert.match(item, /\bcheck(s|ed)?\b[^.]*\blog\b|\blog\b[^.]*\bcheck(s|ed)?\b/i);
});

// Guard. Catches: the rule that the brief is not written to a file, dropped now that the builder writes one file.
test('guard: the brief is still not written to a file', () => {
  has(sentences(IMPL), 'the rule is gone', /^Do not write it to a file\./);
});
