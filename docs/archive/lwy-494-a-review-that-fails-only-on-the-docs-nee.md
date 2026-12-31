# LWY-494: A review that fails only on the docs needs no full round

Design for LWY-494, planned 2026-12-31. It changes instructions and a report template; no script is added. It uses the full run and its log
from LWY-493 (`docs/archive/lwy-493-the-reviewer-runs-only-the-tests-a-chang.md`).

## Decisions taken

- LWY-494 e1: the session that runs the work corrects the text. e2: a rule on access or data safety keeps the full way. e3: small remarks are kept
  for later. e4: a correction that is still wrong takes the full way at once.
- The three questions for the developer were settled in the session (LWY-494 c7): a correction counts as a round; the reviewer marks and the session may
  only be stricter; the session runs all tests while the reviewer checks the text.

## 1. What a document is

A file people read to understand the project: its docs, a README, release notes. **Not a document:** code, a comment in the code, a test, a
configuration, and a text a program or an agent works from (a skill, an agent's definition, a prompt, a template that is filled in, `CLAUDE.md`).
Those are what the product does, so a wrong sentence there takes the full way. In doubt, it is not a document.

In the plugin's own repo most Markdown is of that second kind, so the quick way is rare there.

## 2. The reviewer's marks

Every BLOCKER and MAJOR about a document carries one mark, in the *Severity* cell and in its body's heading, after the severity:

- `docs: plain`: the sentence is wrong, and correcting it changes no rule on access or data safety.
- `docs: safety`: the sentence is about who may see or change data, or about keeping data safe. In doubt, this one.

A finding about anything else, a finding that needs a change outside the documents too, and a finding with no mark are not docs findings. The severity rules, PASS and FAIL do not change.
The verdict has one line under *Review depth*: `**Only the docs:** yes | no`. It is `yes` when the verdict is FAIL, every test the review ran is green, and every
BLOCKER and MAJOR is marked `docs: plain`.

## 3. When the quick way is taken

`run`, "Then", on a FAIL, before the step goes back to the implementer. All of these hold:

1. it is a code round, not round 0;
2. the verdict says `Only the docs: yes`;
3. the findings themselves bear it out: each BLOCKER and MAJOR is marked `docs: plain`;
4. no earlier finding is still live that is a BLOCKER or MAJOR and is not marked `docs: plain`;
5. the verdict has no `Escalates:` block, and no decided or continued block waits for a round;
6. no text check has failed on this task before;
7. another code round fits in `roundCap`.

The session may refuse the quick way for any reason, and says which. It never changes a mark to `docs: plain`. When 7 fails, the cap's stop is
raised as today. In every other case the full way runs, unchanged.

## 4. The correction

1. `--step implementing`, as on any FAIL, with the round's start stamped.
2. **The session corrects the documents** the findings name, and any other document that repeats the same wrong statement. Nothing else. Each corrected
   statement about what the code does is run first. It may correct a MINOR about a document too, never one about access or data safety; the other MINORs
   are kept as with a PASS. The failed verdict's *Proposed follow-ups* go through "What a deferred finding becomes" now, as with a PASS: a security one is filed at once and is
   the hard stop it is today, debt is asked, a nit is filed. The text check does not look at code, so nothing would raise them again.
3. **The gate:** every staged path is a document (section 1), and nothing is unstaged. Anything else is taken out, or the full way runs.
4. Commit and push, as a round. Then, at the same time: the full run (LWY-493's set and form, with its log and its check), and the text check (section 5). Where
   `HARNESS.md` says `governed-marker: required`, one after the other: the full run and its records first, then the text check, because with the marker on the session's own
   runs and writes count as the reviewer's. The reviewer runs code outside the worktree or read-only, so it leaves nothing there for the full run to trip on.
5. When the full run has ended: the iteration, as `<alias>/agent`, with its lane line, `--addresses` the corrected findings and `--note "text
   correction: <paths>"`; then a comment as `<alias>/agent` that opens `# Text correction — <ref> · round <N>`: that the quick way was taken, per finding its
   `cN`, the old and the new sentence, and how it was settled; the full run's result; and which small remarks are kept. It takes the place of
   the brief. The status goes `in_review`.

It is a round: it is an iteration, so the count under "Counting rounds" holds it with no change there.

## 5. The text check

A fresh `sdlc-reviewer`, whose prompt says `review: text check`. It is not a fourth depth of the process: `run` alone sets it, and only here.

- **It receives** the findings with their `cN`, the sha and the round's diff, the doc map, the verdict template, and that the session wrote the text and there is no brief. Not the session's view of why it is right.
- **It reads** the corrected sentences and the code they speak of. Where one says what the code does, it runs it. It looks for the same wrong statement elsewhere in the documents.
- **It does not** run the lanes, break tests or apply the personas; it names these under *Not examined*.
- **It replaces, for this review only,** the rules that would contradict it: stop without a brief, run the tests first, and run all without a *Full run* line.
- **It checks** that the diff holds documents only. Anything else is a BLOCKER.
- **Its verdict** has the usual opening and ledger, so it is recorded as any other. A serious bug it meets in the code is a finding, and fails it.

**What follows.** The verdict is posted once the iteration is recorded.

| The text check | The full run | So |
|---|---|---|
| PASS | `checked` | as after a PASS: small remarks filed, "Land the task" |
| PASS | not checked | the full run is made again, once, on the same commit; not checked again: the full way |
| FAIL | either | the full way at once: a new builder, then a full review. This task takes no quick way again |
| PASS | a failure outside *Known-red* | the full way, with the failing test in the builder's prompt |

**The full way after a correction is counted like any round:** with no code round left, the cap's stop is raised first.

**Cut off on the way.** The commit's subject starts `Text correction:`. A session that finds that commit and no `# Text correction` comment makes the full run again and
records from there; with the comment and no verdict, it goes on at the text check.

## Sequencing

1. LWY-494.1 the reviewer's marks and its text check. On its own it adds two words to a finding and a line to the verdict.
2. LWY-494.2 the run and the contract, after LWY-494.1.

After LWY-493, which edits the same texts and gives the full run's log.

## Tradeoffs

- **A correction spends a round.** Not counting it would let a task pass its cap. A task near its cap reaches it sooner.
- **An overcautious mark costs a full round,** which is what happens today anyway.
- **The session writes text it does not approve.** The check by a fresh reviewer is what makes that sound, so the check has no exception.

## Hazard register

The rule for the quick way has seven conditions. Each has a row, and its check changes only that one.

| Hazard | Owning task | Check | Rung |
|---|---|---|---|
| a rule on access is taken for a plain correction | LWY-494.1 | the text: in doubt `docs: safety`; the live run on a sentence about whose rows a query returns | R1, R3 |
| a skill or an agent's text is taken for a document | LWY-494.1 | the text names both | R1 |
| the reviewer says `Only the docs: yes` beside a serious code finding | LWY-494.1, LWY-494.2 | the line's rule; condition 3, held on its own | R1 |
| the quick way in round 0 (1) | LWY-494.2 | the text | R1 |
| the verdict has no line, from an older reviewer (2) | LWY-494.2 | the text: no line is `no` | R1 |
| a serious finding of an earlier round is forgotten (4) | LWY-494.2 | the text | R1 |
| a question to a person is passed over (5) | LWY-494.2 | the text | R1 |
| a second quick try after a failed check (6) | LWY-494.2 | the text, and the table's FAIL row | R1 |
| the cap is passed (7) | LWY-494.2 | the text; the count one-liner is unchanged | R1 |
| the session changes a mark to `docs: plain` | LWY-494.2 | the text: only stricter | R1 |
| the session changes code under the quick way | LWY-494.1, LWY-494.2 | the gate on staged paths; the text check's BLOCKER | R1 |
| the session approves its own text | LWY-494.2 | the text: no landing without the check's PASS | R1 |
| a test that reads the documents breaks unseen | LWY-494.2 | the table's row on a failure | R1 |
| the task lands on a full run nobody could check | LWY-494.2 | the table's row `not checked` | R1 |
| what the failed review listed beside its findings is lost, a security remark among it | LWY-494.2 | the text: "What a deferred finding becomes", before the correction | R1 |
| the session writes while the reviewer's marker is on | LWY-494.2 | the text: one after the other where it is required | R1 |
| the reviewer's own runs leave files, and the full run's log is spoiled | LWY-494.1, LWY-494.2 | the text: it runs outside the worktree or read-only; the `not checked` row | R1 |
| the text check stops for want of a brief, or runs every test | LWY-494.1 | the section names what it replaces; the live run | R1, R3 |
| the text check is recorded so that it reads as a full review | LWY-494.1, LWY-494.2 | *Review depth* says `text check`, and *Not examined* names what it left out | R1 |
| a repo on another agent keeps an old reviewer, which marks nothing | LWY-439 | it always takes the full way. The notes name `sync-repo` | R1 |

## Sweeps

### Read paths

No rule on who may read is added. What a person reads back (AC-4) is on the task: the iteration's note, the `# Text correction` comment and the
verdict, in Leeway's page, `issue get`, `issue read` and `review get` alike, since they are ordinary records. LWY-494.2's test holds the comment's opening and content.

### Blast radius

| What the touched text enforces or feeds | Owner, or why unaffected |
|---|---|
| `roundCap` and the count of rounds | unaffected in its text, because a correction is an iteration; LWY-494.2 holds it |
| tests that hold sentences of `run`, `PROCESS.md`, the reviewer and `VERDICT.md` | both tasks, which edit none of them: text is added outside the spans they compare |
| the cast: the orchestrator "writes feature code inline" never | LWY-494.2 adds the one thing it may write, and that sentence stays |
| "One iteration and one brief per round" and `PROCESS.md`'s records of a round | LWY-494.2 says what takes the brief's place |
| "Resuming a task" | LWY-494.2: section 5, "Cut off on the way" |
| spend | LWY-494.2: `--minutes` as any round, no `--tokens` on the iteration, since the session's own are on the orchestration record |
| the depth in the process (`light`, `standard`, `adversarial`) and `process update` | unaffected, because `text check` is never in the process |
| the seven steps and depth table of the reviewer | LWY-494.1 leaves them; the text check is a section of its own |
| `targets/agents/`, generated | each task runs `node scripts/build-targets.mjs` and commits the result |
| migrations | none |

### Completeness

- **Phone frames:** none.
- **Rollout:** nothing to order. Without marks everything takes the full way.
- **The plan branch** is kept current by `run`, and "blocked by" means merged into it.
