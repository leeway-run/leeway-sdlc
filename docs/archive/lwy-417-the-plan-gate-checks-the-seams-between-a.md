# LWY-417: the plan gate checks the seams between a project's stories

The design doc for LWY-417 of the project "leeway-sdlc 0.3.3" (plan branch `feat/p_afd11b27-leeway-sdlc-0-3-3`, in
`leeway-run/leeway-sdlc`). It adds one review at the plan gate that reads only where the stories of a project meet.
No screen.

**This is the plan as revised after the plan-gate review LWY-417 c9**, which returned it with seven BLOCKERs and two
NOTEs. What changed: mode `seams` turns off the whole of "The process, in order" (finding 1); an unlisted shared
value takes the tag DR's step 6 already gives it (2); a story a seam BLOCKER returned can be re-planned (3); a
story the review releases is moved (4); a story of another project gets the finding as a comment and is not held,
on the answer to LWY-417 e2 and AC-2 as reworded (5); the gate of the reply has a pin per check (6); the paste
holds titles and criteria (7); the mode names the fingerprint command (8); the cast's words are joined by a
semicolon (9). Section 2 ends with "How a seam BLOCKER is closed" and "Where it stands on resume".

**Revised a third time after the third plan-gate review (one BLOCKER, three NOTEs):** every findings row of a seam names the other story by its ref, the paste covers the stories listed beside the named ones, the read-log check says "every story at the plan gate you named", and two stale wordings are corrected.

**Revised again after the second plan-gate review (two BLOCKERs).** A finding is filed only on a story the
reviewer read, and names an unread story in its text (finding 1). "In force" is taken per story, and a seam
BLOCKER stays open until a later review reads its story as a `story`, so a review that did not read a story
cannot drop its BLOCKER (finding 2). A trace of a seam BLOCKER's whole life added two things: the review that
closes a BLOCKER is given the other story the BLOCKER names, and a story moved back to the plan step is said
outright not to be read ("The life of a seam BLOCKER", at the end of section 2).

It is written under the shared contract, `docs/archive/afd11b27-shared-contract.md`. Every mode name, comment
opening and order below is that file's, cited by name and not varied: "The reviewer's modes" (the `seams` row),
"Comment openings" (`# Seam review: …` and `# Seam findings of …`), "Fixed forms inside those comments" (BLOCKER
and NOTE only; a finding on a story with no coverage report; a story alone at the gate), "The shared contract
file" (which stories count), "The order in the plan step" (item 5) and "Build order of this release". The one place this doc quotes a
contract string in full is the report's first line, because it ships in the plugin.

**Three rows of the contract gain a sentence for this revision** (who reads the two openings; the status `not in
the contract`; where step 0's new paragraph sits), with a line under its `## Changes`. They are made in that file
first, as its rule asks. The second review's fixes change five more places of it (the `seams` row, "The seam
review in force", "The seam report", "Which stories the seam review counts" and "A story alone at the gate"), made
there first too.

**A project with no Plan record** (LWY-440, built after this story): wherever this doc says "the Plan record" as
the place a comment is posted or read, such a project has its plan there, as the contract's bullet under "The
reviewer's modes" maps it. No sentence of this story is written for that case, and LWY-440 edits none of them.

Abbreviations are the contract's: **PI**, **DR**, **RUN**, **PROCESS**. Line numbers are of the plugin at 0.3.2
(`35a1b16`). LWY-265, LWY-418, LWY-416 and LWY-420 edit PI and DR before this story, so each task finds its place
by the heading or the quoted sentence, not by the number. Text of those four stories is quoted here as built: from
the plan branch for LWY-265, LWY-418 and LWY-416, and from `feat/lwy-420.2-hold-a-story-s-tasks-until-its-design-ha`
for LWY-420.

## Decisions it rests on

- **LWY-417 c1** (shaped): two tasks of different stories changing one component with no order between them count
  as a seam, and stories of another project that the plans cite are in scope.
- **LWY-417 c3** (interview closed): the two open questions for dev are settled from the code, below under
  "Tradeoffs".
- **LWY-417 e1 and c5** (`# Departure written`). AC-2 now reads: "Each finding is posted on every story it names:
  as a reply to that story's coverage report, or as a comment of its own where it has none." and "A story with an
  open seam finding that blocks does not pass the plan gate. A note holds no story." Section 2 delivers both as
  they read.
- **LWY-417 e2 and c11** (`# Departure written`): a story of another project gets a blocking finding as a comment
  and is not held; only a story of the reviewed project is.
- **LWY-417 c9**, the plan-gate review that returned the first plan, and **LWY-417 c6, c7 and c8**, three findings
  the builders of LWY-416.1 and LWY-420.2 left on the story. This revision answers each (the paragraph at the top).
- **The shared contract, "Decisions it rests on"**: the seam review is a mode of `sdlc-divergence-reviewer`, not a
  new agent.
- **The shared contract, "The reviewer's modes"**: LWY-265's rules (its two "Gate the reply" checks, the `Story`
  column, `## Verdict per story`, the per-story `## Summary`, the `## Compound rules` precondition) apply to `full`
  and `re-review` only. The seam report therefore has a findings table of its own, with its own `Story` column,
  and its reply is gated by proof of life, `git status` and the read log.
- **LWY-416 e1**, as the shared contract words it ("Which stories count"): a `cancelled` issue and the Plan record
  are not stories of a plan. Section 2 counts the stories at the plan gate the same way.
- **LWY-418 e3**: PI step 8 opens with the paragraph "No story moves with a departure not settled." (the shared
  contract, "Fixed forms"). This story places nothing at the head of step 8. It adds one condition to a move and
  removes none (section 5).
- **LWY-424 e2**: one combined scratch run before LWY-421.2 merges is the live proof of this story, of LWY-422
  and of LWY-421. The orchestrator makes it, not an implementer, and records it on LWY-421.2 in a comment opening
  `# Live proof`. This story's tasks do not wait for it ("Tradeoffs", "Sequence").
- **LWY-420 e2 and e3**, read and not built on: a design out of rounds is a story at the plan step, so the seam
  review never counts or reads it; LWY-420.2 merges after its live proof, and LWY-417.1 is blocked by it
  ("Sequence").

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
- **A session that ended at the gate is not moved on resume.** `PI:63`: "say it waits on the gate, and stop", "it
  was returned, or its session ended before step 8 moved it", and "move it only if the person asks".
- **A story whose latest report passed is never fixed on a re-plan.** PI step 0, the count paragraph: "A coverage
  report whose title line gives a verdict other than RETURN is not counted", and "Where the window holds reports
  and none is counted, do not plan it afresh: read the latest report and the comments since it, and gate it again
  (step 8)." Only the case "One or two" says "fix what its BLOCKERs name". So a story held by a seam BLOCKER
  alone, moved back to the plan step, would be gated again unchanged.
- **How the other modes turn the process off.** DR, "Mode contract": "nothing of "The process, in order"
  applies". DR, "Mode design": "What you read here replaces the reading in step 1 and the walk down the plan under
  "What you receive". Steps 3 to 6 below are not run".
- **Two rules of DR that a seam review would meet.** Step 6, "Shared names": "A name two stories' tasks both use
  that is not a row is a BLOCKER on each of the two, unless the code already has it and no story of the plan
  changes it: check the code." And "Findings": "Every finding names exactly one story of the plan, in the `Story`
  column: a story you traced."
- **DR has two fingerprint commands.** The one under "Proof of life" hashes a string passed as `$1`. The one under
  "Mode contract" hashes a file's bytes. Step 6 says which one a contract takes: "The file's fingerprint is what
  the command under "Mode contract" prints for it."
- **What is pasted for a reviewer that cannot read Leeway.** PI, "Delegate": "the verbatim description of every
  project, story and task, and the latest `# Technical criteria` comment of every story whose body points to
  one". LWY-420's design review pastes "the story's title and body".
- **LWY-420's frozen pin on the cast.** `design-review.test.mjs`, T30: after "the design review of its design
  doc" the "Owns" cell may end, or go on with "; and, where ", and nothing else.
- **What reads a story's gate state.** PI step 0: the start-table rows that read "the latest report's verdict"
  (`PI:61-62`) and the count of comments opening `# Plan coverage:` (`PI:67-81`). RUN's preconditions
  (`RUN:1092-1102`): a comment by the reviewer opening `# Plan coverage:`, the comments opening
  `# QUESTION … of c<report>`, and the reply opening `# QUESTIONs applied`.
- **PROCESS** has the gate as three numbered items (`PROCESS:194-212`) and one Records row (`PROCESS:487`).
- **What the four stories before this one leave in these places** (their design docs; the shared contract):
  - LWY-265: a report is posted as one comment per story, every comment before any move; "Gate the reply" has the
    bullets **Every finding names a story** and **Every traced story has a verdict**; "Post the full report" has
    the paragraph "**Each story is moved on its own verdict.**"; the delegation has a precondition paragraph.
  - LWY-418: step 8 opens with "**No story moves with a departure not settled.**"; the delegation's precondition
    paragraph has two more sentences ("Nor is a story delegated with no `# Departures` comment on it", "Nor is one
    delegated with a line in force that is not settled"); "Post the full report" has the paragraph "**A departure
    is never a wording fix.**"; step 0, item 2 has a sentence after "Reads carry no `--as`."
  - LWY-416: step 0, item 2 reads "The reviewer's reports (the gate's coverage report, and the shared contract's
    review) are the only writes made `--as <alias>/reviewer`.", pinned as three phrases so that a later story can
    add a report to its brackets (its pin S26); DR's "What you receive" ends with the paragraph on the other modes;
    DR's step 6 has the "Shared names" bullet.
  - LWY-420: the brackets of that sentence end "and a story's design review)" (its pin T1); DR has `## Mode
    design: one story's design, before its tasks` and a third fenced template.

## The design

### 1. The reviewer's mode `seams` (DR)

Changed while LWY-417.1 was built: the paste of a reviewer that cannot read Leeway holds each story's step and
status and each task's status, in the entry below and in section 2's delegation, since a story before the plan gate or
`cancelled` is not read, a `cancelled` story or task reads, writes and changes nothing, and a title and a description do not say which one
is (AC-1, pins S1d and G12f).

Changed while LWY-417.1 was built: check 2 says a value that one story of this project shares with stories of
another project alone needs no contract row, since the contract's rows name this project's stories only (LWY-416 e2 and
the mode `contract`'s third check), so the BLOCKER could not be closed. Its two sides are still compared (TC-1, AC-1,
pin S15d).

Changed while LWY-417.1 was built: before the three checks, the section says a `cancelled` story or task reads, writes
and changes nothing, in any project. It will not be built, so it is neither side of a seam and changes no file, and the
rule on what is not read covers this project's stories only (AC-1, pin S12c).

Changed while LWY-417.1 was built: the sentence on a cited story names its `# Technical criteria` comment, so that a
reviewer that reads Leeway reads it, as the paste holds it (AC-1, pin S10b).

Changed while LWY-417.1 was built: a blank line keeps the template's `**Shared contract:**` line out of the read
log's table, as in the coverage report's (TC-1, pin S23c).

