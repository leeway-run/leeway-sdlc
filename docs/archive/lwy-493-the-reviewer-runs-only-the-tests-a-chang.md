# LWY-493: The reviewer runs only the tests a change can affect

Design for LWY-493, planned 2026-12-31. It changes instructions and two report templates; no script is added.

## Decisions taken

- LWY-493 e1: every review. e2: the reviewer chooses the tests. e3: with no usable log, the reviewer runs all tests that time.
- LWY-493 e4: a lane that cannot run on this machine does not spoil the log, unless it is the gate command.
- The three questions for the developer were settled in the session (LWY-493 c6).

## 1. The full run, and its log

**The full run** is the same set of lanes that runs after a task lands ("After each task lands"): the **gate command**, and every lane of CONFIG's *Lanes*
table whose *Owns which changes* row the change touches and the gate does not cover. The prompt gives the gate command and that table's rows. A project
with no such table has the lanes its prompt lists, all of them. It stays the builder's, in every round, round 0 included; the brief's *Lane* and
`n/a` lines speak of the lane a test belongs in and do not narrow it. A lane of the set that cannot run on this machine is named in the log's place as
below, with `# exit not run: <why>`. The reviewer cannot run it here either, so it does not spoil the check, and it goes into the prompt's line. **The gate command is the
exception** (e4): when it is the one that was not run, the log is not checked. The same holds for every lane of a project that names no gate command.

**The order.** The builder stages its work first, then makes the full run, then writes the brief. A change after the run is staged and the run
is made again. The lanes it runs on the way are its own business and are not in the log.

**The log** is one file, whose absolute path the prompt gives: `<ref>-r<N>-full-run.log` in the run's own folder (`run`, "Where `run`'s own
files go"), so nothing is staged or committed, and it may be deleted between runs. The orchestrator makes the folder exist before it delegates.
Its form, fixed because the check reads it:

```
# full run · tree <40 hex> · unstaged <n>
# lane: <command>
<the lane's whole output>
# exit <code>
# end · tree <40 hex> · unstaged <n>
```

One `# lane:` to `# exit` block per lane, in the order of the set. `tree` is `git -C <worktree> write-tree`, git's name for exactly the staged content.
`unstaged` is how many entries of `git -C <worktree> status --porcelain` are untracked or changed beyond what is staged. Both are taken before the
first lane and after the last. The commands that write it are printed in the implementer's definition, in the forms the repo's hooks let through.

**Why the tree.** The builder never commits, so it has no commit to name. A commit made from the same staged content has the same tree
(`git rev-parse <sha>^{tree}`): run on 2026-12-31 in a scratch repo, before and after a commit. `git-guard` lets `write-tree` through: run too.

## 2. The check

The orchestrator makes it in "Gate, commit, push, record", after the commit, with a printed command that reads the log and prints
`checked` or `not checked: <why>`. The log is **checked** when all of these hold:

1. the file is there;
2. it opens with the first line of the form, and ends with the last line of the form;
3. both trees are the commit's tree;
4. both `unstaged` are 0;
5. its blocks are exactly the lanes of the set, in order, each with an `# exit`, and the gate command's is not `not run` (in a project that names
   no gate command, no lane's is). The orchestrator works out the set from the task's whole diff at this sha, not from this round's commit or the brief;
6. each exit of a lane that ran is 0, or its only failures are named in *Known-red*;
7. over the lanes that ran, its totals are the ones in the brief's lane line, and no lane that has tests ran none. A lane that was not run is judged by 5 alone.

The command settles 1 to 5, and names each lane whose exit is not 0 or that was not run. 6 and 7 are read by the orchestrator in the log, and **when either
fails, the result is `not checked: <why>` whatever the command printed.** **Not checked is not a stop:** the round is committed,
recorded and reviewed as today, and the reviewer runs all tests. A round that was already going to fail the gate still does.

## 3. What the reviewer does with it

Its prompt carries one line, the only thing said about the full run:

- `Full run: checked, <log path>`, with `; not run here: <lane>, <why>` where that holds, or
- `Full run: not checked, <why>`.

| The prompt says | The reviewer runs |
|---|---|
| checked | the tests the diff can affect, which it picks itself by the testing doc's table, with typecheck and the fastest lane as the floor, and every test the diff adds or changes; all of them where it cannot tell |
| not checked, or no such line | all of them |

