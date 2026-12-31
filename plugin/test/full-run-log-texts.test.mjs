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
});

// Catches: a builder that chooses where the log goes.
test('the builder takes the log\'s path from its prompt', { skip: 'red-test-AC-3: the builder\'s text knows no log' }, () => {
  has(blocks(IMPL), 'no passage says the prompt gives the log\'s path', /\bprompt\b/i, /\bpath\b/i, /\bfull[- ]run log\b|\blog's\b|\bthe log\b|<log>/i);
});

// Catches: the log staged with the work, so that it is committed.
test('the builder never stages the log', { skip: 'red-test-TC-2: the builder\'s text knows no log' }, () => {
  has(blocks(IMPL).filter((b) => LOG.test(b)), 'no passage on the log says it is not staged', /\b(never|not|nor|neither|nothing)\b[^.]{0,60}\bstag(e|ed|es|ing)\b/i);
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
  has(blocks(gate()), 'no passage fails a lane with tests that ran none', NONE, /\btests\b/i);
});

// Catches: a condition 7 that fails a log for a lane marked not run that is not the gate command (e4).
test('the totals and the ran-none rule speak only of lanes that ran', { skip: 'red-test-TC-1: run has no condition on totals' }, () => {
  // "a lane that ran none" limits nothing.
  const ran = /\b(that|which) ran\b(?! (none|no |zero))/i;
  const both = some(sentences(gate()), /\bboth\b/i, ran);
  for (const rule of [TOTALS, NONE]) {
    const stated = blocks(gate()).filter((b) => rule.test(b));
    assert.ok(stated.length, `${rule} is not stated`);
    assert.ok(both || stated.some((b) => ran.test(b)), `${rule} is not limited to lanes that ran`);
  }
  const wrong = sentences(gate()).filter((s) => /\bnot run\b/i.test(s) && (TOTALS.test(s) || NONE.test(s) || /\bno totals?\b/i.test(s))
    && /\bnot checked\b/i.test(s) && !/\b(alone|gate|never|does not|not judged)\b/i.test(s));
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
