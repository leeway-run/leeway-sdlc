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
- **LWY-420 e2**: a design still returned after its two automatic rounds is put to the person as one escalation
  on the story, so the stopped story is on their turn. It is modelled on "Three RETURNs" (`PI:727-749`).
- **LWY-420 e3**: the one real planning session that shows the order is run by the orchestrator, the session
  running the build, before LWY-420.2 merges. The implementer does not produce it.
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

Changed while LWY-420.1 was built: the mode's section says its own reading replaces that of step 1 and of "What you
receive", which both name every task (TC-1, pin A20).

Changed while LWY-420.1 was built: the mode's section says a design doc without a hazard register, compound rules or
sweeps is not a finding, since they are written after this review (TC-1, AC-2, pin A21).

Changed while LWY-420.1 was built: check 3 says that for a `TC-n` it stands in place of step 2's QUESTION, so a
decided one is not asked again (AC-1, pin A22).

Changed while LWY-420.1 was built: check 4 says a line marked `OPEN:` that the design leaves unbuilt, and says so,
is not an open choice, and that its place under check 1 is the heading that says so, so the line also counts as
placed for the verdict (AC-1, pin A23).

Changed while LWY-420.1 was built: the template's questions allow "none marked" where the reviewer has no pick, as
the coverage report's do (TC-1, pin A24), and a blank line keeps "Design doc:" out of the read log's table (TC-1,
pin A25).

**"What you receive, and what you must not"** (`DR:24-64`). LWY-416 adds a last paragraph there, "A mode other than
`full` or `re-review` has its own inputs, and nothing else", which lists mode `contract`. This story adds the next
mode to that paragraph, in the same form:

> `design`: one story's ref, the path to its design doc, the doc map, the `cN` of the story's `# Departures`
> comment, the shared contract's path or `none`, how to read Leeway, and, on a later round, the `cN` of your
> previous design review. No task ids, no held stories, no sweeps, no compound rules and no task-size guidance
> come with it, because no task is read in this mode.

**A new section `## Mode design: one story's design, before its tasks`**, named in the form of LWY-416's `## Mode
contract: the shared contract alone` and placed after it, before `## The process, in order`:

> ## Mode design: one story's design, before its tasks
>
> When your prompt names the mode `design`, no task has been written yet, by design. You check **one story's design
> against that story**, so that a wrong decision is fixed in one page and not in every task that repeats it.
>
> **What you read, and nothing else of the story:** the story body; the latest `# Technical criteria` comment where
> the body points to one (step 2 below, as written); the `# Departures` comment at the `cN` your prompt gives; the
> design doc in full; the shared contract where your prompt gives a path; and, on a later round, your own previous
> design review at its `cN`. **Read no other comment of the story, in any round, the first included.** The
> planner's replies and notes (`# Design BLOCKERs fixed`, `# BLOCKERs fixed`, `# QUESTIONs applied`, `# Interview
> closed`) are its account of the plan, and a story planned before carries old ones. **Read no task, even where the
> story has some:** a re-plan's tasks were cut from the last design. What you read here replaces the reading in
> step 1 and the walk down the plan under "What you receive". Steps 3 to 6 below are not run, and a criterion with
> no task is not a finding in this mode.
>
> Four checks, each on every clause:
>
> 1. **Every acceptance criterion has a place in the design.** For each `AC-n`, rule bullet by rule bullet, name the
>    heading of the design doc that says how it is delivered. A clause with no place is a BLOCKER.
> 2. **No clause is placed other than as worded.** Where the design would deliver a clause differently from its
>    words, that is a departure and a BLOCKER, on the `# Departures` list or not: an accepted departure is already
>    in the body, so what you find is one nobody accepted. Say whether the list carries it. A story with no
>    `# Departures` comment at the `cN` your prompt gives, or a prompt that gives none, is a BLOCKER too.
> 3. **The design decides nothing that is the product owner's.** A sentence of the design doc, or a `TC-n`, that sets
>    what the user sees or gets (a cap, a default, a hidden state, a dropped behaviour, who may do it) is the product
>    owner's, unless an `AC-n` states it or an answered escalation the doc links decided it. One that nobody decided
>    is a QUESTION. So is a design that settles a line the story marks `OPEN:`. **An escalation decides a point on
>    three conditions:** the doc links it as `<ref> eN`, it asked that point, and a person answered it. You may read
>    that one escalation on the issue it names (the story, its Plan record or another story): its question, its
>    options and its answer, and nothing else of that issue. An open one decides nothing. For a `TC-n`, this check
>    stands in place of step 2's QUESTION on it.
> 4. **Nothing in the design is left open.** A choice the doc names and does not make ("to be decided", two
>    alternatives with no pick) is a BLOCKER: every task cut from it would make the choice again. A line the story
>    marks `OPEN:` that the design leaves unbuilt and says so is not such a choice, and its place under check 1 is
>    the heading that says so.
>
> The hazard register, `## Compound rules` and `## Sweeps`, where the doc already has them, are not judged in this
> mode: they name tasks and tests, and the plan gate's review traces them. Say so under "Not examined". A doc
> without them is not a finding either: they are written after this review.
>
> **A later round** reads your previous design review by its `cN`, rereads the story body and the design doc in
> full (the doc has no fingerprint), and adds `## Earlier findings` as a re-review does. You never read the
> planner's reply to it, the one opening `# Design BLOCKERs fixed`.
>
> The tags and the verdict rules below apply as written: RETURN on any BLOCKER, PASS WITH DECISIONS on a QUESTION
> and no BLOCKER, PASS when every clause is placed and the findings are NOTEs only. **The report is the design
> review's own template** ("The report"). It is about one story, so it has no `Story` column and no `## Verdict per
> story`, and its `## Summary` is one paragraph: those are the coverage report's. It never opens with
> `# Plan coverage:`.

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
| "<heading>" or `TC-n` | | `AC-n` / `<ref> eN`, answered by a person / nobody |
Write "none" when the design sets nothing the user sees.

## Left open
Each choice the doc names and does not make, quoted, or "none".

## Findings
| # | Tag | Finding | Location | What would close it |
|---|---|---|---|---|

## Questions for the human
As in the plan coverage report: each QUESTION as one question a person can answer in a line, numbered to match
the findings table, with its options (2 to 5, your pick first and marked `(suggested)`, or none marked where you
truly have no pick) and the advice.

## Not examined
Always: the tasks, the hazard register, the compound rules and the sweeps. The plan gate's review traces them.

## Summary
The verdict in two or three sentences.
```
````

- The findings table has no Story column: the mode reads one story, so every finding is that story's. LWY-265's
  rule "Every finding names exactly one story of the plan, in the `Story` column" is the coverage report's, and
  the mode's section says so.
- `## Departures read` is LWY-418's section (the contract, "The reviewer's report"); this template names it and
  does not define it.
- The line LWY-422 adds under each QUESTION is LWY-422's to add here too (the contract says "every mode that can
  ask a QUESTION"). This story does not write it.

**The frontmatter description** (`DR:3`) is not edited: LWY-416 rewords its "Use" sentence to cover "the other plan
reviews plan-implementation names by mode", and its design doc says the later modes need no further edit.

### 2. The planner's side (PI)

Changed while LWY-420.2 was built: the subsection says the design doc links each answered floor question before the
delegation, so a decided point is not asked again (AC-1, pin T40).

Changed while LWY-420.2 was built: the subsection says what is pasted to a reviewer that cannot read Leeway, since
step 8's list pastes every task, which this mode reads none of, and neither the linked escalations nor the previous
design review (AC-1, TC-1, pin T41).

