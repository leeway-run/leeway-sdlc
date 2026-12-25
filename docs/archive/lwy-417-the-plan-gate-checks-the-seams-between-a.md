# LWY-417: the plan gate checks the seams between a project's stories

The design doc for LWY-417 of the project "leeway-sdlc 0.3.3" (plan branch `feat/p_afd11b27-leeway-sdlc-0-3-3`, in
`leeway-run/leeway-sdlc`). It adds one review at the plan gate that reads only where the stories of a project meet.
No screen.

It is written under the shared contract, `docs/archive/afd11b27-shared-contract.md`. Every mode name, comment
opening and order below is that file's, cited by name and not varied: "The reviewer's modes" (the `seams` row),
"Comment openings" (`# Seam review: …` and `# Seam findings of …`), "Fixed forms inside those comments" (BLOCKER
and NOTE only; a finding on a story with no coverage report; a story alone at the gate), "The shared contract
file", "The order in the plan step" (item 5) and "Build order of this release". The one place this doc quotes a
contract string in full is the report's first line, because it ships in the plugin.

Abbreviations are the contract's: **PI**, **DR**, **RUN**, **PROCESS**. Line numbers are of the plugin at 0.3.2
(`35a1b16`). LWY-265, LWY-418, LWY-416 and LWY-420 edit PI and DR before this story, so each task finds its place
by the heading or the quoted sentence, not by the number.

## Decisions it rests on

- **LWY-417 c1** (shaped): two tasks of different stories changing one component with no order between them count
  as a seam, and stories of another project that the plans cite are in scope.
- **LWY-417 c3** (interview closed): the two open questions for dev are settled from the code, below under
  "Tradeoffs".
- **LWY-417 e1 and c5** (`# Departure written`). AC-2 now reads: "Each finding is posted on every story it names:
  as a reply to that story's coverage report, or as a comment of its own where it has none." and "A story with an
  open seam finding that blocks does not pass the plan gate. A note holds no story." Section 2 delivers both as
  they read.
- **The shared contract, "Decisions it rests on"**: the seam review is a mode of `sdlc-divergence-reviewer`, not a
  new agent.
- **The shared contract, "The reviewer's modes"**: LWY-265's rules (its two "Gate the reply" checks, the `Story`
  column, `## Verdict per story`, the per-story `## Summary`, the `## Compound rules` precondition) apply to `full`
  and `re-review` only. The seam report therefore has a findings table of its own, with its own `Story` column,
  and its reply is gated by proof of life, `git status` and the read log.

## What exists today

- **One story at a time.** DR walks "the plan, every story in it, every task in every story" (`DR:49-50`), but its
  checks are per criterion and per task (`DR:138-191`). "Ordering gaps" covers "A task that builds on another"
  (`DR:178-180`) and says nothing of another story or of two tasks changing one file.
- **The only producer-to-consumer rule is private.** `PI:607`: "Map every field or capability one task uses to the
  task that builds it." `PI:609` says that mapping "is written nowhere", and `self-check.test.mjs` scans the
  section for any sentence that hands it on.
- **The gate is per story.** `PI:667`: "one story of a plan moves to `ready` while another stays at the plan gate."
  `PI:683`: "one story's loop never holds or moves another story." Nothing holds a story for a fault it shares
  with another.
- **Order is task by task.** `PI:519`: "`dependency add <ref> <blockedBy ref>`", with nothing about tasks of
  different stories. RUN already honours a blocker outside the story (`RUN:1105`).
- **What a wording fix is.** `PI:681`: "a description, a test, a blocking relation between existing tasks or a
  hazard owner", and "A BLOCKER that needs a new task or a decision … stops at the plan gate".
- **A reply by the reviewer is read as its report's continuation.** `DR:32-33`: a re-review reads "your own
  report's continuation (a reply posted `--as <alias>/reviewer`)". The contract posts each story's seam findings as
  exactly such a reply, so the re-review needs to be told the two apart.
- **A session that ended at the gate is not moved on resume.** `PI:63`: "say it waits on the gate, and stop".
- **What reads a story's gate state.** PI step 0: the start-table rows that read "the latest report's verdict"
  (`PI:61-62`) and the count of comments opening `# Plan coverage:` (`PI:67-81`). RUN's preconditions
  (`RUN:1092-1102`): a comment by the reviewer opening `# Plan coverage:`, the comments opening
  `# QUESTION … of c<report>`, and the reply opening `# QUESTIONs applied`.
- **PROCESS** has the gate as three numbered items (`PROCESS:194-212`) and one Records row (`PROCESS:487`).

## The design

### 1. The reviewer's mode `seams` (DR)

