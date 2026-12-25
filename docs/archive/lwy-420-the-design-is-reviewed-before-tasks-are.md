# LWY-420: the design is reviewed before tasks are written

The design doc for LWY-420 of the project "leeway-sdlc 0.3.3" (plan branch `feat/p_afd11b27-leeway-sdlc-0-3-3`, in
`leeway-run/leeway-sdlc`). It adds one review inside the plan step. No screen.

It is written under the shared contract, `docs/archive/afd11b27-shared-contract.md`. Every mode name, comment
opening and order below is that file's, cited by name and not restated: "The reviewer's modes" (the `design` row),
"Comment openings" (`# Design review: …`, `# Design BLOCKERs fixed`, `# Departures`), "What the planner is given to
the reviewer", "The order in the plan step" (item 3) and "Build order of this release".

Abbreviations are the contract's: **PI**, **DR**, **RUN**, **PROCESS**. Line numbers are of the plugin at 0.3.2
(`35a1b16`). LWY-265, LWY-418 and LWY-416 edit PI and DR before this story, so each task finds its place by the
heading or the quoted sentence, not by the number.

## Decisions it rests on

- **LWY-420 e1**: the reviewer's verdict decides, inside the plan step. Nothing below sets a step or a status, and
  nothing asks a person to approve a design.
- **LWY-420 c4** (interview closed): the two open questions for dev are settled from the code, below under
  "Tradeoffs".
- **The shared contract, "Decisions it rests on"**: the design review is a mode of `sdlc-divergence-reviewer`, not
  a new agent.
- **The story's "Out of scope"**: the plan gate's limits apply to how often a design is returned.

## What exists today

- **One review, after the tasks.** PI step 3 writes the design doc and the technical criteria (`PI:328-381`), step
  5 creates the tasks (`PI:508-517`) and step 8 is "The last step, once the whole hierarchy exists" (`PI:595`).
  Nothing reads the design between step 3 and step 5.
- **The reviewer cannot read a design without tasks.** DR has two modes, `full` and `re-review` (`DR:99-109`). Its
  step 3 maps each criterion to a task (`DR:138-147`), so a story with no tasks would get one BLOCKER per criterion.
  "Nothing else" bounds its inputs (`DR:29`). Its description says "Use once per plan, at the end of
  plan-implementation" (`DR:3`).
- **A report's opening is state.** PI step 0 counts comments opening `# Plan coverage:` toward "Three RETURNs"
  (`PI:67`, `PI:78-81`), and RUN reads one as proof the gate ran (`RUN:1092-1094`). The contract gives the design
  review its own opening for that reason.
- **A story at the plan step with criteria reads as a re-plan.** `PI:66`: "A story at the plan step that already
  has tasks or technical criteria is a re-plan". A session that ended after the criteria and before the tasks has
  no rule of its own.
- **The gate's fix loop.** `PI:680-683`: at most 2 automatic rounds follow the gate's first report, each fix
  recorded in a reply opening `# BLOCKERs fixed`. This story copies that form for a design.
- **QUESTIONs.** `PI:688-725` posts each as a comment opening `# QUESTION <n> of c<report>` with one escalation, and
  the reply `# QUESTIONs applied` makes them applied. The last paragraph then moves the story to `ready`
  (`PI:719-725`). A design review's QUESTIONs must use the first part and not the move.
- **Who writes as the reviewer.** `PI:28-29`: "The gate's coverage report is the one write made
  `--as <alias>/reviewer`." LWY-416 widens that sentence first (the contract review); this story adds to it.
- **PROCESS** names the reviewer's one product, the coverage report (`PROCESS:29`), the plan step's work
  (`PROCESS:129`), the gate (`PROCESS:189-221`) and its record (`PROCESS:487`).

## The design

### 1. The reviewer's mode `design` (DR)

**"What you receive, and what you must not"** (`DR:24-64`). LWY-416 adds a last paragraph there, "A mode other than
`full` or `re-review` has its own inputs, and nothing else", which lists mode `contract`. This story adds the next
mode to that paragraph, in the same form:

> `design`: one story's ref, the path to its design doc, the doc map, the `cN` of the story's `# Departures`
> comment, the shared contract's path or `none`, how to read Leeway, and, on a later round, the `cN` of your
> previous design review. No task ids, no held stories and no task-size guidance come with it, because no task is
> read in this mode.

**A new section `## Mode design: one story's design, before its tasks`**, named in the form of LWY-416's `## Mode
contract: the shared contract alone` and placed after it, before `## The process, in order`:

> ## Mode design: one story's design, before its tasks
>
> When your prompt names the mode `design`, no task has been written yet, by design. You check **one story's design
> against that story**, so that a wrong decision is fixed in one page and not in every task that repeats it.
>
> Read the story body and every comment on it, its technical criteria (step 2 below, as written), the design doc in
> full, the `# Departures` comment your prompt names, and the shared contract where your prompt gives a path. **Read
> no task, even where the story has some:** a re-plan's tasks were cut from the last design. Steps 3 to 6 below are
> not run, and a criterion with no task is not a finding in this mode.
>
> Four checks, each on every clause:
>
> 1. **Every acceptance criterion has a place in the design.** For each `AC-n`, rule bullet by rule bullet, name the
>    heading of the design doc that says how it is delivered. A clause with no place is a BLOCKER.
> 2. **No clause is placed other than as worded.** Where the design would deliver a clause differently from its
>    words, that is a departure and a BLOCKER, on the `# Departures` list or not: an accepted departure is already
>    in the body, so what you find is one nobody accepted. Say whether the list carries it. A story with no
>    `# Departures` comment at the `cN` your prompt gives is a BLOCKER too.
> 3. **The design decides nothing that is the product owner's.** A sentence of the design doc, or a `TC-n`, that sets
>    what the user sees or gets (a cap, a default, a hidden state, a dropped behaviour, who may do it) is the product
>    owner's, unless an `AC-n` states it or an answered escalation the doc links decided it. One that nobody decided is a QUESTION. So is a design that settles a line the story marks `OPEN:`.
> 4. **Nothing in the design is left open.** A choice the doc names and does not make ("to be decided", two
>    alternatives with no pick) is a BLOCKER: every task cut from it would make the choice again.
>
> The hazard register, `## Compound rules` and `## Sweeps`, where the doc already has them, are not judged in this
> mode: they name tasks and tests, and the plan gate's review traces them. Say so under "Not examined".
>
> **A later round** reads your previous design review by its `cN`, rereads the story and the design doc in full (the
> doc has no fingerprint), and adds `## Earlier findings` as a re-review does. You never read the planner's reply to
> it, the one opening `# Design BLOCKERs fixed`.
>
> The tags and the verdict rules below apply as written: RETURN on any BLOCKER, PASS WITH DECISIONS on a QUESTION
> and no BLOCKER, PASS when every clause is placed and the findings are NOTEs only. The report is the design
> review's own template ("The report"). It never opens with `# Plan coverage:`.

**A new fenced template** under `## The report`, after the existing one and after LWY-416's, under the line "In the
mode `design` the report is this instead" (LWY-416's form). Its first line is the contract's, character for character.

````markdown
```markdown
# Design review: PASS | PASS WITH DECISIONS | RETURN — <story>

<proof of life output, verbatim>

## Read log
| Item | Kind | Title, verbatim | Read via | Criteria found | Fingerprint |
|---|---|---|---|---|---|
Design doc: `<path>`. Shared contract: `<path>`, or none.

## Earlier findings
A later round only. Every finding of the previous design review, closed or not closed.
| Finding | Status | Why |
|---|---|---|

## Departures read
The same table as in the plan coverage report, for this one story.

## Where each criterion sits
| Criterion | Clause, quoted | Where in the design doc | Status |
|---|---|---|---|
| AC-1 <short name> | "<rule bullet>" | "<heading>" | placed / no place / placed other than worded |

## Product decisions in the design
| Where | What it sets for the user | Decided by |
|---|---|---|
| "<heading>" or `TC-n` | | `AC-n` / `<ref> eN` / nobody |
Write "none" when the design sets nothing the user sees.

## Left open
Each choice the doc names and does not make, quoted, or "none".

## Findings
| # | Tag | Finding | Location | What would close it |
|---|---|---|---|---|

## Questions for the human
As in the plan coverage report: one question a person can answer in a line, its options and the advice.

## Not examined
Always: the tasks, the hazard register, the compound rules and the sweeps. The plan gate's review traces them.

## Summary
The verdict in two or three sentences.
```
````