**"What you receive, and what you must not"**. The paragraph LWY-416 adds ("A mode other than `full` or `re-review`
has its own inputs, and nothing else"), after the entry LWY-420 adds for `design`, gains:

> `seams`: the project id, the refs of its stories at the plan gate, the shared contract's path or `none`, the doc
> map, and how to read Leeway. Where you cannot read Leeway, you are pasted each story's and each task's title and
> verbatim description, the latest `# Technical criteria` comment of each story whose body points to one, and the blocking relations, for the stories they cite too, and for the stories listed beside them, and each story's step and status and each task's status. No design doc path, no task-size guidance and no earlier
> report come with it, and no list of which value comes from where: that list is what you make. Your prompt may list stories to read beside them: each is read as a cited story is.

The paragraph "A re-review reads your own earlier output" (`DR:32-35`) gains one sentence at its end:

> A reply to a coverage report that opens `# Seam findings of` is not your report's continuation, although it is
> posted `--as <alias>/reviewer`: a re-review does not read it, and the seam review checks its findings again.

**A new section `## Mode seams: where the stories meet`**, after LWY-420's `## Mode design: one story's design,
before its tasks`, before `## The process, in order`:

> ## Mode seams: where the stories meet
>
> When your prompt names the mode `seams`, another review traces each story's own plan. You read **only where the
> stories meet**. You do not trace a story's own criteria again: nothing of "The process, in order" applies, and
> you write no coverage table. This mode does not read departures, sweeps, compound rules or task size: none is a
> finding here.
>
> Every seam review is whole: no previous report is read, no `## Earlier findings` is written, and the mode
> `re-review` does not apply to it.
>
> Read, for every story your prompt names: its body; the latest `# Technical criteria` comment, where the body
> points to one; every task of it in full; and the blocking relations of the tasks and of the stories. Read no
> other comment: not a coverage report, not a design review, not a `# Departures` list, and none of the planner's
> replies. Read the shared contract where your prompt gives a path: its `## Names` table has one row per shared
> name, `Name | Kind | Written by | Read by`. The file's fingerprint is what the command under "Mode contract"
> prints for it. Where a task points to its design doc for the wording of a value, read that part of the doc: it
> is the task as written.
>
> Then follow each ref that a story, a task or the contract cites, or that your prompt lists to read beside them, and that is not among them: a story or task of
> another project of this product, or one of this project that has already left the gate. Read that story, its `# Technical criteria` comment where the body points to one, and its
> tasks once, log them as `cited`, and do not follow what they cite in turn. A story of this project at a step before the plan gate, one moved back there included, or a `cancelled` one, is not read, even where it is cited or listed: its plan is not finished, so a value read from it
> has no writing task yet, and check 1 says so. A cited ref you cannot read is named under "Not examined" and is a
> NOTE, not a reason to stop. The three checks are run for the tasks of the stories your prompt names. A cited
> story is read only as the other side of a seam. A `cancelled` story or task reads, writes and changes nothing, in any project. What you read here replaces the reading in step 1 and the walk
> down the plan under "What you receive".
>
> Three checks:
>
> 1. **Every value a task reads from another story has a writer.** List each field, name, label, option, heading,
>    file or endpoint a task uses that its own story does not build. List too each value a task of a cited story
>    reads from a story your prompt names: a seam is read from both sides. A value the code already has, that no
>    story you read changes, is not one: check the code. For each, name the task of another story that writes it, or
>    say that none does. Where the shared contract names the story that writes it, look there first. A value with no writing task is a BLOCKER on the reading story, and on the story the contract names as its writer, as "Every finding names a story" below allows.
> 2. **Both sides use the same name, label and shape.** Compare the reader's words with the writer's: the
>    identifier, the words a person sees, and the form (a type, the columns, an order, a format). Where the shared
>    contract has a row for the name, the contract's wording is the right one. A difference is a BLOCKER on each
>    story that differs, never a variant. A value two stories' tasks both use that the contract has no row for is
>    a BLOCKER on each of the two, unless the code already has it and no story of the plan changes it: check the
>    code. That is the tag the review of each story's own plan gives the same value. The contract's `Written by` and
>    `Read by` name this project's stories only, so a value that one story of this project shares with stories of
>    another project alone needs no row. Its two sides are still compared, and a difference is a BLOCKER. With no contract, an unlisted
>    value is not a finding here: the review of each story's own plan reports the missing contract.
> 3. **Two tasks of different stories that change the same file or component are ordered.** Take the files and
>    components each task names under *What to build*. Where tasks of two stories name the same one, a chain of
>    blocking relations must lead from one to the other, through tasks or through their stories. With no chain it is
>    a BLOCKER on both stories.
>
> **Every finding names a story**, in the `Story` column of this report's own findings table: a story in your read log, a cited one included, and never one you did not read. Where a finding belongs to a story you did not read, such as the writer the contract names that is not at the gate yet, file it on the story you read that meets it and name the other in its text. The rule under "Findings" that a finding names a story of the plan you traced is the
> coverage report's and is not used here. A finding about a seam is written once per story it names, each row saying what in that story has to change. Each row names the other story of its seam by its ref, and the task where there is one; where a value has no writer and the contract names none, the row says there is no other story. The per-story parts of a plan coverage report are not used here: this
> report has no `## Verdict per story` and one `## Summary` for the whole review.
>
> The tags are BLOCKER and NOTE. This mode asks no QUESTION: where a fix needs a decision, say so under "What would
> close it". The verdict is RETURN on any BLOCKER. It is PASS otherwise. The report is the seam review's own
> template ("The report"). It never opens with `# Plan coverage:`.

**Why "nothing of 'The process, in order' applies".** The mode `contract` says the same of itself, and the mode
`design` turns off steps 3 to 6 and replaces step 1's reading. Turning off only steps 2 to 5 here would leave two
steps running. Step 1 reads the design doc and the `# Shared contract review:` comments, which this mode is not
given and must not read. Step 6 traces a story's own criteria (untestable criteria, missing negative cases, hidden
scope, parity, sweeps, departures, "Shared names"), which AC-3 forbids. Two things of step 6 are seams, and the
mode has them in its own words: an order between tasks of different stories is check 3, and a shared name the
contract lacks is check 2.

**Why an unlisted shared value is a BLOCKER here.** DR's step 6, "Shared names" (LWY-416, built), already says "A
name two stories' tasks both use that is not a row is a BLOCKER on each of the two, unless the code already has it
and no story of the plan changes it: check the code." Both reviews run at the same gate on the same value, so
check 2 gives it the same tag and the same exception (LWY-417 c6). The first draft of this doc made it a NOTE.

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
| | `<task>` | `<story>` | `<task>`, or none | `<story>`, or none | same / differs: <what> | yes / no / no contract | matched / no writer / differs / not in the contract |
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
contract, "The reviewer's report"). DR holds two fingerprint commands: the one under "Proof of life" hashes a
string, and the one under "Mode contract" hashes a file's bytes, which is what the contract's fingerprint is. So
the mode's section names the second, in the sentence LWY-416.1 wrote for step 6 (LWY-417 c7). The seam review
prints the line so a reader knows which contract it was read against. It does not check that the contract's own
review is in force: that is the per-story review's "Shared names" bullet (LWY-416).

**Why check 1 lists a seam from both sides.** A story held by a seam BLOCKER can be alone at the gate when the
next seam review runs, and it can be the writer of the value: the reader has moved on and is only cited. Listing
only what the named story reads would find nothing, and the BLOCKER would be gone without having been read. With
the second sentence of check 1 the cited reader's value is listed too. The reader is reached through the shared
contract, whose row names it under `Read by`.

**The frontmatter description** (`DR:3`) is not edited: LWY-416's wording covers "the other plan reviews
plan-implementation names by mode".

### 2. The planner's side (PI)

Changed while LWY-417.2 was built: the sentence on a session that ended between the two posts says "a finding of the
latest seam review names a story". A review also names every story in its read log, so without "a finding of" a review
with no finding would leave step 0's new row firing for ever (AC-2: each finding is posted, and only a finding, pin G18).
That sentence and the one before it, on the second post, also say "in its `Story` column": the report's two tables and
the delegation give a story by ref too, and a ref alone gets no comment (TC-1; pins G16c, G18a).

Changed while LWY-417.2 was built: "What it holds" says which story a BLOCKER names, for what is held: the delegation
still reads the other story a row "names" by ref, as TC-2 needs. Every findings row gives the other
story by its ref (S17d), so without the sentence each BLOCKER would name both, and "never holds a story it does not
name" would hold nothing back (TC-1: a finding names a story in the `Story` column; AC-2; pin G20h).

Changed while LWY-417.2 was built: "Fixing one" says a story of this project that is past the plan gate is not changed
from here either, as "How a seam BLOCKER is closed", way 3, and step 0's row for such a step ("Write nothing") already
have it. The subsection named only a story of another project (pin G21i). A blocking relation, which a wording fix may
add, has a direction there: only the held story's task waits, so that no task already released is made to wait on one
that is not built (pin G21j). And the session says which story needs the change and how the held one comes back, way 3
and step 0's paragraph (pin G21k).

Changed while LWY-417.2 was built: "Done when" says "no story it holds", not "no story it names with a BLOCKER". A
BLOCKER also names stories past the gate and stories of another project, which are at `ready` and are not held, so the
old words could never be met (AC-2, pin G24).

Changed while LWY-417.2 was built: the gate of the reply says where a second failure of the seam review's own check
goes. The "Truncated report" row it follows has no bound, and the task's *Bounds* has a second failure go to the
person, so it takes the second failure of the "Hallucination" row (pin G13b3).

Changed while LWY-417.2 was built: step 0's row ends "read this table again, without this row". A seam gate that failed
twice leaves the review due, so the row would match again in the same session and spawn the reviewer without limit,
where *Bounds* has a second failure go to the person (pin G2c). "Fixing one" says "In the wording loop, only a story
whose items changed is reviewed again", since a held story a person moved back is gated again with nothing changed
(TC-2, pin G21e).

**Step 0, item 2** (`PI:28-29`). LWY-416 and LWY-420 leave the sentence as "The reviewer's reports (the gate's
coverage report, the shared contract's review, and a story's design review) are the only writes made
`--as <alias>/reviewer`." This story adds one report inside its brackets, before "and a story's design review", so
that "the only writes" stays true. The sentence then reads:

> The reviewer's reports (the gate's coverage report, the shared contract's review, the seam review with each
> story's seam findings, and a story's design review) are the only writes made `--as <alias>/reviewer`.