**"What you receive, and what you must not"**. The paragraph LWY-416 adds ("A mode other than `full` or `re-review`
has its own inputs, and nothing else"), after the entry LWY-420 adds for `design`, gains:

> `seams`: the project id, the refs of its stories at the plan gate, the shared contract's path or `none`, the doc
> map, and how to read Leeway. No design doc path, no task-size guidance and no earlier report come with it, and no
> list of which value comes from where: that list is what you make.

The paragraph "A re-review reads your own earlier output" (`DR:32-35`) gains one sentence at its end:

> A reply to a coverage report that opens `# Seam findings of` is not your report's continuation, although it is
> posted `--as <alias>/reviewer`: a re-review does not read it, and the seam review checks its findings again.

**A new section `## Mode seams: where the stories meet`**, after LWY-420's `## Mode design: one story's design,
before its tasks`, before `## The process, in order`:

> ## Mode seams: where the stories meet
>
> When your prompt names the mode `seams`, another review traces each story's own plan. You read **only where the
> stories meet**. You do not trace a story's own criteria again: steps 2 to 5 below are not run, and you write no
> coverage table. This mode does not read departures, sweeps, compound rules or task size: none is a finding here.
>
> Every seam review is whole: no previous report is read, no `## Earlier findings` is written, and the mode
> `re-review` does not apply to it.
>
> Read, for every story your prompt names: its body; the latest `# Technical criteria` comment, where the body
> points to one; every task of it in full; and the blocking relations of the tasks and of the stories. Read no
> other comment: not a coverage report, not a design review, not a `# Departures` list, and none of the planner's
> replies. Read the shared contract where your prompt gives a path: its `## Names` table has one row per shared
> name, `Name | Kind | Written by | Read by`. Where a task points to its design doc for the wording of a value,
> read that part of the doc: it is the task as written.
>
> Then follow each ref that a story, a task or the contract cites and that is not among them: a story or task of
> another project of this product, or one of this project that has already left the gate. Read that story and its
> tasks once, log them as `cited`, and do not follow what they cite in turn. A cited ref you cannot read is named
> under "Not examined" and is a NOTE, not a reason to stop. The three checks are run for the tasks of the stories
> your prompt names. A cited story is read only as the other side of a seam.
>
> Three checks:
>
> 1. **Every value a task reads from another story has a writer.** List each field, name, label, option, heading,
>    file or endpoint a task uses that its own story does not build. For each, name the task of another story that
>    writes it, or say that none does. Where the shared contract names the story that writes it, look there first.
>    A value with no writing task is a BLOCKER on the reading story, and on the story the contract names as its
>    writer.
> 2. **Both sides use the same name, label and shape.** Compare the reader's words with the writer's: the
>    identifier, the words a person sees, and the form (a type, the columns, an order, a format). Where the shared
>    contract has a row for the name, the contract's wording is the right one. A difference is a BLOCKER on each
>    story that differs, never a variant. A value two stories share that the contract does not list is a NOTE.
>    With no contract, no such NOTE is written.
> 3. **Two tasks of different stories that change the same file or component are ordered.** Take the files and
>    components each task names under *What to build*. Where tasks of two stories name the same one, a chain of
>    blocking relations must lead from one to the other, through tasks or through their stories. With no chain it is
>    a BLOCKER on both stories.
>
> **Every finding names a story**, in the `Story` column of this report's own findings table. A finding about a seam
> is written once per story it names, each row saying what in that story has to change. A cited story is named like
> any other. The per-story parts of a plan coverage report are not used here: this report has no
> `## Verdict per story` and one `## Summary` for the whole review.
>
> The tags are BLOCKER and NOTE. This mode asks no QUESTION: where a fix needs a decision, say so under "What would
> close it". The verdict is RETURN on any BLOCKER. It is PASS otherwise. The report is the seam review's own
> template ("The report"). It never opens with `# Plan coverage:`.

**A new fenced template** under `## The report`, after the design review's, under the line "In the mode `seams`
the report is this instead". Its first line is the contract's, character for character (the long dash in it is the
contract's and is the only one in this doc).

````markdown
```markdown
# Seam review: PASS | RETURN — <project id>

<proof of life output, verbatim>

## Read log
| Item | Kind | Title, verbatim | Read via | Criteria found | Fingerprint |
|---|---|---|---|---|---|
Kind is story, task, cited story or cited task.
**Shared contract:** <path> and its fingerprint, or none

## Values that cross stories
| Value | Read by | Its story | Written by | Its story | Name, label and shape | In the shared contract | Status |
|---|---|---|---|---|---|---|---|
| | `<task>` | `<story>` | `<task>`, or none | `<story>`, or none | same / differs: <what> | yes / no / no contract | matched / no writer / differs |
Write "none" when no task reads a value of another story.

## Files changed by more than one story
| File or component | Task | Its story | Task | Its story | Ordered by | Status |
|---|---|---|---|---|---|---|
| | `<task>` | `<story>` | `<task>` | `<story>` | the chain of blocking relations, each ref, or none | ordered / not ordered |
Write "none" when no two stories change the same one.

## Findings
| # | Tag | Story | Finding | Location | What would close it |
|---|---|---|---|---|---|
| 1 | BLOCKER / NOTE | `<story>` | | `<id>`, "<heading>" | |

## Not examined
Always: no story's own criteria were traced. Each cited ref that could not be read.

## Summary
The verdict in two or three sentences: which seams hold, and what must change before a named story moves.
```
````

The `**Shared contract:**` line is the one LWY-416 adds under the read log of the coverage report (the shared
contract, "The reviewer's report"), with the fingerprint computed as that story's text says. The seam review prints
it so a reader knows which contract it was read against. It does not check that the contract's own review is in
force: that is the per-story review's "Shared names" bullet (LWY-416).

**The frontmatter description** (`DR:3`) is not edited: LWY-416's wording covers "the other plan reviews
plan-implementation names by mode".

### 2. The planner's side (PI)

**Step 0, item 2** (`PI:28-29`). One sentence after the sentence on the reviewer's reports, which LWY-416 and
LWY-420 edit and this story does not touch: "The seam review and each story's seam findings (step 8, "The seam
review") are posted `--as <alias>/reviewer` too."

**Step 0, item 4**, a new row in the table, directly above the row that begins "| the plan gate, or `ready` with no
step, with the latest report's QUESTIONs answered and not applied" (`PI:61`):

> | the plan gate, in a project with a seam review due or with a `# Seam findings of` comment not posted (step 8, "The seam review") | carry on at step 8, "The seam review": delegate it and post it, or post what a session left out. It moves nothing. Then read this table again |

**Step 8 gains a subsection**, after "Gate the reply" (`PI:646-657`) and before "Post the full report, then stop at
the gate":

> ### The seam review
>
> **One more review, of the seams only, when more than one story of the project is at the plan gate.** A project
> with one story gets none. Neither does a story with no project of its own. It runs after each story's own report
> is posted ("Post the full report", below) and before any story is moved.
>
> **Which review counts.** The latest comment on the Plan record opening `# Seam review:` is the seam review in
> force; an earlier one decides nothing. A seam finding is open while it is a BLOCKER of the seam review in force.
>
> **When one is due.** Read the Plan record's comments opening `# Seam review:` and each story's coverage reports.
> A seam review is due when either holds:
>
> - more than one story of the project is at the plan gate with a coverage report, and one of those reports is
>   newer than the seam review in force, or there is no seam review yet;
> - the seam review in force has a BLOCKER that names a story of the project still at the plan gate, and that story
>   has a coverage report newer than it. This one holds for a story alone at the gate too.
>
> A story held at step 1 has no coverage report and is not waited for. A story that reaches the gate alone, with no
> BLOCKER of the seam review in force naming it, gets no seam review.
>
> **Delegate** to a fresh **sdlc-divergence-reviewer**, with the marker as "Delegate to the divergence reviewer"
> says, and pass: `mode: seams`; the project id; the refs of the project's stories at the plan gate that have a
> coverage report; the shared contract's path, or "none"; the doc map; whether it can read Leeway, and how. If it
> cannot, paste the verbatim description of each of those stories and of every task of each, their blocking
> relations, and the same for each story they cite. **Never your summary**, and here that includes which value you
> think comes from where: what "Trace it yourself first" mapped stays written nowhere. It gets no design doc path,
> no task-size guidance, no sweeps' location, no `# Departures` `cN` and no earlier report. The `## Compound rules`
> precondition of a plan's delegation is not part of this one: no plan is traced.
>
> **Gate the reply** with the first three checks of "Gate the reply" above: the report is the agent's final message
> with the proof of life and a read log; `git status --short` is what it was; the read log holds every story you
> named and every task of each, with the titles as Leeway holds them. The two checks that section has for a plan's
> report, **Every finding names a story** and **Every traced story has a verdict**, are not applied: a seam report
> has no `## Verdict per story`, and its absence is not a truncated report. The seam review has one check of its
> own: every row of its `## Findings` names, in its `Story` column, a story that is in the read log.
>
> **Post it twice, in this order.** First the whole report on the Plan record, `--as <alias>/reviewer`
> (`comment add <record ref> --stdin body`). It opens `# Seam review:`, and its `cN` there is `c<N>` below. A report
> over the 20,000-character comment cap goes across that comment and a reply to it, never cut. Then, on every story
> a finding names, the cited ones too, a reply to that story's latest coverage report
> (`comment add <story> --parent cN --stdin body`, `--as <alias>/reviewer`) with a body opening
> `# Seam findings of <record ref> c<N>`: the finding rows that name the story and the rows of the report's two
> tables that name it, in the report's words. A named story with no coverage report gets it as a top-level comment.
> A session that ended between the two is seen from Leeway: the seam review in force names a story that has no
> comment opening `# Seam findings of <record ref> c<N>`. Post what is missing, from the report on the Plan record,
> before anything else.
>
> **What it holds.** No story of the project is moved to `ready` while a seam review is due. A story named by a
> BLOCKER of the seam review in force is not moved to `ready`, whatever its own verdict: for the steps below it is a
> RETURN, and its seam BLOCKERs are BLOCKERs of its latest coverage report. A story the seam review in force does
> not name with a BLOCKER moves on its own verdict. One story's seam BLOCKER never holds a story it does not name. A
> NOTE holds nothing. A BLOCKER that names a story past the gate, or a story of another project, is a comment on
> that story and holds nothing there.
>
> **Fixing one** is the wording loop's (below), per story: the same test of what a wording fix is, the same reply
> `# BLOCKERs fixed` on the story whose items you changed, one line per seam BLOCKER naming the seam review's `c<N>`
> and its number, and the same limit of 2 automatic rounds. A missing order between two existing tasks is a wording
> fix: a blocking relation between existing tasks. A value no task writes needs a new task or a decision, so its
> story stays at the plan gate with its report, and the next plan asks it as the interview's next round. The seam
> review asks no QUESTION of its own. Only a story whose items changed is reviewed again. Its new report makes a
> seam review due, and that seam review is what closes the BLOCKER for every story it named. A story returned to
> the plan step is fixed as step 0 says, its seam BLOCKERs with its report's own.

**"Post the full report, then stop at the gate"**, a paragraph of its own after "Say in the session, per story, the
report's `cN`, its verdict and what happens to it." (`PI:668-669`) and after LWY-265's paragraph "Each story is
moved on its own verdict". No pinned sentence of the section is edited:

> **In a project with more than one story at the gate, the seam review comes before any move** ("The seam review",
> above). The moves and the loop below read the story's own verdict and the seam review in force together: a story
> a seam BLOCKER names is a RETURN.

**"The QUESTIONs"**, the paragraph "**The move follows `# QUESTIONs applied`, not the answer.**" (`PI:719-725`), one
sentence at its end, after "A story already at `ready` is not moved again.":

> A story that a BLOCKER of the seam review in force names is not moved by this either ("The seam review").

**"Done when"** (`PI:768-771`), one sentence:

> In a project with more than one story at the gate, the seam review is posted on the Plan record, each named
> story has its findings under its coverage report or in a comment of their own, and no story it names with a
> BLOCKER was moved to `ready`.

### 3. PROCESS

- **The cast**, the Divergence reviewer's "Owns" cell (`PROCESS:29`), as LWY-420 leaves it, gains: "and, where a
  project has more than one story at the plan gate, the seam review".
- **"The plan gate"**, a paragraph after the one LWY-420 adds and before "**Why.**" (`PROCESS:214`):

  > **Where a project has more than one story at the plan gate, one more review reads only the seams.** The
  > divergence reviewer, in mode `seams`, gets the refs and reads the stories and their tasks itself, never the
  > planner's account of them. It checks that every value a task reads from another story is written by a task,
  > under the same name, label and shape, and that two tasks of different stories that change the same file are
  > ordered by a blocking relation. It does not trace a story's own criteria again. The whole report is a comment
  > on the Plan record opening `# Seam review:`, and each story's findings are also a reply to that story's latest
  > coverage report, opening `# Seam findings of`, or a comment of their own where the story has no report. A story
  > that a seam BLOCKER names is not moved to `ready` on its own PASS. A NOTE holds no story. A project with one
  > story gets no seam review.

- **"Records"**, a new row after the `design review` row. The plan gate row is not edited:

  > | seam review | the whole report as a comment on the Plan record by `<div>/reviewer`, opening `# Seam review:`, latest wins; each named story's findings as a reply to its latest coverage report by `<div>/reviewer`, or a top-level comment where it has none, opening `# Seam findings of <record ref> c<N>`; no step and no status is set |

### 4. What is not edited

RUN (see "Read paths"), `plugin/HARNESS.md`, `scripts/targets.mjs`, the wording loop's own sentences, "Trace it
yourself first", "Gate the reply" and LWY-265's two bullets there, the tag table, PI's frontmatter description.

### 5. How the earlier stories' rules apply to this review

Four stories are built before this one. Each rule of theirs that could meet the seam review, and what this story
says of it:

| Rule | Applies to the seam review? | Where it is said, and its pin |
|---|---|---|
| LWY-265: its two checks in "Gate the reply" (every finding names a story; a verdict row per traced story) | No (the shared contract, "The reviewer's modes": LWY-265's rules apply to `full` and `re-review` only). The seam reply is gated by proof of life, `git status` and the read log, and a report with no `## Verdict per story` is not truncated | PI's gate of the reply (G14, G15); the template has no such heading (S26) |
| The seam review's own form: each finding names a story | Its own rule, not LWY-265's: the findings table of the seam template has a `Story` column, and the planner checks it, because each finding is posted on the story it names | DR "Mode seams" (S17, S25); PI's gate of the reply (G13) |
| LWY-265: `## Verdict per story` and the per-story `## Summary` | No | DR "Mode seams" (S29); the template (S26, S27) |
| LWY-265: a story is moved on its own verdict | Yes, and a BLOCKER of the seam review in force makes it a RETURN | PI "What it holds" (G20b), the paragraph in "Post the full report" (G22) |
| LWY-265: no `## Compound rules` section, no delegation | No. No plan is traced | PI's delegation (G11); DR (S18) |
| LWY-265: a coverage report is divided by its `Story` column | Its rule is not applied; the seam review's own posting paragraph says which rows go on which story | PI "Post it twice" (G16c) |
| LWY-418: the reviewer is given each story's `# Departures` `cN`, and a missing list is a BLOCKER | No. Departures are a story's own criteria | PI's delegation (G10); DR (S7d, S18) |
| LWY-416: the reviewer is given the shared contract's path or `none` | Yes, as an input | DR "What you receive" (S1), PI's delegation (G9) |
| LWY-416: a plan of more than one story with no contract review in force is a BLOCKER | Not checked here: it is the per-story review's | section 1, the note under the template |
| LWY-420: a design review, its `# Design review:` and `# Design BLOCKERs fixed` comments | Not read | DR (S7d) |
| The wording loop's QUESTION rule ("A QUESTION still open stops the loop") | Unchanged. The seam review asks none; a story's own open QUESTION still stops its loop | S19, G21f; `blocker-loop.test.mjs` unedited |
| The re-review's "only what changed" | Does not apply: a seam review is always whole | S6 |

## Tradeoffs

- **A mode, not an agent** (open question 1). The contract decided it.
- **Stories that reach the gate at different times** (open question 2). The rule is stated as "when one is due",
  read from the comments, so it needs no memory of the session. Stories gated together wait for one seam review.
  A story held in shaping is not waited for: the others go on, as today (`PI:174`). A story that arrives later and
  is then alone at the gate gets no seam review (the shared contract, "Fixed forms": a story alone at the gate).
  Its seams with the earlier stories are read by its own coverage review, as far as its plan cites them.
- **The second "due" condition.** A story held by a seam BLOCKER can end up alone at the gate once the others
  moved. Its BLOCKER is closed only by a seam review, because a re-review does not read the seam reply. So that one
  case gets a seam review with one story at the gate. The contract's line on a story alone at the gate does not
  say this yet: see the planner's report, "Contract rows to add".
- **Seam BLOCKERs ride the story's own wording loop.** No new reply opening, no second round count. A story whose
  items were not changed costs none of its 2 rounds: only changed stories are reviewed again.
- **A seam BLOCKER that needs a decision is not asked at the gate.** The story stays there, as any RETURN that
  needs a decision does, and the interview's next round asks it once a person has moved the story back
  (`PI:230`, the row for a `# Interview closed`: "Where a BLOCKER … opens a decision nobody was asked").
- **It overlaps LWY-416's "Shared names" bullet on purpose.** In the modes `full` and `re-review` that bullet
  already returns a story whose task reads a name of the shared contract that no task writes. The seam review finds
  the same fault, and also the values the contract does not list, a difference between two task texts, and two
  tasks on one file. Where both report it, it is the same BLOCKER on the same story, fixed once.
- **A seam review is always whole.** There is no re-review mode for seams and no `## Earlier findings`: the report
  is short, and a BLOCKER is closed by not being in the next one.
- **Replies only on named stories.** A story with no seam finding gets no reply; whether it is held is read from
  the report on the Plan record, which is the whole one.
- **A cited story is read one step deep.** What a cited story cites is not followed, so the read is bounded.
- **A task's pointer to its design doc is followed, for the wording only.** Tasks of this plugin give a shared
  text "as the design doc quotes it", so the name, label and shape of a value can be in the doc and not in the
  task. The reviewer is given no design doc path; it reads the part a task points to. The contract's `seams` row
  does not list this read yet: see "Contract rows to add".
- **Text pins prove what the skill says, not what a session does.** No live run is owed by a task: an implementer
  never writes to Leeway. The first plan of several stories gated with the released plugin is a person's look,
  after the merge.

## Sequence

1. LWY-417.1: DR's mode `seams`, its inputs, its section, its template and the re-review sentence. Blocked by
   the last task of LWY-420 (the contract's build order), written `'LAST:LWY-420'` in the script.
2. LWY-417.2: PI's subsection, its step 0 row and the sentences around it, PROCESS. Blocked by LWY-417.1.

LWY-422 follows: its first task is blocked by LWY-417.2.

## The pins

Both test files are new. Each pin is a fixed phrase or a pattern on one section, read from the plugin's files only.
`S` pins are LWY-417.1's, in `plugin/test/seam-review-agent.test.mjs` (it reads DR only). `G` pins are LWY-417.2's,
in `plugin/test/seam-review.test.mjs` (it reads PI, PROCESS and, for G28, RUN).

| Pin | File, section | It pins |
|---|---|---|
| S1 | DR "What you receive", the modes paragraph | an entry opening "`seams`:" with "the project id, the refs of its stories at the plan gate, the shared contract's path or `none`, the doc map, and how to read Leeway" |
| S2 | same entry | "No design doc path, no task-size guidance and no earlier report come with it" and "no list of which value comes from where" |
| S3 | DR "What you receive", the re-review paragraph | "A reply to a coverage report that opens `# Seam findings of` is not your report's continuation" with "a re-review does not read it" |
| S4 | DR | the heading `## Mode seams: where the stories meet`, after the heading `## Mode design` and before `## The process, in order` |
| S5 | DR "Mode seams" | "You do not trace a story's own criteria again: steps 2 to 5 below are not run, and you write no coverage table." |
| S6 | same | "Every seam review is whole" with "no previous report is read" and "the mode `re-review` does not apply" |
| S7a-d | same | what is read, one assertion each: "its body; the latest `# Technical criteria` comment"; "every task of it in full"; "the blocking relations of the tasks and of the stories"; "Read no other comment" with "not a `# Departures` list" and "none of the planner's replies" |
| S8 | same | "`Name \| Kind \| Written by \| Read by`" |
| S9 | same | "Where a task points to its design doc for the wording of a value, read that part of the doc" |
| S10a-b | same | "another project of this product, or one of this project that has already left the gate"; "Read that story and its tasks once, log them as `cited`, and do not follow what they cite in turn" |
| S11 | same | "is a NOTE, not a reason to stop" |
| S12 | same | "The three checks are run for the tasks of the stories your prompt names" and "only as the other side of a seam" |
| S13a-b | same, check 1 | "name the task of another story that writes it, or say that none does"; "A value with no writing task is a BLOCKER on the reading story" |
| S14a-b | same, check 2 | "the contract's wording is the right one"; "A difference is a BLOCKER on each story that differs, never a variant" |
| S15a-b | same, check 2 | "A value two stories share that the contract does not list is a NOTE."; "With no contract, no such NOTE is written." |
| S16a-b | same, check 3 | "a chain of blocking relations must lead from one to the other, through tasks or through their stories"; "With no chain it is a BLOCKER on both stories." |
| S17 | same | "**Every finding names a story**, in the `Story` column of this report's own findings table" and "written once per story it names" |
| S29 | same | "this report has no `## Verdict per story` and one `## Summary` for the whole review" |
| S18 | same | "This mode does not read departures, sweeps, compound rules or task size" |
| S19 | same | "The tags are BLOCKER and NOTE. This mode asks no QUESTION" |
| S20a | same | the sentence "The verdict is RETURN on any BLOCKER." |
| S20b | same | the sentence "It is PASS otherwise." |
| S21 | same, and the whole file | "It never opens with `# Plan coverage:`"; `# Plan coverage:` opens exactly one fenced block of DR |
| S22 | DR "The report" | the line "In the mode `seams` the report is this instead"; the next fenced block's first line equals the contract's string, character for character |
| S23 | the seam template | the line `**Shared contract:** <path> and its fingerprint, or none` and "Kind is story, task, cited story or cited task." |
| S24a-b | the seam template | `## Values that cross stories` with its header row and its "none" line; `## Files changed by more than one story` with its header row and its "none" line |
| S25 | the seam template | the `## Findings` header has `Story` after `Tag`, and the row's tag cell is "BLOCKER / NOTE" |
| S26 | the seam template | it has no line `## Coverage`, `## Questions for the human`, `## Earlier findings` or `## Verdict per story` |
| S27 | the seam template | "Always: no story's own criteria were traced."; the `## Summary` line |
| S28 | DR, whole file | the string `# Seam findings of` is in no fenced block |
| G1 | PI step 0, item 2 | "The seam review and each story's seam findings (step 8, "The seam review") are posted `--as <alias>/reviewer` too." |
| G2a-c | PI step 0, the start table | the row's first cell, placed above the row for the QUESTIONs answered and not applied; "It moves nothing"; "Then read this table again" |
| G3 | PI step 8 | the heading `### The seam review`, after `### Gate the reply` and before `### Post the full report` |
| G4a | PI "The seam review" | the sentence "A project with one story gets none." |
| G4b | same | the sentence "Neither does a story with no project of its own." |
| G5 | same | "after each story's own report is posted" and "before any story is moved" |
| G6a-b | same | "The latest comment on the Plan record opening `# Seam review:` is the seam review in force; an earlier one decides nothing"; "A seam finding is open while it is a BLOCKER of the seam review in force" |
| G7a | same, first bullet | "more than one story of the project is at the plan gate with a coverage report" |
| G7b | same, first bullet | "one of those reports is newer than the seam review in force, or there is no seam review yet" |
| G7c | same, second bullet | "the seam review in force has a BLOCKER that names a story of the project still at the plan gate" |
| G7d | same, second bullet | "that story has a coverage report newer than it" and "for a story alone at the gate too" |
| G8a-b | same | "A story held at step 1 has no coverage report and is not waited for."; "A story that reaches the gate alone, with no BLOCKER of the seam review in force naming it, gets no seam review." |
| G9 | same, the delegation | "`mode: seams`", "the project id", "the refs of the project's stories at the plan gate that have a coverage report", "the shared contract's path, or "none"" |
| G10a-b | same | "which value you think comes from where"; "no design doc path, no task-size guidance, no sweeps' location, no `# Departures` `cN` and no earlier report" |
| G11 | same | "The `## Compound rules` precondition of a plan's delegation is not part of this one" |
| G12 | same | the paste: "the verbatim description of each of those stories and of every task of each, their blocking relations, and the same for each story they cite" |
| G13 | same, the gate of the reply | "every row of its `## Findings` names, in its `Story` column, a story that is in the read log" |
| G14 | same | "are not applied" in the sentence that names **Every finding names a story** and **Every traced story has a verdict**; and "a seam report has no `## Verdict per story`, and its absence is not a truncated report" |
| G15 | same | "the read log holds every story you named and every task of each" |
| G16a-c | same, posting | "**Post it twice, in this order.**" with the Plan record first; both calls `--as <alias>/reviewer`; the opening `# Seam findings of <record ref> c<N>` with "the finding rows that name the story" |
| G17 | same | "A named story with no coverage report gets it as a top-level comment." |
| G18 | same | "Post what is missing, from the report on the Plan record, before anything else." |
| G19 | same | "goes across that comment and a reply to it, never cut" |
| G20a | same, "What it holds" | "No story of the project is moved to `ready` while a seam review is due." |
| G20b | same | "is not moved to `ready`, whatever its own verdict" |
| G20c | same | "moves on its own verdict" |
| G20d | same | "One story's seam BLOCKER never holds a story it does not name." |
| G20e | same | "A NOTE holds nothing." |
| G20f | same | "is a comment on that story and holds nothing there" |
| G21a-g | same, "Fixing one" | one assertion each: "the same reply `# BLOCKERs fixed`" with "the same limit of 2 automatic rounds"; "A missing order between two existing tasks is a wording fix"; "A value no task writes needs a new task or a decision"; "The seam review asks no QUESTION of its own."; "Only a story whose items changed is reviewed again."; "that seam review is what closes the BLOCKER for every story it named"; "A story returned to the plan step is fixed as step 0 says" |
| G22 | PI "Post the full report" | "**In a project with more than one story at the gate, the seam review comes before any move**" with "a story a seam BLOCKER names is a RETURN" |
| G23 | PI "The QUESTIONs" | "A story that a BLOCKER of the seam review in force names is not moved by this either" |
| G24 | PI "Done when" | "the seam review is posted on the Plan record" with "or in a comment of their own" and "no story it names with a BLOCKER was moved to `ready`" |
| G25 | PROCESS "The cast" | "where a project has more than one story at the plan gate, the seam review" |
| G26a-f | PROCESS "The plan gate" | one assertion each: "one more review reads only the seams"; "never the planner's account of them"; "It does not trace a story's own criteria again."; "or a comment of their own where the story has no report"; "is not moved to `ready` on its own PASS. A NOTE holds no story."; "A project with one story gets no seam review." |
| G27 | PROCESS "Records" | a row `seam review` naming `# Seam review:`, "latest wins", `# Seam findings of <record ref> c<N>` and "or a top-level comment where it has none" |
| G28 | RUN, whole file | it does not contain "Seam" |
| G29 | PI | the subsection, the new paragraph, the new sentence in "The QUESTIONs" and the new step 0 row hold no `--step` and no `--status` |

**Existing pins a change trips: none, if the texts above are used as written.** The ones a looser edit would trip
are named in "Blast radius", each with its task.

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| The seam review traces a story's own criteria again | LWY-417.1 | S5, S18, S26 | R1 |
| A re-review reads a `# Seam findings of` reply as the previous report's continuation | LWY-417.1 | S3; `re-review.test.mjs` pin 5 still green, unedited | R1 |
| The seam report is counted as a coverage report | LWY-417.1 | S21, S22 | R1 |
| The reviewer follows citations without end | LWY-417.1 | S10b | R1 |
| The reviewer reads the planner's comments as its account of the seams | LWY-417.1 | S7d | R1 |
| A value's wording is in a design doc the reviewer never opens, so check 2 compares nothing | LWY-417.1 | S9 | R1 |
| A finding names no story, so it lands nowhere | LWY-417.1, LWY-417.2 | S17, S25; G13 | R1 |
| A wording difference from the shared contract is taken as a variant | LWY-417.1 | S14a, S14b | R1 |
| A project with no shared contract gets a NOTE for every shared value | LWY-417.1 | S15b | R1 |
| A seam review is run as a re-review and skips an unchanged story | LWY-417.1 | S6 | R1 |
| The planner hands the reviewer its own map of the seams | LWY-417.2 | G10a; `self-check.test.mjs` green, unedited | R1 |
| A project with one story gets a seam review | LWY-417.2 | G4a; G26f | R1 |
| A story moves to `ready` while a seam review is due, or while a seam BLOCKER names it | LWY-417.2 | G20a, G20b, G22, G23 | R1 |
| A seam BLOCKER holds a story it does not name, or a NOTE holds one | LWY-417.2 | G20d, G20e; `blocker-loop.test.mjs` green, unedited ("one story's loop never holds or moves another story") | R1 |
| An old seam review, not the latest, decides | LWY-417.2 | G6a | R1 |
| LWY-265's verdict-row check rejects every seam report as truncated | LWY-417.2 | G14 | R1 |
| LWY-265's `## Compound rules` precondition, or LWY-418's `# Departures` input, is applied to this delegation | LWY-417.2 | G11, G10b | R1 |
| A session ends after the Plan record's comment and before a story's comment, and the finding never reaches the story | LWY-417.2 | G18, G2a | R1 |
| A story alone at the gate keeps a seam BLOCKER for ever | LWY-417.2 | G7c, G7d | R1 |
| A cited story with no coverage report has nowhere to receive its finding | LWY-417.2 | G17 | R1 |
| The new step 0 row, or the new section, adds a move or an unpaired raise | LWY-417.2 | G29; `moves-when-asked.test.mjs` (tally unedited), `skills-wait.test.mjs` and `plan-moves-on-its-own.test.mjs` green with no edit | R1 |
| The reviewer cannot write the reply's heading because it does not know the Plan record's ref | LWY-417.2 | by design the planner writes that heading when it posts: G16c, and S28 (LWY-417.1) | R1 |
| A repo on another agent keeps an old reviewer file that does not know `mode: seams` | the release chore, the issue titled "Release leeway-sdlc 0.3.3: version files, release notes, regenerated targets" (filed by the planner with this plan) | its `RELEASE_NOTES.md` "Upgrading" paragraph says such a repo must run `sync-repo` | R1 |

## Compound rules

| Rule | Where in the code | Condition | The check in which only it fails | Task |
|---|---|---|---|---|
| A seam review is due | PI step 8, "The seam review" (built here), first bullet | more than one story of the project is at the plan gate with a coverage report | G7a (and G4a: one story, none) | LWY-417.2 |
| | | one of those reports is newer than the seam review in force, or there is none | G7b | LWY-417.2 |
| | second bullet | the seam review in force has a BLOCKER naming a story of the project still at the gate | G7c | LWY-417.2 |
| | | that story has a coverage report newer than it | G7d | LWY-417.2 |
| | both | the review read is the latest one on the Plan record | G6a | LWY-417.2 |
| A story may be moved to `ready` | PI step 8, "What it holds" (built here), on top of its own verdict (`PI:671`, `PI:719-725`) | no seam review is due | G20a | LWY-417.2 |
| | | no BLOCKER of the seam review in force names it | G20b, G23 | LWY-417.2 |
| | | (accepted) the review names it only with a NOTE, or not at all | G20c, G20e | LWY-417.2 |
| | | its own verdict lets it move | none: unchanged (`plan-moves-on-its-own.test.mjs`, unedited) | none |
| The seam reply is accepted | PI step 8, "The seam review", the gate of the reply (built here) | the read log holds every named story and task | G15 | LWY-417.2 |
| | | every finding's `Story` is a story in the read log | G13 | LWY-417.2 |
| | | (not conditions here) LWY-265's two checks of a plan's report | G14 | LWY-417.2 |
| A seam finding has reached its story | PI step 8, "Post it twice" (built here) | the story has a comment opening `# Seam findings of <record ref> c<N>` | G18 | LWY-417.2 |
| | | it is a reply to the latest coverage report, or top-level where there is none | G16c, G17 | LWY-417.2 |
| A seam holds | DR, "Mode seams" (built here) | the value has a writing task | S13b | LWY-417.1 |
| | | name, label and shape are the same on both sides | S14b | LWY-417.1 |
| | | two tasks of different stories on one file are joined by a chain of blocking relations | S16b | LWY-417.1 |
| The seam review's verdict | DR, "Mode seams" (built here) | a BLOCKER reads RETURN | S20a | LWY-417.1 |
| | | none reads PASS | S20b | LWY-417.1 |
| | | no QUESTION is asked | S19, S26 | LWY-417.1 |

## Sweeps

### Read paths

Every place that reads what this story writes, or a thing it could disturb, with its criterion and its test.

| Reader | What it reads | Change | Criterion | Test |
|---|---|---|---|---|
| PI step 8, "The seam review": "Which review counts", "When one is due", "What it holds" | the Plan record's comments opening `# Seam review:`; each story's coverage reports | built here | AC-1, AC-2, TC-2 | G6a to G8b, G20a to G20f |
| PI step 8, "Post it twice", the resume sentence | comments opening `# Seam findings of <record ref> c<N>` | built here | AC-2, TC-2 | G16 to G18 |
| PI step 0, the new start-table row | whether a seam review is due or a comment is missing | built here | TC-2 | G2a-c |
| PI step 0, the start-table rows for QUESTIONs (`PI:61-62`) | "the latest report's verdict" of the story's coverage report | no edit to the rows; the move they lead to is held by the sentence added to "The QUESTIONs" | AC-2 | G23; `plan-ends-at-planned.test.mjs` "answered QUESTIONs are applied before the move", unedited |
| PI step 0, the count (`PI:67-81`) | comments opening `# Plan coverage:` in the window, less those with a `# BLOCKERs fixed` reply | no edit: a seam report opens `# Seam review:`, a seam reply is not a report, and a `# BLOCKERs fixed` reply that lists seam BLOCKERs is read only as being there | TC-1, TC-3 | S21, S22; `blocker-loop.test.mjs:130` and `plan-ends-at-planned.test.mjs:146`, unedited |
| PI step 8, "Post the full report" and the wording loop (`PI:671-683`) | the story's verdict; the BLOCKERs to fix | one paragraph added, no sentence edited | AC-2, TC-2, TC-3 | G22, G21a; `blocker-loop.test.mjs`, `report-per-story.test.mjs` unedited |
| PI step 8, "The QUESTIONs", the move (`PI:719-725`) | the verdict PASS WITH DECISIONS and the `# QUESTIONs applied` reply | one sentence added at the end | AC-2 | G23; `moves-when-asked.test.mjs`, `plan-moves-on-its-own.test.mjs` unedited |
| DR "Re-review" (`DR:32-35`, `DR:99-109`) | the previous report and its continuation, a reply by the reviewer | one sentence: a `# Seam findings of` reply is not one | TC-1 | S3; `re-review.test.mjs` unedited |
| RUN, preconditions (`RUN:1092-1102`) | a comment by the reviewer opening `# Plan coverage:`; comments opening `# QUESTION … of c<report>`; the reply opening `# QUESTIONs applied` | no edit: the seam review adds none of the three and changes none. A story a seam BLOCKER holds is still at the plan gate, which RUN refuses | TC-3 | G28; S21; `plan-ends-at-planned.test.mjs` "run reads the plan gate from the step and from the record", unedited |
| PROCESS, "The plan gate" (`PROCESS:194-214`), "The cast", "Records", read by every skill as the contract | what the gate does | section 3 | AC-1 to AC-3 | G25, G26a-f, G27; `plan-ends-at-planned.test.mjs` unedited |
| LWY-422 (the next story) | the `seams` mode asks no QUESTION, so its mark has no place there | none here | the shared contract, "Fixed forms" | S19, S26 |
| A person on a story's page | the story's seam findings | built here | AC-2 | G16c, G17 |

What this story reads, and who writes it:

- The shared contract's path or "none" in a delegation, the file's `## Names` table (`Name | Kind | Written by |
  Read by`), the `**Shared contract:**` line and its fingerprint: LWY-416 (the contract, "The shared contract
  file", "The reviewer's report" and "What the planner is given to the reviewer").
- The word `mode` in a delegation and the modes paragraph of "What you receive": LWY-416. The `design` entry and
  the section this one sits after: LWY-420.
- The title line of a story's coverage comment as "the story's latest coverage report", and the two bullets of
  "Gate the reply" that this review names as not applied: LWY-265.
- A story's latest coverage report and its `cN`: exist (`PI:661-664`).
- The Plan record's ref: exists (`PI:198-199`, `Plan record: <ref>` in the project description).
- `issue.blockedBy` of tasks and stories: exists (`DR:50-51`).

### Blast radius

- `plugin/test/re-review.test.mjs`: pin 5 reads the paragraph this story adds a sentence to. The two phrases it
  needs stay in that paragraph. LWY-417.1 runs it unedited.
- `plugin/test/question-options.test.mjs`, `planning-sweeps.test.mjs`, `planning-sweeps-more.test.mjs`,
  `task-size.test.mjs`, `no-markers.test.mjs`: LWY-417.1 adds a paragraph, a section and a later fenced block, edits
  no pinned sentence and no row of the tag table, and runs them unedited.
- `plugin/test/design-review-agent.test.mjs` (LWY-420.1) and `shared-contract-reviewer.test.mjs` (LWY-416.1) pin
  that `# Plan coverage:` opens exactly one fenced template. The seam template keeps that true; LWY-417.1 runs both.
- `plugin/test/departures-reviewer.test.mjs` (LWY-418.1): reads DR's step 3, step 6 and the first template. None is
  edited; LWY-417.1 runs it.
- `plugin/test/self-check.test.mjs`: scans from "Trace it yourself first" to the delegation heading. The new
  subsection sits after "Gate the reply", outside that range, and LWY-417.2 runs the test unedited.
- `plugin/test/skills-wait.test.mjs`: the site "a QUESTION open on a re-invoke at the plan gate" runs from "with a
  QUESTION of the latest report open" to "| the plan gate | ". The new step 0 row sits above the first QUESTION
  row, outside it, and its text does not contain "| the plan gate | ". No new text uses "raise it / one / the / a".
  LWY-417.2 runs it unedited.
- `plugin/test/moves-when-asked.test.mjs`: the new text writes "moved to `ready`" in words and no `--status ready`
  and no `--step`, so the tally `{plan: 3, ready: 5, build: 0}` holds; no new sentence holds "cannot" or "may not"
  with "move". LWY-417.2 runs it unedited.
- `plugin/test/blocker-loop.test.mjs`: reads "Post the full report". LWY-417.2 adds one paragraph there and edits
  no sentence; the new paragraph holds no "at most". The seam subsection is its own `### ` section, outside what the
  test reads. Runs unedited.
- `plugin/test/plan-moves-on-its-own.test.mjs`: scans step 0's rows for two banned phrases; the new row has
  neither. `plan-ends-at-planned.test.mjs`: needs the row for the QUESTIONs answered and not applied to stay above
  the row whose first cell is exactly "the plan gate"; the new row's first cell is longer and sits above both. It
  also pins PROCESS's item 3 and the Records plan gate row; LWY-417.2 adds a paragraph and a row and edits neither.
- `plugin/test/report-per-story.test.mjs` and `compound-rules.test.mjs` (LWY-265): the first pins "Post the full
  report" and "Gate the reply"; neither is edited. The `## Compound rules` precondition of "Delegate to the
  divergence reviewer" is about a story's plan; the seam delegation is its own paragraph in its own subsection.
  LWY-417.2 runs both unedited.
- `plugin/test/shared-contract.test.mjs`, `design-review.test.mjs`, `departures.test.mjs` (earlier stories of this
  release): step 0 item 2's sentence on the reviewer's reports is theirs. LWY-420's pin on it reads "and a story's
  design review)" with the closing bracket, so nothing is added inside those brackets: this story adds a sentence
  after it. LWY-417.2 runs the three unedited.
- `scripts/build-targets.mjs --check`: both tasks regenerate `targets/agents/` (DR: seven copies; PI and PROCESS:
  one each).
- RUN: unaffected, because a held story stays at the plan gate, and a person may still pass the gate over a
  BLOCKER (`PI:727`).
- Plans already at the gate when 0.3.3 arrives: a project with more than one story at the gate and no seam review
  has one due at the next `plan-implementation` on it ("or there is no seam review yet"). Stories already at
  `ready` are not touched. Owner: LWY-417.2 (G7b).
- A project planned before LWY-416, with no shared contract: the path is "none", check 2 compares the task texts,
  and no NOTE is written for an unlisted value. Owner: LWY-417.1 (S15b).
- Writes to another project: a finding that names a cited story is posted on that story. It is a comment and moves
  nothing. Owner: LWY-417.2 (G20f).
- The 20,000-character comment cap: the report on the Plan record goes across a comment and a reply. Owner:
  LWY-417.2 (G19).
- A repo on another agent, before `sync-repo`: its wired reviewer file does not know `mode: seams`. Owner: the
  release chore (the hazard table's last row).
- No migration, so nothing to time.

### Completeness

- No screen, so no phone frame.
- No migration.
- `run` keeps the plan branch current, merging the integration branch into it before the run starts, and reads
  "blocked by" as merged into the plan branch, not as a person's step.