- The findings table has no Story column: the mode reads one story, so every finding is that story's.
- `## Departures read` is LWY-418's section (the contract, "The reviewer's report"); this template names it and
  does not define it.
- The line LWY-422 adds under each QUESTION is LWY-422's to add here too (the contract says "every mode that can
  ask a QUESTION"). This story does not write it.

**The frontmatter description** (`DR:3`) is not edited: LWY-416 rewords its "Use" sentence to cover "the other plan
reviews plan-implementation names by mode", and its design doc says the later modes need no further edit.

### 2. The planner's side (PI)

**Step 0, item 2** (`PI:28-29`): LWY-416 turns the sentence into "The reviewer's reports (the gate's coverage report,
and the shared contract's review) are the only writes made `--as <alias>/reviewer`." This story adds to the list in
its brackets: "a story's design review".

**Step 0, item 3**, the table row for `params.designDoc: true` (`PI:41`) becomes:

> | a `plan` step with `params.designDoc: true` | step 3 writes the design doc, and has it reviewed before any task is created ("The design review") |

**Step 0, item 4**, one sentence after "…is a re-plan: read step 1's note on it." (`PI:66`):

> Where its type writes a design doc, read where its design review stands as well (step 3, "The design review"): a
> story with criteria and a design that has not passed gets no task yet.

**Step 3 gains a last subsection**, after "A story whose criteria are in a comment" (`PI:370-381`) and before
`## 4.`:

> ### The design review
>
> **Only where the type's `plan` step has `params.designDoc: true`.** A type whose plan step writes no design doc
> gets no design review: its tasks are written from the technical criteria, as before.
>
> **At the plan step, no task is created and no existing task is changed for a story whose design has not passed.**
> Once the design doc and the technical criteria are written, a fresh **sdlc-divergence-reviewer** reads them against
> the story in mode `design`, delegated as `HARNESS.md` describes, with the governed-agent marker as in step 8. The
> verdict decides, inside the plan step: the story stays at the plan step whatever the verdict, no step and no
> status is set here, no person approves the design, and no escalation asks for the decision.
>
> Pass: `mode: design`; the story ref; the path to the design doc; the `cN` of the story's `# Departures` comment;
> the shared contract's path, or "none"; the doc map with each doc's state; how it reads Leeway, as step 8 says; and,
> on a later round, the `cN` of the previous design review. **Never your summary**, as in step 8: not why the design
> is right, not what you fixed. The task-size guidance, the sweeps' location and step 8's `## Compound rules`
> precondition are not part of this delegation: those are written in step 4, after the design has passed.
>
> Gate the reply as step 8, "Gate the reply", says, with this read log: the story, with its title as Leeway holds
> it, the `# Technical criteria` comment where the body points to one, and the design doc's path. A read log that
> lists a task is re-spawned: no task is read in this mode. Post the whole report on the story
> `--as <alias>/reviewer` (`comment add <story> --stdin body`). It opens `# Design review:`.
>
> **Where it stands, from Leeway alone.** A story's design reviews are its comments opening `# Design review:`
> posted since the latest of step 0's four marks and its latest coverage report (`# Plan coverage:`). That is the
> design's window. The first row that fits decides:
>
> | In the window, the story has | So |
> |---|---|
> | no design review | write the design doc and the technical criteria where they are not written, then delegate |
> | a latest design review that reads PASS | the design has passed: carry on at step 4 |
> | a latest that reads PASS WITH DECISIONS | its QUESTIONs go out, are waited on and are applied as step 8, "The QUESTIONs", says, with the design review as the report (`# QUESTION <n> of c<report>`, then the reply `# QUESTIONs applied`). They move nothing. With every one answered and that reply posted, the design has passed |
> | a latest that reads RETURN, with a reply opening `# Design BLOCKERs fixed` | a session ended between the reply and the next review: delegate again now, change nothing first and post no second reply |
> | a latest that reads RETURN with no such reply, and fewer than 2 design reviews of the window with one | fix it (below), reply, and delegate again |
> | a latest that reads RETURN with no such reply, and 2 design reviews of the window with one | the design has stopped: say so in the session, with the review's `cN` and its open BLOCKERs, and write nothing |
>
> **Fixing a RETURN.** Read the design doc and the criteria again first: a BLOCKER a session already fixed is listed
> in the reply, not fixed twice. Change the design doc, or your *Technical criteria* as this step writes them, and
> nothing else. A BLOCKER whose fix needs a decision nobody was asked is not decided here: a product one is a step
> 1 gap, any other goes out as the interview's next round, and the fix follows the answer. Then reply to the review
> (`comment add <story> --parent cN --stdin body`) with a body opening `# Design BLOCKERs fixed`: one line per
> BLOCKER, its number and the change. Then delegate again, to a fresh reviewer given that review's `cN`.
>
> **The plan gate's limit applies.** At most 2 automatic rounds follow the first design review of the window, and
> a third never starts. A stopped design is planned again only when the person asks in the session: post the
> `# Re-plan requested` comment step 8 describes, which starts a fresh window, and carry on from step 0.
>
> **It does not replace the plan gate.** Step 8 still runs on the finished task list. A design review is never
> counted as a coverage report: it does not open with `# Plan coverage:`.
>
> Each story has its own design review: one story's review neither holds nor moves another.