Changed while LWY-420.2 was built: the paragraph in "The QUESTIONs" says whose verdict and QUESTIONs a design
review's are, since that section reads them from `## Verdict per story`, which a design report does not have (AC-2,
pin T38), and that an applied answer is written into the design doc with its `<ref> eN`, since check 3 of the mode
counts a point as decided only through that link (AC-1, AC-2, pin T39).

Changed while LWY-420.2 was built: the subsection says what becomes of a plan's story whose design has not passed
while the others reach step 8, which would otherwise gate it with no tasks (AC-3, pin T43).

Changed while LWY-420.2 was built: the subsection puts every recheck or change of an existing task after the pass,
since step 3 on a re-plan and "The shared contract" order one before it (AC-3, pin T44).

Changed while LWY-420.2 was built: the table's first row and the option *Review the design once more* name the
reply they leave out, so that the `# QUESTIONs applied` reply is not left out with it, and the row applies the last
review's answered QUESTIONs (AC-2, TC-2, pins T16 row 1, T16h, T35e).

Changed while LWY-420.2 was built: a stopped design is planned again where the person asks in the session, on a
re-invoke too (TC-2, pins T36, T36d).

Changed while LWY-420.2 was built: the two sentences on the link name the other way a point is decided, an `AC-n`,
as check 3 of the mode does (AC-1, pins T39, T40).

Changed while LWY-420.2 was built: the subsection puts the wait on a design review's questions after the other
stories' work, since "Wait, then read" does no other work of the plan while it waits, so one question would hold
every story (AC-2, AC-3, pin T45).

**Step 0, item 2** (`PI:28-29`): LWY-416 turns the sentence into "The reviewer's reports (the gate's coverage report,
and the shared contract's review) are the only writes made `--as <alias>/reviewer`." This story adds one report to
its brackets, which then read: "(the gate's coverage report, the shared contract's review, and a story's design
review)".

**Step 0, item 3**, the table row for `params.designDoc: true` (`PI:41`) becomes:

> | a `plan` step with `params.designDoc: true` | step 3 writes the design doc, and has it reviewed before any task is created ("The design review") |

**Step 0, item 4**, two sentences after "…is a re-plan: read step 1's note on it." (`PI:66`):

> Where its type writes a design doc, read where its design review stands as well (step 3, "The design review"): a
> story with criteria and a design that has not passed gets no task yet. On a return from the plan gate, the fixes
> its report names in the design doc and the technical criteria come before the design review, and the fixes it
> names in tasks come after the pass.

The count paragraph that follows (`PI:67-81`, "fix what its BLOCKERs name, and gate it again") is pinned and is not
edited; the second sentence above gives the order inside that fix.

**Step 3 gains a last subsection**, after "A story whose criteria are in a comment" (`PI:370-381`) and before
`## 4.`:

> ### The design review
>
> **Only where the type's `plan` step has `params.designDoc: true`.** A type whose plan step writes no design doc
> gets no design review: its tasks are written from the technical criteria, as before.
>
> **At the plan step, no task is created and no existing task is changed for a story whose design has not passed.** Where another part of this skill has you recheck or
> change a task such a story already has, do that after its design has passed. Once the design doc and the technical
> criteria are written, a fresh **sdlc-divergence-reviewer** reads them against the story in mode `design`,
> delegated as `HARNESS.md` describes, with the governed-agent marker as in step 8. The verdict decides, inside the
> plan step: the story stays at the plan step whatever the verdict, no step and no
> status is set here, no person approves the design, and no escalation asks for the verdict. The one escalation of
> this subsection ("Out of rounds") asks only how to go on once the automatic rounds are used up.
>
> **No `# Departures` comment, no delegation.** A story whose interview closed before it had one gets it now,
> written as "The departures" says: the list, or the one word `None`. A departure on it is asked as that section
> says, and the design is reviewed after its answer.
>
> **Link the floor answers first.** Before you delegate, the design doc links, as `<ref> eN`, each answered floor
> question (step 5) that binds the story: where no `AC-n` states the point, a design review reads it as
> decided only through that link.
>
> Pass: `mode: design`; the story ref; the path to the design doc; the `cN` of the story's `# Departures` comment;
> the shared contract's path, or "none"; the doc map with each doc's state; how it reads Leeway, as step 8 says; and,
> on a later round, the `cN` of the previous design review. **Never your summary**, as in step 8: not why the design
> is right, not what you fixed. The task-size guidance, the sweeps' location and step 8's `## Compound rules`
> precondition are not part of this delegation: those are written in step 4, after the design has passed.
>
> **Where it cannot read Leeway**, step 8's list of what to paste is not used. Paste instead the story's title and
> body, its latest `# Technical criteria` comment where the body points to one, its `# Departures` comment, each
> escalation the design doc links (its question, options, answer and who answered) and, on a later round, the
> previous design review. No task is pasted.
>
> Gate the reply by the first three checks of step 8, "Gate the reply", with this read log: the story, with its
> title as Leeway holds it, the `# Technical criteria` comment where the body points to one, and the design doc's
> path. The checks **Every finding names a story** and **Every traced story has a verdict** are the coverage
> report's and are not applied: a design review is about one story, and having no `Story` column and no
> `## Verdict per story` is not a truncated report. A read log that lists a task is re-spawned: no task is read in
> this mode. Post the whole report on the story `--as <alias>/reviewer` (`comment add <story> --stdin body`). It
> opens `# Design review:`.
>
> **Where it stands, from Leeway alone.** A story's design reviews are its comments opening `# Design review:`
> posted since the latest of step 0's four marks and its latest coverage report (`# Plan coverage:`). That is the
> design's window. The first row that fits decides:
>
> | In the window, the story has | So |
> |---|---|
> | no design review | write the design doc and the technical criteria where they are not written. Where the story came back from the plan gate (step 0 counted one or two coverage reports), first make in the design doc and the technical criteria the changes that report's BLOCKERs name; the changes they name in tasks wait for the pass. Where a `# Re-plan requested` comment opened the window after a design out of rounds, first do what "Fixing a RETURN" says for the last design review before it, without its `# Design BLOCKERs fixed` reply. Then delegate |
> | a latest design review that reads PASS | the design has passed: carry on at step 4 |
> | a latest that reads PASS WITH DECISIONS | its QUESTIONs go out, are waited on and are applied as step 8, "The QUESTIONs", says, with the design review as the report (`# QUESTION <n> of c<report>`, then the reply `# QUESTIONs applied`). They move nothing. With every one answered and that reply posted, the design has passed |
> | a latest that reads RETURN, with a reply opening `# Design BLOCKERs fixed` | a session ended between the reply and the next review: delegate again now, change nothing first and post no second reply |
> | a latest that reads RETURN with no such reply, and fewer than 2 design reviews of the window with one | fix it (below), reply, and delegate again |
> | a latest that reads RETURN with no such reply, and 2 design reviews of the window with one | the design is out of rounds: fix nothing and delegate nothing, and ask the person how to go on ("Out of rounds", below) |
>
> **PASS WITH DECISIONS passes on two conditions, and one alone is not enough.** With every QUESTION answered and
> no `# QUESTIONs applied` reply, the design has not passed: apply the answers and post the reply. With that reply
> posted and a QUESTION of the review still open (one held for a later round), the design has not passed: wait on
> it.
>
> **Fixing a RETURN.** Its QUESTIONs first: where the returned review has any, they go out, are waited on and are
> applied as step 8, "The QUESTIONs", says, with the design review as the report, before the fix is replied to and
> before the next review is delegated. With one still open no round starts: wait on it. Answers that a
> `# QUESTIONs applied` reply to the review already lists are not applied again. Then read the design doc and the
> criteria again: a BLOCKER a session already fixed is listed in the reply, not fixed twice. Change the design
> doc, or your *Technical criteria* as this step writes them, and nothing else. A BLOCKER whose fix needs a
> decision nobody was asked is not decided here: a departure is asked as "The departures" says, any other product
> one is a step 1 gap, a technical one goes out as the interview's next round, and the fix follows the answer.
> Then reply to the review (`comment add <story> --parent cN --stdin body`) with a body opening `# Design BLOCKERs
> fixed`: one line per BLOCKER, its number and the change. Then delegate again, to a fresh reviewer given that
> review's `cN`.
>
> **The plan gate's limit applies.** At most 2 automatic rounds follow the first design review of the window, and
> a third never starts.
>
> **Out of rounds.** The latest design review is the one the question is tied to. Where it has no escalation yet
> (`comments[].escalation` is null), **raise one escalation on the story for the returned design**, typed `blocker`
> (step 0), with `"comment"` set to that review's `cN`, asking the person how to go on: *"The design of `<ref>` is
> still returned after its two automatic rounds: how do we go on?"* Wait on it (step 0, "Wait, then read"). Give it
> two options, each naming what plan-implementation does on the answer:
> - *Review the design once more*: post the `# Re-plan requested` comment step 8 describes, naming who asked, which
>   starts a fresh window. Then fix what that review's BLOCKERs name, as "Fixing a RETURN" says without its
>   `# Design BLOCKERs fixed` reply, and delegate: the window has its first review and 2 automatic rounds again.
> - *Stop planning it*: say the story is stopped, and write nothing more. To plan it again the person asks in a
>   session, and the same `# Re-plan requested` comment is posted then.
>
> The order above is not a pick: put first and mark the one you pick, or mark none and say so in Advice, as step 0
> says. The context gives one line per open BLOCKER of that review. **Where it stands, on a re-invoke:** with no
> escalation on that review, a session ended before the question was asked, and it is asked now; with one open, wait
> on it and write nothing; with one answered *Review the design once more* and no `# Re-plan requested` after it,
> post that comment and carry on; with one answered *Stop planning it*, say so and write nothing, unless the person
> asks in this session to plan the story again: then post that comment and carry on. The question is never asked
> twice for the same review.
>
> **It does not replace the plan gate.** Step 8 still runs on the finished task list. A design review is never
> counted as a coverage report: it does not open with `# Plan coverage:`.
>
> Each story has its own design review: one story's review neither holds nor moves another.
> A story of the plan at the plan step, whose type writes a design doc and whose design has not passed, has no
> finished task list: this skill does not move it to the plan gate or to `ready`. The other stories do not wait for
> it: step 8 runs for those that have their tasks and are still to be gated, with this one named to the reviewer as
> held, and where there is none, step 8 does not run. Once its design has passed, its tasks are written and it goes
> through step 8 as any story does.
> Each question a design review leads to (a QUESTION, the decision a BLOCKER's fix needs, or how to go on once out of
> rounds) is posted and asked as this skill says, and however soon that part says to wait, the wait starts only once
> all that can be done for the plan's other stories is done, on a re-invoke too. Then each answer already in is acted
> on, and every question still open is waited on together: that wait does no other work of the plan (step 0, "Wait,
> then read").

Why each added sentence is worded as it is:

- "go out", "is asked", "are posted": no active "raise" but one, so `skills-wait.test.mjs` reads one new raise
  site and no other. That one is "**raise one escalation on the story for the returned design**", whose wait
  ("Wait on it") follows before any word that ends a turn; the sentence avoids "stop", "stops" and "stopped"
  between the raise and the wait, because the test reads those as ending the turn. The
  QUESTIONs are raised and waited on by "The QUESTIONs", the departure by "The departures" (LWY-418.2), the gap by
  step 1 and a technical question by "The next round", each with its registered wait.
- The two checks named in "Gate the reply" are LWY-265's bullets, named by their bold openings. A design review
  has neither a `Story` column nor a `## Verdict per story`, so without this sentence LWY-265's "Truncated report"
  row would re-spawn every one.
- "No `# Departures` comment, no delegation" is for a story whose interview closed before LWY-418 was built. Check
  2 of the mode makes a missing list a BLOCKER, and "Fixing a RETURN" may change only the design doc and the
  criteria, so without this paragraph such a story would return until it stops.
- The first row's second sentence is for a story back from the plan gate. Its design and criteria are written, so
  without it the row would delegate the old design and the gate's fix to the design would be made after the pass,
  unreviewed.

- The last two sentences set when a wait starts, not how it is made, which `developer-interview.test.mjs` pins and
  LWY-421 keeps. They say "asked", with no active "raise", and they cover the interview's round and the departure
  that a BLOCKER's fix may need, which would hold the other stories the same way.

**Step 0, item 5, "Where the human is asked"** (`PI:94-95`). The sentence "The type is `clarification` for every
question this skill asks (…) and `blocker` for "Three RETURNs", where planning the story has stopped." gains six
words after "Three RETURNs": "and for a design out of rounds". `escalation-recommends.test.mjs:175` matches the
sentence up to "Three RETURNs" and stays green unedited.

**Step 5, item 5, "The tasks"** (`PI:508`), one sentence after the one LWY-416 adds there:

> Where the type writes a design doc, not before the story's design has passed (step 3, "The design review").

**Step 8, "The QUESTIONs"**, a paragraph of its own after "A story already at `ready` is not moved again."
(`PI:725`):

> **A design review's QUESTIONs** (step 3, "The design review"), of a PASS WITH DECISIONS or of a RETURN, are
> posted, waited on and applied by this section, with the design review as the report. They move no story: the
> story stays at the plan step, and its tasks are written once its design has passed. Say that in the session in
> place of this section's sentence on `ready`. Its verdict is its title line's, and every QUESTION in it
> is the story's. Applying an answer also writes it into the design doc with its `<ref> eN`, whether or not it changes
> what the doc says: where no `AC-n` states the point, a later design review reads it as decided only through that
> link.

**"Done when"** (`PI:762-767`), one sentence:

> Every planned story whose type writes a design doc has a design review that passed, posted before its first task.

### 3. PROCESS

Changed while LWY-420.2 was built: the paragraph in "The plan gate" says when a PASS WITH DECISIONS passes, since
"before the next review" alone reads as if one followed it (AC-2, pin T42).

- **The cast**, the Divergence reviewer's "Owns" cell (`PROCESS:29`), as LWY-416 leaves it, gains: "and, before a
  story's tasks exist, the design review of its design doc".
- **The `plan` row** (`PROCESS:129`) gains: "Where the step writes a design doc, the divergence reviewer reviews it
  against the story before any task is created, and its verdict decides inside this step ("The plan gate")."
- **"The plan gate"**, a paragraph after the numbered list and before "**Why.**" (`PROCESS:214`):

  > **The design review comes first, inside the plan step.** For a type whose plan step writes a design doc, the
  > divergence reviewer reads the story, the design doc and the technical criteria in mode `design` before any task
  > is created. Its report is a comment on the story opening `# Design review:`, posted as the reviewer. On a PASS
  > the planner writes the tasks at once. On a RETURN it fixes the design, replies `# Design BLOCKERs fixed` and has
  > it reviewed again, at most 2 times, and no task is written meanwhile. A design still returned after that is put
  > to the person as one escalation on the story, typed `blocker`, tied to the latest design review. Its QUESTIONs, on either verdict that has
  > them, are posted, waited on and applied as the plan gate's are, before the next review. A PASS WITH DECISIONS
  > passes once they are applied, with no further review. No step is added, no person approves the design, and the
  > plan gate's review still runs on the finished task list.

- **"Records"**, a new row after the plan gate row (`PROCESS:487`). The plan gate row itself is pinned near
  verbatim and is not edited:

  > | design review | the report as a comment on the story by `<div>/reviewer`, opening `# Design review:`; the planner's fix as a reply to it opening `# Design BLOCKERs fixed`; its QUESTIONs as the plan gate's; a design out of rounds as one `blocker` escalation tied to the latest design review's comment; no step and no status is set |

### 4. What is not edited

RUN, `plugin/HARNESS.md`, `scripts/targets.mjs`, the guard's agent list, the task and story templates, PI's
frontmatter description (1,021 of 1,024 characters), the six-row table of the interview's "Where it stands, from
Leeway alone", step 0's count paragraph, and every sentence LWY-265 wrote in "Gate the reply".

### 5. How the earlier stories' new rules meet this one

| Earlier rule | In the design review | Pin |
|---|---|---|
| LWY-265: every finding names one story, in a `Story` column; `## Verdict per story`; per-story `## Summary` | not used: one story, one verdict, one paragraph | A14, A18 |
| LWY-265: two more checks in "Gate the reply" | not applied; the first three are | T12 |
| LWY-265: no `## Compound rules` section, no delegation | not part of this delegation: the section is written in step 4 | T11 |
| LWY-265: the title line of a story's coverage comment is that story's verdict | not touched: a design review opens otherwise, and the window still ends at the latest `# Plan coverage:` | A17, T15 |
| LWY-418: a story with no `# Departures` comment is a BLOCKER | applies (check 2); the planner posts one first where the story has none | A8, T8 |
| LWY-416: the shared contract passes before any design doc | unchanged: step 3's guard runs first; this review gets the path, or `none` | T9 |

## Tradeoffs

- **A mode, not an agent** (open question 1). The contract decided it for all three new reviews. The cost is a
  longer DR, whose steps 3 to 6 the mode must switch off in words.
- **The review sits at the end of step 3, before step 4.** The contract's order says "design doc and technical
  criteria, then the review". At that point the hazard register, the compound rules and the sweeps name tasks that
  do not exist, so the mode does not judge them. What is lost: a hazard nobody owns is still found only at the plan
  gate.
- **Two automatic rounds, then one escalation** (open question 2; LWY-420 e2). The story's "Out of scope" says the
  plan gate's limits apply, so the design copies the gate's loop: a first review and at most 2 more. After that the
  planner asks the person how to go on, as "Three RETURNs" does: one escalation, typed `blocker`, tied to the
  latest design review, waited on like every other. The cost: one more raise site in the skill, so
  `skills-wait.test.mjs` gains an entry, TC-3's second rule is reworded, and the contract's line on a returned
  design changes. A quiet stop was the other way; the person ruled it out, because nothing then puts the story on
  anyone's turn.
- **`# Re-plan requested` restarts two counts.** On the answer *Review the design once more* it opens a fresh design window, and it is also one of step 0's
  four marks, so the count of coverage reports toward "Three RETURNs" starts again too. That is accepted: the
  person asked for the story to be planned again, which is what that mark means everywhere else.
- **A pass is read from the window, not from a hash of the design doc.** The design's window ends at the story's
  latest coverage report, so every return from the plan gate to the plan step gets a fresh design review before a
  task is created or changed. That costs one short review per returned plan. The other way (a fingerprint of the
  doc in the report) would need the reply `# QUESTIONs applied` to carry a fingerprint too, since applying an
  answer changes the doc.
- **A design changed inside one visit to the plan step, after its pass, is not reviewed again.** Only an applied
  QUESTION does that, and the plan gate's review rereads the design doc in full every time (`DR:105`).
- **The reviewer reads a fixed list, not "every comment".** A story's comments hold the planner's own accounts,
  and on a re-plan old ones. The cost: a comment that is neither (a person's note on the story) is not read; what
  a person decided is in the body or in an escalation the doc links.
- **An escalation counts as a product decision only when a person answered it and the doc links it.** The reviewer
  may open that one escalation on another issue. The cost is one more read; without it a design could cite a
  decision nobody can check.
- **The gate's wording loop is untouched.** It runs with the story at the plan gate, edits existing items and
  creates no task, so the rule "at the plan step" does not reach it.
- **Text pins prove what the skill says, not what a session does.** So one real planning session is owed before
  LWY-420.2 merges, run by the orchestrator on a scratch story with the plugin built from the story's branch
  (LWY-420 e3; LWY-420.2, "Evidence"). The cost: the task's merge waits on a run that writes to Leeway, and on a
  way to load an unreleased plugin, which this repo's README does not describe (it gives only the marketplace
  install). That is an open point for the orchestrator, named in the task.

## Sequence

1. LWY-420.1: DR's mode `design`, its inputs, its section and its template. Blocked by the last task of
   LWY-416 (the contract's build order; both edit DR and its seven generated copies). The chain before it is
   LWY-265.2, then LWY-418's last task, then LWY-416.1 and LWY-416.2: this story reads LWY-418's `# Departures`
   and `## Departures read` and LWY-265's "Gate the reply" checks and `## Compound rules` precondition. The
   blocking relations that make that chain hold (LWY-416.1 on LWY-418, LWY-418 on LWY-265.2) are added in Leeway
   by the planner.
2. LWY-420.2: PI's step 3 subsection and the sentences around it, PROCESS. Blocked by LWY-420.1: the planner's
   text names the mode and the template the first task writes.

## The pins

Both test files are new. Each pin is a fixed phrase or a pattern on one named section, read from the plugin's
files only.

`plugin/test/design-review-agent.test.mjs` (LWY-420.1), on `plugin/agents/sdlc-divergence-reviewer.md`. "The
section" is `## Mode design: one story's design, before its tasks`.

| Pin | Section | It pins |
|---|---|---|
| A1 | "What you receive", LWY-416's last paragraph | the `design` entry names "the `cN` of the story's `# Departures` comment", "the shared contract's path or `none`" and "the `cN` of your previous design review", and says "No task ids" and "no task-size guidance" |
| A2 | the file | the section's heading comes after `## Mode contract: the shared contract alone` and before `## The process, in order` |
| A3 | the section | "**Read no other comment of the story, in any round, the first included.**", and the four openings `# Design BLOCKERs fixed`, `# BLOCKERs fixed`, `# QUESTIONs applied`, `# Interview closed` in the next sentence; the section does not hold "every comment" |
| A4 | the section | "Read no task, even where the story has some" |
| A5 | the section | "Steps 3 to 6 below are not run" and "a criterion with no task is not a finding in this mode" |
| A6 | check 1 | "A clause with no place is a BLOCKER." |
| A7 | check 2 | "a departure and a BLOCKER, on the `# Departures` list or not" |
| A8 | check 2 | "A story with no `# Departures` comment at the `cN` your prompt gives, or a prompt that gives none, is a BLOCKER too." |
| A9 | check 3 | "One that nobody decided is a QUESTION."; that sentence does not hold "BLOCKER" |
| A10 | check 3 | "So is a design that settles a line the story marks `OPEN:`." |
| A11a | check 3 | "the doc links it as `<ref> eN`" |
| A11b | check 3 | "it asked that point" |
| A11c | check 3 | "a person answered it" |
| A11d | check 3 | "An open one decides nothing." |
| A11e | check 3 | "You may read that one escalation on the issue it names" with "and nothing else of that issue" |
| A12 | check 4 | "A choice the doc names and does not make" with "is a BLOCKER" |
| A13 | the section; the design template | "are not judged in this mode"; the template's `## Not examined` holds "the hazard register, the compound rules and the sweeps" |
| A14 | the section | "it has no `Story` column and no `## Verdict per story`, and its `## Summary` is one paragraph" |
| A15 | the section, "A later round" | "rereads the story body and the design doc in full"; "You never read the planner's reply to it, the one opening `# Design BLOCKERs fixed`." |
| A16 | the section | "RETURN on any BLOCKER, PASS WITH DECISIONS on a QUESTION and no BLOCKER, PASS when every clause is placed and the findings are NOTEs only" |
| A17 | "The report" | the line "In the mode `design` the report is this instead" precedes a fenced block whose first line is `# Design review: PASS \| PASS WITH DECISIONS \| RETURN — <story>`; `# Plan coverage:` is the first line of exactly one fenced block of the file |
| A18 | the design template | its headings, in order: Read log, Earlier findings, Departures read, Where each criterion sits, Product decisions in the design, Left open, Findings, Questions for the human, Not examined, Summary; the findings header has no `Story`; it holds no `## Verdict per story`; `## Questions for the human` holds "2 to 5" and "`(suggested)`" |
| A19 | the frontmatter description | LWY-416's pin D1 passes with `shared-contract-reviewer.test.mjs` unedited |
| A20 | the section | "What you read here replaces the reading in step 1 and the walk down the plan under "What you receive"." |
| A21 | the section | "A doc without them is not a finding either: they are written after this review." |
| A22 | check 3 | after "An open one decides nothing.": "For a `TC-n`, this check stands in place of step 2's QUESTION on it." |
| A23 | check 4 | after the sentence A12 pins: "A line the story marks `OPEN:` that the design leaves unbuilt and says so is not such a choice, and its place under check 1 is the heading that says so." |
| A24 | the design template, `## Questions for the human` | "your pick first and marked `(suggested)`, or none marked where you truly have no pick" |
| A25 | the design template, `## Read log` | a blank line between the table and "Design doc:" |

`plugin/test/design-review.test.mjs` (LWY-420.2), on `plugin/skills/plan-implementation/SKILL.md` unless another
file is named. "The subsection" is `### The design review`.

| Pin | Section | It pins |
|---|---|---|
| T1 | step 0, item 2 | "and a story's design review)" in the sentence that holds "are the only writes made `--as <alias>/reviewer`" |
| T2 | step 0, item 3 | the `params.designDoc: true` row holds "has it reviewed before any task is created" |
| T3a | step 0, item 4 | "a story with criteria and a design that has not passed gets no task yet" |
| T3b | step 0, item 4 | "come before the design review, and the fixes it names in tasks come after the pass" |
| T4 | the subsection | "Only where the type's `plan` step has `params.designDoc: true`" and "gets no design review" |
| T5 | the subsection | "its tasks are written from the technical criteria, as before" |
| T6 | the subsection | "no task is created and no existing task is changed for a story whose design has not passed" |
| T7 | the subsection | "no step and no status is set here", "no person approves the design", "no escalation asks for the verdict"; the subsection holds no `--step` and no `--status` |
| T8 | the subsection | "**No `# Departures` comment, no delegation.**" with "gets it now" and "The departures" |
| T9 | the subsection, "Pass:" | `mode: design`; "the `cN` of the story's `# Departures` comment"; "the shared contract's path, or "none""; "the `cN` of the previous design review" |
| T10 | the subsection | "**Never your summary**" |
| T11 | the subsection | "step 8's `## Compound rules` precondition are not part of this delegation", in a sentence that also names the task-size guidance and the sweeps' location |
| T12 | the subsection | "by the first three checks of step 8"; "**Every finding names a story**" and "**Every traced story has a verdict**" in a sentence that holds "are not applied"; "is not a truncated report" |
| T13 | the subsection | "A read log that lists a task is re-spawned" |
| T14 | the subsection | "Post the whole report on the story `--as <alias>/reviewer`" and "It opens `# Design review:`." |
| T15 | the subsection | the window sentence: "posted since the latest of step 0's four marks and its latest coverage report" |
| T16 | the subsection, the table | exactly six rows, in order, one pin per row by its first cell and by what it leads to: T16a no design review leads to "Then delegate" and does not name step 4; T16b the same row holds "first make in the design doc and the technical criteria the changes that report's BLOCKERs name" and "the changes they name in tasks wait for the pass"; T16h the same row holds "first do what "Fixing a RETURN" says for the last design review before it, without its `# Design BLOCKERs fixed` reply"; T16c PASS leads to "carry on at step 4"; T16d PASS WITH DECISIONS holds "They move nothing" and "With every one answered and that reply posted"; T16e RETURN with a reply holds "change nothing first and post no second reply"; T16f RETURN with no reply and fewer than 2 leads to "fix it (below), reply, and delegate again"; T16g RETURN with no reply and 2 holds "fix nothing and delegate nothing" and names "Out of rounds". No RETURN row names step 4 |
| T17a | the subsection | "With every QUESTION answered and no `# QUESTIONs applied` reply, the design has not passed" |
| T17b | the subsection | "With that reply posted and a QUESTION of the review still open (one held for a later round), the design has not passed" |
| T18a | "Fixing a RETURN" | "Its QUESTIONs first" with "before the fix is replied to and before the next review is delegated" |
| T18b | same | "With one still open no round starts" |
| T18c | same | "are not applied again" |
| T19 | same | "a BLOCKER a session already fixed is listed in the reply, not fixed twice" |
| T20 | same | "Change the design doc, or your *Technical criteria* as this step writes them, and nothing else." |
| T21 | same | "is not decided here" with the three routes: "The departures", step 1, the interview's next round |
| T22 | same | the reply opens `# Design BLOCKERs fixed`, "one line per BLOCKER", then "to a fresh reviewer given that review's `cN`" |
| T23 | the subsection | "At most 2 automatic rounds follow the first design review of the window, and a third never starts." |
| T24 | the subsection, "Out of rounds" | the option *Review the design once more* with "`# Re-plan requested`" and "starts a fresh window" |
| T25 | the subsection | "**It does not replace the plan gate.**" and "is never counted as a coverage report" |
| T26 | the subsection | "one story's review neither holds nor moves another" |
| T27 | step 5, item 5 | "not before the story's design has passed" |
| T28 | step 8, "The QUESTIONs" | "of a PASS WITH DECISIONS or of a RETURN"; "They move no story" |
| T29 | "Done when" | "has a design review that passed, posted before its first task" |
| T30 | PROCESS, "The cast" | "the design review of its design doc", ending the cell or followed by "; and, where " |
| T31 | PROCESS, the `plan` row | "before any task is created, and its verdict decides inside this step" |
| T32 | PROCESS, "The plan gate" | the paragraph holds "No step is added", "still runs on the finished task list", "on either verdict that has them" and "is put to the person as one escalation on the story" |
| T33 | PROCESS, "Records" | a row `design review` naming `# Design review:`, `# Design BLOCKERs fixed` and "one `blocker` escalation tied to the latest design review's comment" |
| T34 | `plugin/skills/run/SKILL.md` | does not contain "Design review" |
| T35a | the subsection, "Out of rounds" | "**raise one escalation on the story for the returned design**" |
| T35b | same | "typed `blocker`" in that sentence |
| T35c | same | "with `"comment"` set to that review's `cN`" |
| T35d | same | "Wait on it (step 0, "Wait, then read")" comes after the raise and before the options |
| T35e | same | the two option labels, *Review the design once more* and *Stop planning it*, each with what plan-implementation does; the first leaves out only the "`# Design BLOCKERs fixed` reply" |
| T35f | same | "The context gives one line per open BLOCKER of that review." |
| T36a | same, "Where it stands, on a re-invoke" | "with no escalation on that review, a session ended before the question was asked, and it is asked now" |
| T36b | same | "with one open, wait on it and write nothing" |
| T36c | same | "with one answered *Review the design once more* and no `# Re-plan requested` after it, post that comment and carry on" |
| T36d | same | "with one answered *Stop planning it*, say so and write nothing, unless the person asks in this session to plan the story again: then post that comment and carry on" |
| T36e | same | "The question is never asked twice for the same review." |
| T37 | step 0, item 5 | "and `blocker` for "Three RETURNs" and for a design out of rounds" |
| T38 | step 8, "The QUESTIONs" | "Its verdict is its title line's, and every QUESTION in it is the story's." |
| T39 | step 8, "The QUESTIONs" | "Applying an answer also writes it into the design doc with its `<ref> eN`, whether or not it changes what the doc says" with "where no `AC-n` states the point, a later design review reads it as decided only through that link" |
| T40 | the subsection | "**Link the floor answers first.**": "Before you delegate, the design doc links, as `<ref> eN`, each answered floor question (step 5) that binds the story: where no `AC-n` states the point, a design review reads it as decided only through that link" |
| T41 | the subsection | "**Where it cannot read Leeway**": what is pasted, each item, and "No task is pasted." |
| T42 | PROCESS, "The plan gate" | "A PASS WITH DECISIONS passes once they are applied, with no further review." |
| T43 | the subsection, after T26's sentence | a story at the plan step "whose type writes a design doc and whose design has not passed" is not moved "to the plan gate or to `ready`"; step 8 runs for the others "that have their tasks and are still to be gated", with it "named to the reviewer as held"; with none "step 8 does not run"; once passed "it goes through step 8 as any story does" |
| T45a | the subsection, the same paragraph | "Each question a design review leads to" (a QUESTION, a BLOCKER's decision, out of rounds) is posted and asked, and "however soon that part says to wait, the wait starts only once all that can be done for the plan's other stories is done, on a re-invoke too" |
| T45b | same | "Then each answer already in is acted on, and every question still open is waited on together: that wait does no other work of the plan (step 0, "Wait, then read")." |
| T44 | the subsection, after T6's sentence | "Where another part of this skill has you recheck or change a task such a story already has, do that after its design has passed." |

One existing test file is edited, by LWY-420.2, in the same commit: `plugin/test/skills-wait.test.mjs` gains one
entry in its `sites` object and nothing else:

```js
'plan-implementation: a design out of rounds': ['plan-implementation', '**raise one escalation on the story for the returned design**', 'Give it two options'],
```

Its lead is not a prefix match of the existing "three RETURNs" lead (`**raise one escalation on the story**`), and
its end marker "Give it two options" differs from that site's "Give two options", so each entry cuts its own text.

**Existing pins a change trips: one, `skills-wait.test.mjs`, which needs the entry above** (its `RAISE_AT` scan
reads "raise one" and fails until the site is registered). No other, if the texts above are used as written. The
ones that would trip on a looser edit are named in the blast radius.

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| The design review is counted as a coverage report, so "Three RETURNs" or RUN's gate check misfires | LWY-420.1 | A17 | R1 |
| In mode `design` the reviewer still maps criteria to tasks and returns one BLOCKER per criterion | LWY-420.1 | A5 | R1 |
| The reviewer reads a re-plan's old tasks and judges the new design by them | LWY-420.1 | A4 | R1 |
| The reviewer reads the planner's account of a fix or of an earlier plan, in a first round or a later one | LWY-420.1 | A3, A15 | R1 |
| A departure passes the design review, on the list or off it | LWY-420.1 | A7, A8 | R1 |
| A product decision passes because the doc cites an escalation that is open, or one nobody can read | LWY-420.1 | A11a to A11e | R1 |
| LWY-265's per-story rules make the reviewer add a `Story` column or a verdict table to a one-story report | LWY-420.1 | A14, A18 | R1 |
| The new paragraphs break the pins on "What you receive" or the first report template | LWY-420.1 | `re-review.test.mjs`, `question-options.test.mjs`, `planning-sweeps-more.test.mjs`, `task-size.test.mjs` green with no edit (`git diff --stat` shows none) | R1 |
| A task is created before the design has passed | LWY-420.2 | T6, T27, T29 | R1 |
| A type with no design doc gets a design review, or is held waiting for one | LWY-420.2 | T4, T5 | R1 |
| A design QUESTION's answer moves the story to `ready` | LWY-420.2 | T28, T16d; `moves-when-asked.test.mjs` green with its tally `{plan: 3, ready: 5, build: 0}` unedited | R1 |
| A RETURN's QUESTIONs are never asked, or the next round starts with one open | LWY-420.2 | T18a, T18b, T28 | R1 |
| PASS WITH DECISIONS is taken as passed on answers alone, or on the reply alone | LWY-420.2 | T17a, T17b | R1 |
| A session that ended between the fix reply and the next review fixes twice, or replies twice | LWY-420.2 | T16e, T19 | R1 |
| A session that ended between `# QUESTIONs applied` and `# Design BLOCKERs fixed` applies the answers twice | LWY-420.2 | T18c | R1 |
| A third automatic round starts | LWY-420.2 | T23, T16g | R1 |
| A design out of rounds sits at the plan step with nobody's turn | LWY-420.2 | T35a to T35d; the `sites` entry in `skills-wait.test.mjs` (the wait comes before anything ends the turn) | R1 |
| A session that ended between the last RETURN's post and the question never asks it | LWY-420.2 | T36a | R1 |
| The question is asked twice for one review, or again while one is open | LWY-420.2 | T36b, T36e | R1 |
| The answer *Review the design once more* is read on a re-invoke and nothing happens, or the window is not reopened | LWY-420.2 | T36c, T24 | R1 |
| The new escalation carries the wrong type | LWY-420.2 | T35b, T37; `escalation-recommends.test.mjs` green, unedited | R1 |
| The plan gate's review is skipped because the design passed | LWY-420.2 | T25, T32 | R1 |
| After a return from the plan gate the old design is reviewed and the gate's fix to it is made after the pass | LWY-420.2 | T16b, T3b | R1 |
| A story whose interview closed before departures were listed returns for a missing `# Departures` until it stops | LWY-420.2 | T8 | R1 |
| LWY-265's two new "Gate the reply" checks judge every design review truncated | LWY-420.2 | T12 | R1 |
| LWY-265's precondition "no `## Compound rules` section, no delegation" blocks the design review, which runs before step 4 writes that section | LWY-420.2 | T11; `compound-rules.test.mjs` green | R1 |
| New wording reads as an unpaired raise, or adds a move | LWY-420.2 | `skills-wait.test.mjs` green with its one new `sites` entry and no other edit; `moves-when-asked.test.mjs` and `parallel-waits.test.mjs` green with no edit | R1 |
| The order is right in the text and wrong in a real session | LWY-420.2 (the run is the orchestrator's, before the merge) | the comment opening `# Live proof` on LWY-420.2: a `# Design review:` comment older than the scratch story's first task, and no task created while the latest review read RETURN | R2 |
| A step is added to the process, or a person is asked to approve | LWY-420.2 | T7, T32 | R1 |
| A repo on another agent runs an old reviewer file that does not know mode `design` | the release chore, the issue titled "Release leeway-sdlc 0.3.3: version files, release notes, regenerated targets" | that issue's "Negative case": the notes' upgrade paragraph names `sync-repo` and "an agent other than Claude Code" | R1 in that issue; here a stated limit |

## Compound rules

| Rule | Where in the code | Condition | The check in which only it fails | Task |
|---|---|---|---|---|
| A task may be created for a story at the plan step | PI step 3, "The design review" (built here) | the type writes a design doc; else the rule does not apply | T4, T5 | LWY-420.2 |
| | | a design review exists | T16a: "no design review" leads to "delegate", not to step 4 | LWY-420.2 |
| | | the review is inside the window (after the latest of step 0's four marks and the latest coverage report) | T15 | LWY-420.2 |
| | | the latest one in the window does not read RETURN | T16e, T16f, T16g: no RETURN row names step 4 | LWY-420.2 |
| | | on PASS WITH DECISIONS: every QUESTION is answered | T17b: the reply is posted, one QUESTION is open, not passed | LWY-420.2 |
| | | on PASS WITH DECISIONS: the `# QUESTIONs applied` reply is posted | T17a: every one answered, no reply, not passed | LWY-420.2 |
| An automatic design round may start | same subsection (built here) | the latest review reads RETURN | T16c: the PASS row starts no round | LWY-420.2 |
| | | it has no `# Design BLOCKERs fixed` reply | T16e: the row with a reply delegates and fixes nothing | LWY-420.2 |
| | | fewer than 2 reviews of the window have that reply | T16g: the row with 2 writes nothing | LWY-420.2 |
| | | no QUESTION of the review is open | T18b | LWY-420.2 |
| | | its answered QUESTIONs are applied before the next review | T18a | LWY-420.2 |
| | | every BLOCKER's fix needs no decision | T21 | LWY-420.2 |
| The person is asked how to go on | same subsection, "Out of rounds" (built here) | the latest review reads RETURN with no `# Design BLOCKERs fixed` reply | T16e: with a reply the row delegates and asks nothing | LWY-420.2 |
| | | 2 reviews of the window have that reply | T16f: with fewer the row fixes and asks nothing | LWY-420.2 |
| | | that review has no escalation yet | T36a (none: asked now), T36b (one open: wait, write nothing), T36e | LWY-420.2 |
| The window is reopened after that question | same | the answer is *Review the design once more* | T36d: *Stop planning it* writes nothing | LWY-420.2 |
| | | no `# Re-plan requested` follows the answer yet | T36c | LWY-420.2 |
| | | the last review's BLOCKERs are fixed before the new window's first review | T16h | LWY-420.2 |
| The design review may be delegated | same subsection (built here) | the design doc and the criteria are written, a gate return's fixes to them included | T16b | LWY-420.2 |
| | | the story has a `# Departures` comment | T8 | LWY-420.2 |
| The design review's verdict | `DR:213-219`, applied in mode `design` | a BLOCKER (checks 1, 2, 4) reads RETURN | A6, A7, A8, A12, one per case | LWY-420.1 |
| | | no BLOCKER and a QUESTION (check 3) reads PASS WITH DECISIONS | A9, A10 | LWY-420.1 |
| | | neither reads PASS | A16 | LWY-420.1 |
| An escalation decides a product point (check 3) | DR, "Mode design" (built here) | the doc links it as `<ref> eN` | A11a | LWY-420.1 |
| | | it asked that point | A11b | LWY-420.1 |
| | | a person answered it | A11c, A11d (open: decides nothing) | LWY-420.1 |

## Sweeps

### Read paths

Every place that reads a thing this story writes, with its criterion and its test.

| Reader | What it reads | Change | Criterion | Test |
|---|---|---|---|---|
| PI step 3, "The design review", the table | the story's `# Design review:` comments in the window, their verdicts, their `# Design BLOCKERs fixed` and `# QUESTIONs applied` replies | built by LWY-420.2 | AC-2, AC-3, TC-2 | T15 to T19 |
| PI step 0, item 4 | where the design review stands, on a re-plan | LWY-420.2's two sentences | AC-3 first rule, TC-2 | T3a, T3b |
| PI step 0, the count of coverage reports (`PI:67-81`) and "Three RETURNs" (`PI:730`) | comments opening `# Plan coverage:` | no edit: a design review opens otherwise | TC-1 | A17, T25 |
| PI step 0, the two QUESTION rows of the start table (`PI:61-62`) | "the latest report's" QUESTIONs, for a story at the plan gate or at `ready` | no edit: a story reaches the gate only with tasks, and it has tasks only after its design QUESTIONs were applied | AC-2 third rule | T17a, T17b, T6 |
| PI, the interview's table (`PI:228`) | any open escalation of the story, as "wait" | no edit: an open design QUESTION is such a one, which is the wanted result | AC-2 third rule | `developer-interview.test.mjs` unedited |
| PI step 8, "Gate the reply" (with LWY-265's two bullets) | the design review as it comes back | LWY-420.2 says which checks apply | AC-1 | T12 |
| PI step 8, "The QUESTIONs" | `# QUESTION <n> of c<report>` comments keyed to a design review, of either verdict | LWY-420.2's paragraph | AC-2 third rule | T28 |
| DR, mode `design`, a later round | its own previous design review, by `cN`; never the `# Design BLOCKERs fixed` reply | built by LWY-420.1 | TC-1 | A15, A3 |
| `run`, preconditions (`RUN:1092-1102`) | a comment opening `# Plan coverage:` by the reviewer; `# QUESTION … of c<report>` keyed to the latest coverage report; its `# QUESTIONs applied` reply | no edit: a design review is none of these, and a design QUESTION is keyed to another comment, so it never holds a run | AC-3 second rule, TC-3 | T34, A17 |
| PROCESS, "The plan gate", "The cast", "Records", read by every skill as the contract | what the design review is and where it is recorded | LWY-420.2 | AC-2 first rule | T30 to T33 |
| LWY-421, LWY-422 (later stories) | `# Design review:`, `# Design BLOCKERs fixed`; a design review as `c<report>` | this story writes them under the contract's names ("Comment openings") | their own | theirs |
| PI step 3, "Out of rounds", on a re-invoke | the latest design review's own escalation (`comments[].escalation`), its answer, and a `# Re-plan requested` after it | built by LWY-420.2 | AC-2 third rule, TC-2, TC-3 | T36a to T36e |
| PI, the interview's table (`PI:228`) and "Wait, then read" | the open escalation of a design out of rounds, as "wait" | no edit: it is an open escalation of the story | TC-3 | the `sites` entry in `skills-wait.test.mjs`; `parallel-waits.test.mjs` unedited |
| PI step 0, the fourth mark (`PI:75-76`) | the `# Re-plan requested` comment posted on *Review the design once more* | no edit: it is the same comment, so the count of coverage reports starts again too ("Tradeoffs") | TC-2 | T24 |
| `run`, an issue run's stops | escalations on a story | no edit: `run` refuses a story still at the plan step before it reads any | TC-3 | T34; `run-refusals.test.mjs` unedited |
| A person, in Needs you and on the story's page | the design review before the first task; the question when the rounds are used up | LWY-420.2 | AC-1 third rule, AC-2 | T14, T35a; the orchestrator's run before the merge (LWY-420.2, "Evidence") |

What this story reads and who writes it:

- The `# Departures` comment, its `cN` in the delegation and the section "The departures" that writes it: LWY-418
  (the contract, "Comment openings" and "What the planner is given to the reviewer").
- The shared contract's path or "none", the word `mode` in a delegation, and DR's paragraph "A mode other than
  `full` or `re-review`" with the section `## Mode contract` this one follows: LWY-416.
- `## Departures read`: LWY-418 (the contract, "The reviewer's report").
- `## Compound rules` and its delegation precondition, and the two bullets of "Gate the reply": LWY-265.
- Step 0's four marks and the `# Re-plan requested` comment: exist (`PI:67-76`, `PI:745-749`).
- An escalation's answer and who gave it (`escalations[].answer`): Leeway's.

### Blast radius

- `plugin/test/re-review.test.mjs`: pins "What you receive", `## Re-review` and the first fenced block after
  `## The report`. LWY-420.1 adds to a paragraph and adds a later fenced block, and runs it unedited.
- `plugin/test/question-options.test.mjs`: slices DR from the first `## Questions for the human` to
  `## Not examined`, which is the existing template. LWY-420.1 runs it unedited.
- `plugin/test/planning-sweeps.test.mjs`, `planning-sweeps-more.test.mjs`, `task-size.test.mjs`: pin phrases in
  "What you receive", step 6 and the tag table. LWY-420.1 edits none of those sentences and adds no size word to
  the BLOCKER or QUESTION rows (it does not edit the tag table).
- `plugin/test/report-per-story.test.mjs` (LWY-265): pins the `Story` columns and `## Verdict per story` in the
  first template and "Every finding names exactly one story of the plan" in "Findings". LWY-420.1 edits neither,
  and its section says those are the coverage report's. Its pin R7 reads every sentence of DR holding "all
  stories": no new sentence holds those words. LWY-420.1 runs it unedited.
- `plugin/test/shared-contract-reviewer.test.mjs` (LWY-416): pins the paragraph on modes, the second fenced block
  and "exactly one line opening `# Plan coverage:`". LWY-420.1 adds an entry after `contract`'s and a third block,
  and runs it unedited.
- `plugin/test/departures-reviewer.test.mjs` (LWY-418): LWY-420.1 names `## Departures read` in its template and
  edits no sentence of LWY-418's; it runs the test unedited.
- `plugin/test/skills-wait.test.mjs`: scans PI for "raise it / one / the / a …" and fails on one that no entry
  pairs with its wait. LWY-420.2 adds one raise ("raise one escalation on the story for the returned design") and
  one `sites` entry for it, `'plan-implementation: a design out of rounds'`, in the same commit ("The pins"). Its
  other new sentences use none of those wordings ("go out", "are posted", "is asked").
- `plugin/test/parallel-waits.test.mjs`: needs the phrase "start one background wait per open escalation of the
  round, all together" in the skill, which "Wait, then read" already holds, and forbids "wait on … in turn". The
  new text says "Wait on it (step 0, "Wait, then read")". It has no list of sites, so nothing is registered in it;
  LWY-420.2 runs it unedited.
- `plugin/test/escalation-recommends.test.mjs`: pins step 0's type sentence up to "`blocker` for "Three RETURNs""
  (`:175`); the six added words follow that. It checks every printed `<raise>` call and fields file; "Out of
  rounds" prints neither and points at step 0. LWY-420.2 runs it unedited.
- `plugin/test/decide-and-continue.test.mjs` forbids the string `"type": "blocker"` in `run`'s steps. The new text
  is in the planning skill and writes "typed `blocker`"; unaffected.
- `plugin/test/moves-when-asked.test.mjs`: the tally of step and status writes in PI. LWY-420.2 writes no
  `--step` and no `--status`, and runs it unedited.
- `plugin/test/developer-interview.test.mjs`: slices step 3 from its heading to `### The technical criteria`, and
  pins the six-row table of the interview, which it finds under the `### ` heading "Where it stands, from Leeway
  alone" inside the interview. LWY-420.2's bold paragraph of the same words is in step 3, after the interview's
  slice ends, and is no `### ` heading.
- `plugin/test/blocker-loop.test.mjs`: reads "Post the full report" and step 0's window paragraph. Unaffected,
  because LWY-420.2's "at most 2" sentence is in step 3 and the window paragraph is not edited.
- `plugin/test/plan-ends-at-planned.test.mjs`, `plan-moves-on-its-own.test.mjs`: pin step 0's count paragraph,
  PROCESS's gate item 3 and the Records plan gate row near verbatim. LWY-420.2 adds two sentences before the count
  paragraph, a paragraph and a row, and edits none of the pinned text.
- `plugin/test/compound-rules.test.mjs` (LWY-265): pins "No `## Compound rules` section, no delegation" in step
  8's "Delegate". LWY-420.2's "No `# Departures` comment, no delegation" is in step 3 and is another string.
- `plugin/test/shared-contract.test.mjs` (LWY-416): its pin S26 reads step 0 item 2's sentence as three phrases
  ("The reviewer's reports (the gate's coverage report", "the shared contract's review", "are the only writes made
  `--as <alias>/reviewer`"), so that a report can be added to the brackets. LWY-420.2 makes the brackets read "(the
  gate's coverage report, the shared contract's review, and a story's design review)" and runs the test unedited.
  Its S32 and S33 read step 8's "Delegate" and "Post the full report", which LWY-420.2 does not edit.
- `plugin/test/self-check.test.mjs`: unaffected,
  because step 8's trace is not edited (the other two are covered above).
- `plugin/test/no-markers.test.mjs`: the new template carries no HTML comment (LWY-420.1 runs it).
- `scripts/build-targets.mjs --check`: both tasks regenerate `targets/agents/`; DR is built into seven copies, PI
  into one, PROCESS into one.
- RUN and `sdlc-install`: unaffected, because neither reads a design review.
- Stories already at the plan gate or at `ready` when 0.3.3 arrives: unaffected, because the rule binds only a
  story at the plan step. A story at the plan step with tasks and no design review gets one review before its next
  task is created or changed, and a `# Departures` comment first where it has none.
- A story returned from the plan gate to the plan step: its window is empty again, so it gets a design review
  after the gate's fixes to the design doc and the criteria, and before any task is changed.
- Other agents (the six targets): a repo that has updated the skills and not yet run `sync-repo` has an old
  reviewer that does not know mode `design`. Owner: the release chore, the issue titled "Release leeway-sdlc
  0.3.3: version files, release notes, regenerated targets", whose notes tell those repos to run `sync-repo`. This
  story adds no sync-repo row (the code map, section 8).
- No migration, so nothing to time.

### Completeness

- No screen, so no phone frame.
- No migration.
- `run` keeps the plan branch current, merging the integration branch into it before the run starts, and reads
  "blocked by" as merged into the plan branch, not as a person's step.
- Every new state has its resume row: no review, PASS, PASS WITH DECISIONS (answers in, reply not posted; reply
  posted, one held), RETURN (QUESTIONs open; QUESTIONs applied and fix not replied; fix replied and no next
  review), and out of rounds (not asked yet; asked and open; answered *Review the design once more* with the
  window not reopened; answered *Stop planning it*).
