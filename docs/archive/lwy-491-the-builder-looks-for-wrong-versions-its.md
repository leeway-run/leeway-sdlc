# LWY-491: The builder looks for wrong versions its tests would let through

Design for LWY-491, planned 2026-12-31. It changes instructions and two report templates; no script is added.

## Decisions taken

- LWY-491 e1: only work with the strictest review. e2: the builder tries wrong versions out. e3: the builder finds the statuses and situations;
  planning does not list them. e4: the count is made again after the next large project, which is LWY-505.
- The open points for the developer were settled in the session (LWY-491 c7): one section in the report; a separate copy, kept until the
  review is done; a rejection of tests, not of code; the prompt names the review's depth; the count goes into "leeway-sdlc 0.4.0".

## 1. When it holds

In round 0, when the builder's prompt carries the line `review: adversarial`. `run` puts the line in every round-0 prompt, exactly as the process sets the depth.
With `light`, `standard` or no line, the builder and the reviewer do what they do today.
**A code round never does this check, whatever its depth:** no copy, `none` in the section, and nothing sent back for it. So both the round and the depth decide, in the builder's text and in the gate's.

## 2. What the builder does

The order: write the tests in the worktree, skipped; make the copy (section 3), with the tests un-skipped; write the stand-in there, and take the passing runs of the *Red tests* table from it; do the check below; then stage. A test added or
changed to close a gap is changed in the worktree, copied again, and gets its failing run, its passing run and the typecheck like any other. The check:

1. **It lists the conditions** the task and the criteria it serves state: each status or value, each way in, each limit, each thing refused or left as it was. It finds them itself, in
   the task, the criteria and the code.
2. **It names, per condition, the test that fails without it.** A condition with no test gets one.
3. **It makes one wrong version per condition:** the stand-in with that condition alone broken, and runs the tests that own it. A test must fail on what
   the condition says, not on a crash. None fails: it changes the tests, and runs the row again. Where a wrong version cannot be made, the row says why.
4. **It answers the six questions** of AC-1, each in a line: what it looked at and what it found, never only yes.
5. **After a rejected round 0,** it looks for other gaps of the kind each finding names, in all its tests, closes them, and says per finding what it
   looked for and what it found. The rows of tests it changed are made and run again.
   The others are carried over: the stand-in and their patches are taken from the last round's copy, whose path the prompt gives, and the row is marked `carried`. A patch that no longer applies, or a copy that is gone, means the row is made again. So **every row that has a wrong version has its patch in the new copy**, carried or not. A row that says why none could be made has no patch, and is carried over with its reason.

## 3. The copy

- **Where:** the prompt gives the path, in the run's own folder, named after the task and the round: `<ref>-r<N>-wrong`. The builder makes no other. After a rejected round 0 the prompt gives the last copy's path too, to read.
- **What:** the worktree's tracked files and new tests, with the tests un-skipped, the stand-in, and one patch per wrong version, named after its row, that applies to the passing stand-in.
  Between two rows the copy goes back to the passing stand-in.
- **A repository of its own.** The run's folder lies inside the main checkout, so without this a git command in the copy acts on the main
  checkout (tried: `rev-parse --show-toplevel` in such a folder names the outer checkout; after `git init` in it, the copy). The builder runs `git init` there first. It never copies
  the worktree's `.git`, which is a file that points at the real one.
- **What it needs to run** is set up as the repo's CONFIG says for a worktree. Where it uses the same database or port as the worktree, one runs at a time.
- **The stand-in rule stays:** none is left in the worktree, and none is staged. In this check it is never in the worktree at all.
- **The tests in the copy are the staged ones**, but for the skip markers. A gap closed only in the copy is not closed.
- **The session removes it,** by the path it gave itself, never one read from a report: when round 0 passes, when the run stops on this task for good, and, for a rejected round's copy, once the next round's brief has passed the gate. When round 0 passes or the run stops, it removes every copy it gave a path for on this task, so none is left behind.
- **Its commands are printed** in the builder's text, in forms the hooks and `no-allow-rules` let through, since a call that prompts stops an unattended run: making it without `.git`; `git -C <copy> init`; `git -C <copy> add -A` once the stand-in passes, which is what each patch is made against, since the builder cannot commit; `git -C <copy> diff --output=<patch>` for a wrong version; `git -C <copy> apply <patch>`, with `-R` to take it back (all tried: they work, and `git-guard` lets them through). The patches lie outside what `add -A` took in, or are made after it. The session's command that removes it is printed in `run`.