LWY-416's pin S26 reads three phrases of it and LWY-420's pin T1 reads "and a story's design review)": all four
stay as they are. Nothing else of item 2 is edited (LWY-418's sentence after "Reads carry no `--as`." included).

**Step 0, item 4**, a new row in the table, directly above the row that begins "| the plan gate, or `ready` with no
step, with the latest report's QUESTIONs answered and not applied" (`PI:61`). The shared contract fixes the order
("Step 0's rows, in order"): LWY-422.3 later puts two rows at the head of the table, and LWY-422.2 puts one
between this row and the "answered and not applied" row.

> | the plan gate, in a project with a seam review due or with a `# Seam findings of` comment not posted (step 8, "The seam review") | carry on at step 8, "The seam review": post what a session left out, delegate and post what is due, and let the stories it releases go on as that section says. This row writes no move of its own. Where the story is then at `ready`, say so and stop; otherwise read this table again, without this row |

**Step 0, item 4**, one paragraph of its own at the end of the item, after the count paragraph's last sentence
("Three or more: do not re-plan; step 8, "Three RETURNs"."). No sentence of the count paragraph is edited.
LWY-420's and LWY-421's sentences sit before the count paragraph (the contract, the same bullet), so this one
meets neither:

> **A seam BLOCKER returns its story too.** Where the window holds a coverage report and an open seam BLOCKER names the story (step 8, "The seam review"), the story was returned from the gate, whatever the
> title line of its latest coverage report says. With none counted, or with one or two, handle it as the case "One
> or two": read the latest report, the comment on the story opening `# Seam findings of` and the comments since,
> fix what the seam BLOCKERs name together with the report's own, and gate it again (step 8). A seam BLOCKER that
> a `# BLOCKERs fixed` reply to the latest report already lists is not fixed twice. Where what a seam BLOCKER
> names was changed in the other story of the seam, a story of another project included, nothing is changed here:
> gating the story again gives it a newer report, and the seam review that report makes due reads the other story
> as it now stands. One whose fix needs a decision nobody was asked goes out first as the interview's next round
> ("Where it stands, from Leeway alone"). Step 3 reads such a story as one that came back from the plan gate
> ("The design review"). The count itself is not changed: a seam BLOCKER adds no report to it, and with three or
> more counted, "Three RETURNs" comes first.

**Step 8 gains a subsection**, after "Gate the reply" (`PI:646-657`) and before "Post the full report, then stop at
the gate":

> ### The seam review
>
> **One more review, of the seams only, when more than one story of the project is at the plan gate.** A project
> with one story gets none. Neither does a story with no project of its own. A `cancelled` issue is not counted,
> and the Plan record is not a story. It runs after each story's own report is posted ("Post the full report",
> below) and before any story is moved.
>
> **Which review counts.** For a story, the seam review in force is the latest comment on the Plan record opening `# Seam review:` whose read log lists the story with the kind `story`; an earlier one decides nothing for it. A seam BLOCKER on a story is open until a later seam review lists that story so: a review that did not check a story neither closes nor drops its BLOCKER.
>
> **When one is due.** Read the Plan record's comments opening `# Seam review:` and each story's coverage reports.
> A seam review is due when either holds:
>
> - more than one story of the project is at the plan gate with a coverage report, and one of those stories has a coverage report newer than the seam review in force for it, or has none in force;
> - an open seam BLOCKER names a story of the project still at the plan gate, and that story has a coverage report newer than the review the BLOCKER is of. This one holds for a story alone at the gate too.
>
> A story held at step 1 has no coverage report and is not waited for. A story that reaches the gate alone, with no open seam BLOCKER naming it, gets no seam review.
>
> **Delegate** to a fresh **sdlc-divergence-reviewer**, with the marker as "Delegate to the divergence reviewer"
> says, and pass: `mode: seams`; the project id; the refs of the project's stories at the plan gate that have a coverage report; listed apart as stories to read beside them, each other story that an open seam BLOCKER on one of those names in its row, unless `cancelled`, as a ref with nothing of what was found; the shared contract's path, or "none"; the doc map; whether it can read Leeway, and how. If it
> cannot read Leeway, paste the title and the verbatim description of each of those stories and of every task of
> each, the latest `# Technical criteria` comment of each story whose body points to one, their blocking relations, and the same for each story they cite and for each story listed beside them, and each story's step and status and each task's status. **Never your summary**, and here that includes which value
> you think comes from where: what "Trace it yourself first" mapped stays written nowhere. It gets no design doc
> path, no task-size guidance, no sweeps' location, no `# Departures` `cN` and no earlier report. The
> `## Compound rules` precondition of a plan's delegation is not part of this one: no plan is traced. Neither are
> the two departure preconditions of that section: each story named has passed them for its own report.
>
> **Gate the reply** with the first three checks of "Gate the reply" above: the report is the agent's final message
> with the proof of life and a read log; `git status --short` is what it was; the read log holds every story at the plan gate you named and every task of each, with the titles as Leeway holds them. The two checks that section has for a plan's
> report, **Every finding names a story** and **Every traced story has a verdict**, are not applied: a seam report
> has no `## Verdict per story`, and its absence is not a truncated report. The seam review has one check of its
> own: every row of its `## Findings` names, in its `Story` column, a story that is in the read log. A reply that
> fails one of the three is handled as that section's table says. One that fails the seam review's own check is
> re-spawned, as a truncated report is, and is not posted. A second failure of that check is not re-spawned: as after a second failure in that table's **Hallucination** row, do not run the review yourself, tell the human the gate degraded and put the hierarchy in front of them to trace by hand.
>
> **Post it twice, in this order.** First the whole report on the Plan record, `--as <alias>/reviewer`
> (`comment add <record ref> --stdin body`). It opens `# Seam review:`, and its `cN` there is `c<N>` below. A report
> over the 20,000-character comment cap goes across that comment and a reply to it, never cut. Then, on every story
> a finding names in its `Story` column, the cited ones too, a reply to that story's latest coverage report
> (`comment add <story> --parent cN --stdin body`, `--as <alias>/reviewer`) with a body opening
> `# Seam findings of <record ref> c<N>`: the finding rows that name the story and the rows of the report's two
> tables that name it, in the report's words. A named story with no coverage report gets it as a top-level comment.
> A session that ended between the two is seen from Leeway: a finding of the latest seam review names in its `Story` column a story that has no comment opening `# Seam findings of <record ref> c<N>`. Post what is missing, from the report on the Plan record,
> before anything else. A report that came back and was not posted on the Plan record is lost with its session:
> the review is still due, and it runs again.
>
> **What it holds.** No story of the project is moved to `ready` while a seam review is due. A story of the project that an open seam BLOCKER names is not moved to `ready`, whatever its own verdict: for the steps
> below it is a RETURN, and its seam BLOCKERs are BLOCKERs of its latest coverage report. A story no open seam BLOCKER names moves on its own verdict. One story's seam BLOCKER never holds a story it
> does not name. For what is held, the story a BLOCKER names is the one in its row's `Story` column: the other story the row gives by ref is not held by that row. A NOTE holds nothing. A BLOCKER that names a story past the gate is a comment on that story and holds nothing while it is there. A story of another project is never held by it: it gets the finding as a comment, and the
> story of this project that the same finding names stays held.
>
> **After it is posted, the stories it releases go on.** A story of the project at the plan gate is released when no seam review is due and no open seam BLOCKER names it. The stories this session gates go on
> below, each on its own verdict. A released story that an earlier session gated has no session on it: read its
> latest coverage report. Where it reads PASS, or PASS WITH DECISIONS with every QUESTION answered and the
> `# QUESTIONs applied` reply posted, the story is moved to `ready` as "Post the full report" and "The QUESTIONs"
> say, with the same `# Moved to ready` comment. Any other stays where it is, and step 0 reads it when a session
> is run on it. This adds no move of its own: it is the move of those two sections, made after the review, and
> the head of this step holds for it. A session that ended after the posts and before such a move is read by
> step 0's row for the plan gate, as for any story whose session ended before it was moved.
>
> **Fixing one** is the wording loop's (below), per story: the same test of what a wording fix is, the same reply
> `# BLOCKERs fixed` on the story whose items you changed, one line per seam BLOCKER naming the seam review's `c<N>`
> and its number, and the same limit of 2 automatic rounds. A missing order between two existing tasks is a wording
> fix: a blocking relation between existing tasks. A value no task writes needs a new task or a decision, so its
> story stays at the plan gate with its report, and the next plan asks it as the interview's next round. A fix that
> belongs to a story of another project is not made here: this session changes no item of another project, and the
> story of this project stays at the plan gate with its report. Nor is a description, a test or a hazard owner changed in a story of this project that is past the plan gate, and the story held for that fix stays at the plan gate with its report. A blocking relation between such a story and a held one only ever makes the held story's task wait. Where the fix belongs to a story of another project, or to one of this project past the plan gate, say in the session which story needs the change, and that the held story can be released once it is changed there, a person has moved the held story back to the plan step and it is gated again. The seam review asks no QUESTION of its own. In the
> wording loop, only a story whose items changed is reviewed again. Its new report makes a seam review due, and that seam review is what closes the BLOCKER for every story it read as a `story`: no reply, no coverage report and no review that did not read the story closes one. A story returned
> to the plan step is fixed as step 0 says ("A seam BLOCKER returns its story too"), its seam BLOCKERs with its
> report's own.

**"Post the full report, then stop at the gate"**, a paragraph of its own after "Say in the session, per story, the
report's `cN`, its verdict and what happens to it." (`PI:668-669`) and after LWY-265's paragraph "Each story is
moved on its own verdict". No pinned sentence of the section is edited:

> **In a project with more than one story at the gate, the seam review comes before any move** ("The seam review",
> above). The moves and the loop below read the story's own verdict and its open seam BLOCKERs together: a story
> a seam BLOCKER names is a RETURN.

**"The QUESTIONs"**, the paragraph "**The move follows `# QUESTIONs applied`, not the answer.**" (`PI:719-725`), one
sentence at its end, after "A story already at `ready` is not moved again.":

> A story that an open seam BLOCKER names is not moved by this either ("The seam review").

**"Done when"** (`PI:768-771`), one sentence:

> In a project with more than one story at the gate, the seam review is posted on the Plan record, each named
> story has its findings under its coverage report or in a comment of their own, no story it holds was
> moved to `ready`, and each story it released whose own report lets it move is at `ready`.

**How a seam BLOCKER is closed, in one place.** Only a later seam review that reads the story as a `story` closes one: it does not name the story with a BLOCKER again. A review that did not read the story, or read it only as cited, leaves the BLOCKER open. The closing review is due, by the second bullet of "When one is due", as soon as the held story has a coverage report newer than the review the BLOCKER is of, and it is given the other story the BLOCKER names to read. Three ways lead there:

1. **The fix is in the held story and is a wording fix.** The session fixes it in the story's wording loop; the
   re-review's report is the newer one.
2. **The fix is in the held story and needs a new task or a decision.** The story stays at the plan gate. A person
   moves it back to the plan step, step 0 reads it as returned ("A seam BLOCKER returns its story too"), it is
   fixed and gated again.
3. **The fix belongs to the other story of the seam.** Where that story is of this project and still at the gate,
   its own loop or re-plan changes it, and its new report makes the review due by the first bullet. Where it is
   past the gate, or of another project (LWY-417 e2: it has the finding as a comment and is not held), this
   project's session changes nothing in it. Once it is changed there, a person moves the held story back to the
   plan step. Step 0's paragraph gates it again with nothing to change, which gives it a newer report, and the
   seam review that report makes due reads the other story as it now stands. So a held story is never held for
   ever: gating it again always makes the review that can release it due. A person may also pass the gate over a
   BLOCKER (`PI:727`); the skill never does.

**Where it stands on resume, from Leeway alone.** Each case, the text that decides it and its pin:

| A session ended, or a later one starts, with | What decides | Pin |
|---|---|---|
| each story's report posted and no seam review delegated | step 0's new row: the review is due by the first bullet; it is run and posted, and the stories it releases go on | G2a, G7a, G7b, G31a to G31d |
| the seam report back from the reviewer and not posted on the Plan record | it is lost; the review is still due, as in the row above | G18b |
| the report on the Plan record and a named story without its `# Seam findings of` comment | step 0's new row: post what is missing first | G2a, G18 |
| every post made and a released story not moved | step 0's existing row for the plan gate ("or its session ended before step 8 moved it"): it is moved when the person asks, as any story is whose session ended before its move | G31d; `plan-ends-at-planned.test.mjs` unedited |
| a story a seam BLOCKER names, at the plan gate, nothing due | step 0's existing row for the plan gate: it was returned. A person moves it to the plan step | G20b |
| that story at the plan step, its latest report titled PASS or PASS WITH DECISIONS | step 0, "A seam BLOCKER returns its story too": fixed as a returned story, then gated again; its new report makes the review due | G30a to G30c, G7c, G7d |
| that story at the plan step with a `# BLOCKERs fixed` reply that lists the seam BLOCKER, and no newer report | the same paragraph: not fixed twice, gated again | G30d |
| that story at the plan step, and a seam review posted since that did not read it | "Which review counts": its BLOCKER is still open, so the rows above and below apply unchanged | G6b, G6c |
| that story at the plan step, the fix made in the other story of the seam | the same paragraph: nothing is changed, it is gated again, and the review its new report makes due reads the other story as it now stands | G30g |