**Step 5, item 5, "The tasks"** (`PI:508`), one sentence after the one LWY-416 adds there:

> Where the type writes a design doc, not before the story's design has passed (step 3, "The design review").

**Step 8, "The QUESTIONs"**, a paragraph of its own after "A story already at `ready` is not moved again."
(`PI:725`):

> **A design review's QUESTIONs** (step 3, "The design review") are posted, waited on and applied by this section,
> with the design review as the report. They move no story: the story stays at the plan step, and its tasks are
> written next.

**"Done when"** (`PI:762-767`), one sentence:

> Every planned story whose type writes a design doc has a design review that passed, posted before its first task.

### 3. PROCESS

- **The cast**, the Divergence reviewer's "Owns" cell (`PROCESS:29`), as LWY-416 leaves it, gains: "and, before a
  story's tasks exist, the design review of its design doc".
- **The `plan` row** (`PROCESS:129`) gains: "Where the step writes a design doc, the divergence reviewer reviews it
  against the story before any task is created, and its verdict decides inside this step ("The plan gate")."
- **"The plan gate"**, a paragraph after the numbered list and before "**Why.**" (`PROCESS:214`):

  > **The design review comes first, inside the plan step.** For a type whose plan step writes a design doc, the
  > divergence reviewer reads the story, the design doc and the technical criteria in mode `design` before any task
  > is created. Its report is a comment on the story opening `# Design review:`, posted as the reviewer. On a PASS
  > the planner writes the tasks at once. On a RETURN it fixes the design, replies `# Design BLOCKERs fixed` and has
  > it reviewed again, at most 2 times, and no task is written meanwhile. Its QUESTIONs are posted, waited on and
  > applied as the plan gate's are. No step is added, no person approves the design, and the plan gate's review
  > still runs on the finished task list.

- **"Records"**, a new row after the plan gate row (`PROCESS:487`). The plan gate row itself is pinned near
  verbatim and is not edited:

  > | design review | the report as a comment on the story by `<div>/reviewer`, opening `# Design review:`; the planner's fix as a reply to it opening `# Design BLOCKERs fixed`; its QUESTIONs as the plan gate's; no step and no status is set |