The implementer's text says, from LWY-493, that the log is the one file it writes outside its worktree. That sentence gains "apart from the copy, in round 0". Its opening says that `git add` is the whole of its write access to git: that is about the worktree, and gains the same exception for the copy.

## 4. The report

`BRIEF.md` gets one section, `## Checked for gaps`, with `none` where section 1 does not hold:

- a table, one line per condition: the condition, the test, the wrong version (its patch, in a few words), and the failure, short and verbatim, or why none could be made;
- the six questions, one line each;
- after a rejection, one line per finding: the kind, where it looked, what it found.

A line, not a paragraph: the report stays readable, and the detail is in the copy.

## 5. The session's gate

In round 0 with `review: adversarial`, and in no other round, beside today's checks: the section is there; each row has a failing test or a reason; the six answers are there; after a
rejection, the lines on it are there. What is missing sends the brief back **once**. Still missing: the round goes on, and the reviewer's prompt says that
there is no list, or which part is missing. A builder on an older text can never write the section, so it must not stop the run.

## 6. The reviewer

Its prompt carries the copy's path and one line: `Checked for gaps: yes`, or `no, <why>`. With `yes`:

- **It reruns two or three rows of its own choice,** the ones it doubts most, by applying the row's patch in the copy, and takes it back after. The builder does not say which. It picks among the rows that have a wrong version. The two commands, `git -C <copy> apply <patch>` and `git -C <copy> apply -R <patch>`, are printed in its text.
- **A row that does not hold** (no test fails, or it fails for another reason) is a finding, and then it reruns every row.
- **A row that says why no wrong version could be made** has no patch, and that is no finding. The reviewer judges the reason, as it judges each "why none" in *Red tests* today: a finding when one could be made. It is never what makes it rerun every row.
- **A row that names a wrong version and has no patch** is a finding.
- **It checks that the tests in the copy are those of the commit,** but for the skip markers.
- **Then it looks for what is not in the list:** a condition nobody named, a wrong version a builder could really write. It may try one, in the copy only.
- **It never takes the list as proof.** The verdict says which rows it reran, and what it looked for beyond the list.

With `no`, or no line, it reviews as today. What it may not do stays: it never edits the work, and it never writes a stand-in. In the copy it breaks and puts back, as step 4 of its process does for
existing tests.

## Sequencing

1. LWY-491.1 the builder's check, its report and the session's gate. Until LWY-491.2 lands, the reviewer reviews as today.
2. LWY-491.2 the reviewer, after LWY-491.1.

After LWY-494, which edits the same agents and `run`. LWY-505, the count, is filed and waits on nothing in this release.

## Tradeoffs

- **A first attempt takes longer,** up to about half an hour on a large part. It pays off only if fewer are rejected, which LWY-505 counts.
- **One wrong version per condition, not every one:** the reviewer is there for the rest.
- **No script for running the list:** that is LWY-470. The patches are in a form it could use.

## Hazard register

