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

// Catches: a yes line read from the brief and not the prompt, or the list or its wrong versions looked for elsewhere.
test('reviewer: the list is in the brief and its wrong versions are in the copy', () => {
  holds(REVIEWER, "With Checked for gaps: yes in your prompt, start from the builder's list, the brief's Checked for gaps. Its wrong versions are in the copy, at the path your prompt gives.");
});

// Catches: a patch in the copy taken for an edit of the code, or some of the worktree let change.
test('reviewer: the copy edits no code and the worktree stays', () => {
  holds(REVIEWER, 'The copy is not the work, so a change there edits no code. Change no file of the worktree for the list.');
});

// Catches: a missing copy raised as a finding or failing the round, or a folder with no .git, where git acts on the main
// checkout.
test('reviewer: with no copy there is no finding and no FAIL', () => {
  holds(REVIEWER, 'Where there is no copy at that path (no <copy>/.git), that is no finding and no reason to FAIL.');
});

// Catches: a missing copy passed over without a word, or the review ending at it.
test('reviewer: with no copy it says so and finishes the review', () => {
  holds(REVIEWER, "Say under Not examined that the copy was missing and the builder's list was not checked, and finish the review:");
});

// Catches: a row or a wrong version tried without a copy, or the search beyond the list dropped with it.
test('reviewer: with no copy it reruns nothing and still looks beyond the list', () => {
  holds(REVIEWER, 'finish the review: rerun no row, and still look for what the list misses, with no wrong version of your own.');
});

// Catches: the checks of the list made with no copy too.
test('reviewer: the rows are checked only with the copy there', () => {
  holds(REVIEWER, 'with no wrong version of your own. With the copy there:');
});

// Catches: a crash counted as holding, or one bad row with no other row rerun.
test('reviewer: a crash does not hold', () => {
  holds(REVIEWER, 'A row that does not hold (no test fails, or it fails for another reason than its condition, such as a crash) is a finding, and then you rerun every row.');
});

// Catches: a patch left on read as a row that does not hold, or taken back in a way that loses the stand-in.
test('reviewer: a patch left on is saved and taken back before the first one', () => {
  holds(REVIEWER, 'Before the first patch, git -C <copy> diff must print nothing. Where it prints something, one patch or more was left on: save it all with git -C <copy> diff --output=<copy>/.git/left.patch, and take it back with git -C <copy> apply -R <copy>/.git/left.patch.');
});

// Catches: the missing patch raised as a finding that counts for nothing.
test('reviewer: a missing patch is a finding', () => {
  holds(REVIEWER, 'A row that names a wrong version and has no patch is a finding.');
});

// Catches: a reason judged and nothing raised when a wrong version could be made.
test('reviewer: a reason that does not stand is a finding', () => {
  holds(REVIEWER, 'Judge the reason, as you judge a "why none" in Red tests: a finding when one could be made.');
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

// Catches: the rows asked of a review that had no list, or a result or the search beyond the list turned round.
test('VERDICT: the rows are asked only with yes', () => {
  holds('skills/run/templates/VERDICT.md', 'each "why none" judged; with Checked for gaps: yes, which rows you reran, with each one\'s result, and what you looked for beyond the list;');
});