### 4. What is not edited

RUN, `plugin/HARNESS.md`, `scripts/targets.mjs`, the guard's agent list, the task and story templates, PI's
frontmatter description (1,021 of 1,024 characters) and the six-row table of "Where it stands, from Leeway alone".

## Tradeoffs

- **A mode, not an agent** (open question 1). The contract decided it for all three new reviews. The cost is a
  longer DR, whose steps 3 to 6 the mode must switch off in words.
- **The review sits at the end of step 3, before step 4.** The contract's order says "design doc and technical
  criteria, then the review". At that point the hazard register, the compound rules and the sweeps name tasks that
  do not exist, so the mode does not judge them. What is lost: a hazard nobody owns is still found only at the plan
  gate.
- **Two automatic rounds, then a quiet stop** (open question 2). The story's "Out of scope" says the plan gate's
  limits apply, so the design copies the gate's loop: a first review and at most 2 more. After that the story stops
  at the plan step with its latest design review on it, and a person asks for another round in the session, as for
  a stopped story today (`PI:745-749`). No new escalation is added, so no pinned raise site or escalation type
  changes. What is lost: the stop is visible on the story only as a RETURN comment. This is the one choice listed
  for a person in the drafter's report.
- **A pass is read from the window, not from a hash of the design doc.** The design's window ends at the story's
  latest coverage report, so every return from the plan gate to the plan step gets a fresh design review before a
  task is created or changed. That costs one short review per returned plan. The other way (a fingerprint of the
  doc in the report) would need the reply `# QUESTIONs applied` to carry a fingerprint too, since applying an
  answer changes the doc.
- **A design changed inside one visit to the plan step, after its pass, is not reviewed again.** Only an applied
  QUESTION does that, and the plan gate's review rereads the design doc in full every time (`DR:105`).
- **The gate's wording loop is untouched.** It runs with the story at the plan gate, edits existing items and
  creates no task, so the rule "at the plan step" does not reach it.
- **Text pins prove what the skill says, not what a session does.** One real planned story shows the order; see
  each task's Evidence.

## Sequence