| Hazard | Owning task | Check | Rung |
|---|---|---|---|
| work with a lighter review gets the check too (e1) | LWY-491.1 | the text: `light`, `standard`, or no line is as today | R1 |
| a code round gets the check, or is sent back for the section | LWY-491.1 | the text of the builder and of the gate, each on its own: a wrong text that names the depth and not the round makes the test fail; the live run of a code round with `adversarial` | R1, R3 |
| the builder never learns the depth, and never does it | LWY-491.1 | a test holds that `run` puts the line in the round-0 prompt | R1 |
| a carried row has no patch, and the reviewer cannot rerun it | LWY-491.1, LWY-491.2 | the text: every row with a wrong version has its patch in the new copy; LWY-491.1's live run after a rejection applies one carried row's patch and runs its test | R1, R3 |
| a row with a good reason and no patch is taken for a finding, or for one that does not hold | LWY-491.2 | the text, one test for each half: a reason is judged; a wrong version without its patch is a finding | R1 |
| the last copy is removed before the new one has its patches | LWY-491.1 | the text: only once the next brief has passed the gate | R1 |
| a wrong version, or the stand-in, ends in the commit | LWY-491.1 | the text: the copy only; today's check on what is staged stays | R1 |
| git in the copy acts on the main checkout | LWY-491.1 | the text: a repository of its own, no `.git` copied; the live run reads the main checkout's status before and after | R1, R3 |
| a gap is closed in the copy and not in the staged tests | LWY-491.1, LWY-491.2 | the text; the reviewer's comparison; the live run on a copy whose test differs | R1, R3 |
| a wrong version breaks several things, so its failure proves nothing | LWY-491.1 | the text: that condition alone | R1 |
| a crash is taken for a caught wrong version | LWY-491.1, LWY-491.2 | the text of both; the live run on a row that fails for another reason | R1, R3 |
| the six answers are "yes" six times | LWY-491.1 | the text: what it looked at and what it found | R1 |
| no test fails, and the row is handed over all the same | LWY-491.1 | the text; the gate: a failing test or a reason | R1 |
| a builder on an older text is sent back for ever | LWY-491.1 | the text: once, then the round goes on | R1 |
| the session deletes a folder a report names | LWY-491.1 | the text: only the path it gave | R1 |
| the copy is gone before the reviewer needs it | LWY-491.1 | the text: when it is removed | R1 |
| after a rejection only the finding itself is closed | LWY-491.1 | the text, and the gate's line | R1 |
| the reviewer takes the list as proof (AC-3) | LWY-491.2 | the text; the live run with a condition left out of the list | R1, R3 |
| the reviewer runs the whole list again (AC-3) | LWY-491.2 | the text: two or three, all only after one that does not hold | R1, R3 |
| the reviewer changes the work while it tries something | LWY-491.2 | the text: the copy only; today's check that the tree is unchanged stays | R1 |
| the prompt has no line, from an older session | LWY-491.2 | the text: as today | R1 |
| a repo on another agent keeps old agent files | LWY-439 | none is unsafe: no list is made or read. The notes name `sync-repo` | R1 |
| nobody counts whether it helps (AC-5) | LWY-491.2 | the session reads LWY-505 back and names it when the story ends | R1 |

## Sweeps

### Read paths

No rule on who may read is added. What is new to read is the brief's section, posted whole with the brief as today, and the verdict's line; both are ordinary comments on the
task, read alike in Leeway's page, `issue get`, `issue read` and `review get`. LWY-491.1 and LWY-491.2 hold the section and the line by a test. The copy is local and never posted.

### Blast radius

| What the touched text enforces or feeds | Owner, or why unaffected |
|---|---|
| `round0-stand-in`, `round0-stand-in-stub`, `round0-typecheck`, `frozen-test-fix` hold sentences of the round-0 texts | both tasks, which edit none of them; "delete the stand-in and re-skip" stays, and speaks of the worktree |
| "the reviewer never edits code, not even to try one", and that it writes no stand-in | LWY-491.2 keeps both sentences and says what the copy is |
| the builder's "`git add` … is the whole of your git write access" | LWY-491.1 adds the exception for the copy; the sentence stays |
| `no-allow-rules`: the forms a printed command may take | LWY-491.1: its commands pass it unedited |
| LWY-493's tests on the log and on the one file written outside the worktree | LWY-491.1 extends that sentence, and its test stays green unedited |
| LWY-494's section `review: text check` | unaffected, because that prompt is never a round 0 |
| `git-guard` | unaffected, because `git init` in the copy and `git apply` are let through today (tried) |
| `round0Cap` and the count of rounds | unaffected: a brief sent back at the gate is no round, as today |
| a comment's limit of 20,000 characters | unaffected, because a longer brief already goes across a reply |
| *Test minutes* | unaffected: it times the lanes, and runs in the copy are none |
| the full run and its log (LWY-493) | unaffected, because it runs in the worktree, on the staged tests |
| `targets/agents/`, generated | each task runs `node scripts/build-targets.mjs` and commits the result |
| migrations | none |

### Completeness

- **Phone frames:** none.
- **Rollout:** nothing to order. Old text on either side means no list, and a review as today.
- **The plan branch** is kept current by `run`, and "blocked by" means merged into it.
