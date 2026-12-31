import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-491.2: sentences that wrong-versions-review.test.mjs lets you delete. These tests hold them as they are worded:
// change the wording and change the test with it.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (path) => readFileSync(join(plugin, path), 'utf8').replace(/\r\n/g, '\n').replace(/[*`]/g, '').replace(/\s+/g, ' ');
const holds = (path, sentence) => assert.ok(load(path).includes(sentence), `${path} no longer says: ${sentence}`);
const REVIEWER = 'agents/sdlc-reviewer.md';
const RUN = 'skills/run/SKILL.md';

// Catches: the reviewer not told where the list is, or where its wrong versions are.
test('reviewer: the list is in the brief and its wrong versions are in the copy', () => {
  holds(REVIEWER, "start from the builder's list, the brief's Checked for gaps. Its wrong versions are in the copy, at the path your prompt gives.");
});

// Catches: a missing copy read as a missing patch per row, or as nothing left to do.
test('reviewer: with no copy it reruns nothing and still looks beyond the list', () => {
  holds(REVIEWER, 'Where there is no copy at that path, say so under Not examined, rerun no row, report no row as missing its patch, and still look for what the list misses, with no wrong version of your own.');
});

// Catches: a difference in the tests left to "may differ", with nothing to raise.
test('reviewer: a test that differs is a finding', () => {
  holds(REVIEWER, 'A test that differs in more than that is a finding.');
});

// Catches: the safe rows picked, the ones least likely to show anything.
test('reviewer: it picks the rows it doubts most', () => {
  holds(REVIEWER, 'Rerun two or three rows of your own choice, the ones you doubt most,');
});

// Catches: the review ending at the rows where there is a copy, with only the missing-copy sentence left to look further.
test('reviewer: after the rows it looks for what the list misses', () => {
  holds(REVIEWER, 'Then look for what the list misses: a condition nobody named, a wrong version a builder could really write.');
});

// Catches: a patch applied and no test run, or one run in the worktree.
test('reviewer: with the patch on it runs the test the row names, in the copy', () => {
  holds(REVIEWER, "Row <n>'s patch is <copy>/.git/row-<n>.patch. With it applied, run the test the row names, as cd <copy> && <command>.");
});

// Catches: a patch that does not apply skipped, or another row picked in its place.
test('reviewer: a patch that does not apply does not hold', () => {
  holds(REVIEWER, 'A row whose patch does not apply does not hold either.');
});

// Catches: a missing patch found only on the rows picked.
test('reviewer: it looks for the patches of the rows it did not run too', () => {
  holds(REVIEWER, "Look in <copy>/.git for the rows' patches, those of rows you did not run too.");
});

// Catches: its own wrong version left in the copy, or made with a command that prompts.
test('reviewer: its own wrong version is made and undone as step 4 does', () => {
  holds(REVIEWER, "Break and restore the copy's file with the node -e commands under Make one test go red.");
});

// Catches: yes sent for a list the gate refused, or an orchestrator left to guess after a brief it sent back.
test('run: which outcome of the gate sends yes and which sends no', () => {
  holds(RUN, 'the line Checked for gaps: yes where the brief passed the gate on the list, the first time or once sent back, or Checked for gaps: no, <why> where something is still missing after that, <why> being that there is no list, or which part is missing.');
});

// Catches: the path of a rejected round's copy, or one read from a report.
test("run: the copy's path is the one of this round", () => {
  holds(RUN, "With it, give the copy's path too, the one you gave this round's implementer.");
});

// Catches: a list line made up for a round the gate never checked.
test('run: no line outside round 0 with review: adversarial', () => {
  holds(RUN, 'A round 0 at another depth, and a code round, send neither the line nor a path.');
});

// Catches: the rows asked of a review that had no list.
test('VERDICT: the rows are asked only with yes', () => {
  holds('skills/run/templates/VERDICT.md', 'each "why none" judged; with Checked for gaps: yes, which rows you reran');
});