1. LWY-420.1: DR's mode `design`, its inputs, its section and its template. Blocked by the last task of
   LWY-416 (the contract's build order; both edit DR and its seven generated copies).
2. LWY-420.2: PI's step 3 subsection and the sentences around it, PROCESS. Blocked by LWY-420.1: the planner's
   text names the mode and the template the first task writes.

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| The design review is counted as a coverage report, so "Three RETURNs" or RUN's gate check misfires | LWY-420.1 | `plugin/test/design-review-agent.test.mjs`: the design template's first line is the contract's, and `# Plan coverage:` appears in exactly one fenced template of DR | R1 |
| In mode `design` the reviewer still maps criteria to tasks and returns one BLOCKER per criterion | LWY-420.1 | same file: the section says steps 3 to 6 are not run and that a criterion with no task is not a finding | R1 |
| The reviewer reads a re-plan's old tasks and judges the new design by them | LWY-420.1 | same file: "Read no task, even where the story has some" | R1 |
| The reviewer reads the planner's account of its fix | LWY-420.1 | same file: it never reads the reply opening `# Design BLOCKERs fixed` | R1 |
| A departure passes the design review, on the list or off it | LWY-420.1 | same file: check 2 is a BLOCKER "on the `# Departures` list or not", and a missing list is a BLOCKER | R1 |
| The new paragraphs break the pins on "What you receive" or the first report template | LWY-420.1 | `re-review.test.mjs`, `question-options.test.mjs`, `planning-sweeps-more.test.mjs`, `task-size.test.mjs` green with no edit (`git diff --stat` shows none) | R1 |
| A task is created before the design has passed | LWY-420.2 | `plugin/test/design-review.test.mjs`: the rule sentence in step 3, the sentence in step 5 item 5, and "Done when" | R1 |
| A type with no design doc gets a design review, or is held waiting for one | LWY-420.2 | same file: the section's first paragraph, one pin for "no design review" and one for "as before" | R1 |
| A design QUESTION's answer moves the story to `ready` | LWY-420.2 | same file: "They move no story" in "The QUESTIONs"; `moves-when-asked.test.mjs` green with its tally `{plan: 3, ready: 5, build: 0}` unedited | R1 |
| A session that ended between the fix reply and the next review fixes twice, or replies twice | LWY-420.2 | same file: the row "RETURN, with a reply" says delegate again, change nothing, post no second reply | R1 |
| A third automatic round starts | LWY-420.2 | same file: "At most 2 automatic rounds", "a third never starts", and the last row of the table | R1 |
| The plan gate's review is skipped because the design passed | LWY-420.2 | same file: "It does not replace the plan gate" in PI and "still runs on the finished task list" in PROCESS | R1 |
| LWY-265's precondition "no `## Compound rules` section, no delegation" blocks the design review, which runs before step 4 writes that section | LWY-420.2 | same file: the delegation paragraph says the precondition is not part of this delegation; `compound-rules.test.mjs` green | R1 |
| New wording reads as an unpaired raise, or adds a move | LWY-420.2 | `skills-wait.test.mjs` and `moves-when-asked.test.mjs` green with no edit | R1 |
| A step is added to the process, or a person is asked to approve | LWY-420.2 | `design-review.test.mjs`: "no step and no status is set here", "no person approves"; PROCESS's paragraph says "No step is added" | R1 |

## Compound rules

| Rule | Where in the code | Condition | The check in which only it fails | Task |
|---|---|---|---|---|
| A task may be created for a story at the plan step | PI step 3, "The design review" (built here) | the type writes a design doc; else the rule does not apply | pin: a type with `designDoc` false or absent gets no design review and its tasks are written as before | LWY-420.2 |
| | | a design review exists in the window | pin: the row "no design review" leads to "delegate", not to step 4 | LWY-420.2 |
| | | the latest one reads PASS, or PASS WITH DECISIONS with every QUESTION answered and `# QUESTIONs applied` posted | pins, one each: the RETURN rows never reach step 4; the PASS WITH DECISIONS row needs the reply | LWY-420.2 |
| An automatic design round may start | same section (built here) | the latest review reads RETURN | pin: the PASS row starts no round | LWY-420.2 |
| | | it has no `# Design BLOCKERs fixed` reply | pin: the row with a reply delegates and fixes nothing | LWY-420.2 |
| | | fewer than 2 reviews of the window have that reply | pin: the row with 2 writes nothing | LWY-420.2 |
| | | every BLOCKER's fix needs no decision | pin: a BLOCKER that needs a decision goes to step 1 or the interview's next round | LWY-420.2 |
| The design review's verdict | `DR:213-219`, applied in mode `design` | a BLOCKER (checks 1, 2, 4) reads RETURN | pins, one per check: no place; a departure, on the list or not; left open | LWY-420.1 |
| | | no BLOCKER and a QUESTION (check 3) reads PASS WITH DECISIONS | pin: a product decision nobody made is a QUESTION, not a BLOCKER | LWY-420.1 |
| | | neither reads PASS | pin: "PASS when every clause is placed and the findings are NOTEs only" | LWY-420.1 |

## Sweeps

### Read paths

Who reads what this story writes:

- **`# Design review:` comments** are read by PI step 3's own table (LWY-420.2) and by a later design round's
  reviewer through its `cN` (LWY-420.1). LWY-421 reads them too (the contract, "Comment openings"); that is
  LWY-421's task, and it reads the opening this story writes.
- **`# Design BLOCKERs fixed` replies** are read by PI step 3's table for the round count (LWY-420.2). The reviewer
  never reads them (LWY-420.1, its pin).
- **PI step 0's count of coverage reports** (`PI:67`) and **RUN's "The gate is recorded"** (`RUN:1092`) read only
  `# Plan coverage:`. Neither reads a design review: the hazard's pin on the template's first line holds it.
- **`# QUESTION <n> of c<report>` comments keyed to a design review** are read by "The QUESTIONs" (LWY-420.2's
  paragraph). RUN reads only those keyed to the latest coverage report (`RUN:1098-1100`), so a design QUESTION
  never holds a run. Step 0's two QUESTION rows (`PI:61-62`) apply only at the plan gate or at `ready`, so they do
  not fire for a story at the plan step.
- **The interview's table** (`PI:228`) reads any open escalation of the story as "wait": an open design QUESTION
  is such a one, which is the wanted result.

What this story reads and who writes it:

- The `# Departures` comment and its `cN` in the delegation: LWY-418 (the contract, "Comment openings" and "What
  the planner is given to the reviewer").
- The shared contract's path or "none", and the word `mode` in a delegation: LWY-416 (same contract sections).
- `## Departures read`: LWY-418 (the contract, "The reviewer's report").
- `## Compound rules` and its delegation precondition: LWY-265.
- Step 0's four marks and the `# Re-plan requested` comment: exist (`PI:67-76`, `PI:745-749`).

### Blast radius

- `plugin/test/re-review.test.mjs`: pins "What you receive", `## Re-review` and the first fenced block after
  `## The report`. LWY-420.1 adds a paragraph and a later fenced block, and runs it unedited.
- `plugin/test/question-options.test.mjs`: slices DR from the first `## Questions for the human` to
  `## Not examined`, which is the existing template. LWY-420.1 runs it unedited.
- `plugin/test/planning-sweeps.test.mjs`, `planning-sweeps-more.test.mjs`, `task-size.test.mjs`: pin phrases in
  "What you receive", step 6 and the tag table. LWY-420.1 edits none of those sentences and adds no size word to
  the BLOCKER or QUESTION rows (it does not edit the tag table).
- `plugin/test/skills-wait.test.mjs`: scans PI for "raise it / one / the / a …". LWY-420.2's text uses none of
  those wordings ("go out", "are posted"), and runs it unedited.
- `plugin/test/moves-when-asked.test.mjs`: the tally of step and status writes in PI. LWY-420.2 writes no
  `--step` and no `--status`, and runs it unedited.
- `plugin/test/developer-interview.test.mjs`: slices step 3 from its heading to `### The technical criteria`, and
  pins the six-row table. LWY-420.2 adds its subsection after "A story whose criteria are in a comment" and edits
  neither.
- `plugin/test/blocker-loop.test.mjs`: reads "Post the full report" and step 0's window paragraph. Unaffected,
  because LWY-420.2's "at most 2" sentence is in step 3 and the window paragraph is not edited.
- `plugin/test/plan-ends-at-planned.test.mjs`, `plan-moves-on-its-own.test.mjs`: pin PROCESS's gate item 3 and the
  Records plan gate row near verbatim. LWY-420.2 adds a paragraph and a row, and edits neither.
- `plugin/test/self-check.test.mjs`, `escalation-recommends.test.mjs`, `parallel-waits.test.mjs`: unaffected,
  because step 8's trace, the escalation types and the waiting sites are not edited.
- `plugin/test/no-markers.test.mjs`: the new template carries no HTML comment (LWY-420.1 runs it).
- `scripts/build-targets.mjs --check`: both tasks regenerate `targets/agents/`; DR is built into seven copies, PI
  into one, PROCESS into one.
- RUN and `sdlc-install`: unaffected, because neither reads a design review.
- Stories already at the plan gate or at `ready` when 0.3.3 arrives: unaffected, because the rule binds only a
  story at the plan step. A story at the plan step with tasks and no design review gets one review before its next
  task is created or changed.
- Other agents (the six targets): a repo that has updated the skills and not yet run `sync-repo` has an old
  reviewer that does not know mode `design`. The release chore's notes say to run `sync-repo`; this story adds no
  sync-repo row (the code map, section 8).
- No migration, so nothing to time.

### Completeness

- No screen, so no phone frame.
- No migration.
- `run` keeps the plan branch current, merging the integration branch into it before the run starts, and reads
  "blocked by" as merged into the plan branch, not as a person's step.
