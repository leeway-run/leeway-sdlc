import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-491.1: sentences of the check, the gate and the copy that wrong-versions.test.mjs lets you delete. These tests
// hold them as they are worded: change the wording and change the test with it.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const raw = (path) => readFileSync(join(plugin, path), 'utf8').replace(/\r\n/g, '\n');
const load = (path) => raw(path).replace(/[*`]/g, '').replace(/\s+/g, ' ');
const holds = (path, sentences) => {
  const text = load(path);
  for (const sentence of sentences) assert.ok(text.includes(sentence), `${path} no longer says: ${sentence}`);
};
const BUILDER = 'agents/sdlc-implementer.md';
const RUN = 'skills/run/SKILL.md';
const BRIEF = 'skills/run/templates/BRIEF.md';

test('run gate: the list is checked only with review: adversarial', () => {
  holds(RUN, ['The gate on the list. In round 0 only, and only with review: adversarial,']);
});

test('builder: its own copy is made at the path the prompt gives', () => {
  holds(BUILDER, ['Make the copy at the path your prompt gives']);
});

test('builder: the check is for round 0 with review: adversarial, and nothing else changes', () => {
  holds(BUILDER, [
    '### Checked for gaps',
    'With review: adversarial, both runs and the stand-in are in a copy: "Checked for gaps", below.',
    'Do this check only when your prompt says this is round 0 and carries review: adversarial.',
    'With review: light, review: standard or no such line, nothing in round 0 changes.',
    "A code round never does this check, whatever its depth: no copy, no wrong version, and none in the brief's Checked for gaps.",
    'The order: write the tests in the worktree, skipped; make the copy, with the tests un-skipped and the stand-in; do the check; then stage.',
  ]);
});

test('builder: the copy is the one exception to its git access, and only in round 0', () => {
  holds(BUILDER, [
    'The one exception is the copy of "Checked for gaps", in round 0: a repository of its own, where you also run git -C <copy> init, add -A, diff and apply.',
  ]);
});

test('builder: the commands, what the copy needs, and where its patches lie', () => {
  holds(BUILDER, [
    "<patch> is <copy>/.git/row-<n>.patch, <n> being the row in your brief's table, so add -A never takes a patch in.",
    "Ignored files, such as node_modules, stay behind: set up what the copy needs as the repo's CONFIG says for a worktree.",
    'Where it uses the same database or port as the worktree, run one at a time.',
  ]);
  for (const line of ['init', 'add -A', 'diff --output=<patch>', 'apply -R <patch>', 'apply <patch>']) {
    assert.ok(raw(BUILDER).includes(`\ngit -C <copy> ${line}\n`), `the command block no longer prints git -C <copy> ${line}`);
  }
});

test('builder: the runs, the stand-in and the staged tests in the copy', () => {
  holds(BUILDER, [
    'In the copy, un-skip the tests and take each failing run of Red tests.',
    'Then write the stand-in there, and take each passing run from it.',
    'Run a test there as cd <copy> && <command>.',
    'and it stays in the copy: leave the copy in place, since the session removes it.',
    'The tests in the copy are the staged ones, but for the skip markers.',
  ]);
});

test('builder: the conditions, their wrong versions and the gaps', () => {
  holds(BUILDER, [
    'each status or value, each way in, each limit, each thing refused or left as it was. Find them yourself, in the task, the criteria and the code.',
    'Edit only files that add -A took in, since diff shows no other.',
    'write it with diff, run the tests that own the condition, and take it back with apply -R.',
    'A test must fail on what the condition says, not on a crash.',
    'When no test fails, close the gap: change or add a test, and run the row again.',
    'A wrong version exists only in the copy: it is never in the worktree, and never staged.',
  ]);
});

test('builder: a test changed to close a gap gets its runs again', () => {
  holds(BUILDER, [
    'A test changed or added to close a gap is changed in the worktree, copied again, and gets its failing run, its passing run and the typecheck like any other.',
    'Take its failing run in the worktree, which has no stand-in: un-skip it for that run, then skip it again.',
    "To copy it again, put its path, relative to the worktree, after '<copy>' in the first command: only that file is copied, so the stand-in stays.",
    'Un-skip it there, and once it passes on the stand-in, run add -A again.',
    'A test file you renamed or removed is removed in the copy too.',
  ]);
});

test('builder: after a rejected round 0 it answers more than the findings', () => {
  holds(BUILDER, [
    'After a rejected round 0, never answer only the findings.',
    'For each finding, look for other gaps of the same kind in all your tests, close them, and say what you looked for and what you found.',
    'A row that says why none could be made has no patch, and is carried with its reason.',
  ]);
});

test('BRIEF: where the runs are, a carried row, the columns and the questions', () => {
  holds(BRIEF, [
    'In a round 0 with review: adversarial, both runs and the stand-in are in the copy of Checked for gaps, and the stand-in stays there.',
    'One line per condition, a carried row marked carried:',
    '| # | Condition | Test that fails without it | Wrong version (its patch, in a few words) | Failure (short, verbatim), or why none could be made |',
    'Then the six questions, one line each: what you looked at and what you found.',
  ]);
});

test('run: the name of the copy, the whole gate and when a copy is removed', () => {
  holds(RUN, [
    "<N> being this round's iteration number",
    "check the brief's ## Checked for gaps before the commit: the section is there, each row has a failing test or a reason why no wrong version could be made, the six answers are there, and, after a rejection, the lines on it are there.",
    "Still missing after that, the round goes on, and the reviewer's prompt says that there is no list, or which part is missing.",
    'A code round is never sent back for the section, whatever its depth.',
    "Keep a rejected round's copy, and remove it only once the next round's brief has passed the gate.",
    'A wait on an escalation is no stop for good.',
    'Remove a copy only by the path you gave, never one read from a report; a resumed session builds it again from the ref and the round number.',
  ]);
});

test('PROCESS: the whole of the sentence on the check', () => {
  holds('PROCESS.md', [
    'In a round 0 with review: adversarial the stand-in is written in a copy and stays there, and the implementer tries a wrong version per condition on it, closes each gap that lets one through, and reports it in the brief.',
  ]);
});

test('run: after a rejected round 0 the prompt gives the last list beside the last copy', () => {
  holds(RUN, [
    "After a rejected round 0 the prompt gives the last copy's path too, to read, and beside it the ## Checked for gaps of that round's brief, whole, where the brief has one.",
    'with its depth line, any copy paths and, after a rejected round 0, the last list ("Round 0")',
  ]);
});

test('builder: carried rows come from the last list, and without one every row is made', () => {
  holds(BUILDER, [
    "Carry the other rows over from the last brief's Checked for gaps, which your prompt gives, marked carried.",
    "A row keeps its number, and so its patch's name; a new row takes a number the last list does not have.",
    'Where your prompt gives no last list, because the last brief had none, make every row.',
  ]);
});

test('builder: the stand-in and the patches are copied across with the first command', () => {
  holds(BUILDER, [
    'For the carried rows, take the stand-in and their patches from the last copy, whose path your prompt gives, and only read there.',
    "After the failing runs, copy them across with the first command, the last copy in the worktree's place and their paths after '<copy>':",
    "the stand-in's files, new ones too, and .git/row-<n>.patch for each carried row.",
    'Apply each patch in the new copy and take it back.',
  ]);
});

test('builder: a copy left by a broken-off try is made again over, and no folder removed', () => {
  holds(BUILDER, ['Where that path is there already, from a try of this round that broke off, do every step again over it, and remove no folder.']);
});

test('the printed copy command takes links as they are, twice, and fails on a path that is not there', () => {
  const command = raw(BUILDER).split('\n').find((line) => line.startsWith("node -e '") && line.endsWith("'<worktree>' '<copy>'"));
  assert.ok(command, "the builder's text prints no copy command");
  const dir = mkdtempSync(join(tmpdir(), 'wrong-versions-links-'));
  try {
    const wt = join(dir, 'wt');
    const copy = join(dir, 'copy');
    const env = { PATH: `${dirname(process.execPath)}:/usr/bin:/bin`, HOME: dir, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
    const git = (...args) => execFileSync('git', ['-C', wt, ...args], { env });
    const run = (...paths) => {
      const filled = command.replace('<worktree>', wt).replace('<copy>', copy) + paths.map((p) => ` '${p}'`).join('');
      return spawnSync('bash', ['-c', filled], { env, cwd: dir, encoding: 'utf8', timeout: 20_000 });
    };
    const links = { dangling: 'nowhere', 'to-folder': 'folder', 'to-ignored': 'ignored.txt' };
    mkdirSync(join(wt, 'folder'), { recursive: true });
    writeFileSync(join(wt, 'folder', 'a.js'), 'a\n');
    writeFileSync(join(wt, 'gone.js'), 'gone\n');
    writeFileSync(join(wt, 'ignored.txt'), 'ignored\n');
    writeFileSync(join(wt, '.gitignore'), 'ignored.txt\n');
    for (const [name, target] of Object.entries(links)) symlinkSync(target, join(wt, name));
    git('init', '-q');
    git('add', '-A');
    unlinkSync(join(wt, 'gone.js')); // still listed: skipped, not an error
    for (const time of ['first', 'second']) {
      const r = run();
      assert.equal(r.status, 0, `${time} run: ${r.stderr}`);
      for (const [name, target] of Object.entries(links)) assert.equal(readlinkSync(join(copy, name)), target);
    }
    assert.ok(!existsSync(join(copy, 'gone.js')));
    assert.equal(run('folder/a.js').status, 0);
    const missing = run('folder/typo.js');
    assert.notEqual(missing.status, 0, 'a path that is not there passed');
    assert.match(missing.stderr, /no such file: \S*folder\/typo\.js/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