**The life of a seam BLOCKER, traced** (found, posted, holds, fixed, re-reviewed, closed). "Open" is as "Which
review counts" defines it. Every line holds whichever session runs the review: what is due, open and released is
read from Leeway (step 0's new row, G2a).

| The story the BLOCKER names is | Found and posted | Holds | Fixed and re-reviewed | Closed by |
|---|---|---|---|---|
| at the plan gate | it is read as a `story`; the row is on it (S17); on the Plan record, then on the story (G16) | yes (G20b), and nothing moves while a review is due (G20a) | wording loop, or back to the plan step; either gives a newer report, which makes a review due (G7c, G7d) | that review reads it as a `story` (it is at the gate with a report, so it is named, G9) and does not name it again (G6b) |
| moved back to the plan step | as above, before the move | it is not at the gate, so nothing moves it | step 0, "A seam BLOCKER returns its story too" (G30a to G30g). A review that runs meanwhile does not read it (S10c) and so leaves its BLOCKER open (G6c) | the review its next report makes due, as above |
| alone at the gate | as above, while it had a sibling | yes | as above; the second "due" bullet holds for a story alone (G7d) | that review, which is given the other story the BLOCKER names (G9c, S10d) and lists a seam from both sides (S13e) |
| past the gate | read as cited; the row is on it; posted on it as a comment (G16, G17) | nothing while it is there (G20f) | by whoever owns it; no session is made to | where it comes back to the gate, a review that reads it as a `story`: until then the BLOCKER is open and holds it there (G6b, G20b) |
| `cancelled` | not read, so no row is on it (S10c, S17c); a row on the story that meets it names it | never moved | none | nothing to close. The other story's BLOCKER is re-read without it (G9c: "unless `cancelled`") |
| not yet at the gate | not read, so no row is on it; the row is on the story that reads from it and names it (S17c) | the reading story is held (G20b) | when it reaches the gate it has no review in force, so a review is due by the first bullet (G7b) | that review reads both; where the reading story has left for the plan step, the review its next report makes due is given this story (G9c) |
| of another project | read as cited; the row is on it; posted on it as a comment (G16, G20g) | never (G20g); the story of this project the finding also names is held | in its own project; none of its items is changed from here (G21h) | not applicable to it; the story of this project is closed as "alone at the gate" above, once gated again (G30g) |

**The closing review, walked once per kind of BLOCKER** (third review, finding 1). Every row names the other
story by its ref (S17d), the delegation lists that story (G9c) and pastes it where the reviewer does not read
Leeway (G12e), and the reviewer reads it as a cited story (S10d).

| The BLOCKER | Its row is on | The row names | The closing review of the held story reads | Does the row carry what it needs |
|---|---|---|---|---|
| check 1, no writer, the contract names the writer's story | the reader, and the writer's story where it was read | the other of the two, with the task | both, and lists the value from both sides (S13e) | yes |
| check 1, no writer, no story known | the reader | "no other story" | the reader, and what it cites | yes: nothing is listed, the value still has no writer, and the BLOCKER is given again until a task the review reads writes it. It fails towards holding |
| check 2, the wording differs | each story that differs | the other story and its task | both, and compares them with the contract | yes |
| check 2, not in the contract | each of the two stories | the other story and its task | both, so that "two stories' tasks both use it" can be seen, and the contract | yes |
| check 3, a shared file with no order | both stories | the other story and its task | both, with their blocking relations | yes |

Where the other story is at a step before the plan gate or `cancelled`, it is listed and not read (S10c). A
`cancelled` one has left the seam. One at the plan step keeps its own open BLOCKER where its side was at fault,
and the review its next report makes due is given the story that went ahead. Where only the story that went ahead
was at fault, it was held by its own row, and its closing review reads what it cites.

### 3. PROCESS

- **The cast**, the Divergence reviewer's "Owns" cell (`PROCESS:29`), as LWY-420 leaves it, gains at its end, joined
  by a semicolon: "; and, where a project has more than one story at the plan gate, the seam review". LWY-420's
  frozen pin T30 (`design-review.test.mjs`) accepts after its own words only the end of the cell or "; and, where "
  (LWY-417 c8), and it splits the row on " | ", so the added words hold no bar.
- **"The plan gate"**, a paragraph after the one LWY-420 adds and before "**Why.**" (`PROCESS:214`):

  > **Where a project has more than one story at the plan gate, one more review reads only the seams.** The
  > divergence reviewer, in mode `seams`, gets the refs and reads the stories and their tasks itself, never the
  > planner's account of them. It checks that every value a task reads from another story is written by a task,
  > under the same name, label and shape, and that two tasks of different stories that change the same file are
  > ordered by a blocking relation. It does not trace a story's own criteria again. The whole report is a comment
  > on the Plan record opening `# Seam review:`, and each story's findings are also a reply to that story's latest
  > coverage report, opening `# Seam findings of`, or a comment of their own where the story has no report. A story
  > that a seam BLOCKER names is not moved to `ready` on its own PASS. A NOTE holds no story. A story of another
  > project gets the finding as a comment and is not held. A seam BLOCKER is fixed as a RETURN's BLOCKER is, and
  > only a later seam review that read the story closes it. A story that review releases is moved to `ready` by `plan-implementation`
  > where its own verdict lets it. A project with one story gets no seam review.

- **"Records"**, a new row after the `design review` row. The plan gate row is not edited:

  > | seam review | the whole report as a comment on the Plan record by `<div>/reviewer`, opening `# Seam review:`, latest wins; each named story's findings as a reply to its latest coverage report by `<div>/reviewer`, or a top-level comment where it has none, opening `# Seam findings of <record ref> c<N>`; no step and no status is set |

### 4. What is not edited

RUN (see "Read paths"), `plugin/HARNESS.md`, `scripts/targets.mjs`, the wording loop's own sentences, "Trace it
yourself first", "Gate the reply" and LWY-265's two bullets there, the head of step 8 with LWY-418's paragraph
"No story moves with a departure not settled.", LWY-418's paragraph "A departure is never a wording fix.", the
precondition paragraph of "Delegate to the divergence reviewer", the tag table, PI's frontmatter description, every
sentence of step 0's count paragraph (a paragraph is added after it), step 0's existing rows, DR's "Findings"
paragraph and DR's step 6 with its "Shared names" bullet.

### 5. How the earlier stories' rules apply to this review

Four stories are built before this one. Each rule of theirs that could meet the seam review, and what this story
says of it:

| Rule | Applies to the seam review? | Where it is said, and its pin |
|---|---|---|
| DR "The process, in order", all six steps | None applies. The mode's own paragraphs say what is read, and its three checks are the whole review | DR "Mode seams" (S5, S5b) |
| LWY-265: DR "Findings", every finding names exactly one story of the plan you traced | Not used. A seam finding names a story of the read log, a cited one included | DR "Mode seams" (S17b) |
| LWY-265: its two checks in "Gate the reply" (every finding names a story; a verdict row per traced story) | No (the shared contract, "The reviewer's modes": LWY-265's rules apply to `full` and `re-review` only). The seam reply is gated by proof of life, `git status` and the read log, one pin each, and a report with no `## Verdict per story` is not truncated | PI's gate of the reply (G14, G15a to G15c); the template has no such heading (S26) |
| LWY-265: step 0 does not count a report whose title line is not RETURN | Unchanged. A story a seam BLOCKER names is read as returned by a paragraph of its own, which adds nothing to the count | PI step 0 (G30a, G30f) |
| The seam review's own form: each finding names a story | Its own rule, not LWY-265's: the findings table of the seam template has a `Story` column, and the planner checks it, because each finding is posted on the story it names | DR "Mode seams" (S17, S25); PI's gate of the reply (G13) |
| LWY-265: `## Verdict per story` and the per-story `## Summary` | No | DR "Mode seams" (S29); the template (S26, S27) |
| LWY-265: a story is moved on its own verdict | Yes, and an open seam BLOCKER makes it a RETURN. A story the review releases that an earlier session gated is moved by the same two sections, on its own latest report | PI "What it holds" (G20b), "After it is posted" (G31c), the paragraph in "Post the full report" (G22) |
| LWY-265: no `## Compound rules` section, no delegation | No. No plan is traced | PI's delegation (G11); DR (S18) |
| LWY-265: a coverage report is divided by its `Story` column | Its rule is not applied; the seam review's own posting paragraph says which rows go on which story | PI "Post it twice" (G16c) |
| LWY-418: the reviewer is given each story's `# Departures` `cN`, and a missing list is a BLOCKER | No. Departures are a story's own criteria | PI's delegation (G10b); DR (S7d, S18) |
| LWY-418: no story is delegated with no `# Departures` comment, or with a line in force that is not settled | Not part of the seam delegation: each story named was delegated for its own report, so it has passed both | PI's delegation (G11b) |
| LWY-418: "No story moves with a departure not settled.", at the head of step 8 | Yes, unchanged. It is read before every move, and the seam review adds a second thing that holds a move. This story places no text at the head of step 8 | G3 (the subsection's place); `departures.test.mjs` green, unedited |
| LWY-418: a departure the reviewer reports is never a wording fix | Unchanged. The `seams` mode reads no departure and reports none, so a seam BLOCKER is never one | S18 |
| LWY-416 e1: a `cancelled` issue and the Plan record are not stories of the plan | Yes, for the count of stories at the plan gate. A `done` story is past the gate: it is read only where it is cited | PI "The seam review" (G4c); DR (S10a) |
| LWY-416: the reviewer is given the shared contract's path or `none` | Yes, as an input | DR "What you receive" (S1), PI's delegation (G9) |
| LWY-416: a plan of more than one story with no contract review in force is a BLOCKER | Not checked here: it is the per-story review's | section 1, the note under the template |
| LWY-416: DR step 6, "Shared names", a name two stories' tasks both use that is not a row is a BLOCKER on each, unless the code already has it | The same tag and the same exception in check 2. The bullet itself is not run and not edited | DR "Mode seams" (S15a, S15c) |
| LWY-416: the file's fingerprint is what the command under "Mode contract" prints | Yes, said again in the mode's own section, because step 6 is not run | DR "Mode seams" (S23b) |
| LWY-420: a story that came back from the plan gate has its design and criteria fixed before the design review, its tasks after the pass | Yes, for a story a seam BLOCKER returned too | PI step 0 (G30e) |
| LWY-420: a design review, its `# Design review:` and `# Design BLOCKERs fixed` comments | Not read | DR (S7d) |
| LWY-420 e2: a design out of rounds, with its escalation | Never met here: such a story is at the plan step with no coverage report, so it is not counted, not named in the delegation and not read | G7a, G9 ("at the plan gate that have a coverage report"); S10c |
| The wording loop's QUESTION rule ("A QUESTION still open stops the loop") | Unchanged. The seam review asks none; a story's own open QUESTION still stops its loop | S19, G21d; `blocker-loop.test.mjs` unedited |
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
  case gets a seam review with one story at the gate. It is the one exception the shared contract gives ("Fixed
  forms": a story alone at the gate).
- **"In force" is per story, and a BLOCKER is open until its story is read again as a `story`** (second review, finding 2). One latest review for the whole project was simpler, and let a review that never read a story drop its BLOCKER. A review that read the story only as cited does not close it either: a cited story is read as the other side of a seam and its own tasks are not checked. The cost: a BLOCKER on a story that left the gate stays open until that story is gated again.
- **The closing review is given the other story the BLOCKER names**, as a ref only. Without it, a story alone at the gate whose BLOCKER was about a file shared with a story now past the gate would be read alone and released. Nothing of what was found is passed, so "no earlier report" still holds.
- **A seam is listed from both sides** (check 1's second sentence). Without it, a story alone at the gate that
  writes the value would lose its BLOCKER unread. The cost is one more thing to list per cited story. Where the
  project has no shared contract, the cited reader may not be reached at all; such a project is returned by the
  per-story review for having none (LWY-416).
- **A story of another project is commented on and never held** (LWY-417 e2). This project's session changes
  none of its items and reads none of its project's reviews. The story of this project that the same finding
  names stays held. Where the fix belongs to the other story, nothing in this project changes, so no newer report
  comes by itself: a person moves the held story back to the plan step once the other story is changed, step 0
  gates it again, and that report makes the review due. The cost is that one step by a person. Reading the other
  project's story for a newer report would have saved it, at the price of every session watching stories it does
  not plan.
- **A released story is moved by the session that ran the review** (finding 4), also where that session did not
  gate it. The other way leaves it at the gate until a person asks, for no reason a person could see. It is the
  existing move, on the story's own latest report, and nothing moves that a QUESTION or a departure still holds.
  A session that ended after the posts and before the move is left to the existing row, as today.
- **A seam BLOCKER does not count toward "Three RETURNs".** The count paragraph is pinned by three earlier tests
  and reads coverage reports only. A story held by seam BLOCKERs alone comes back to the plan step only when a
  person moves it, so nothing loops unattended.
- **Seam BLOCKERs ride the story's own wording loop.** No new reply opening, no second round count. A story whose
  items were not changed costs none of its 2 rounds: only changed stories are reviewed again.
- **A seam BLOCKER that needs a decision is not asked at the gate.** The story stays there, as any RETURN that
  needs a decision does, and the interview's next round asks it once a person has moved the story back
  (`PI:230`, the row for a `# Interview closed`: "Where a BLOCKER … opens a decision nobody was asked"). Step 0's
  new paragraph sends a seam BLOCKER there by name.
- **It overlaps LWY-416's "Shared names" bullet on purpose.** In the modes `full` and `re-review` that bullet
  already returns a story whose task reads a name of the shared contract that no task writes, one that spells a
  name otherwise, and both stories that use a name the contract lacks. The seam review finds the same three
  faults, and also a difference between two task texts where there is no row, and two tasks on one file. Where
  both reviews report a fault on a story, the tag is the same, BLOCKER, and it is fixed once. One difference
  stays: for a value no task writes, the seam review also names the story the contract gives as its writer, which
  the per-story review of that story does not report.
- **A seam review is always whole.** There is no re-review mode for seams and no `## Earlier findings`: the report
  is short, and a BLOCKER is closed by not being in the next one.
- **Replies only on named stories.** A story with no seam finding gets no reply; whether it is held is read from
  the report on the Plan record, which is the whole one.
- **A cited story is read one step deep.** What a cited story cites is not followed, so the read is bounded.
- **A story of this project that is not at the gate yet is not read: a planner's decision, recorded here.** No
  person was asked, because no criterion words it either way. A task that reads a value from it gets a
  BLOCKER, "no task writes it", and stays at the gate. When the writing story reaches the gate, its coverage report
  makes a seam review due, and that one closes the BLOCKER. The other way, reading a half-written plan, would pass
  a seam on tasks that may still change.
- **A task's pointer to its design doc is followed, for the wording only.** Tasks of this plugin give a shared
  text "as the design doc quotes it", so the name, label and shape of a value can be in the doc and not in the
  task. The reviewer is given no design doc path; it reads the part a task points to (the shared contract,
  "Fixed forms": what the `seams` mode reads of a story).
- **Text pins prove what the skill says, not what a session does.** No task of this story makes a live run: an
  implementer never writes to Leeway, and neither task's merge waits for one. The live proof is the combined
  scratch run before LWY-421.2 merges (LWY-424 e2). LWY-421's design doc, "The live proof", names what it must
  show for this story: a `# Seam review:` comment on the Plan record before any story is at `ready`, a
  `# Seam findings of` reply on each story it names, and a story a seam BLOCKER names kept at the plan gate while
  another moves. The cost: a fault that only a session shows is found two stories later. It is then fixed in a new
  sub-issue of this story, filed by the orchestrator, and the run is made again.

## Sequence

1. LWY-417.1: DR's mode `seams`, its inputs, its section, its template and the re-review sentence. Blocked by
   the last task of LWY-420, which is LWY-420.2 (the contract's build order). LWY-420.2 merges only after its live
   proof is posted (LWY-420 e3), so this task starts after that.
2. LWY-417.2: PI's subsection, its step 0 row and the sentences around it, PROCESS. Blocked by LWY-417.1.

LWY-422 follows: its first task is blocked by LWY-417.2.

**The live proof is not a step of this sequence.** It is owed by LWY-421.2, before that task merges (LWY-424 e2).
Neither task of this story waits for it.

## The pins

Both test files are new. Each pin is a fixed phrase or a pattern on one section, read from the plugin's files only.
Every rule, input, table row and template line the two tasks add has a pin here. A sentence that only introduces a
rule or says why has none.
`S` pins are LWY-417.1's, in `plugin/test/seam-review-agent.test.mjs` (it reads DR only). `G` pins are LWY-417.2's,
in `plugin/test/seam-review.test.mjs` (it reads PI, PROCESS and, for G28, RUN). A pin marked "refused" asserts that
a string is absent, or that a rule is said in the negative.

| Pin | File, section | It pins |
|---|---|---|
| S1 | DR "What you receive", the modes paragraph | the sentence "`seams`: the project id, the refs of its stories at the plan gate, the shared contract's path or `none`, the doc map, and how to read Leeway." |
| S1c | same entry, the paste | one assertion each: "each story's and each task's title and verbatim description"; "the latest `# Technical criteria` comment of each story whose body points to one"; "and the blocking relations"; "for the stories they cite too"; "and for the stories listed beside them" |
| S1d | same entry, the paste | "and each story's step and status and each task's status." |
| S2 | same entry | "No design doc path, no task-size guidance and no earlier report come with it" and "no list of which value comes from where" |
| S3 | DR "What you receive", the re-review paragraph | "A reply to a coverage report that opens `# Seam findings of` is not your report's continuation" with "a re-review does not read it" |
| S4 | DR | the heading `## Mode seams: where the stories meet`, after the heading `## Mode design` and before `## The process, in order` |
| S5 | DR "Mode seams" | "You do not trace a story's own criteria again: nothing of "The process, in order" applies, and you write no coverage table."; refused: the section does not hold "steps 2 to 5" |
| S5b | same | "What you read here replaces the reading in step 1 and the walk down the plan under "What you receive"." |
| S6 | same | "Every seam review is whole" with "no previous report is read" and "the mode `re-review` does not apply" |
| S7a-d | same | what is read, one assertion each: "its body; the latest `# Technical criteria` comment"; "every task of it in full"; "the blocking relations of the tasks and of the stories"; "Read no other comment" with "not a `# Departures` list" and "none of the planner's replies" |
| S8 | same | "`Name \| Kind \| Written by \| Read by`" |
| S9 | same | "Where a task points to its design doc for the wording of a value, read that part of the doc" |
| S10a-b | same | "another project of this product, or one of this project that has already left the gate"; "Read that story, its `# Technical criteria` comment where the body points to one, and its tasks once, log them as `cited`, and do not follow what they cite in turn" |
| S10d | same, and the entry under "What you receive" | "or that your prompt lists to read beside them"; "Your prompt may list stories to read beside them: each is read as a cited story is." |
| S10c | same | "A story of this project at a step before the plan gate, one moved back there included, or a `cancelled` one, is not read, even where it is cited or listed" with "a value read from it has no writing task yet" |
| S11 | same | "is a NOTE, not a reason to stop" |
| S12 | same | "The three checks are run for the tasks of the stories your prompt names" and "only as the other side of a seam" |
| S12c | same, before the checks | the sentence "A `cancelled` story or task reads, writes and changes nothing, in any project." |
| S13a-b | same, check 1 | "name the task of another story that writes it, or say that none does"; "A value with no writing task is a BLOCKER on the reading story" |
| S13c | same, check 1 | "and on the story the contract names as its writer"; "Where the shared contract names the story that writes it, look there first." |
| S13d | same, check 1 | accepted: "A value the code already has, that no story you read changes, is not one: check the code." |
| S13e | same, check 1 | "List too each value a task of a cited story reads from a story your prompt names: a seam is read from both sides." |
| S14a-b | same, check 2 | "the contract's wording is the right one"; "A difference is a BLOCKER on each story that differs, never a variant" |
| S15a | same, check 2 | "A value two stories' tasks both use that the contract has no row for is a BLOCKER on each of the two"; refused: the section does not hold "does not list is a NOTE" |
| S15b | same, check 2 | "With no contract, an unlisted value is not a finding here" |
| S15c | same, check 2 | accepted: "unless the code already has it and no story of the plan changes it: check the code" |
| S15d | same, check 2 | accepted: "The contract's `Written by` and `Read by` name this project's stories only, so a value that one story of this project shares with stories of another project alone needs no row."; and "Its two sides are still compared, and a difference is a BLOCKER." |
| S16a-b | same, check 3 | "a chain of blocking relations must lead from one to the other, through tasks or through their stories"; "With no chain it is a BLOCKER on both stories." |
| S16c | same, check 3 | "Take the files and components each task names under *What to build*." |
| S17d | same | "Each row names the other story of its seam by its ref, and the task where there is one" with "the row says there is no other story" |
| S17 | same | "**Every finding names a story**, in the `Story` column of this report's own findings table" and "written once per story it names" |
| S17c | same | refused: "and never one you did not read"; "file it on the story you read that meets it and name the other in its text"; and, in check 1, "as "Every finding names a story" below allows" |
| S17b | same | "a story in your read log, a cited one included" and "The rule under "Findings" that a finding names a story of the plan you traced is the coverage report's and is not used here." |
| S29 | same | "this report has no `## Verdict per story` and one `## Summary` for the whole review" |
| S18 | same | "This mode does not read departures, sweeps, compound rules or task size" |
| S19 | same | "The tags are BLOCKER and NOTE. This mode asks no QUESTION" with "where a fix needs a decision, say so under "What would close it"" |
| S20a | same | the sentence "The verdict is RETURN on any BLOCKER." |
| S20b | same | the sentence "It is PASS otherwise." |
| S21 | same, and the whole file | "It never opens with `# Plan coverage:`"; `# Plan coverage:` opens exactly one fenced block of DR |
| S22 | DR "The report" | the line "In the mode `seams` the report is this instead"; the next fenced block's first line equals the contract's string, character for character |
| S23 | the seam template | the line `**Shared contract:** <path> and its fingerprint, or none` and "Kind is story, task, cited story or cited task." |
| S23b | DR "Mode seams" | the sentence "The file's fingerprint is what the command under "Mode contract" prints for it.", in this section and not only in step 6 |
| S23c | the seam template | a blank line before the `**Shared contract:**` line |
| S24a-b | the seam template | `## Values that cross stories` with its header row, the status cell "matched / no writer / differs / not in the contract" and its "none" line; `## Files changed by more than one story` with its header row and its "none" line |
| S25 | the seam template | the `## Findings` header has `Story` after `Tag`, and the row's tag cell is "BLOCKER / NOTE" |
| S26 | the seam template | it has no line `## Coverage`, `## Questions for the human`, `## Earlier findings` or `## Verdict per story` |
| S27 | the seam template | "Always: no story's own criteria were traced."; the `## Summary` line |
| S28 | DR, whole file | the string `# Seam findings of` is in no fenced block |
| G1 | PI step 0, item 2 | "the seam review with each story's seam findings," inside the brackets of the sentence that holds "are the only writes made `--as <alias>/reviewer`", before "and a story's design review)"; the item holds no "`--as <alias>/reviewer` too" |
| G2a | PI step 0, the start table | the row whose first cell is "the plan gate, in a project with a seam review due or with a `# Seam findings of` comment not posted (step 8, "The seam review")", placed above the row for the QUESTIONs answered and not applied |
| G2b | same row | "This row writes no move of its own" |
| G2c | same row | "Where the story is then at `ready`, say so and stop; otherwise read this table again, without this row" |
| G2d | same row | "post what a session left out, delegate and post what is due, and let the stories it releases go on as that section says" |
| G3 | PI step 8 | the heading `### The seam review`, after `### Gate the reply` and before `### Post the full report` |
| G4a | PI "The seam review" | the sentence "A project with one story gets none." |
| G4b | same | the sentence "Neither does a story with no project of its own." |
| G4c | same | the sentence "A `cancelled` issue is not counted, and the Plan record is not a story." |
| G5 | same | "after each story's own report is posted" and "before any story is moved" |
| G6a-b | same | "For a story, the seam review in force is the latest comment on the Plan record opening `# Seam review:` whose read log lists the story with the kind `story`" with "an earlier one decides nothing for it"; "A seam BLOCKER on a story is open until a later seam review lists that story so" |
| G6c | same | refused: "a review that did not check a story neither closes nor drops its BLOCKER" |
| G7a | same, first bullet | "more than one story of the project is at the plan gate with a coverage report" |
| G7b | same, first bullet | "one of those stories has a coverage report newer than the seam review in force for it, or has none in force" |
| G7c | same, second bullet | "an open seam BLOCKER names a story of the project still at the plan gate" |
| G7d | same, second bullet | "that story has a coverage report newer than the review the BLOCKER is of" and "for a story alone at the gate too" |
| G8a-b | same | "A story held at step 1 has no coverage report and is not waited for."; "A story that reaches the gate alone, with no open seam BLOCKER naming it, gets no seam review." |
| G9 | same, the delegation | "`mode: seams`", "the project id", "the refs of the project's stories at the plan gate that have a coverage report", "the shared contract's path, or "none"", "the doc map" and "whether it can read Leeway, and how"; "a fresh **sdlc-divergence-reviewer**, with the marker as "Delegate to the divergence reviewer" says" |
| G9c | same | "listed apart as stories to read beside them, each other story that an open seam BLOCKER on one of those names in its row" with "unless `cancelled`" and "as a ref with nothing of what was found" |
| G10a-b | same | "which value you think comes from where"; "no design doc path, no task-size guidance, no sweeps' location, no `# Departures` `cN` and no earlier report" |
| G11 | same | "The `## Compound rules` precondition of a plan's delegation is not part of this one" |
| G11b | same | "Neither are the two departure preconditions of that section: each story named has passed them for its own report." |
| G12a-d | same, the paste | one assertion each, in the sentence that opens "If it cannot read Leeway, paste": "the title and the verbatim description of each of those stories and of every task of each"; "the latest `# Technical criteria` comment of each story whose body points to one"; "their blocking relations"; "and the same for each story they cite" |
| G12e | same sentence | "and for each story listed beside them" |
| G12f | same sentence | "and each story's step and status and each task's status" |
| G13 | same, the gate of the reply | "every row of its `## Findings` names, in its `Story` column, a story that is in the read log" |
| G13b | same | "A reply that fails one of the three is handled as that section's table says."; "One that fails the seam review's own check is re-spawned, as a truncated report is, and is not posted." |
| G13b3 | same | "A second failure of that check is not re-spawned: as after a second failure in that table's **Hallucination** row, do not run the review yourself, tell the human the gate degraded and put the hierarchy in front of them to trace by hand." |
| G14 | same | "are not applied" in the sentence that names **Every finding names a story** and **Every traced story has a verdict**; and "a seam report has no `## Verdict per story`, and its absence is not a truncated report" |
| G15a | same | in the sentence that opens "**Gate the reply** with the first three checks of "Gate the reply" above": "the report is the agent's final message with the proof of life and a read log" |
| G15b | same sentence | "`git status --short` is what it was" |
| G15c | same sentence | "the read log holds every story at the plan gate you named and every task of each, with the titles as Leeway holds them" |
| G16a-c | same, posting | "**Post it twice, in this order.**" with the Plan record first; both calls `--as <alias>/reviewer`; the opening `# Seam findings of <record ref> c<N>` with "the finding rows that name the story" |
| G16d | same | "on every story a finding names in its `Story` column, the cited ones too": a story named only by a NOTE gets its comment too (no "BLOCKER" stands between "Then, on every story" and "a reply to that story's latest coverage report") |
| G17 | same | "A named story with no coverage report gets it as a top-level comment." |
| G18 | same | "a finding of the latest seam review names in its `Story` column a story that has no comment opening `# Seam findings of <record ref> c<N>`"; "Post what is missing, from the report on the Plan record, before anything else." |
| G18b | same | "A report that came back and was not posted on the Plan record is lost with its session: the review is still due, and it runs again." |
| G19 | same | "goes across that comment and a reply to it, never cut" |
| G20a | same, "What it holds" | "No story of the project is moved to `ready` while a seam review is due." |
| G20b | same | "A story of the project that an open seam BLOCKER names is not moved to `ready`, whatever its own verdict" with "for the steps below it is a RETURN, and its seam BLOCKERs are BLOCKERs of its latest coverage report" |
| G20c | same | accepted: "A story no open seam BLOCKER names moves on its own verdict." |
| G20d | same | "One story's seam BLOCKER never holds a story it does not name." |
| G20e | same | "A NOTE holds nothing." |
| G20h | same | "For what is held, the story a BLOCKER names is the one in its row's `Story` column: the other story the row gives by ref is not held by that row." |
| G20f | same | refused: "A BLOCKER that names a story past the gate is a comment on that story and holds nothing while it is there." |
| G20g | same | refused: "A story of another project is never held by it: it gets the finding as a comment"; and "the story of this project that the same finding names stays held" |
| G31a | same, "After it is posted" | "A story of the project at the plan gate is released when no seam review is due and no open seam BLOCKER names it." |
| G31b | same | "A released story that an earlier session gated has no session on it: read its latest coverage report." |
| G31c | same | "Where it reads PASS, or PASS WITH DECISIONS with every QUESTION answered and the `# QUESTIONs applied` reply posted, the story is moved to `ready` as "Post the full report" and "The QUESTIONs" say, with the same `# Moved to ready` comment."; refused: "Any other stays where it is" |
| G31d | same | "This adds no move of its own" with "the head of this step holds for it"; and "is read by step 0's row for the plan gate" |
| G21a | same, "Fixing one" | "the same reply `# BLOCKERs fixed`" with "one line per seam BLOCKER naming the seam review's `c<N>` and its number" and "the same limit of 2 automatic rounds" |
| G21b | same | accepted: "A missing order between two existing tasks is a wording fix" |
| G21c | same | refused: "A value no task writes needs a new task or a decision" with "its story stays at the plan gate with its report" |
| G21d | same | "The seam review asks no QUESTION of its own." |
| G21e | same | "In the wording loop, only a story whose items changed is reviewed again." |
| G21f | same | "that seam review is what closes the BLOCKER for every story it read as a `story`" with, refused, "no reply, no coverage report and no review that did not read the story closes one" |
| G21g | same | "A story returned to the plan step is fixed as step 0 says ("A seam BLOCKER returns its story too")" |
| G21h | same | refused: "A fix that belongs to a story of another project is not made here: this session changes no item of another project, and the story of this project stays at the plan gate with its report." |
| G21i | same | refused: "Nor is a description, a test or a hazard owner changed in a story of this project that is past the plan gate, and the story held for that fix stays at the plan gate with its report." |
| G21j | same | refused: "A blocking relation between such a story and a held one only ever makes the held story's task wait." |
| G21k | same | "Where the fix belongs to a story of another project, or to one of this project past the plan gate, say in the session which story needs the change, and that the held story can be released once it is changed there, a person has moved the held story back to the plan step and it is gated again." |
| G22 | PI "Post the full report" | "**In a project with more than one story at the gate, the seam review comes before any move**" with "a story a seam BLOCKER names is a RETURN"; it is the block directly after "Each story is moved on its own verdict" |
| G23 | PI "The QUESTIONs" | "A story that an open seam BLOCKER names is not moved by this either" |
| G24 | PI "Done when" | "the seam review is posted on the Plan record" with "or in a comment of their own", "no story it holds was moved to `ready`" and "each story it released whose own report lets it move is at `ready`" |
| G25 | PROCESS "The cast" | the "Owns" cell of the Divergence reviewer's row ends "; and, where a project has more than one story at the plan gate, the seam review" |
| G26a-f | PROCESS "The plan gate" | one assertion each: "one more review reads only the seams"; "never the planner's account of them"; "It does not trace a story's own criteria again."; "or a comment of their own where the story has no report"; "is not moved to `ready` on its own PASS. A NOTE holds no story."; "A project with one story gets no seam review." |
| G26g | same paragraph | "A story of another project gets the finding as a comment and is not held." |
| G26h | same paragraph | "only a later seam review that read the story closes it" |
| G26i | same paragraph | "A story that review releases is moved to `ready` by `plan-implementation` where its own verdict lets it." |
| G27 | PROCESS "Records" | a row `seam review` naming `# Seam review:`, "latest wins", `# Seam findings of <record ref> c<N>` and "or a top-level comment where it has none" |
| G28 | RUN, whole file | refused: it does not contain "Seam" |
| G29 | PI | refused: the subsection, the new paragraph in "Post the full report", the new sentence in "The QUESTIONs", the new step 0 row and the new step 0 paragraph hold no `--step` and no `--status` |
| G30a | PI step 0, item 4, the paragraph "**A seam BLOCKER returns its story too.**", placed after "Three or more: do not re-plan; step 8, "Three RETURNs"." and before item 5 | "Where the window holds a coverage report and an open seam BLOCKER names the story" with "the story was returned from the gate, whatever the title line of its latest coverage report says" |
| G30b | same paragraph | "With none counted, or with one or two, handle it as the case "One or two"" |
| G30c | same paragraph | "the comment on the story opening `# Seam findings of`" with "fix what the seam BLOCKERs name together with the report's own, and gate it again (step 8)" |
| G30d | same paragraph | refused: "A seam BLOCKER that a `# BLOCKERs fixed` reply to the latest report already lists is not fixed twice." |
| G30e | same paragraph | "One whose fix needs a decision nobody was asked goes out first as the interview's next round"; "Step 3 reads such a story as one that came back from the plan gate" |
| G30f | same paragraph | refused: "The count itself is not changed: a seam BLOCKER adds no report to it" with "with three or more counted, "Three RETURNs" comes first" |
| G30g | same paragraph | "Where what a seam BLOCKER names was changed in the other story of the seam, a story of another project included, nothing is changed here" with "gating the story again gives it a newer report, and the seam review that report makes due reads the other story as it now stands" |

**Existing pins a change trips: none, if the texts above are used as written.** The ones a looser edit would trip
are named in "Blast radius", each with its task. This was run, not read: on 2026-12-26, and again after the second and the third review's changes, every text quoted in
sections 1 to 3 was put into a scratch copy of `feat/lwy-420.2-hold-a-story-s-tasks-until-its-design-ha` at
`f53affa` (LWY-420 is not merged into the plan branch yet), and `node --test "plugin/test/*.test.mjs"` gave 1857
passes and the same 4 failures before and after, the four the shared contract names. The two new test files, the
other lanes and `build-targets --check` were not part of that run.

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| The text is right and a session still posts no seam review, or moves a story a seam BLOCKER names | LWY-421.2, for this story (LWY-424 e2) | the `# Live proof` comment on LWY-421.2, facts 9 to 11 of LWY-421's design doc, "The live proof" | R2 |
| The seam review traces a story's own criteria again | LWY-417.1 | S5, S18, S26 | R1 |
| A re-review reads a `# Seam findings of` reply as the previous report's continuation | LWY-417.1 | S3; `re-review.test.mjs` pin 5 still green, unedited | R1 |
| The seam report is counted as a coverage report | LWY-417.1 | S21, S22 | R1 |
| The reviewer follows citations without end | LWY-417.1 | S10b | R1 |
| The reviewer reads a story of the project whose plan is not finished, and passes a seam on tasks that may still change | LWY-417.1 | S10c | R1 |
| The reviewer reads the planner's comments as its account of the seams | LWY-417.1 | S7d | R1 |
| A value's wording is in a design doc the reviewer never opens, so check 2 compares nothing | LWY-417.1 | S9 | R1 |
| A finding names no story, so it lands nowhere | LWY-417.1, LWY-417.2 | S17, S25; G13 | R1 |
| A wording difference from the shared contract is taken as a variant | LWY-417.1 | S14a, S14b | R1 |
| A project with no shared contract gets a finding for every shared value | LWY-417.1 | S15b | R1 |
| A seam review is run as a re-review and skips an unchanged story | LWY-417.1 | S6 | R1 |
| The planner hands the reviewer its own map of the seams | LWY-417.2 | G10a; `self-check.test.mjs` green, unedited | R1 |
| A project with one story gets a seam review | LWY-417.2 | G4a; G26f | R1 |
| A `cancelled` story still at the gate's step, or the Plan record, is counted as a story at the gate | LWY-417.2 | G4c | R1 |
| A seam report whose finding names a story outside the read log is posted anyway | LWY-417.2 | G13, G13b | R1 |
| A seam report comes back, the session ends before it is posted, and the stories are moved without it | LWY-417.2 | G18b, G20a, G2a | R1 |
| A story with a departure not settled moves because the seam review passed it | LWY-417.2 | by design nothing here loosens LWY-418's paragraph at the head of step 8: G3 (the subsection sits after "Gate the reply"), G29; `departures.test.mjs` green, unedited | R1 |
| A story moves to `ready` while a seam review is due, or while a seam BLOCKER names it | LWY-417.2 | G20a, G20b, G22, G23 | R1 |
| A seam BLOCKER holds a story it does not name, or a NOTE holds one | LWY-417.2 | G20d, G20e; `blocker-loop.test.mjs` green, unedited ("one story's loop never holds or moves another story") | R1 |
| An old seam review, not the latest, decides | LWY-417.2 | G6a | R1 |
| LWY-265's verdict-row check rejects every seam report as truncated | LWY-417.2 | G14 | R1 |
| LWY-265's `## Compound rules` precondition, LWY-418's `# Departures` input, or LWY-418's two departure preconditions, are applied to this delegation | LWY-417.2 | G11, G10b, G11b | R1 |
| A session ends after the Plan record's comment and before a story's comment, and the finding never reaches the story | LWY-417.2 | G18, G2a | R1 |
| A story alone at the gate keeps a seam BLOCKER for ever | LWY-417.2 | G7c, G7d | R1 |
| A cited story with no coverage report has nowhere to receive its finding | LWY-417.2 | G17 | R1 |
| The new step 0 row, the new step 0 paragraph or the new section adds a step or status write, or an unpaired raise | LWY-417.2 | G29, G2b, G31d; `moves-when-asked.test.mjs` (tally unedited), `skills-wait.test.mjs` and `plan-moves-on-its-own.test.mjs` green with no edit | R1 |
| The edit to step 0, item 2 breaks the pins LWY-416 and LWY-420 put on that sentence | LWY-417.2 | G1; `shared-contract.test.mjs` (S26) and `design-review.test.mjs` (T1) green, unedited | R1 |
| The reviewer cannot write the reply's heading because it does not know the Plan record's ref | LWY-417.2 | by design the planner writes that heading when it posts: G16c, and S28 (LWY-417.1) | R1 |
| Mode `seams` still runs step 1 or step 6 of "The process, in order", and so reads the design doc or traces a story's own criteria | LWY-417.1 | S5 (with "steps 2 to 5" refused), S5b | R1 |
| One shared value gets a NOTE from the seam review and a BLOCKER from the per-story review at the same gate | LWY-417.1 | S15a (with the NOTE wording refused), S15c | R1 |
| A value the code already has is reported as having no writer | LWY-417.1 | S13d | R1 |
| A story alone at the gate is the writer of a value: the next seam review lists only what it reads and drops its BLOCKER unread | LWY-417.1 | S13e | R1 |
| DR's "Findings" rule (a story of the plan you traced) makes the reviewer drop a finding on a cited story | LWY-417.1 | S17b | R1 |
| The contract's fingerprint is computed with the "Proof of life" command, which hashes a string | LWY-417.1 | S23b | R1 |
| A reviewer that cannot read Leeway is given no titles and no `# Technical criteria` comment | LWY-417.1, LWY-417.2 | S1c; G12a to G12d | R1 |
| A seam reply with no proof of life, or after a changed tree, is posted | LWY-417.2 | G15a, G15b | R1 |
| A story held only by a seam BLOCKER, its own report titled PASS, is moved back to the plan step and gated again with nothing fixed | LWY-417.2 | G30a to G30c, G21g | R1 |
| A seam BLOCKER is fixed a second time after a session ended behind its `# BLOCKERs fixed` reply | LWY-417.2 | G30d | R1 |
| A seam BLOCKER adds to the count of RETURNs, or hides "Three RETURNs" | LWY-417.2 | G30f; `blocker-loop.test.mjs`, `report-per-story.test.mjs` and `plan-ends-at-planned.test.mjs` green, unedited | R1 |
| A story the seam review releases is never moved: the session that ran the review did not gate it | LWY-417.2 | G31a to G31c, G2d | R1 |
| The release moves a story whose own report did not pass, or one with a departure not settled | LWY-417.2 | G31c (refused: "Any other stays where it is"), G31d | R1 |
| A story of another project is held, or its items are changed, by this project's session | LWY-417.2 | G20g, G21h, G26g | R1 |
| A session changes a story of this project that is past the plan gate, to fix a seam BLOCKER | LWY-417.2 | G21i | R1 |
| A story of this project is held for ever because the fix belongs to a story of another project, which no review of this project re-gates | LWY-417.2 | G30g, with G7c and G7d: gating the held story again makes the review due | R1 |
| The cast's new words trip LWY-420's frozen pin T30 | LWY-417.2 | G25; `design-review.test.mjs` green, unedited | R1 |
| A reviewer that keeps failing the seam review's own check is re-spawned without end | LWY-417.2 | G13b3 | R1 |
| After a seam gate that failed twice, step 0's row matches again in the same session and the reviewer is spawned without limit | LWY-417.2 | G2c | R1 |
| A blocking relation added for a held story makes a task of a story past the gate wait on one that is not built | LWY-417.2 | G21j | R1 |
| The person is not told that the fix belongs in another story, or how the held one is released, and it stays held | LWY-417.2 | G21k | R1 |
| A repo on another agent keeps an old reviewer file that does not know `mode: seams` | the release chore, LWY-439 ("Release leeway-sdlc 0.3.3: version files, release notes, regenerated targets") | its "Negative case": the notes' upgrade paragraph names `sync-repo` and each of `contract`, `design` and `seams` as a mode name | R1 in that issue; here a stated limit |
| The reviewer files a row on a story it did not read (a writer not at the gate yet), and the gate re-spawns every reply | LWY-417.1, LWY-417.2 | S17c, with G13 | R1 |
| A newer seam review that did not read a story, or read it only as cited, drops that story's BLOCKER, and it reaches `ready` unfixed | LWY-417.2 | G6b, G6c, G21f | R1 |
| A story moved back to the plan step, or a `cancelled` one, is read half-planned as a cited story | LWY-417.1 | S10c | R1 |
| The review that closes a BLOCKER never reads the other story of the seam (it is past the gate and not cited), finds nothing and closes it | LWY-417.2, LWY-417.1 | G9c, G12e; S10d, S17d (the row names the other story, or the list has nothing to take) | R1 |

## Compound rules

| Rule | Where in the code | Condition | The check in which only it fails | Task |
|---|---|---|---|---|
| A seam review is due | PI step 8, "The seam review" (built here), first bullet | more than one story of the project is at the plan gate with a coverage report | G7a (and G4a: one story, none) | LWY-417.2 |
| | | one of those stories has a report newer than the seam review in force for it, or has none in force | G7b | LWY-417.2 |
| | second bullet | an open seam BLOCKER names a story of the project still at the gate | G7c (and G20f, G20g: past the gate or of another project, nothing is held or due) | LWY-417.2 |
| | | that story has a coverage report newer than the review the BLOCKER is of | G7d | LWY-417.2 |
| | both | the review in force for a story is the latest one that lists it with the kind `story` | G6a | LWY-417.2 |
| | both | a story counted is not `cancelled` and is not the Plan record | G4c | LWY-417.2 |
| A story may be moved to `ready` | PI step 8, "What it holds" and "After it is posted" (built here), on top of its own verdict (`PI:671`, `PI:719-725`) | no seam review is due | G20a, G31a | LWY-417.2 |
| | | no open seam BLOCKER names it | G20b, G23 | LWY-417.2 |
| | | (accepted) the review names it only with a NOTE, or not at all | G20c, G20e | LWY-417.2 |
| | | (accepted) it is past the gate, or of another project | G20f, G20g | LWY-417.2 |
| | | (accepted) a BLOCKER's row gives it only by ref, outside the `Story` column: not held by that row | G20h | LWY-417.2 |
| | | its own verdict lets it move | G31c for a story an earlier session gated (refused: "Any other stays where it is"); otherwise unchanged (`plan-moves-on-its-own.test.mjs`, unedited) | LWY-417.2 |
| | | no departure of it is unsettled (LWY-418, the head of step 8) | G31d ("the head of this step holds for it"); `departures.test.mjs`, pins P30a to P30c, unedited | LWY-417.2; LWY-418.2 |
| The seam reply is accepted | PI step 8, "The seam review", the gate of the reply (built here) | it is the agent's final message with the proof of life and a read log | G15a | LWY-417.2 |
| | | `git status --short` is what it was | G15b | LWY-417.2 |
| | | the read log holds every named story and task | G15c | LWY-417.2 |
| | | every finding's `Story` is a story in the read log | G13, G13b (refused: re-spawned, not posted; a second failure goes to the person, G13b3) | LWY-417.2 |
| | | (not conditions here) LWY-265's two checks of a plan's report | G14 | LWY-417.2 |
| A seam finding has reached its story | PI step 8, "Post it twice" (built here) | the story has a comment opening `# Seam findings of <record ref> c<N>` | G18 | LWY-417.2 |
| | | it is a reply to the latest coverage report, or top-level where there is none | G16c, G17 | LWY-417.2 |
| | | (not owed) the report gives the story only by ref, outside a `Story` column | G16c, G18a | LWY-417.2 |
| A seam BLOCKER is closed | PI step 8, "Which review counts" and "Fixing one" (built here) | a later seam review exists | G6b, G21f (refused: no reply and no coverage report closes one) | LWY-417.2 |
| | | that review lists the story in its read log with the kind `story` | G6c (refused: a review that did not check the story) | LWY-417.2 |
| | | (so that it can find the seam again) the BLOCKER's row names the other story | S17d | LWY-417.1 |
| | | (the same) it was given that story, pasted where the reviewer does not read Leeway | G9c, G12e; S10d | LWY-417.2; LWY-417.1 |
| A finding's row is filed on a story | DR, "Every finding names a story" (built here); PI, the gate of the reply | the story is in the read log | S17b, S17c; G13 | LWY-417.1; LWY-417.2 |
| | | (accepted) the story at fault was not read: the row is on the story read that meets it, and names the other | S17c | LWY-417.1 |
| A story is read as returned by a seam BLOCKER | PI step 0, item 4, "A seam BLOCKER returns its story too" (built here) | the window holds a coverage report | G30a | LWY-417.2 |
| | | an open seam BLOCKER names the story | G30a | LWY-417.2 |
| | | fewer than three reports are counted | G30b, G30f | LWY-417.2 |
| | | (accepted, not fixed again) a `# BLOCKERs fixed` reply already lists the BLOCKER | G30d | LWY-417.2 |
| | | (accepted, nothing to change) the fix was made in the other story of the seam | G30g | LWY-417.2 |
| A seam holds | DR, "Mode seams" (built here) | the value has a writing task | S13b; S10c (a writer whose story is not at the gate yet does not count); S12c (a `cancelled` story or task, in any project, does not count); S13d (accepted: the code already has it) | LWY-417.1 |
| | | name, label and shape are the same on both sides | S14b; S13e (the side a cited story reads is listed too) | LWY-417.1 |
| | | where there is a contract, the shared value has a row in it | S15a; S15c (accepted: the code already has it); S15b (accepted: no contract); S15d (accepted: shared by one story of this project with stories of another project alone, and still compared) | LWY-417.1 |
| | | two tasks of different stories on one file are joined by a chain of blocking relations | S16b; S12c (accepted: a `cancelled` story or task changes nothing) | LWY-417.1 |
| The seam review's verdict | DR, "Mode seams" (built here) | a BLOCKER reads RETURN | S20a | LWY-417.1 |
| | | none reads PASS | S20b | LWY-417.1 |
| | | no QUESTION is asked | S19, S26 | LWY-417.1 |

G30a is two assertions in the test, one per phrase ("Where the window holds a coverage report", "an open seam BLOCKER names the story"). G7c is the phrase on the BLOCKER and the phrase "still at the plan gate",
asserted apart.

## Sweeps

### Read paths

Every place that reads what this story writes, or a thing it could disturb, with its criterion and its test.

| Reader | What it reads | Change | Criterion | Test |
|---|---|---|---|---|
| PI step 8, "The seam review": "Which review counts", "When one is due", "What it holds", "After it is posted" | the Plan record's comments opening `# Seam review:`; each story's coverage reports and step | built here | AC-1, AC-2, TC-2 | G6a to G8b, G20a to G20g, G31a to G31d |
| PI step 8, "Which review counts" and the delegation's list of stories to read beside the named ones | each seam review's read log with its `Kind` column, and the rows of the open BLOCKERs | LWY-417.1 writes both (the template, S23, S25); the reader is built here | AC-2, TC-2 | G6a to G6c, G9c |
| A session that plans a story of another project | a comment on its story opening `# Seam findings of`, posted by this project's review | nothing reads it: it is a comment for a person, and that story's own gate is not changed by it (LWY-417 e2). Its re-review does not take it for a report's continuation | AC-2 | G20g, G26g; S3 |
| PI step 8, "Post it twice", the resume sentence | comments opening `# Seam findings of <record ref> c<N>` | built here | AC-2, TC-2 | G16 to G18 |
| PI step 0, the new start-table row | whether a seam review is due or a comment is missing | built here | TC-2 | G2a to G2d |
| PI step 0, the existing row "the plan gate" ("say it waits on the gate, and stop") | a story at the gate that no row above fits | no edit: a story a seam BLOCKER holds with nothing due, and a released story whose session ended before its move, both stand here, as a returned story and an unmoved one do today | AC-2 | G20b, G31d; `plan-ends-at-planned.test.mjs`, unedited |
| PI step 0, the start-table rows for QUESTIONs (`PI:61-62`) | "the latest report's verdict" of the story's coverage report | no edit to the rows; the move they lead to is held by the sentence added to "The QUESTIONs" | AC-2 | G23; `plan-ends-at-planned.test.mjs` "answered QUESTIONs are applied before the move", unedited |
| PI step 0, the count (`PI:67-81`) | comments opening `# Plan coverage:` in the window, less those with a `# BLOCKERs fixed` reply | no sentence edited: a seam report opens `# Seam review:`, a seam reply is not a report, and a `# BLOCKERs fixed` reply that lists seam BLOCKERs is read only as being there | TC-1, TC-3 | S21, S22; `blocker-loop.test.mjs:130`, `report-per-story.test.mjs` (P15, its count span) and `plan-ends-at-planned.test.mjs:146`, unedited |
| PI step 0, what follows the count ("gate it again", "fix what its BLOCKERs name") | the count, and now whether an open seam BLOCKER names the story | one paragraph added after the count paragraph: such a story is handled as the case "One or two" | AC-2, TC-2 | G30a to G30g |
| PI step 3, "The design review", its window and first row (LWY-420) | whether the story came back from the plan gate | no edit: step 0's new paragraph says a story a seam BLOCKER returned is one | TC-2 | G30e; `design-review.test.mjs`, unedited |
| PI "The developer interview", "Where it stands", the row for a `# Interview closed` | "Where a BLOCKER … opens a decision nobody was asked" | no edit: a seam BLOCKER whose fix needs a decision goes out there | AC-2 | G30e, G21c; `developer-interview.test.mjs`, unedited by this story |
| PI step 8, "Post the full report" and the wording loop (`PI:671-683`) | the story's verdict; the BLOCKERs to fix | one paragraph added, no sentence edited | AC-2, TC-2, TC-3 | G22, G21a; `blocker-loop.test.mjs`, `report-per-story.test.mjs` unedited |
| PI step 8, "The QUESTIONs", the move (`PI:719-725`) | the verdict PASS WITH DECISIONS and the `# QUESTIONs applied` reply | one sentence added at the end | AC-2 | G23; `moves-when-asked.test.mjs`, `plan-moves-on-its-own.test.mjs` unedited |
| PI step 8, its head paragraph (LWY-418) | the story's `# Departures` list and whether each line in force is settled, before a move | no edit: it holds a move on its own, beside the seam review | AC-2 | `departures.test.mjs` unedited |
| PI step 0, item 2 | which writes are made as the reviewer | the seam review added inside the brackets | TC-1 | G1; `shared-contract.test.mjs`, `design-review.test.mjs` unedited |
| DR "Re-review" (`DR:32-35`, `DR:99-109`) | the previous report and its continuation, a reply by the reviewer | one sentence: a `# Seam findings of` reply is not one | TC-1 | S3; `re-review.test.mjs` unedited |
| DR "The process, in order", steps 1 to 6, and "Findings" | the design doc, the Plan record's `# Shared contract review:` comments, every criterion; which story a finding may name | no edit: the mode says none of the process applies and that the "Findings" rule on a traced story is not used | AC-3, TC-1 | S5, S5b, S17b; `report-per-story.test.mjs`, `shared-contract-reviewer.test.mjs`, unedited |
| RUN, preconditions (`RUN:1092-1102`) | a comment by the reviewer opening `# Plan coverage:`; comments opening `# QUESTION … of c<report>`; the reply opening `# QUESTIONs applied` | no edit: the seam review adds none of the three and changes none. A story a seam BLOCKER holds is still at the plan gate, which RUN refuses | TC-3 | G28; S21; `plan-ends-at-planned.test.mjs` "run reads the plan gate from the step and from the record", unedited |
| PROCESS, "The plan gate" (`PROCESS:194-214`), "The cast", "Records", read by every skill as the contract | what the gate does | section 3 | AC-1 to AC-3 | G25, G26a to G26i, G27; `plan-ends-at-planned.test.mjs` and `design-review.test.mjs` (T30, T32) unedited |
| LWY-422 (the next story) | the `seams` mode asks no QUESTION, so its mark has no place there; its step 0 row is placed below this story's row | none here | the shared contract, "Fixed forms" | S19, S26; G2a |
| LWY-421 (the story after it) | the seam review as one more delegation that can be due beside another story's design review; its live proof, part 2, moves a story a seam BLOCKER names back to the plan step, where step 0's new paragraph now decides | none here | LWY-421's own | LWY-421's |
| A person on a story's page | the story's seam findings | built here | AC-2 | G16c, G17 |

What this story reads, and who writes it:

- The shared contract's path or "none" in a delegation, the file's `## Names` table (`Name | Kind | Written by |
  Read by`), the `**Shared contract:**` line and its fingerprint: LWY-416 (the contract, "The shared contract
  file", "The reviewer's report" and "What the planner is given to the reviewer").
- The word `mode` in a delegation and the modes paragraph of "What you receive": LWY-416. The `design` entry and
  the section this one sits after: LWY-420.
- The title line of a story's coverage comment as "the story's latest coverage report", the two bullets of
  "Gate the reply" that this review names as not applied, and the paragraph "Each story is moved on its own
  verdict" this story's paragraph follows: LWY-265.
- The two departure preconditions of "Delegate to the divergence reviewer" that this delegation names as not its
  own, and the paragraph at the head of step 8: LWY-418 (the shared contract, "Fixed forms").
- Step 0, item 2's sentence with its brackets: LWY-416, then LWY-420.
- A story's latest coverage report and its `cN`: exist (`PI:661-664`).
- The Plan record's ref: exists (`PI:198-199`, `Plan record: <ref>` in the project description).
- The command under "Mode contract", and step 6's sentence that names it: LWY-416.1.
- Step 0's count paragraph and its case "One or two": LWY-265 and existing text. LWY-420's sentences on a story
  that came back from the plan gate: LWY-420.2.
- The `# Technical criteria` comment and the titles that are pasted: exist.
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
  with "move". That goes for "After it is posted" too: it names the two sections whose move it is and writes no
  command. LWY-417.2 runs it unedited.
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
  release): step 0 item 2's sentence on the reviewer's reports is theirs. LWY-416's pin S26 reads three phrases of
  it ("The reviewer's reports (the gate's coverage report", "the shared contract's review", "are the only writes
  made `--as <alias>/reviewer`") and LWY-420's pin T1 reads "and a story's design review)" with the closing
  bracket. This story adds "the seam review with each story's seam findings," before "and a story's design
  review", so all four phrases stand. `departures.test.mjs` pins the head of step 8 (P30a to P30c) and the
  precondition paragraph of "Delegate" (P21, P22): neither is edited. LWY-417.2 runs the three unedited.
- `scripts/build-targets.mjs --check`: both tasks regenerate `targets/agents/` (DR: seven copies; PI and PROCESS:
  one each).
- RUN: unaffected, because a held story stays at the plan gate, and a person may still pass the gate over a
  BLOCKER (`PI:727`).
- Plans already at the gate when 0.3.3 arrives: a project with more than one story at the gate and no seam review
  has one due at the next `plan-implementation` on it ("or has none in force"). Stories already at
  `ready` are not touched. Owner: LWY-417.2 (G7b).
- A project planned before LWY-416, with no shared contract: the path is "none", check 2 compares the task texts,
  and no NOTE is written for an unlisted value. Owner: LWY-417.1 (S15b).
- Writes to another project: a finding that names a cited story is posted on that story. It is a comment, it
  holds nothing there and it moves nothing (LWY-417 e2). Owner: LWY-417.2 (G20g).
- `plugin/test/design-review.test.mjs` (LWY-420.2): T30 reads the cast's "Owns" cell and T32 the paragraph LWY-420
  adds to "The plan gate". This story joins its words to the cell with "; and, where " and adds a paragraph of its
  own after LWY-420's. Owner: LWY-417.2 (G25), which runs the file unedited.
- `plugin/test/report-per-story.test.mjs` (P15 and its count span), `blocker-loop.test.mjs:130` and
  `plan-ends-at-planned.test.mjs:146` read step 0's count paragraph up to "Three or more: do not re-plan". The new
  paragraph sits after that sentence, so none reads it. Owner: LWY-417.2 (G30a).
- The 20,000-character comment cap: the report on the Plan record goes across a comment and a reply. Owner:
  LWY-417.2 (G19).
- A repo on another agent, before `sync-repo`: its wired reviewer file does not know `mode: seams`. Owner: the
  release chore, LWY-439 (the hazard table's last row).
- No migration, so nothing to time.

### Completeness

- No screen, so no phone frame.
- No migration.
- `run` keeps the plan branch current, merging the integration branch into it before the run starts, and reads
  "blocked by" as merged into the plan branch, not as a person's step.