- It never takes the brief's list of lanes as its choice. A project with no testing doc is one where it reads the code, and runs all where that does not settle it.
- Breaking the code to see the tests fail stays, on the tests it picked. A failing test still fails the review.
- **It reports tests, not only lanes.** Where it runs part of a lane, it names the test files or tests it ran, what it left out, and why.
- **It runs all of them before it says that no test guards something** (step 4's moved guard): a test it did not pick may be the one that does.
- It does not read a red lane in the log as its own run: a log with an unexplained failure is not checked (6).

**In the verdict,** *Lanes run* asks today which lanes were run and which were not. It is changed to ask, per lane, whether all of it ran or which
tests, what was left out, and why. A line *Full run* is added under it, with the prompt's line and,
where all tests ran, why. So the result of the check is kept in Leeway and the log need not be.

## 4. What stays

After each task lands and at the story gate everything runs, as today. The sentence there that says the reviewer ran the lanes on the
task branch becomes false and is corrected; the run it explains stays.

## Sequencing

1. LWY-493.1 the builder's log and the check of it.
2. LWY-493.2 the reviewer, after LWY-493.1. Until it lands, the log is made and checked and the reviewer still runs everything.

LWY-478 comes first, because it edits the same agents and the same skill. LWY-494 comes after, because it uses the log for its own run.

## Tradeoffs

- **Printed commands, not a script.** A script would be sturdier, and is one more copy in every repo that uses another agent. The form is small,
  and a log that is written wrong only costs a full run.
- **A failure the reviewer does not see.** A test it did not pick is covered by the builder's log, made on the same content, and again when the task lands.

## Hazard register

| Hazard | Owning task | Check | Rung |
|---|---|---|---|
| no log, and the review relies on it | LWY-493.1 | the printed check on a missing file: `not checked` | R1 |
| the log is from other content: another tree at the start | LWY-493.1 | a log whose first tree alone differs: `not checked` | R1 |
| the content changed during the run: another tree at the end | LWY-493.1 | a log whose last tree alone differs: `not checked` | R1 |
| the tests ran with files that are not in the commit | LWY-493.1 | `unstaged` 1 at the start alone, and at the end alone: `not checked` | R1 |
| the log is cut short | LWY-493.1 | no last line; a lane with no `# exit`: `not checked` | R1 |
| a lane was left out | LWY-493.1 | one named lane has no block: `not checked`, naming it | R1 |
| the gate command was not run, and the log still counts (5) | LWY-493.1 | `# exit not run: <why>` on the gate command alone: `not checked` | R1 |
| no gate command is named, and a lane that was not run still counts (5) | LWY-493.1 | `# exit not run: <why>` on one lane, no gate command given: `not checked` | R1 |
| another lane that cannot run here makes every review slow (e4) | LWY-493.1 | `# exit not run: <why>` on a lane that is not the gate command, all else good: `checked`, naming the lane and why | R1 |
| a red lane is taken for a good run (6) | LWY-493.1 | one exit 1 alone: the command names the lane; the text: a failure outside *Known-red* makes it `not checked` | R1 |
| the totals of the lanes that ran are not the brief's, or a lane that ran has tests and ran none (7) | LWY-493.1 | the text, one test for each: `not checked` | R1 |
| condition 7 fails a log for a lane that could not run here (e4) | LWY-493.1 | a test of the text: both halves of 7 speak only of lanes that ran; the wrong text, a 7 that fails a log for a lane marked not run that is not the gate command, makes it fail | R1 |
| the first line is missing or malformed | LWY-493.1 | that alone: `not checked` | R1 |
| "the full run" is taken for the lane that owns the test | LWY-493.1 | the text: the set is named, and a log with that lane alone is `not checked` | R1 |
| a lane's own output holds lines that look like the log's | LWY-493.1 | a `# end` line inside a lane of a log that is cut short; a `# lane:` and `# exit 0` pair for a lane that never ran, inside another's output: both `not checked` | R1 |
| the reviewer takes the builder's list as its choice | LWY-493.2 | the text, and the live run | R1, R3 |
| part of a lane runs and the review says the lane ran | LWY-493.2 | the text of the agent and the template; the live run, with a lane of which only part is affected | R1, R3 |
| a guard is called untested because its test was not picked | LWY-493.2 | the text | R1 |
| the reviewer cannot tell and skips | LWY-493.2 | the text: it runs all | R1 |
| the prompt has no line, from an older session or a wired copy | LWY-493.2 | the text: no line is `not checked` | R1 |
| the full run after landing or at the story gate is dropped with the reviewer's | LWY-493.2 | a test holds both | R1 |
| a repo on another agent keeps old agent files | LWY-439 | none is unsafe: an old builder writes no log, an old reviewer runs all. The notes name `sync-repo` | R1 |

## Sweeps

### Read paths

No rule on who may read is added. What is read is the log, by the orchestrator (the printed check, LWY-493.1's tests) and by the reviewer
where it wants to (its prompt names the path). It is a local file, never posted, because a lane's output can hold anything.

### Blast radius

| What the touched text enforces or feeds | Owner, or why unaffected |
|---|---|
| tests that hold sentences of `run`, the two agents and the two templates (`round0-typecheck`, `run-spend`, `no-allow-rules`, `unattended-mode`, `frozen-test-fix`, `span-stamps` and others) | both tasks, which edit none of them; `round0-typecheck` holds "the lanes, typecheck included, are green with the tests skipped", which stays |
| `no-allow-rules`: the forms a printed command may take | LWY-493.1: its commands pass it unedited |
| `git-guard` | unaffected, because `write-tree` is let through today |
| the orchestrator's own typecheck run in round 0 | unaffected, because it stays |
| *Test minutes* and the lane line | unaffected, because their meaning stays; the full run is among the runs counted |
| "After each task lands", its reason | LWY-493.2 corrects the sentence |
| `targets/agents/`, generated | each task runs `node scripts/build-targets.mjs` and commits the result |
| LWY-491, not shaped yet, on the same builder's text | unaffected, because it is planned after this and reads what this left |
| migrations | none |

### Completeness

- **Phone frames:** none.
- **Rollout:** nothing to order. A session on old text and an agent on new text, or the reverse, ends in a full run.
- **The plan branch** is kept current by `run`, and "blocked by" means merged into it.
