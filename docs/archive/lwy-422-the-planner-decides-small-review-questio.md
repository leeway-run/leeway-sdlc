# LWY-422: the planner decides small review questions and shows the list

The design doc for LWY-422 of the project "leeway-sdlc 0.3.3" (plan branch `feat/p_afd11b27-leeway-sdlc-0-3-3`, in
`leeway-run/leeway-sdlc`). A QUESTION of a review that changes nothing the user gets, and for which the reviewer
has a pick, is decided with that pick and listed in one comment; a person can reopen any line by asking in a
planning session, until the story starts building. No screen.

Every name another story shares is in `docs/archive/afd11b27-shared-contract.md` ("the shared contract"), and is
used here as written there: the line `**Changes what the user gets:** yes | no`, the comment openings
`# Decided at the gate, of c<report>`, `# QUESTION <n> of c<report>` and `# QUESTIONs applied`, the `Story` column
and `## Verdict per story`, and the build order (this story follows LWY-417 and is followed by LWY-421).

Abbreviations, as in the shared contract: **PI** `plugin/skills/plan-implementation/SKILL.md`, **DR**
`plugin/agents/sdlc-divergence-reviewer.md`, **RUN** `plugin/skills/run/SKILL.md`, **PROCESS** `plugin/PROCESS.md`.

**Line numbers are of the plugin at 0.3.2 (`35a1b16`), which the plan branch still holds for every file under
`plugin/`.** Five stories edit PI, DR and PROCESS before this one, so each task finds its place by the sentence
quoted here, not by the number. Where a place is cited "on the plan branch", the number is of `d60514d`, which
holds LWY-265, LWY-418 and LWY-416 built.

## What exists today

- **Every QUESTION is raised.** PI `:690-692`: "A verdict of PASS WITH DECISIONS has QUESTIONs only a human can
  answer. Post each QUESTION as **its own top-level comment** on the story". PI `:685` says the same for any
  report: "Raise the QUESTIONs, when the report has any (below), wait on them and apply their answers." PROCESS
  `:199-201` restates it, and its Records row (`:487`) lists one comment and one escalation per QUESTION.
- **The reviewer already writes its pick.** DR `:272-279`, "Questions for the human": options, "your pick first
  and marked `(suggested)`, or none marked where you truly have no pick", and Advice. PI `:693-694` raises them
  "as written: an independent reviewer asks this about your plan, so you do not choose for it".
- **Nothing says whether an answer changes what the user gets.** DR's tag table (`:201`) defines a QUESTION as
  "Only a human can decide it, and the answer changes the plan". Its typical cases mix both kinds: "a TC that
  changes what the user gets" beside "a same-job *Parity* source with no extract-or-copy decision".
- **Applied is one reply.** PI `:713-717`: when every QUESTION is answered, the planner changes what the answers
  change and replies to the report with `# QUESTIONs applied`; "That reply is what makes them applied." PI
  `:719-725` moves the story to `ready` only after it.
- **`run` reads the comments, not the report's text.** RUN `:1092-1102`: the gate is recorded by a comment opening
  `# Plan coverage:`; "every escalation on a comment opening `# QUESTION … of c<report>` … has an answer … and the
  report has a reply opening `# QUESTIONs applied`. Each QUESTION needs a human answer before any task starts."
- **Step 0 resumes two QUESTION states and no third.** PI `:61-62` (answered and not applied; one open). A story
  at the plan gate whose report has QUESTIONs and no `# QUESTION` comment falls to `:63`, "say it waits on the gate,
  and stop". The rows are read top down: "the first row that fits decides" (`:48-49`).
- **Step 0 stops a story that fits no QUESTION row.** A story at the plan gate falls to the row "the plan gate",
  "**say it waits on the gate, and stop**", and one at `ready` to the row "anywhere else (a step after the plan
  gate, `ready` or later)", which ends "and stop.** Write nothing" (the plan branch, PI `:62-63`). A story at the
  plan step takes the table's first row, "carry on" (`:52`).
- **A story whose QUESTION is asked on another story has no `# QUESTION` comment.** PI, "A QUESTION that two
  stories share is asked once" (the plan branch, `:1018-1027`): it gets a comment opening
  `# Held on <ref> eN for c<report>`, its own report, and "`<ref> eN` counts as one of its report's QUESTIONs".
- **A run of one task reads nothing of the gate.** RUN, "Run a sub-issue", step 0 (the plan branch, `:221-246`):
  from the story it reads `issue.type`, `issue.step`, `issue.base`, `issue.description` and `project.id`, and its
  item 3 checks `issue.blockedBy` and nothing else. Only "Run an issue" has the plan-gate precondition, and it
  refuses a type that is not unattended: "Such a story is run one sub-issue at a time" (`:1085`). Until this
  story a story at `ready` always had its QUESTIONs applied, so nothing was missing.
- **Nothing pins the whole first paragraph of PROCESS's "Questions to the human are escalations"** (the plan
  branch, `:335-338`). The tests that read the section find their lists further down, by other anchors.
- **The applied reply is one per report, and it is withheld while any QUESTION of the report is not done.** PI,
  "Check the round before raising it" (the plan branch, `:1007-1011`): a held QUESTION holds the story "through
  that reply alone", because "`run` counts only the escalations on these comments". PI `:1028-1033`: the reply is
  written "When every one is answered". "The move follows `# QUESTIONs applied`" (`:1035`). So a
  `# QUESTIONs applied` reply posted early releases a held QUESTION, lets `run` start and lets the story move.
- **The reviewer never reads the planner's replies.** DR `:32-35` names the replies opening `# QUESTIONs applied`
  and `# BLOCKERs fixed`; PI `:634-635` says the same to the planner. A re-review lists every earlier finding as
  closed or not closed from the items (DR `:107`).
- **The precedent for a request made in the session.** PI `:745-749`: a person asks in the session to plan a
  stopped story again, and the skill posts `# Re-plan requested` "saying it was posted because the person asked
  and naming who asked".
- **The pins.** `plugin/test/question-options.test.mjs` (DR's "Questions for the human"; PI's "The QUESTIONs" up to
  "Check the round"), `plan-ends-at-planned.test.mjs` (the posting and applying sentences, the two step 0 rows,
  RUN's precondition at `:175-176`, PROCESS's gate and Records row), `plan-moves-on-its-own.test.mjs` and
  `moves-when-asked.test.mjs` (the moves, their tally `{plan: 3, ready: 5, build: 0}`, and no sentence of a skill
  with both "cannot" or "may not" and "move"), `escalation-rounds.test.mjs` (the round check, the held QUESTION,
  Done when), `skills-wait.test.mjs` (every raise has a wait), `task-size.test.mjs` (no size word in DR's QUESTION
  row), `escalation-recommends.test.mjs` (PROCESS's "a plan-gate QUESTION"), `re-review.test.mjs` (pin 5: DR's
  sentence on the planner's replies).
- **What the five stories before this one leave in these places** (their design docs; the shared contract):
  - LWY-265: every finding has a `Story` column, a report on several stories is posted as one comment per story
    with that story's QUESTIONs only, and one sentence follows the first sentence of PI's "The QUESTIONs" ("The
    verdict is the story's own row of `## Verdict per story`, and a QUESTION is posted on the story it names and on
    no other."). PROCESS item 3 no longer says "the **full** report": it says "posts each story its own part of the
    report as a comment on that story (…)". "Gate the reply" has two more bullets.
  - LWY-418: the departure questions, asked in the interview's round, each the planner's own question; a
    paragraph at the head of step 8, "**No story moves with a departure not settled.**"; one sentence at the end
    of PI's "Never your summary" paragraph ("The `# Departures` list is the one text of yours the reviewer is
    given, …"); one bullet at the end of DR's "Re-review" list, and LWY-416 adds another after it.
  - LWY-420: a design review in mode `design`, with its own fenced template that has a `## Questions for the
    human` heading, and a table in PI step 3, "The design review", whose PASS WITH DECISIONS row sends the
    QUESTIONs through "The QUESTIONs" "with the design review as the report". A RETURN's QUESTIONs go the same
    way first ("Fixing a RETURN": "Its QUESTIONs first"), and "The QUESTIONs" has a paragraph "**A design review's
    QUESTIONs**" that says they move no story. A design still returned after its two automatic rounds is **out of
    rounds** (LWY-420 e2): the planner fixes nothing and delegates nothing, and asks the person how to go on with
    one escalation typed `blocker`, whose options are *Review the design once more* and *Stop planning it* (the
    shared contract, "Fixed forms"). That escalation is the planner's own question.
  - LWY-416 and LWY-417: the modes `contract` and `seams` ask no QUESTION (the shared contract, "Fixed forms").
    LWY-417 adds a step 0 row directly above the row "… with the latest report's QUESTIONs answered and not
    applied", one sentence at the end of the paragraph "A re-review reads your own earlier output" in DR, and one
    sentence at the end of PI's paragraph "The move follows `# QUESTIONs applied`".

## The design

### 1. The reviewer marks each QUESTION (DR)

Changed while LWY-422.1 was built: the bullet's last sentence says a QUESTION that asks what the user gets is always
`yes` too, since AC-4 and the shared contract ("The reviewer's report") say so and in the mode `design` nothing else
did: check 3 stands in place of step 2's "Mark it `yes`." (AC-4, TC-1, pin M5b).

Changed while LWY-422.1 was built: the "Re-review" bullet says it holds on a later design review, where the design doc
counts as one of the items. That mode is not `re-review`, and a design review's pick is put in the design doc, which
"Re-review" tells apart from the items, so a decided QUESTION read as not closed (TC-1, pin M20).

Changed while LWY-422.1 was built: an earlier QUESTION is also closed where the items settle it in a way they did not
when it was asked. A person who reopens a line may answer in their own words, which is none of the options put; read
as not closed, it was asked again and could be decided with the reviewer's pick over that answer. It is still judged
from the items, and items that have not changed settle nothing new (AC-3, TC-1, pin M17e).

**The report.** In `## Questions for the human` of DR's report template (`:272-279`), a third bullet after
**Advice**, and the closing sentence replaced. The same bullet goes in every fenced template of DR that has a
`## Questions for the human` heading: the coverage report's, and the one LWY-420 adds for mode `design` under the
line "In the mode `design` the report is this instead" (the shared contract, "The reviewer's modes"). A template
with no such heading (modes `contract` and `seams`) gets nothing.

```
- `**Changes what the user gets:** yes | no`, on a line of its own, for every QUESTION, with or without a pick.
  `no` only when no option you put changes anything a person sees, gets or may do. `yes` when one does, and
  `yes` when you cannot tell. A QUESTION whose Location names an `AC-n`, or that asks what an `AC-n` means or what
  the user gets, is always `yes`.
```

The closing sentence (`:279`) becomes:

```
The planner raises these as you write them, except a QUESTION you mark `no` and give a pick for: that one it
decides with your pick, lists for the person, and the person may reopen it. It never takes a pick of its own. It
is the planner's plan you are questioning, so the choices are yours to put.
```

The four phrases `question-options.test.mjs` pins in this section stay as they are.

**The tag table (`:201`).** The QUESTION row's *Means* cell becomes:

```
The plan cannot settle it, and the answer changes the plan. A person answers it, unless you mark it as not changing what the user gets and give a pick ("Questions for the human")
```

The *Typical* cell is unchanged. No size word is added (`task-size.test.mjs`).

**Verdict rules (`:216-217`).** "Each QUESTION needs a human answer before any task starts." becomes:

```
Each QUESTION is answered by a person, or decided with your pick where you marked it `no`, before any task starts.
```

**Two sentences that named the human.** Step 2 (`:129-131`), after "it is not the developer's to decide": "Mark it
`yes`." Step 6, "Parity with no extract-or-copy decision" (`:186`): "whether to widen the task to an extraction is
the human's call" becomes "whether to widen the task to an extraction is not the planner's call: put your pick".

**What the reviewer never reads ("What you receive", `:32-35`).** One sentence added directly after the one that
names the planner's replies, which is not edited (`re-review.test.mjs` pin 5 reads it), and before the sentence
LWY-417 put at the end of that paragraph (on a reply opening `# Seam findings of`):

```
The same holds for a comment opening `# Decided at the gate`: it is the planner's list of the QUESTIONs it decided
with your pick, and you never read it.
```

**A later review of the same story ("Re-review", `:99-109`).** One new bullet at the end of the list: after the
bullets LWY-265, LWY-418 and LWY-416 added there, and before the line "When the mode is `full`, …". A re-review
reads an unchanged item only for its earlier findings, so this says what happens to an earlier QUESTION and to the
mark:

```
- An earlier QUESTION you marked `**Changes what the user gets:** no` and gave a pick for may have been decided
  with that pick, with no person asked. Check it as any earlier finding, from the items: it is closed where the
  items now hold one of the options you put or settle it in a way they did not when you asked, or your pick changes
  no item. Where it is not closed, ask it again, with its mark written afresh from the items as they are now and never
  copied from the previous report. Every QUESTION of this report carries the line, one marked `missed earlier`
  included. This whole bullet holds on a later design review too, where the design doc counts as one of the items.
```

LWY-420's mode `design` says its later round "adds `## Earlier findings` as a re-review does", and the bullet's last
sentence says it holds there, so there is no second copy.

**What the mark is not.** It is not a tag and not a verdict input: a `no` QUESTION is still a QUESTION and still
makes the story's verdict PASS WITH DECISIONS (LWY-265's per-story rule, unchanged). "If the tag is unclear, take
the more severe one" (`:204`) is the precedent for "cannot tell means `yes`".

### 2. The planner decides the marked ones and lists them (PI)

All of it is in step 8 ("The QUESTIONs", `:688-725`; one sentence in "Post the full report"; one in "Delegate to
the divergence reviewer"), plus one row in step 0 and one sentence in "Done when".

Changed while LWY-422.2 was built: the fourth condition holds for both halves of a held pair, and for any QUESTION a
`# QUESTION` comment has already asked, on this story or another, answered or not. Before, the one that another was held
on could be decided, and its pick then settled a QUESTION a person owed; a session that ended before a `# Held on`
comment could decide a shared QUESTION that was already asked; and a later report's re-asked QUESTION could be decided
with the reviewer's pick over a person's answer (AC-4, TC-1, pin G2d).

Changed while LWY-422.2 was built: the decided comment is posted before a `# Held on` comment of the report too, as
step 0's row assumes (TC-2, pin G8).

Changed while LWY-422.2 was built: the first paragraph no longer gives "the rest of this section" to the undecided
QUESTIONs alone, since that rest also speaks of the decided ones: the reply, its lines and what is not held (pin G17).

Changed while LWY-422.2 was built: the sentence on a design out of rounds no longer calls it "the one report" not
sorted yet, since a review held by a halt is not sorted either (LWY-421, "A review already out"; pin G12b).

Changed while LWY-422.2 was built: a reopened line no longer counts as answered and its pick is not put into the
plan again, and the sentences that a decided QUESTION is not raised, needs no answer, has no comment or escalation
and leaves a report nothing to wait on now except a reopened line (AC-3, pins G13, G15, G19, G22, G25, C6).

**The first paragraph (`:690`).** Its first sentence, "A verdict of PASS WITH DECISIONS has QUESTIONs only a human
can answer.", becomes two: "A verdict of PASS WITH DECISIONS has QUESTIONs. Some are decided at the gate (above);
only the others are posted, raised and waited on, unless a person reopens a line." LWY-265's
sentence after it stays where it is. The sentence "Post each QUESTION as **its own top-level comment** …" is
pinned and stays word for word.

**A new paragraph, placed before that first paragraph, right under the heading:**

```
**Decided at the gate.** Under each QUESTION the report has the line `**Changes what the user gets:** yes | no`.
A QUESTION is decided at the gate, with no comment of its own and no escalation, only when all four hold. Where
any one fails, it goes out as below:

- its line reads `**Changes what the user gets:** no`. A missing line, `yes` or any other text counts as `yes`;
- the report marks one of its options `(suggested)`: the reviewer has a pick;
- its row in the report's findings table names no `AC-n` under Location;
- the round check (below) would neither merge it with another QUESTION nor hold either of the two on the other,
  and no `# QUESTION` comment, on this story or another, has asked it already.

The pick taken is the reviewer's, never one of your own. This is for a report's QUESTIONs only: the product gaps,
the interview with its departure questions, the floor and repository questions, "Three RETURNs" and a design out
of rounds are your own questions, and each is always an escalation. A report with no such line under a QUESTION is not a truncated
report: "Gate the reply" checks nothing about the line, and that QUESTION goes out.

Do the decided ones first, in this order. Post **one comment on the story**, as `<alias>/planner`, with a body
opening `# Decided at the gate, of c<report>`, `c<report>` being the first comment of that story's own report:
one line per decided QUESTION, with its number, the question, the reviewer's pick and the reviewer's reason, each
as the report words it. With several stories, each story that has a decided QUESTION gets its own comment, and a
comment lists that story's QUESTIONs and no other story's. Then change what each pick changes, as an answer
would: in a description or a task, or, for a design review, in the design doc or the technical criteria. There is one such comment per report on a story: it is posted before any
`# QUESTION` or `# Held on` comment of that report, and no line is added to it later. Say in the session, with the report's `cN`
and verdict, this comment's `cN` and how many QUESTIONs it decides.

The report is a coverage report or a design review (step 3, "The design review"), whatever its verdict: the rule
is the same for all. On a RETURN the decided QUESTIONs are listed and put in the plan before the reply that lists
the fixed BLOCKERs and before the next review, and every other QUESTION goes out and is waited on as before.
A design review that is out of rounds (step 3, "Out of rounds") is not sorted yet: nothing of it
is decided, listed or changed while the person is asked how to go on. On *Review the design once more* its
QUESTIONs are sorted first, as "Fixing a RETURN" says. On *Stop planning it* nothing of it is sorted.
Wherever this skill says every QUESTION of a report is answered, one decided here counts as answered, by its line
in that comment, until a person reopens that line. On resume, a report with QUESTIONs, no such comment, no
`# QUESTION` comment and no `# Held on … for c<report>` comment has not been sorted: do it now, unless it is a
design review out of rounds. With the comment posted, put each pick it lists, but for a line a person has reopened,
into the plan where it is not there yet.
```

It holds no "your pick first" (`question-options.test.mjs` refuses the phrase in this part), no active "raise"
(`skills-wait.test.mjs`), no `--step` or `--status`, and no sentence with both "cannot" or "may not" and "move"
(`moves-when-asked.test.mjs`).

**Why the sentence on a design out of rounds.** LWY-420's table says of that state "fix nothing and delegate
nothing". Sorting would post a comment and change the design doc while the person is being asked whether the
story is planned at all. The reply that the sorted picks would go before is also not written in that state.
"The reply that lists the fixed BLOCKERs" is `# BLOCKERs fixed` for a coverage report and `# Design BLOCKERs
fixed` for a design review.

**The applied reply (`:714-717`).** The list of its lines gains one item, before the pinned tail: "one line per
escalation, its answer and what it changed, or that it changed nothing, one line per QUESTION decided at the
gate, its pick and what it changed, and one line per held QUESTION an answer settled. That reply is what makes them
applied." After "Say so.": "A report whose QUESTIONs were all decided at the gate, with no line reopened, has
nothing to wait on: the reply is posted as soon as the picks are in the plan."

**The move (`:719-725`).** Not edited. No sentence with `--status` is added or changed anywhere, so the tally
stays `{plan: 3, ready: 5, build: 0}`. What else holds a move stays as the earlier stories wrote it: LWY-418's
paragraph at the head of step 8 (a departure not settled) and LWY-417's sentence at the end of this paragraph (a
seam BLOCKER). "Every QUESTION is answered" in it, and in LWY-420's design-review table
("With every one answered and that reply posted, the design has passed"), reads a decided QUESTION as answered by
the sentence above.

**Held QUESTIONs (`:712-713`).** The pinned sentence "On an answer, or on resume, raise a held QUESTION (one the
report has with no comment yet), unless an answer settled it, and wait on it the same way." stays. Before it: "A
QUESTION on a line of the report's `# Decided at the gate, of c<report>` comment is decided, not held."

**What a report's QUESTIONs are (`:707-708`).** After the pinned sentence: "A comment opening `# QUESTION` with no
escalation on it is a session that ended between the two calls. It is a QUESTION open, never an answered one:
its escalation is raised now, with no second comment, and waited on with the others."

**"Post the full report" (`:685`).** After the pinned sentence "Raise the QUESTIONs, when the report has any
(below), wait on them and apply their answers.": "A QUESTION decided at the gate (below) is not raised, unless a
person reopens its line." The wording loop's paragraphs (`:680-683`) are not edited: a decided QUESTION is in the
plan before any re-review, and it is never "still open".

**"Delegate to the divergence reviewer", the paragraph "Never your summary" (`:632-635`).** One sentence added
directly after "… are your account, and the reviewer never reads them.", and before the sentence LWY-418 put at
the paragraph's end ("The `# Departures` list is the one text of yours the reviewer is given, …"): "Neither does
it read your `# Decided at the gate` comment."

**Step 0, the start table.** One row, directly above the row that begins "the plan gate, or `ready` with no step,
with the latest report's QUESTIONs answered and not applied", and below the seam review's row LWY-417 put there.
It sits above the two QUESTION rows because the first row that fits decides: a report whose QUESTIONs were never
sorted has no open escalation, and must not be read as "answered and not applied".

```
| the plan gate, with the latest report holding QUESTIONs, no `# QUESTION … of c<report>` comment for it, no `# Held on … for c<report>` comment and no `# QUESTIONs applied` reply (step 8, "The QUESTIONs") | carry on at step 8, "The QUESTIONs", "Decided at the gate". With a `# Decided at the gate, of c<report>` comment for that report: put each pick it lists into the plan where it is not there yet. With none: the session ended before its QUESTIONs were sorted, so sort them now as that paragraph says. Every QUESTION not on that comment is then raised and waited on as the section says, and the reply follows, with the move where that section gives one |
```

"Where that section gives one": a RETURN has QUESTIONs too, and it is not moved by them.

**Why the cell names `# Held on`.** A story whose only QUESTION is asked on another story has a
`# Held on <ref> eN for c<report>` comment and no `# QUESTION` comment of its own ("A QUESTION that two stories
share is asked once"). Its report was sorted: nothing of it was decided, and its one QUESTION went out on the
other story. Without the third condition this row, standing above the two pinned rows, would take that story from
them and sort its report a second time. With it the story falls through to the row "with a QUESTION of the latest
report open" or "answered and not applied", as today. The decided comment is posted before any `# QUESTION` or
`# Held on` comment of the report, so a `# Held on` comment with no decided comment means none was decided. The
resume sentence of "Decided at the gate" carries the same condition.

The two rows below it are pinned and stay word for word.

**Done when (`:768-771`).** The last paragraph's two pinned phrases stay ("every QUESTION in it is a comment of its
own with an escalation on it", "or held for the next round as "The QUESTIONs" says, and the story waits"). One
sentence is added after the paragraph, with no `--status` in it: "A QUESTION decided at the gate, and not
reopened, is the one exception: it is a line of the story's `# Decided at the gate, of c<report>` comment, with no
comment of its own and no escalation."

### 3. A person may reopen any line (PI, RUN)

**How a person reopens, and until when, is the story's AC-3 as it now reads** (LWY-422 e2, written into the body
by c6): "Asking for it in a planning session reopens that QUESTION as an escalation, and the plan is changed on
its answer. A line can be reopened until the story starts building." A comment reopens nothing. The precedent is
`# Re-plan requested` (PI `:745-749`).

Changed while LWY-422.3 was built: the reopened answer is written into an item with its `<ref> eN`, also where it
changes nothing else. A person may answer "leave it as it is", and a later review, which reads the items and not the
escalation, asked it again and could decide it with the reviewer's pick over that answer (AC-3, TC-1, pins O7b, O7c).

Changed while LWY-422.3 was built: "the pick is already in the plan, so the same answer changes nothing" was false
where a session had ended between the decided comment and the edits. An answer that keeps the pick puts it in where it
is missing, and the reply also waits for the picks of the lines not reopened, which no row of step 0 puts in once a
`# QUESTION` comment exists (AC-3, TC-2, pins O7, O8g).

Changed while LWY-422.3 was built: no reply gives a reopened QUESTION as decided at the gate, so an overruled pick
does not read as if it stood beside the person's answer (AC-3, pin O8h).

Changed while LWY-422.3 was built: a marked line is read again once nothing of its report is open or held. The mark
took it out of step 0's second row for good, so where no other row read its report (a replaced one, or a coverage
report of a story back at the plan step), no session posted the reply and `run` refused the story for ever. "Until it
is posted the QUESTIONs are answered and not applied" now says "not applied": one may still be open (AC-3, TC-2, pins
O16e, O18c, O9b). The next note but one narrows "open or held" to a raised QUESTION left open.

Changed while LWY-422.3 was built: several lines asked for together are all posted and raised before any is waited on,
since the first one's reply moved the story before the second was posted; a line reopened and not yet applied is not
posted again; and the request row is taken once for a request, which "read this table again" did not say (AC-3, pins
O2c, O2d, O17b).

Changed while LWY-422.3 was built (round 0, second attempt): a held QUESTION does not keep a marked line from being read
again. No step 0 row reads a report that has only a held one left and is not the latest at the gate, so the reply never
came. The row now asks for no raised QUESTION of the report left open, and the paragraph raises a comment that has no
escalation, raises a held one once what holds it is answered, and waits on what holds it until then (AC-3, TC-2, pins
O16e to O16h, O18c).

Changed while LWY-422.3 was built (round 0, second attempt): the reopened answer's change to an existing task is named
as an exception to step 3's "do that after its design has passed". A design-review line's design passes only on the
reply, and the reply waits for that change (AC-3, pin O7d).

Changed while LWY-422.3 was built (round 0, second attempt): a type with no plan gate is refused for a reopened line in
"Preconditions" too. The check in "Run a sub-issue" alone let an issue run set the story to its build step first, and
the head rows of step 0 then no longer fit (AC-3, pin K10).

**A new paragraph in PI, "The QUESTIONs", after the paragraph that begins "The move follows `# QUESTIONs
applied`" (which now ends with LWY-417's sentence on a seam BLOCKER) and after LWY-420's paragraph "A design
review's QUESTIONs", before "A person may pass the gate over a BLOCKER":**

```
**A person may reopen any line.** When the person asks in the session to reopen a line of a
`# Decided at the gate, of c<report>` comment, and the story is at the plan step, at the plan gate or at `ready`
with no step, post that QUESTION as a top-level comment on the story, as `<alias>/planner`, with a body opening
`# QUESTION <n> of c<report>`, the number and the report of its line: the question, that it was decided at the
gate with which pick, and who asked to reopen it. Raise its escalation with `"comment"` set to that comment's `cN`
and the report's options, pick and advice as written, and wait on it at once (step 0, "Wait, then read"). Where the
person asks for several lines, each one's comment is posted and its escalation raised before any is waited on, and
they are waited on together. A line already reopened whose answer is not yet in the plan is not posted a second time:
carry it on as on resume, below. On its answer, change what it changes: an answer that keeps the pick still puts it
into the plan where it is missing, since a session can end before a decided pick gets there. The answer is written,
with its `<ref> eN`, into a description, a task, the design doc or the technical criteria, also where it changes
nothing else: a later review reads only the items, and would otherwise ask the QUESTION again and could decide it
against this answer. It is in the plan only once that is written and every item it changes is changed, an existing
task included, whatever the design's state: this change is an exception to step 3's "do that after its design has
passed". The reply comes only when the whole report is done: every QUESTION of
that report is answered or settled, a held one raised first as above, and every answer is in the plan, as is each
pick its `# Decided at the gate` comment lists for a line not reopened. Then reply to that report with a new
`# QUESTIONs applied`, with a line for the reopened QUESTION and a line for each answer no earlier reply to that
report lists. No `# QUESTIONs applied` reply lists a reopened QUESTION as decided at the gate: it has its
escalation's line only, with the answer and what it changed. With another QUESTION of that report still open or
held, post no such reply: reply to the reopened QUESTION's own comment (`comment add <story> --parent cN --stdin
body`) with a body opening `# Reopened answer applied`, saying what the answer changed, or that it changed
nothing, and wait on the rest as this section says. The one reply that follows them lists the reopened QUESTION too.
The reply that counts is the one newer than the newest `# QUESTION … of c<report>` comment; until it is posted the
QUESTIONs are not applied: `run` refuses the story and each of its tasks, and a design whose review it belongs to
has not passed. Until that reply, no review of the story is delegated, and a story at the plan gate stays there.
Once it is posted, a story at the plan gate whose latest coverage report reads PASS WITH DECISIONS moves as "The
move follows `# QUESTIONs applied`" says, in the session that was asked and on resume alike. A story reopened at
`ready` is not moved. A line of another report of the story (an earlier coverage report, or a design review) is
reopened under that report's `c<report>`, and `run` reads it with the latest coverage report's QUESTIONs, whenever
it was posted. On resume, at whichever of the three places the story is, a reopened line comes before anything else
for the story (step 0's table, its first rows): with no escalation on its comment, a session ended between the two
calls, and its escalation is raised now, with no second comment, and waited on; with its escalation open, wait on
it; with its answer, no `# Reopened answer applied` reply on its comment and no newer `# QUESTIONs applied` reply
to its report, put the answer in the plan where it is not there yet, then post the one reply or the other by the
rule above. A reopened line with a `# Reopened answer applied` reply on its comment is no longer read here: the
other QUESTIONs of its report are waited on and applied as this section says, and their reply lists it. Where no
raised QUESTION of its report is open any more and no `# QUESTIONs applied` reply is newer than the line's comment, it
is read here again. A `# QUESTION` comment of that report with no escalation on it has its escalation raised now, and
is waited on. A held one that an answer settled is not raised; any other is raised as this section says once what holds
it is answered, and is waited on. Until then what holds it is waited on, on this story or another, and no
`# QUESTIONs applied` reply is posted. With none left open or held, put every answer in the plan where it is not there
yet, and post that reply. Only a line of a
`# Decided at the gate, of c<report>` comment is reopened this way: a QUESTION a person answered has its answer. A
story at a later step is being built: say so, and reopen nothing. A comment reopens nothing, whoever wrote it: only
a request in the session does.
```

**The reopening's reply follows the section's own rule, and never comes early.** A line is often reopened while
other QUESTIONs of the same report are still open: the report then has no `# QUESTIONs applied` reply yet. A
reply posted for the reopened line alone would be newer than every `# QUESTION` comment of the report. `run`
would accept it once the other escalations are answered, with their answers never put in the plan; a held
QUESTION, which holds the story "through that reply alone", would be released; and the story could move. So the
reopening has two endings:

- **The whole report is done** (every other QUESTION answered or settled, none held, every answer in the plan):
  one new `# QUESTIONs applied` reply. Then the move, where "The move follows" gives one. This is the common case
  of a line reopened after the report was applied.
- **Another QUESTION of the report is open or held:** the reopened answer is put in the plan, and a reply opening
  `# Reopened answer applied` goes on the reopened QUESTION's own comment. No `# QUESTIONs applied` is posted. The
  session waits on the rest, and the section's one reply, written "When every one is answered", lists the
  reopened QUESTION with the others. The move then follows that reply as it does today.

`# Reopened answer applied` is the mark that keeps the next session from looping. A reopened line that has it does
not fit step 0's second head row while another raised QUESTION of its report is open, so the table reads on: at the plan gate or at `ready` the two pinned
QUESTION rows wait on, apply and reply for the report's other QUESTIONs, and at the plan step LWY-420's table
does. `run` still refuses the story and its tasks until the reply: the reopened comment has no newer
`# QUESTIONs applied`. The mark is posted only when the reply is withheld. A session that ended after the answer
was put in the plan and before either reply finds the line answered with neither, and does the step again: the
answer goes in "where it is not there yet".

**The list says how, and names its report.** The `# Decided at the gate` comment gains a last line, so a person
reading it knows the way. Numbers start again in each report, and a story can have more than one such comment (a
design review and a coverage report, or two rounds), so the line names the report as well as the number: *"To
reopen a line, ask plan-implementation in a session: reopen `<n>` of `c<report>` on `<ref>`."*, with that
report's `cN` and the story's ref written out. The task that builds the reopening adds the sentence to the
paragraph "Decided at the gate", after "each as the report words it.": "Its last line reads: *To reopen a line,
ask plan-implementation in a session: reopen `<n>` of `c<report>` on `<ref>`.*, with the report's `cN` and the
story's ref written out."

**`skills-wait.test.mjs`** gets one `sites` entry, since "Raise its escalation" is a raise:
`'plan-implementation: a reopened QUESTION': ['plan-implementation', '**A person may reopen any line.**', 'A
comment reopens nothing, whoever wrote it']`. The paragraph's first word about the turn is "wait on it at once",
and it holds no turn-ending word before it. The "On resume" sentences and the sentences on the reply stand
inside the same site, after that wait, and word their raise in the passive ("is raised now", "a held one raised
first").

**Step 0, the start table: two rows at its head, above the row "the plan step".** The first row that fits
decides, and without these a new session never reaches the paragraph: a story at the plan gate with nothing left
to apply falls to "say it waits on the gate, and stop", one at `ready` to "anywhere else …, and stop. Write
nothing", and one at the plan step carries on to a design review whose older reply reads as passed.

```
| the plan step, the plan gate or `ready` with no step, and the person asks in this session to reopen a line of a `# Decided at the gate, of c<report>` comment | reopen it first, as step 8, "The QUESTIONs", "A person may reopen any line", says. Then read this table again for the story, without this row for that request |
| the plan step, the plan gate or `ready` with no step, with a reopened line open, or answered with neither a `# Reopened answer applied` reply on its comment nor a newer `# QUESTIONs applied` reply to its report, or with that mark, no newer such reply and no raised QUESTION of its report left open (step 8, "The QUESTIONs", "A person may reopen any line") | carry on there, at "On resume", before anything else for the story, with the reply and the move where that paragraph gives them. Then read this table again for the story |
```

- The request row comes first. A story at a later step fits neither row and falls to "anywhere else", which
  stops, as the paragraph's own sentence says ("A story at a later step is being built").
- The second row is the resume rule for every place a line may be reopened at, the plan step included. There the
  interview's table does not count a `# QUESTION` comment among the story's question comments, and LWY-420's
  table would read the report's older `# QUESTIONs applied` reply.
- The second row stops fitting on either mark: a `# QUESTIONs applied` reply to the report newer than the line's
  comment, or a `# Reopened answer applied` reply on the comment itself. With the second mark the report's other
  QUESTIONs are still open, and the rows below take them; once no raised one is open and that reply is still not
  posted, the row fits again, held ones or not.
- The row fitting again is no loop. Carrying on there ends in one of three ways: a raise, which is waited on (or, in
  place of the raise of a held one, the missing `# Held on` comment, after which that QUESTION is waited on while it is
  open); a wait on what holds a held QUESTION, which blocks or ends the turn (a timed-out wait, or `wait: stop`); or
  the reply, after which the row does not fit. The table is read again only after that.
- Both end "read this table again": once the line is dealt with, the rows below decide as they do today. Neither
  holds a `--step`, a `--status`, a raise or the word "`shape`".
- The two pinned QUESTION rows, the row of design 2 and LWY-417's seam row are not edited and keep their order.

**What a reopened line is, and when a report is applied.** After the sentences design 2 leaves at `:707-708`,
three more:

```
A reopened line is a comment opening `# QUESTION <n> of c<report>` whose number is a line of the story's
`# Decided at the gate, of c<report>` comment. For the move to `ready` and for `run`, the latest coverage
report's QUESTIONs include every reopened line of another report of the story, whenever it was posted. A report's
QUESTIONs are applied when it has a `# QUESTIONs applied` reply newer than its newest `# QUESTION` comment.
```

A decided QUESTION has no comment of its own, so a `# QUESTION` comment that carries a decided line's number can
only be its reopening. That tells a reopened line from an ordinary QUESTION of a replaced report without its date:
a line reopened at the plan step, before any coverage report, still counts after one is posted.

**RUN, the plan-gate precondition (`:1098-1102`).** The first sentence and "One open waits on that answer;
answered and not applied waits on `plan-implementation`, which applies them." are pinned and stay. The bullet
becomes:

```
- **The latest report's QUESTIONs are answered and applied**: every escalation on a comment opening
  `# QUESTION … of c<report>`, where `c<report>` is that report's first comment, has an answer
  (`escalations[].answer`), and the report has a reply opening `# QUESTIONs applied`. The reply counts only when it
  is newer than the newest of those comments: a line reopened after it is a QUESTION open again. A comment opening
  `# QUESTION` with no escalation on it is a QUESTION open. A comment opening `# QUESTION <n> of c<other>` that names
  another report of the story (an earlier coverage report, or a design review), where `<n>` is a line of the story's
  comment opening `# Decided at the gate, of c<other>`, is a reopened line of that report, whenever it was posted,
  and is held to the same two conditions against it. Any other `# QUESTION` comment of another report belongs to a
  review the latest report replaced, and holds nothing. Each QUESTION is answered by a person, or decided by the
  planner with the reviewer's pick and listed in a comment opening `# Decided at the gate, of c<report>`, before any
  task starts. One open waits on that answer; answered and not applied waits on `plan-implementation`, which
  applies them. A report with no QUESTION needs no reply.
```

`run` gains no new stop and no new write here: the refusal is the precondition it already has. The bullet "The
gate is recorded" (`:1092-1094`) is not edited: the decided comment does not open `# Plan coverage:`. The bullet
writes "a design review" in lower case, and names no seam review: LWY-420's pin T34 refuses the string "Design
review" in RUN and LWY-417's pin G28 refuses "Seam".

**RUN, "Run a sub-issue", step 0, item 3 ("Check whether it is blocked").** A run of one task reads nothing of
the plan gate today, and for a type that is not unattended it is the only way to build. One paragraph is added to
item 3, after "A blocked task does not start: name the blockers and stop." and before item 4. An issue run goes
through it too, once per task, because it runs this section from step 0:

```
   **Nor does a task start while a line reopened on its story is open or not applied.** Read the story's `comments`
   and `escalations`. A reopened line is a comment opening `# QUESTION <n> of c<report>` whose `<n>` is a line of the
   story's comment opening `# Decided at the gate, of c<report>`. Where one has no escalation on it, or its escalation
   has no answer (`escalations[].answer`), or that report has no reply opening `# QUESTIONs applied` newer than it,
   the task does not start: name the line and stop, writing nothing. One open waits on that answer; answered and not
   applied waits on `plan-implementation`. A story with no such comment has nothing to check here.
```

It checks reopened lines and nothing else of the gate: a coverage report and its ordinary QUESTIONs are not read
by a run of one task today, and this story does not change that ("Tradeoffs"). Items 1, 2, 4 and 5 are not
edited: the paragraph names the two fields it reads. It holds neither "Design review" nor "Seam".

**RUN, "Preconditions", the sentence on a type without a plan gate.** It gets the reopened-line condition, so an issue
run refuses before "Story start" sets the build step. It becomes:

```
   A type without a plan gate needs only that the story has tasks (`subIssues`) and is planned, and that no line
   reopened on it is open or not applied ("Run a sub-issue", step 0, item 3, says how that is read).
```

### 4. How PROCESS words the exception (the story's second open question for dev)

Changed while LWY-422.2 was built: the new paragraph and item 3 say the skill still sends some marked QUESTIONs to a
person, where they read as deciding every marked one with a pick, one under an `AC-n` or merged included (AC-4,
TC-1, pins C0, C5).

Changed while LWY-422.2 was built: a decided pick is put in the plan once it is listed, not "when it is listed": the
comment is posted first, and a session can end between the two (TC-2, pin C6).

- **"Questions to the human are escalations"** (`:323-328`), a paragraph after the first:

  ```
  **One kind of question is not put to the human at all.** A QUESTION of a plan review that the reviewer marks as
  not changing what the user gets, and gives a pick for, is decided with that pick by the planner and listed in a
  comment opening `# Decided at the gate, of c<report>` (`plan-implementation`, "The QUESTIONs", which still sends
  some of those to a person). It is still a record on the issue, a person may reopen any line, and a reopened line is an escalation like any other. Nothing
  about it is asked in the terminal. No other question is decided this way: not an agent's own, and not one the
  reviewer did not mark.
  ```

  The paragraph holds neither "more than one answer" nor "a block is a stop when": `criteria-triage.test.mjs` and
  `decide-and-continue.test.mjs` find their lists in this section by the first place those words stand.
- **The first paragraph of that section is not edited.** It reads, on the plan branch (`:335-338`), and reads
  the same after this story:

  ```
  **No agent asks the human a question in the terminal.** A question for the human is a Leeway escalation,
  because an escalation keeps the options that were put and the argument for each, and the human's answer,
  as a decision record on the issue. This replaces "returns `BLOCKED`" for anything the human must decide;
  an implementer still writes the doubt it can live with under *Uncertainties*.
  ```

  Pin C4 holds all four lines, not the first sentence alone, and that the new paragraph comes directly after them
  (TC-3, fourth bullet).
- **"The plan gate", item 3** (`:199-201`). After the clause LWY-265 left there, which ends ``"Post the full
  report"),``, and before "posts each QUESTION as its own top-level comment": "decides each QUESTION the reviewer
  marked as not changing what the user gets and gave a pick for, unless `plan-implementation` ("The QUESTIONs")
  still sends it to a person, listing them in one comment per story opening
  `# Decided at the gate, of c<report>`. Every other QUESTION is raised: it". The pinned text follows, word for
  word.
- The same item, after the pinned "… and then moves the story to `ready` on PASS WITH DECISIONS, with the same
  comment.": "A QUESTION decided at the gate needs no answer unless a person reopens its line: its pick is put in
  the plan once it is listed, and the same reply names it." After the pinned "… a QUESTION open, or answered and not
  applied.": "A reopened line is a QUESTION open again: `run` refuses the story, and a task of it run on its own,
  until it is answered and applied."
- **"Why"** (`:219`), after "the story does not move until it is answered.": "A QUESTION whose answer changes
  nothing the user gets is not a judgement about intent: the reviewer's pick decides it, on a list the person can
  overrule."
- **Records, the plan-gate row** (`:487`). Before the pinned "each QUESTION in it a top-level comment of its own
  …": "a QUESTION decided at the gate as a line of the one comment by `<alias>/planner` opening
  `# Decided at the gate, of c<report>`, otherwise". The pinned text follows unchanged.
- LWY-420's paragraph in "The plan gate" ("Its QUESTIONs, on either verdict that has them, are posted, waited on
  and applied as the plan gate's are, before the next review.") and its Records row ("its QUESTIONs as the plan
  gate's") are not edited: "as the plan gate's" now includes the decided ones. Its sentence on a design still
  returned after two rounds ("put to the person as one escalation on the story, typed `blocker`") is not edited
  either: that question is the planner's own and is never decided this way.
- `:359`, "a plan-gate QUESTION" among the `clarification` kinds, is pinned and still true of every QUESTION that
  is raised. Not edited.

### 5. What the earlier stories' rules mean here

This story adds no review and no delegation. It adds one line to the reviewer's reports and one comment of the
planner's. For each rule an earlier story of the release adds:

- **LWY-265, "Gate the reply"** (every finding names a story; a verdict row per story): unchanged, and it gains no
  check for the mark. A missing line is read as `yes`, not as a truncated report (design 2, pin G16).
- **LWY-265, a report per story**: the decided comment is per story, lists that story's QUESTIONs only, and its
  `c<report>` is that story's own report comment (design 2, pin G9). LWY-265's rules hold for the modes `full` and
  `re-review` only (the shared contract, "The reviewer's modes"): a design review has one story and no `Story`
  column, so its decided comment is that story's, keyed to the design review's own comment.
- **LWY-265, the `## Compound rules` precondition of delegation**: no delegation is added, so it does not apply.
- **LWY-418, a missing `# Departures` is a BLOCKER**: applies to reviews of a plan. No new review is added, so
  nothing here reads `# Departures`.
- **LWY-418, "No story moves with a departure not settled."** (the head of step 8): unchanged. This story adds no
  move and changes no condition of one, so that paragraph is read before the move that follows `# QUESTIONs
  applied` as before any other.
- **LWY-418, the departure questions**: the planner's own, always escalations (pin G5).
- **LWY-420, the design review**: its QUESTIONs are sorted by the same rule (pin G12), of a PASS WITH DECISIONS and
  of a RETURN that is being fixed, and its "every one answered" reads a decided one as answered (pin G13). The
  mark is in its template (pin M6).
- **LWY-420 e2, a design out of rounds**: its escalation is the planner's own question and is never decided this
  way (pin G5). The returned review it is tied to is not sorted while the design is out of rounds (pin G12b).
- **LWY-417, a story a seam BLOCKER names is a RETURN**: its report's QUESTIONs are sorted as any RETURN's (pin
  G11), and LWY-417's sentence that such a story is not moved after `# QUESTIONs applied` is not edited.
- **LWY-416 and LWY-417, modes `contract` and `seams`**: they ask no QUESTION, so their templates carry no mark
  (pin M7).

### What does not change

- The interview's questions with its departure questions, shaping's questions, the floor questions and the product
  gaps: always escalations (the story's Out of scope).
- `run`'s own "Stop, or decide and continue" and PROCESS's "Decide it yourself": other rules, for other agents.
- The round check (`:701-705`), the wording loop (`:680-683`), "Three RETURNs", the moves and their conditions.
- PI's frontmatter description (1,021 of 1,024 characters): not edited.
- `plugin/skills/sdlc-install/scaffold/templates/TASK.md.tmpl:25-26` says a Parity extraction is "Decided at the
  plan gate, by a human when it changes the scope." Left as it is (the shared contract, `## Changes`).

## Decisions it rests on

- LWY-422 e1: which QUESTIONs the planner may decide. It is why condition 1 reads the reviewer's mark and nothing
  of the planner's.
- LWY-422 e2 (written into the body by c6, `# Departure written`): a line is reopened by asking in a planning
  session, and only until the story starts building. It is why a comment reopens nothing and why a story at a
  later step is refused.
- LWY-422 c2: the pick is the reviewer's; building waits on a reopened line; a QUESTION touching an `AC-n` is never
  marked. Conditions 2 and 3, and RUN's bullet.
- LWY-422 e3 (QUESTION 6 of the first coverage report, c7): one `# Decided at the gate` comment per review. AC-2's
  rule was reworded on that answer to say so.
- LWY-422 e4 (QUESTION 7 of c7): a QUESTION about what an acceptance criterion means, or about what the user gets,
  is never marked; one about how a criterion is built may be. AC-4's rule was reworded on that answer to say so.
- LWY-422 c7, the first coverage report (RETURN): its five BLOCKERs and two NOTEs are why design 3 has the step 0
  rows, the resume rule, the check in a run of one task and the report named in the list's last line, why the row
  of design 2 names `# Held on`, and why C4 pins a whole paragraph.
- LWY-422 c4 (interview closed): the second open question for dev is settled here from the code, in design 4.
- LWY-424 e1: LWY-265 is in this release and built first, so a report's QUESTIONs are read per story.
- LWY-424 e2: one combined scratch run before LWY-421.2 merges is the live proof of this story, of LWY-417 and
  of LWY-421. The orchestrator makes it, not an implementer, and records it on LWY-421.2 in a comment opening
  `# Live proof`. No task of this story waits for it ("Tradeoffs", "Sequence").
- LWY-420 e2: a design out of rounds is put to the person as one escalation. It is why that question is named
  among the planner's own, and why the returned review behind it is not sorted until the person has answered.
- The shared contract, "Comment openings", "The reviewer's report" and `## Changes`: the names, used as written,
  and the task template's Parity sentence left as it is.

## Tradeoffs

- **The reviewer marks, the planner checks the mark and never widens it.** Every planner-side condition can only
  send a QUESTION to a person, never keep one from them. The cost is that a reviewer that marks too many `yes`
  leaves the queue as it is today.
- **Condition 3 repeats the reviewer's own rule.** The reviewer must mark an `AC-n` QUESTION `yes`; the planner
  also refuses one whose Location names an `AC-n`. It is the one mechanical check of the mark, and it costs a line.
- **A merged or held QUESTION is never decided.** Deciding one half of two questions that settle each other would
  be the planner choosing. Such a QUESTION goes out as today.
- **Reopening is a request in a session, not a comment** (LWY-422 e2). A product owner with no session open cannot
  reopen from Leeway alone. The other way needs `run` to read people's replies before every start.
- **A reopened line is told from any other `# QUESTION` comment by its number, not by its date.** Its number is a
  line of that report's `# Decided at the gate` comment, and a decided QUESTION never has a comment of its own
  otherwise. So a line reopened at the plan step, before the coverage report exists, still holds the build after
  it, and an ordinary QUESTION of a report the latest one replaced still holds nothing. The cost: `run` reads one
  more comment opening, `# Decided at the gate`.
- **A run of one task checks reopened lines and nothing else of the gate.** That a sub-issue run reads no coverage
  report and no ordinary QUESTION is how it was before this story, and is left so: a story reaches `ready` only
  with those applied. The reopened line is the one state this story adds at `ready`.
- **The two reopening rows stand at the head of step 0's table.** A request, or a reopened line left open, is read
  before the story's place decides anything, at the plan step too, where the first row would otherwise carry on.
  Each ends "read this table again", so the rows below decide as before once the line is dealt with.
- **A reopened answer applied ahead of the report's reply gets a mark of its own, `# Reopened answer applied`.**
  The second coverage report found that a reply posted for the reopened line alone would pass off the report's
  other QUESTIONs as applied. So the reply waits for the whole report, and the mark says the reopened line is
  done meanwhile. The cost is one more comment opening. Without it the next session could not tell an applied
  answer from one still to apply, and would take the head row on the same line every time.
- **A line is reopened only before the build starts** (LWY-422 e2). Once `run` has set the build step, changing the
  plan is a change to work in flight, which this skill does not do today either (PI `:64`).
- **The reviewer does not read the decided comment.** It is the planner's text. A later review sees a decided
  QUESTION only through its own earlier report and the items. Where its pick changed no item, the reviewer's own
  rule closes it, so it is not asked on every round.
- **The new step 0 row sits above the two QUESTION rows.** Below them, a report whose QUESTIONs were never sorted
  could be read as "every escalation answered" and applied with nothing decided.
- **The task template's Parity sentence stays** (the shared contract, `## Changes`). After this story an
  extract-or-copy QUESTION marked `no` is decided with the reviewer's pick, and "by a human" is then loose: the
  person sees it on the list and can reopen it. Changing the template would put a diff and a question in front of
  every repo at its next `sync-repo`.
- **A text pin proves what the skill says, not what a session does.** No task of this story runs a real plan
  gate: an implementer never writes to Leeway, and no task's merge waits for one. The live proof is the combined
  scratch run before LWY-421.2 merges (LWY-424 e2). LWY-421's design doc, "The live proof", names what it must
  show for this story: a QUESTION marked `no` with a pick listed in a `# Decided at the gate` comment with no
  escalation, a QUESTION not so marked raised to the person, a `# QUESTIONs applied` reply naming both, and a
  reopened line raised as an escalation. The cost: a fault that only a session shows is found one story later. It
  is then fixed in a new sub-issue of this story, filed by the orchestrator, and the run is made again.
- **A reviewer wired before this release writes no mark** (another agent's repo that has not run `sync-repo`).
  A missing line counts as `yes`, so every QUESTION is raised, as today. The release chore's notes say so.

## Sequence

By the shared contract, "Build order of this release": LWY-417, then this story, then LWY-421.

1. LWY-422.1: the reviewer's mark, the two sentences on what it reads and re-reviews. Blocked by the last task of
   LWY-417 (`'LAST:LWY-417'`), because both edit DR.
2. LWY-422.2: the planner decides and lists; PROCESS; one sentence of RUN. Blocked by LWY-422.1.
3. LWY-422.3: reopening and its two step 0 rows, RUN's "newer than" rule and its check in a run of one task, the
   `skills-wait` entry. Blocked by LWY-422.2.

The first task of LWY-421 is blocked by LWY-422.3.

**The live proof is not a step of this sequence.** It is owed by LWY-421.2, before that task merges (LWY-424
e2): the scratch run there shows, for this story, a `# Decided at the gate` comment, a `# QUESTIONs applied` reply
that names the decided QUESTION, and no escalation for it. No task of this story waits for it.

## The pins

All are in the new `plugin/test/decided-questions.test.mjs`, except O14, which is the new entry in
`plugin/test/skills-wait.test.mjs`. Each is a fixed phrase or a pattern on one section, matched on one line, read from the plugin's files only. `M`
pins are LWY-422.1's, `G`, `C` and `K1` are LWY-422.2's, `O` and `K2` to `K9f` are LWY-422.3's.

| Pin | File, section | It pins |
|---|---|---|
| M1 | DR, first template, from `## Questions for the human` to `## Not examined` | the line `**Changes what the user gets:** yes \| no` |
| M2 | same | "for every QUESTION, with or without a pick" |
| M3 | same | "`no` only when no option you put changes anything a person sees, gets or may do" |
| M4 | same | "`yes` when you cannot tell" |
| M5 | same | the sentence that names `AC-n` holds "is always `yes`" |
| M5b | same | that sentence holds "or what the user gets", asserted on its own |
| M6 | DR, every fenced template | each one that holds `## Questions for the human` holds the mark line before its next `## ` heading; the test finds at least two (the coverage report's and the design review's) |
| M7 | DR, every fenced template | refused: one with no `## Questions for the human` heading holds no "Changes what the user gets" |
| M8 | DR, first template | "except a QUESTION you mark `no` and give a pick for" and "lists for the person, and the person may reopen it" |
| M9 | same | "It never takes a pick of its own." |
| M10 | DR | refused: the file holds none of "The planner raises these as you write them.", "Only a human can decide it", "Each QUESTION needs a human answer", "is the human's call" |
| M11 | DR "Findings", the QUESTION row | "The plan cannot settle it, and the answer changes the plan" and "unless you mark it as not changing what the user gets and give a pick" |
| M12 | DR "Verdict rules" | "Each QUESTION is answered by a person, or decided with your pick where you marked it `no`, before any task starts." |
| M13 | DR "Verdict rules" | still "**PASS WITH DECISIONS** when there is no BLOCKER and at least one QUESTION."; refused: the section holds no "Changes what the user gets" |
| M13c | same | still "**PASS** when every criterion is delivered and proven, every task serves something, every hazard is owned and closed, the three sweeps are present and complete, no departure is found, and the findings are NOTEs only." |
| M13d | same | still "**With more than one story, the rules are applied per story**: a story's verdict comes from the findings that name it and from nothing else." |
| M13e | same | still "A story with no BLOCKER and a QUESTION of its own is PASS WITH DECISIONS." |
| M13f | same | still "A story with neither is PASS, whatever another story's verdict is." |
| M13g | DR "Mode design" | still "The tags and the verdict rules below apply as written: RETURN on any BLOCKER, PASS WITH DECISIONS on a QUESTION and no BLOCKER, PASS when every clause is placed and the findings are NOTEs only." |
| M14 | DR step 2 | "it is not the developer's to decide. Mark it `yes`." |
| M15 | DR step 6 | "is not the planner's call: put your pick" |
| M16 | DR "What you receive" | one sentence with "`# Decided at the gate`" and "you never read it" |
| M17 | DR "Re-review" | "it is closed where the items now hold one of the options you put" and ", or your pick changes no item", each asserted on its own |
| M17e | same | "or settle it in a way they did not when you asked", asserted on its own |
| M18 | DR "Re-review" | "its mark written afresh from the items as they are now and never copied from the previous report" |
| M19 | DR "Re-review" | "Every QUESTION of this report carries the line, one marked `missed earlier` included." |
| M20 | DR "Re-review" | "This whole bullet holds on a later design review too, where the design doc counts as one of the items." |
| G0 | PI "The QUESTIONs", "Decided at the gate" | the paragraph, its list included, whole: no sentence but the design's, and one sentence opening "Its last line " (LWY-422.3's) after "each as the report words it." |
| G1 | PI "The QUESTIONs", "Decided at the gate" | "A QUESTION is decided at the gate, with no comment of its own and no escalation, only when all four hold." |
| G2a | same, bullet 1 | "its line reads `**Changes what the user gets:** no`. A missing line, `yes` or any other text counts as `yes`" |
| G2b | same, bullet 2 | "the report marks one of its options `(suggested)`: the reviewer has a pick" |
| G2c | same, bullet 3 | "its row in the report's findings table names no `AC-n` under Location" |
| G2d | same, bullet 4 | "the round check (below) would neither merge it with another QUESTION nor hold either of the two on the other, and no `# QUESTION` comment, on this story or another, has asked it already"; the list has exactly four bullets |
| G3 | same | "Where any one fails, it goes out as below" |
| G4 | same | "The pick taken is the reviewer's, never one of your own." |
| G5 | same | "This is for a report's QUESTIONs only", in a sentence that names the product gaps, the interview with its departure questions, the floor and repository questions, "Three RETURNs" and "a design out of rounds", and ends "each is always an escalation" |
| G6 | same | the opening `# Decided at the gate, of c<report>` and "posted" as `<alias>/planner` |
| G7 | same | "one line per decided QUESTION, with its number, the question, the reviewer's pick and the reviewer's reason" |
| G7b | same | "Then change what each pick changes, as an answer would" with "for a design review, in the design doc or the technical criteria" |
| G8 | same | "it is posted before any `# QUESTION` or `# Held on` comment of that report, and no line is added to it later" |
| G9 | same | "a comment lists that story's QUESTIONs and no other story's" and "the first comment of that story's own report" |
| G10 | same | "Say in the session, with the report's `cN` and verdict, this comment's `cN` and how many QUESTIONs it decides." |
| G11 | same | "On a RETURN the decided QUESTIONs are listed and put in the plan before the reply that lists the fixed BLOCKERs and before the next review" and "every other QUESTION goes out and is waited on as before" |
| G12 | same | "The report is a coverage report or a design review" with "whatever its verdict" |
| G12b | same | "A design review that is out of rounds (step 3, "Out of rounds") is not sorted yet: nothing of it is decided, listed or changed while the person is asked how to go on."; "On *Review the design once more* its QUESTIONs are sorted first"; "On *Stop planning it* nothing of it is sorted."; and, in the resume sentence, "unless it is a design review out of rounds" |
| G13 | same | "one decided here counts as answered, by its line in that comment, until a person reopens that line" |
| G14 | same | "has not been sorted: do it now" |
| G14b | same | the same sentence holds "no `# Held on … for c<report>` comment": a report whose QUESTION is asked on another story counts as sorted |
| G15 | same | "put each pick it lists, but for a line a person has reopened, into the plan where it is not there yet" |
| G16 | same; PI "Gate the reply" | "A report with no such line under a QUESTION is not a truncated report"; refused: "Gate the reply" holds no "Changes what the user gets" |
| G17 | PI "The QUESTIONs" | "Some are decided at the gate (above); only the others are posted, raised and waited on, unless a person reopens a line."; refused: the section holds no "QUESTIONs only a human can answer" |
| G18 | same | "one line per QUESTION decided at the gate, its pick and what it changed" |
| G19 | same | "A report whose QUESTIONs were all decided at the gate, with no line reopened, has nothing to wait on: the reply is posted as soon as the picks are in the plan." |
| G20 | same | "is decided, not held" |
| G21 | same | "A comment opening `# QUESTION` with no escalation on it" with "It is a QUESTION open, never an answered one" and "with no second comment" |
| G22 | PI "Post the full report" | "A QUESTION decided at the gate (below) is not raised, unless a person reopens its line." |
| G23 | PI step 0, the start table | a row whose first cell is "the plan gate, with the latest report holding QUESTIONs, no `# QUESTION … of c<report>` comment for it, no `# Held on … for c<report>` comment and no `# QUESTIONs applied` reply (step 8, "The QUESTIONs")"; it stands above the row "… answered and not applied" |
| G23b | same row | its first cell holds "no `# Held on … for c<report>` comment", asserted on its own; refused: a first cell that reads "comment for it and no `# QUESTIONs applied` reply" |
| G24a | same row | "With a `# Decided at the gate, of c<report>` comment for that report: put each pick it lists into the plan where it is not there yet." |
| G24b | same row | "With none: the session ended before its QUESTIONs were sorted, so sort them now" |
| G24c | same row | "Every QUESTION not on that comment is then raised and waited on as the section says, and the reply follows, with the move where that section gives one" |
| G25 | PI "Done when" | "A QUESTION decided at the gate, and not reopened, is the one exception" with "with no comment of its own and no escalation" |
| G26 | PI "Delegate to the divergence reviewer" | "Neither does it read your `# Decided at the gate` comment." |
| C1 | PROCESS "Questions to the human are escalations" | "**One kind of question is not put to the human at all.**", in a paragraph that says the skill "still sends some of those to a person" |
| C2 | same | "Nothing about it is asked in the terminal." |
| C3 | same | "No other question is decided this way: not an agent's own, and not one the reviewer did not mark." |
| C4 | same | the section's first paragraph, from the line under the heading to the first blank line, is word for word the four lines design 4 quotes, from "**No agent asks the human a question in the terminal.**" to "under *Uncertainties*."; the paragraph C1 pins is the next one |
| C5 | PROCESS "The plan gate" | "decides each QUESTION the reviewer marked as not changing what the user gets and gave a pick for, unless `plan-implementation` ("The QUESTIONs") still sends it to a person" with "one comment per story opening `# Decided at the gate, of c<report>`" |
| C6 | same | "A QUESTION decided at the gate needs no answer unless a person reopens its line: its pick is put in the plan once it is listed, and the same reply names it." |
| C7 | same, "Why" | "is not a judgement about intent: the reviewer's pick decides it, on a list the person can overrule" |
| C8 | PROCESS "Records", the plan-gate row | "a QUESTION decided at the gate as a line of the one comment by `<alias>/planner` opening `# Decided at the gate, of c<report>`, otherwise" |
| K1 | RUN "Preconditions" | "Each QUESTION is answered by a person, or decided by the planner with the reviewer's pick and listed in a comment opening `# Decided at the gate, of c<report>`, before any task starts."; refused: the bullet holds no "needs a human answer" |
| O1 | PI "The QUESTIONs" | the paragraph opening "**A person may reopen any line.**" stands after "**The move follows" and before "**A person may pass the gate over a BLOCKER" |
| O2 | same paragraph | "with a body opening `# QUESTION <n> of c<report>`, the number and the report of its line" and "who asked to reopen it" |
| O2b | same paragraph | "Raise its escalation with `"comment"` set to that comment's `cN` and the report's options, pick and advice as written" |
| O3 | same | "A comment reopens nothing, whoever wrote it: only a request in the session does." |
| O4a | same | "A story at a later step is being built: say so, and reopen nothing." |
| O4b | same | "at the plan step, at the plan gate or at `ready` with no step" |
| O5 | same | "Only a line of a `# Decided at the gate, of c<report>` comment is reopened this way" |
| O6 | same | "A story reopened at `ready` is not moved."; the paragraph holds no `--status` and no `--step` |
| O0 | same paragraph | the paragraph whole: design 3's sentences in their order, and no other |
| O2c | same | "Where the person asks for several lines, each one's comment is posted and its escalation raised before any is waited on, and they are waited on together." |
| O2d | same | "A line already reopened whose answer is not yet in the plan is not posted a second time: carry it on as on resume, below." |
| O7 | same | "On its answer, change what it changes: an answer that keeps the pick still puts it into the plan where it is missing, since a session can end before a decided pick gets there."; refused: the paragraph holds no "the same answer changes nothing" |
| O7b | same | "The answer is written, with its `<ref> eN`, into a description, a task, the design doc or the technical criteria, also where it changes nothing else: a later review reads only the items, and would otherwise ask the QUESTION again and could decide it against this answer." |
| O7c | same | "It is in the plan only once that is written and every item it changes is changed, an existing task included, whatever the design's state: this change is an exception to step 3's "do that after its design has passed"." |
| O7d | same | "whatever the design's state: this change is an exception to step 3's "do that after its design has passed"." |
| O8 | same | "Then reply to that report with a new `# QUESTIONs applied`, with a line for the reopened QUESTION and a line for each answer no earlier reply to that report lists."; refused: the paragraph holds no "reply to that report again" |
| O8a | same | "The reply comes only when the whole report is done: every QUESTION of that report is answered or settled" |
| O8b | same | "a held one raised first as above", in that sentence, asserted on its own |
| O8c | same | "and every answer is in the plan", in that sentence, asserted on its own |
| O8g | same | "as is each pick its `# Decided at the gate` comment lists for a line not reopened", in the sentence on the whole report |
| O8h | same | "No `# QUESTIONs applied` reply lists a reopened QUESTION as decided at the gate: it has its escalation's line only, with the answer and what it changed." |
| O8d | same | "With another QUESTION of that report still open or held, post no such reply" with "a body opening `# Reopened answer applied`" on "the reopened QUESTION's own comment" and "wait on the rest as this section says" |
| O8e | same | "The one reply that follows them lists the reopened QUESTION too." |
| O8f | same | "Once it is posted, a story at the plan gate whose latest coverage report reads PASS WITH DECISIONS moves as "The move follows `# QUESTIONs applied`" says, in the session that was asked and on resume alike."; the paragraph still holds no `--status` and no `--step` |
| O9 | same | "The reply that counts is the one newer than the newest `# QUESTION … of c<report>` comment" |
| O9b | same | "until it is posted the QUESTIONs are not applied"; refused: "the QUESTIONs are answered and not applied" |
| O10 | same | "`run` refuses the story and each of its tasks, and a design whose review it belongs to has not passed" |
| O11 | same | "A line of another report of the story (an earlier coverage report, or a design review) is reopened under that report's `c<report>`" with "whenever it was posted" |
| O12 | PI "The QUESTIONs" | "A reopened line is a comment opening `# QUESTION <n> of c<report>` whose number is a line of the story's `# Decided at the gate, of c<report>` comment."; "the latest coverage report's QUESTIONs include every reopened line of another report of the story, whenever it was posted"; "A report's QUESTIONs are applied when it has a `# QUESTIONs applied` reply newer than its newest `# QUESTION` comment."; refused: the section holds no "posted after the latest coverage report" |
| O13 | PI "Decided at the gate" | "Its last line reads" with "To reopen a line, ask plan-implementation in a session: reopen `<n>` of `c<report>` on `<ref>`."; refused: a last line that names the number and no report ("reopen `<n>` of `<ref>`") |
| O14 | `plugin/test/skills-wait.test.mjs` | the new `sites` entry: the paragraph waits ("wait on it at once") before any word that ends a turn |
| O15 | PI, the paragraph "A person may reopen any line" | "Until that reply, no review of the story is delegated, and a story at the plan gate stays there." |
| O16 | same | "On resume, at whichever of the three places the story is, a reopened line comes before anything else for the story" |
| O16a | same | "with no escalation on its comment, a session ended between the two calls, and its escalation is raised now, with no second comment, and waited on" |
| O16b | same | "with its escalation open, wait on it" |
| O16c | same | "with its answer, no `# Reopened answer applied` reply on its comment and no newer `# QUESTIONs applied` reply to its report, put the answer in the plan where it is not there yet, then post the one reply or the other by the rule above"; refused: the paragraph holds no "apply the answer and post that reply" |
| O16d | same | "A reopened line with a `# Reopened answer applied` reply on its comment is no longer read here" with "their reply lists it" |
| O16e | same | "Where no raised QUESTION of its report is open any more and no `# QUESTIONs applied` reply is newer than the line's comment, it is read here again." |
| O16f | same | "A `# QUESTION` comment of that report with no escalation on it has its escalation raised now, and is waited on." |
| O16g | same | "A held one that an answer settled is not raised; any other is raised as this section says once what holds it is answered, and is waited on." |
| O16h | same | "Until then what holds it is waited on, on this story or another, and no `# QUESTIONs applied` reply is posted." with "With none left open or held, put every answer in the plan where it is not there yet, and post that reply." |
| O17 | PI step 0, the start table | a row whose first cell is "the plan step, the plan gate or `ready` with no step, and the person asks in this session to reopen a line of a `# Decided at the gate, of c<report>` comment"; it is the first row under the header, above "the plan step"; it holds "reopen it first" and "Then read this table again for the story" |
| O17b | the request row | its second cell, whole, ending "without this row for that request" |
| O18 | same | a row whose first cell is "the plan step, the plan gate or `ready` with no step, with a reopened line open, or answered with neither a `# Reopened answer applied` reply on its comment nor a newer `# QUESTIONs applied` reply to its report, or with that mark, no newer such reply and no raised QUESTION of its report left open (step 8, "The QUESTIONs", "A person may reopen any line")"; it is the second row, above "the plan step"; it holds "at "On resume", before anything else for the story", "with the reply and the move where that paragraph gives them" and "read this table again for the story" |
| O18b | same row | its first cell holds "neither a `# Reopened answer applied` reply on its comment", asserted on its own; refused: a first cell that reads "open, or answered and not applied (step 8" |
| O18c | the resume row | its first cell holds "or with that mark, no newer such reply and no raised QUESTION of its report left open (step 8" |
| O18d | the resume row | its second cell, whole |
| O19 | the same two rows | refused: neither holds `--step`, `--status`, "`shape`", or a raise in the active voice |
| O12b | PI "The QUESTIONs" | design 3's three sentences, whole and in order, between LWY-422.2's sentence on a `# QUESTION` comment with no escalation and "Say in the session, in this order", and nothing else there |
| O13b | PI "Decided at the gate" | the sentence on the last line, whole, between "each as the report words it." and "With several stories", and nothing else there |
| K0 | RUN "Preconditions", the QUESTIONs bullet | design 3's four sentences, whole and in order, between the bullet's first sentence and "Each QUESTION is answered", and nothing else there |
| K7b | PROCESS "The plan gate", item 3 | the item ends with the pinned "… a QUESTION open, or answered and not applied." and K7's sentence, with nothing after |
| K9g | RUN "Run a sub-issue", step 0, item 3 | the new paragraph whole, and it is the last thing of item 3 |
| K10 | RUN "Preconditions" | "A type without a plan gate needs only that the story has tasks (`subIssues`) and is planned, and that no line reopened on it is open or not applied ("Run a sub-issue", step 0, item 3, says how that is read)."; the paragraph holds no other sentence |
| K2 | RUN "Preconditions" | "One open waits on that answer" (existing sentence, asserted on its own: the case where only "every escalation has an answer" fails) |
| K3 | same | "answered and not applied waits on `plan-implementation`" (existing sentence, asserted on its own: the case where only the reply is missing) |
| K4 | same | "The reply counts only when it is newer than the newest of those comments: a line reopened after it is a QUESTION open again." |
| K5 | same | "A comment opening `# QUESTION` with no escalation on it is a QUESTION open." |
| K6a | same | "names another report of the story (an earlier coverage report, or a design review)" with "is held to the same two conditions against it" |
| K6b | same | "where `<n>` is a line of the story's comment opening `# Decided at the gate, of c<other>`" with "is a reopened line of that report, whenever it was posted"; refused case: "Any other `# QUESTION` comment of another report belongs to a review the latest report replaced, and holds nothing." |
| K6c | same | refused: the bullet holds neither "posted after the latest coverage report" nor "posted before the latest coverage report" |
| K7 | PROCESS "The plan gate" | "A reopened line is a QUESTION open again: `run` refuses the story, and a task of it run on its own, until it is answered and applied." |
| K8 | RUN, whole file | refused: after this story's edits it still holds neither "Design review" nor "Seam" (the two strings LWY-420's T34 and LWY-417's G28 refuse) |
| K9 | RUN "Run a sub-issue", step 0, between "3. **Check whether it is blocked.**" and "4. **Round 0" | "**Nor does a task start while a line reopened on its story is open or not applied.**", after "name the blockers and stop." |
| K9a | same paragraph | "Where one has no escalation on it" |
| K9b | same | "or its escalation has no answer (`escalations[].answer`)" |
| K9c | same | "or that report has no reply opening `# QUESTIONs applied` newer than it" |
| K9d | same | "the task does not start: name the line and stop, writing nothing" |
| K9e | same | "A reopened line is a comment opening `# QUESTION <n> of c<report>` whose `<n>` is a line of the story's comment opening `# Decided at the gate, of c<report>`." |
| K9f | same | "A story with no such comment has nothing to check here." (the accepted case: a story planned before this release, or with no line reopened) |

**Existing pins a change trips: none, if the texts above are used as written.** The ones that would trip on a
looser edit, each named in its task: `question-options.test.mjs` (four DR phrases; four PI phrases, and no "your
pick first" between "### The QUESTIONs" and "**Check the round before raising it.**");
`plan-ends-at-planned.test.mjs` (`:122-131` the posting sentences, `:134-143` the reply and the two step 0 rows,
`:175-176` RUN's bullet, `:179` on PROCESS's gate and Records row); `escalation-rounds.test.mjs:52` (the held
QUESTION sentence must be followed at once by "When every one is answered"); `skills-wait.test.mjs` (no active
"raise it/one/the/a/its…" outside a registered site; the site "a QUESTION open on a re-invoke at the plan gate"
runs from the second QUESTION row to "| the plan gate | ", and the new row stands above it);
`moves-when-asked.test.mjs` (the tally, and no sentence of PI or RUN with both "cannot" or "may not" and "move");
`re-review.test.mjs` pin 5 (DR's sentence on the planner's replies is not edited); `task-size.test.mjs` (no size
word in the QUESTION row); `criteria-triage.test.mjs` and `decide-and-continue.test.mjs` (PROCESS's escalations
section); LWY-265's `report-per-story.test.mjs` pin P11 (its sentence in "The QUESTIONs") and P19 (PROCESS
item 3); LWY-420's `design-review.test.mjs` (T28: its paragraph in "The QUESTIONs"; T34: RUN holds no "Design
review", so RUN's new sentences write "a design review" in lower case; T37: step 0's type sentence, not edited);
LWY-417's `seam-review.test.mjs` (G23: its sentence at the end of "The move follows"; G2a: its step 0 row stays
above the row "answered and not applied", with the row of design 2 below it, and the two rows of design 3 stand at
the head of the table, which G2a does not read; G28: RUN holds no "Seam"); and LWY-418's `departures.test.mjs` (its sentence at the end
of "Never your summary", after which nothing is placed). Four more read the places design 3 now edits, and none
trips: `plan-ends-at-planned.test.mjs` matches "| the plan step | carry on |" anywhere in the table and checks the
row "answered and not applied" only against the rows "the plan gate" and "anywhere else";
`round-trip-strength.test.mjs` reads the rows whose first cell holds "`shape`", and the two new rows hold none;
`plan-moves-on-its-own.test.mjs` refuses two phrases in every row ("move nothing unless the person asks", "say
the story waits on the PO"), and the new rows hold neither; `plan-branch-current.test.mjs` reads RUN's step 0,
item 3, for the sentence on a cleared blocker and refuses "not done" and "neither `done` nor `cancelled`" there,
and the new sentences hold neither. If a pin does need an edit, the task changes it in the same commit and says which and why in its brief.

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| The text is right and a session still raises a QUESTION marked `no`, or decides one that is not | LWY-421.2, for this story (LWY-424 e2) | the `# Live proof` comment on LWY-421.2, facts 5 to 8 of LWY-421's design doc, "The live proof" | R2 |
| The reviewer marks a QUESTION about an `AC-n` as `no` | LWY-422.1 | M5 | R1 |
| An unclear QUESTION is marked `no` | LWY-422.1 | M4 | R1 |
| The mark changes the verdict or the tag | LWY-422.1 | M13 to M13g; `task-size.test.mjs` and `question-options.test.mjs` green unedited | R1 |
| The design review's template has no mark | LWY-422.1 | M6 | R1 |
| A template of a mode that asks no QUESTION gets the mark | LWY-422.1 | M7 | R1 |
| The reviewer reads the planner's decided comment as if it were a finding | LWY-422.1, LWY-422.2 | M16, G26 | R1 |
| A later review asks a decided QUESTION again on every round, or copies an old mark | LWY-422.1 | M17, M18, M19 | R1 |
| A later review asks a reopened QUESTION again, which a person answered in their own words, and the reviewer's pick replaces that answer | LWY-422.1 | M17e | R1 |
| The planner decides a QUESTION the reviewer did not mark `no` | LWY-422.2 | G2a | R1 |
| The planner decides with a pick of its own | LWY-422.2 | G2b, G4 | R1 |
| The planner decides one of its own questions this way | LWY-422.2 | G5 | R1 |
| A decided QUESTION leaves no record | LWY-422.2 | G6, G7, G10 | R1 |
| One story's decided comment lists another story's QUESTIONs | LWY-422.2 | G9 | R1 |
| A decided QUESTION is also raised, or raised later as held | LWY-422.2 | G22, G20 | R1 |
| A QUESTION already put to a person, answered or not, is decided with the reviewer's pick | LWY-422.2 | G2d | R1 |
| A RETURN's marked QUESTIONs are neither decided nor raised before the next review | LWY-422.2 | G11, G12; `blocker-loop.test.mjs` green unedited | R1 |
| `run` starts a story whose decided picks are not in the plan | LWY-422.2 | G18, G19; K3 | R1 |
| A session ends between the report and the decided comment, or between the comment and the edits | LWY-422.2 | G23, G24a, G24b, G24c | R1 |
| The new step 0 row takes a story whose only QUESTION is asked on another story, and sorts its report twice | LWY-422.2 | G23b, G14b | R1 |
| The rest of PROCESS's first paragraph on escalations is edited and every check stays green | LWY-422.2 | C4 (the whole paragraph), and `git diff` of that paragraph empty | R1 |
| A reopened line's old pick is put back over the person's answer | LWY-422.2 | G15 | R1 |
| A reopened line is counted as answered | LWY-422.2 | G13 | R1 |
| A report never sorted is read as "answered and not applied" and gets its reply with nothing decided | LWY-422.2 | G23 (the row's place), G14 | R1 |
| A report with no mark is refused as truncated | LWY-422.2 | G16 | R1 |
| A new `--status` sentence shifts the move tally | LWY-422.2 | `moves-when-asked.test.mjs` green with no edit to its `TALLY` | R1 |
| The terminal rule is read as loosened | LWY-422.2 | C2, C4 | R1 |
| A design review's `no` QUESTION is still raised, or its design never reads as passed | LWY-422.2 | G12, G13 | R1 |
| A design out of rounds has its QUESTIONs decided and its design changed while the person is asked whether to go on | LWY-422.2 | G12b | R1 |
| The question of a design out of rounds is decided by the planner as if it were a report's QUESTION | LWY-422.2 | G5 | R1 |
| A decided pick of a design review is put nowhere, because the rule names only descriptions and tasks | LWY-422.2 | G7b | R1 |
| A RETURN at the gate is read as moved once its QUESTIONs are applied | LWY-422.2 | G24c ("with the move where that section gives one") | R1 |
| A `# QUESTION` comment whose escalation was never raised is applied without an answer | LWY-422.2, LWY-422.3 | G21; K5 | R1 |
| `run` starts a story with a reopened line open, or answered and not applied | LWY-422.3 | K4, O9, O10 | R1 |
| A run of one task starts while a line reopened on its story is open, or answered and not applied | LWY-422.3 | K9, K9a, K9b, K9c, K9d | R1 |
| A reopened line of an earlier report or of a design review holds nothing | LWY-422.3 | K6a, K6b, O11, O12 | R1 |
| A line reopened at the plan step holds nothing once the coverage report is posted after it | LWY-422.3 | K6b ("whenever it was posted"), K6c, O12 | R1 |
| A new session cannot reach the reopening: step 0 stops a story at the plan gate or at `ready` first | LWY-422.3 | O17 | R1 |
| A session ends after a reopened line's comment and before its escalation, or after its answer and before the new reply, at the plan step, and the design reads as passed | LWY-422.3 | O18, O16, O16a, O16b, O16c | R1 |
| A review is delegated, or a story leaves the plan gate, while a reopened line is open or not applied | LWY-422.3 | O15 | R1 |
| The reopening posts `# QUESTIONs applied` while another QUESTION of the report is open, held or answered and not applied: `run` then accepts the report, a held QUESTION is released and the story moves without those answers | LWY-422.3 | O8a, O8b, O8c, O8d; `escalation-rounds.test.mjs` green, unedited (the held rule) | R1 |
| A reopened answer is applied, the reply is withheld, and the next session takes the head row again on the same line, so the report's other QUESTIONs are never waited on or applied | LWY-422.3 | O16d, O18b | R1 |
| The reopened QUESTION is left off the reply that follows the others | LWY-422.3 | O8e, O8 | R1 |
| The reopening's reply is posted at the plan gate on PASS WITH DECISIONS and the story is left there | LWY-422.3 | O8f, O18 ("with the reply and the move where that paragraph gives them") | R1 |
| A request names a number that two decided comments of the story hold | LWY-422.3 | O13 (the list's last line names the report) | R1 |
| The two new step 0 rows add a move or an unpaired raise, or trip a pin on the table | LWY-422.3 | O19; `moves-when-asked.test.mjs`, `plan-moves-on-its-own.test.mjs`, `round-trip-strength.test.mjs` and `plan-ends-at-planned.test.mjs` green, unedited | R1 |
| A person's "leave it as it is" is left in no item, so a later review asks again and the reviewer's pick replaces the answer | LWY-422.3 | O7b, O7c | R1 |
| A decided pick not yet in the plan when a line is reopened never gets there: the reopening answer keeps it, or the reply is posted over it | LWY-422.3 | O7, O8g | R1 |
| The reply shows an overruled pick as if it stood | LWY-422.3 | O8h | R1 |
| A marked line whose report no other row reads never gets its reply, and `run` refuses the story for ever | LWY-422.3 | O16e, O18c | R1 |
| A marked line whose report has only a held QUESTION left never gets its reply; or the held one is raised before what holds it is answered, or after an answer settled it | LWY-422.3 | O16e, O16g, O16h, O18c | R1 |
| A marked line's report has a `# QUESTION` comment with no escalation that no row reads, and it is never raised | LWY-422.3 | O16f, O18c | R1 |
| An issue run of a type with no plan gate sets the build step before a task is refused, and the head rows of step 0 no longer fit | LWY-422.3 | K10 | R1 |
| The first of several reopened lines gets its reply and the story moves before the next is posted; a line is posted twice; the request row is taken again and again | LWY-422.3 | O2c, O2d, O17b | R1 |
| A sentence that undoes a condition is added beside a pinned one | LWY-422.3 | O0, O12b, O13b, O18d, K0, K7b, K9g | R1 |
| RUN's new sentences trip the earlier stories' pins on that file | LWY-422.3 | K8; `design-review.test.mjs` and `seam-review.test.mjs` green, unedited | R1 |
| A reopened line goes out with options or a pick of the planner's | LWY-422.3 | O2b | R1 |
| A reopen raises and does not wait | LWY-422.3 | O14 | R1 |
| A comment is taken as a reopen | LWY-422.3 | O3 | R1 |
| A reopen moves a story back, or changes one being built | LWY-422.3 | O6, O4a | R1 |
| A person reading the list does not know how to reopen | LWY-422.3 | O13 | R1 |
| The generated copies fall behind (DR has seven) | LWY-422.1, LWY-422.2, LWY-422.3 | `node scripts/build-targets.mjs --check` green in each | R1 |
| A repo on another agent has a wired reviewer older than the skills, so nothing is marked | LWY-422.2 (the fallback); the release chore, LWY-439 (the notes) | G2a ("A missing line … counts as `yes`"); LWY-439's "What to build" has the notes say that no QUESTION carries the mark until `sync-repo` is run, "so every QUESTION still goes to a person" | R1 |

## Compound rules

| Rule | Where in the code | Condition | The check in which only it fails | Task |
|---|---|---|---|---|
| A QUESTION is decided at the gate | PI, "The QUESTIONs", "Decided at the gate" (built here) | its line reads `**Changes what the user gets:** no` | G2a: a QUESTION with a pick, no `AC-n` and no merge, marked `yes` or with no line, goes out | LWY-422.2 |
| | | one option is marked `(suggested)` | G2b: marked `no`, no `AC-n`, no merge, no pick, goes out | LWY-422.2 |
| | | its findings row names no `AC-n` under Location | G2c: marked `no` with a pick and no merge, Location `AC-2`, goes out | LWY-422.2 |
| | | the round check neither merges it nor holds either of the two, and no `# QUESTION` comment, on this story or another, has asked it already | G2d: marked `no` with a pick and no `AC-n`, merged with another, with another held on it, or already asked, goes out | LWY-422.2 |
| | | all four hold (accepted) | G1 | LWY-422.2 |
| A report's QUESTIONs are sorted | PI, "The QUESTIONs", "Decided at the gate" (built here) | the report is a coverage report or a design review, of any verdict | G12 | LWY-422.2 |
| | | it is not a design review out of rounds | G12b | LWY-422.2 |
| | | it has no `# Decided at the gate` comment and no `# QUESTION` comment yet | G14, G8 | LWY-422.2 |
| | | it has no `# Held on … for c<report>` comment | G14b | LWY-422.2 |
| Step 0 reads a report as not yet sorted | PI step 0, the row of design 2 (built here) | the story is at the plan gate and the latest report holds QUESTIONs | G23 | LWY-422.2 |
| | | no `# QUESTION … of c<report>` comment for it | G23 (the cell); the resume table's first row | LWY-422.2 |
| | | no `# Held on … for c<report>` comment | G23b | LWY-422.2 |
| | | no `# QUESTIONs applied` reply | G23 (the cell); `plan-ends-at-planned.test.mjs:134-143`, the row below takes a story that has one | LWY-422.2 |
| The reviewer marks `no` | DR, "Questions for the human" (built here) | no option changes what a person sees, gets or may do | M3 | LWY-422.1 |
| | | the reviewer can tell | M4 | LWY-422.1 |
| | | the QUESTION is not about an `AC-n` | M5 | LWY-422.1 |
| | | it does not ask what the user gets | M5b | LWY-422.1 |
| An earlier marked QUESTION is closed on a later review | DR, "Re-review" (built here) | the items hold one of the options put | M17, first half | LWY-422.1 |
| | | or the pick changes no item | M17, second half, asserted on its own | LWY-422.1 |
| | | or they settle it in a way they did not when it was asked | M17e | LWY-422.1 |
| The planner posts `# QUESTIONs applied` | PI `:713-717` | every QUESTION is answered, or decided by its line | G13 (decided counts); `escalation-rounds.test.mjs:52` (exists) | LWY-422.2 |
| | | the decided picks are in the plan | G19 | LWY-422.2 |
| `run` reads a report's QUESTIONs as applied | RUN `:1098-1102` | every escalation on its `# QUESTION` comments has an answer | K2 | LWY-422.3 |
| | | every `# QUESTION` comment has an escalation | K5 | LWY-422.3 |
| | | the report has a `# QUESTIONs applied` reply | K3 | LWY-422.3 |
| | | that reply is newer than the newest `# QUESTION` comment | K4 | LWY-422.3 |
| `run` reads a `# QUESTION <n> of c<other>` comment with the latest report | RUN, the same bullet (built here) | it names another report of this story | K6a | LWY-422.3 |
| | | its number is a line of the story's `# Decided at the gate, of c<other>` comment | K6b, with its refused case ("Any other … holds nothing") | LWY-422.3 |
| | | when it was posted is not a condition | K6c: the bullet holds no "posted after" and no "posted before the latest coverage report" | LWY-422.3 |
| A marked line's held or bare QUESTION is carried on | PI, "A person may reopen any line", "On resume" (built here) | a comment with no escalation is raised | O16f | LWY-422.3 |
| | | a held one that an answer settled is not raised | O16g | LWY-422.3 |
| | | any other is raised only once what holds it is answered | O16g | LWY-422.3 |
| | | until then what holds it is waited on and no reply is posted | O16h | LWY-422.3 |
| An issue run of a type with no plan gate starts | RUN, "Preconditions" (built here) | the story has tasks and is planned, and no line reopened on it is open or not applied | K10 | LWY-422.3 |
| A run of one task is refused for a reopened line | RUN, "Run a sub-issue", step 0, item 3 (built here) | the comment's number is a line of that report's `# Decided at the gate` comment | K9e; accepted: K9f, a story with no such comment | LWY-422.3 |
| | | it has no escalation on it | K9a | LWY-422.3 |
| | | or its escalation has no answer | K9b | LWY-422.3 |
| | | or its report has no `# QUESTIONs applied` reply newer than it | K9c | LWY-422.3 |
| A line is reopened | PI, "A person may reopen any line" (built here) | the person asks in the session | O3 | LWY-422.3 |
| | | the story is at the plan step, at the plan gate or at `ready` with no step | O4a (refused), O4b (accepted) | LWY-422.3 |
| | | it is a line of a `# Decided at the gate` comment | O5 | LWY-422.3 |
| Step 0 reopens before anything else | PI step 0, the first row at the head of the table (built here) | the story is at one of the three places | O17 (the cell); a later step falls to "anywhere else", unedited | LWY-422.3 |
| | | the person asks in this session | O17 (the cell); with no request the row does not fit and the table reads on | LWY-422.3 |
| Step 0 resumes a reopened line | PI step 0, the second row at the head of the table, and "On resume" in the paragraph (built here) | its comment has no escalation | O16a | LWY-422.3 |
| | | its escalation is open | O16b | LWY-422.3 |
| | | it is answered, with no newer `# QUESTIONs applied` reply to its report | O16c | LWY-422.3 |
| | | and with no `# Reopened answer applied` reply on its comment | O16d, O18b: with that reply, while another raised QUESTION of the report is open, the row does not fit and the rows below take the report's other QUESTIONs | LWY-422.3 |
| | | or with that reply, no newer `# QUESTIONs applied` one and no raised QUESTION of its report open, a held one or not | O16e, O18c | LWY-422.3 |
| | | none of these: the line is applied by a newer reply, and the row does not fit | O18 (the whole cell) | LWY-422.3 |
| The reopening posts `# QUESTIONs applied` | PI, "A person may reopen any line" (built here); the rule is PI `:1007-1011` and `:1028-1033`, unedited | the reopened line is answered | O7, O8 | LWY-422.3 |
| | | every other QUESTION of that report is answered or settled | O8a; refused case O8d: one still open, no reply | LWY-422.3 |
| | | none is held: a held one is raised first | O8b; refused case O8d ("open or held") | LWY-422.3 |
| | | every answer is in the plan | O8c, O7c | LWY-422.3 |
| | | every decided pick of a line not reopened is in the plan | O8g | LWY-422.3 |
| The story moves after the reopening's reply | PI, the same paragraph, by "The move follows" (unedited) | the reply is posted | O8f | LWY-422.3 |
| | | the story is at the plan gate and its latest coverage report reads PASS WITH DECISIONS | O8f; O6: a story at `ready` is not moved; a RETURN is not moved, by "The move follows", `plan-ends-at-planned.test.mjs` unedited | LWY-422.3 |

## Resume: a session that ended between two writes

Every state is read from Leeway alone. The writes, in order, and what a later session finds:

| The session ended after | And before | What Leeway holds | Read by | Pin |
|---|---|---|---|---|
| the report was posted | the decided comment | QUESTIONs, no `# QUESTION` comment, no decided comment, no reply | the new step 0 row, "With none" | G23, G24b |
| the decided comment | the picks were put in the plan | the comment, no `# QUESTION` comment, no reply | the new row, "With a … comment" | G24a |
| the decided comment | the first `# QUESTION` comment | as above | the new row, last sentence | G24c |
| a `# QUESTION` comment | its escalation | a `# QUESTION` comment with no escalation | the row "with a QUESTION of the latest report open": it is a QUESTION open | G21, K5 |
| some `# QUESTION` comments | the others | open escalations, a QUESTION with no comment and no line | the two existing rows; the held-QUESTION sentence | G20; `escalation-rounds.test.mjs:52` |
| every answer and pick | the reply | answered, decided, no reply | the existing row "answered and not applied" | G13; `plan-ends-at-planned.test.mjs:134-143` |
| the reply | the move | the reply, the story at the plan gate | the existing row "the plan gate": the reply is posted, so the row "answered and not applied" no longer fits. The session says the story waits on the gate and stops, and moves it only if the person asks | `plan-ends-at-planned.test.mjs:72` |
| a reopen's `# QUESTION` comment, the story at the plan step, the plan gate or `ready` | its escalation | a `# QUESTION <n> of c<report>` comment whose number is on that report's decided comment, with no escalation | the second row at the head of step 0's table, then "On resume" in "A person may reopen any line": the escalation goes out now, with no second comment. `run` refuses the story and each task | O18, O16a; K5, K9a |
| a reopen's escalation | its answer | the same comment with an open escalation | the same row: wait on it. At the plan step the interview's table also holds the story on any open escalation of it (unedited) | O18, O16b; K2, K9b |
| a reopened answer | its being put in the plan, or the reply after it | answered, with no `# QUESTIONs applied` reply to that report newer than the comment and no `# Reopened answer applied` reply on the comment | the same row: put the answer in where it is not there yet, then the one reply or the other. At the plan step this is what keeps LWY-420's table from reading the older reply as "the design has passed" | O18, O16c, O9, O12; K4, K9c |
| a reopened answer applied, with another QUESTION of the report open or held: the `# Reopened answer applied` reply | the other answers | that reply on the reopened comment, no `# QUESTIONs applied` newer than it, other escalations open | the head row does not fit. At the plan gate or `ready`: the row "with a QUESTION of the latest report open", which waits, raises a held one and applies. At the plan step: LWY-420's table, its PASS WITH DECISIONS row or "Fixing a RETURN". `run` refuses meanwhile | O16d, O18b; K4, K9c; `plan-ends-at-planned.test.mjs:134-143` unedited |
| the same, with no raised QUESTION of the report open and one held, or a comment with no escalation | that QUESTION's escalation | the `# Reopened answer applied` reply and a QUESTION not yet raised | the second head row: raise what can be, wait on it or on what holds the held one; no reply until then | O16f, O16g, O16h, O18c |
| the others' answers, the reopened one applied before them | the report's reply | every escalation answered, the `# Reopened answer applied` reply, no `# QUESTIONs applied` newer than the reopened comment | the second head row, which fits again: apply, reply, and move on PASS WITH DECISIONS at the plan gate. The reply lists the reopened QUESTION | O8e, O12, O16e, O18c |
| the reopening's own `# QUESTIONs applied` reply, posted by a resumed session | the move | the story at the plan gate, PASS WITH DECISIONS, the reply posted | the same session moves it: the head row's "with the reply and the move where that paragraph gives them" | O8f, O18 |
| a design review's line was reopened at the plan step and applied | the coverage report | the reopened comment and a newer reply, both older than the coverage report | nothing to resume. Had the reply been missing, `run` would still hold the story: the line is told by its number, whenever it was posted | K6b, K6c |
| the person asked to reopen | the reopen's `# QUESTION` comment | nothing: the request was in a session that ended | nothing is lost and nothing is held: the person asks again, in any session, and the first row at the head of step 0's table takes it | O17 |
| a design review was posted, PASS WITH DECISIONS or a RETURN being fixed | its decided comment | the story at the plan step, the review with QUESTIONs, no decided comment, no `# QUESTION` comment | LWY-420's table in step 3 (its PASS WITH DECISIONS row, or "Fixing a RETURN"), which leads to "The QUESTIONs"; its first paragraph sorts | G12, G14 |
| a design review's decided comment | the picks were put in the design doc | the comment, no reply | the same path; "put each pick it lists, but for a line a person has reopened, into the plan where it is not there yet" | G15, G7b |
| the third RETURN of a design came back | the person's answer on how to go on | a design out of rounds, its review with QUESTIONs and nothing sorted | LWY-420's table, its last row: nothing is fixed; this story sorts nothing | G12b |
| the answer *Review the design once more* | the sorting of that review's QUESTIONs | `# Re-plan requested`, or only the answer | LWY-420's "Out of rounds" and its first table row, then "Fixing a RETURN": its QUESTIONs first, sorted as here | G12b, G11 |

A returned story that a person moved back to the plan step is planned again and gets a new report: the old
report's QUESTIONs, sorted or not, are not sorted again. A story planned before this release has reports with no
mark: every QUESTION of them goes out (G2a), and it has no decided comment, so nothing of it can be reopened (O5).

## Sweeps

### Read paths

Every place that reads a report's QUESTIONs or their state, with its criterion and its test.

| Reader | What it reads | Change | Criterion | Test |
|---|---|---|---|---|
| PI step 0, the start table (`:61-63`) | the latest report's QUESTIONs: open, answered, applied | one new row above the two pinned ones; it does not take a story with a `# Held on` comment for that report | TC-2 | G23, G23b, G24a to G24c; `plan-ends-at-planned.test.mjs:134-143` unedited |
| PI step 0, the head of the start table (above "the plan step") | a request in this session to reopen a line; a reopened line open, or answered and not applied, at the plan step, the plan gate or `ready` | two new rows, LWY-422.3's. Without the first, the rows "the plan gate" and "anywhere else" stop a new session before it reaches the paragraph | AC-3 rule 1, TC-2 | O17, O18, O19 |
| PI "Check the round before raising it" (the held QUESTION, "through that reply alone") and the applied reply ("When every one is answered"); "The move follows `# QUESTIONs applied`" | whether the report has a `# QUESTIONs applied` reply | no edit: the reopening posts that reply by the same rule, only when the whole report is done, and otherwise marks its own comment | AC-3, TC-2 | O8a to O8f; `escalation-rounds.test.mjs:52` unedited |
| PI step 0, the rows "the plan gate" (`:63`) and "anywhere else" (`:64`) | a story with nothing left to apply | no edit: a request to reopen is taken by the row at the head before either is read | AC-3 rule 1 | O17; `plan-ends-at-planned.test.mjs:70-74` unedited |
| PI, the interview's "Where it stands, from Leeway alone" (the six-row table) | the story's question comments, which do not include `# QUESTION`, and any open escalation of the story | no edit: a reopened line at the plan step is read by step 0's second head row before this table | TC-2 | O18; `developer-interview.test.mjs` unedited by this story |
| PI step 0, the start-table rows (`:61`), "the latest report's verdict" | the title line of the story's latest coverage report | no edit: the decided comment is not a report | AC-1 rule 3, TC-3 | `plan-ends-at-planned.test.mjs:143` unedited |
| PI step 0, the count of coverage reports (`:67-81`) | comments opening `# Plan coverage:` | no edit: the decided comment opens `# Decided at the gate` | TC-2 | G6; `blocker-loop.test.mjs:130` unedited |
| PI "Gate the reply" (`:646-657`) | the whole report | no edit: no check of the mark | AC-1 rule 3 | G16 |
| PI "Post the full report" (`:685`) and the wording loop (`:681`, `:683`) | "a QUESTION still open", "the answered QUESTIONs" | one sentence after `:685`; the loop not edited | AC-1 rules 2 and 3 | G22, G11; `blocker-loop.test.mjs` unedited |
| PI "The QUESTIONs" (`:688-725`) | the report's QUESTIONs, the mark, the pick, Location | designs 2 and 3 | AC-1 to AC-4 | G1 to G21, O1 to O16c |
| PI step 3, "The design review" (LWY-420) | "every one answered and that reply posted" | no edit to its table: two sentences here say a design review is sorted the same way and a decided one counts as answered. A line of it reopened at the plan step is resumed by step 0's second head row before the table is read, and "applied" means a reply newer than the newest `# QUESTION` comment | AC-1 rule 2, AC-3, TC-2 | G12, G13, O10, O12, O18 |
| PI step 3, "Out of rounds" (LWY-420 e2) | the latest returned design review, its own escalation and its answer | no edit: this story says that review is not sorted in that state, and that its question is the planner's own | AC-4 rule 1, TC-2 | G12b, G5; `design-review.test.mjs` unedited |
| PI step 8, its head paragraph (LWY-418) and LWY-417's sentence in "The move follows" | a departure not settled; a seam BLOCKER | no edit: each holds a move on its own | TC-3 | `departures.test.mjs`, `seam-review.test.mjs` unedited |
| PI "Delegate to the divergence reviewer" (`:632-635`) | what the reviewer is never given | one sentence | TC-1 | G26 |
| PI "Done when" (`:768-771`) | "every QUESTION in it is a comment of its own" | one sentence | AC-2 | G25; `plan-ends-at-planned.test.mjs:131` unedited |
| RUN "Preconditions", "The gate is recorded" (`:1092-1094`) | a comment by the reviewer opening `# Plan coverage:` | no edit | AC-3 rule 2 | `plan-ends-at-planned.test.mjs:172` unedited |
| RUN "Preconditions", the QUESTIONs bullet (`:1098-1102`) | `# QUESTION … of c<report>` comments, their escalations, the reply `# QUESTIONs applied`, and the story's `# Decided at the gate` comments for a line's number | LWY-422.2 replaces "needs a human answer"; LWY-422.3 adds the four sentences | AC-3 rule 2, TC-2 | K1 to K6c; `plan-ends-at-planned.test.mjs:175-176` unedited |
| RUN "Preconditions", the sentence on a type without a plan gate | the same comments as item 3 of "Run a sub-issue" | edited: a reopened line holds it | AC-3 | K10 |
| RUN "Run a sub-issue", step 0, items 1 and 3 (the plan branch, `:223-246`) | today: the story's type, step, base and description, and the task's `blockedBy`. Nothing of the gate or of a QUESTION | LWY-422.3 adds one paragraph to item 3: a task does not start while a line reopened on its story is open or not applied. It is the only way to build a type that is not unattended, and an issue run goes through it once per task | AC-3 rule 2 | K9, K9a to K9f; `plan-branch-current.test.mjs` unedited |
| RUN "Run a project" | each issue through "Run an issue" | no edit: it reaches both checks through the issue run | AC-3 rule 2 | K4, K9 |
| PROCESS "The plan gate" (`:199-212`), "Why" (`:219`), "Questions to the human are escalations" (`:323`), Records (`:487`), read by every skill as the contract | where a QUESTION goes; what `run` refuses | design 4; the first paragraph of the escalations section is not edited | AC-1 rule 3, AC-3 rule 2, AC-4 rule 3, TC-3 | C1 to C8, K7; `plan-ends-at-planned.test.mjs:179` unedited |
| DR "What you receive" (`:32-35`) and every mode's reading list | the story's comments | one sentence: the decided comment is never read | TC-1 | M16; `re-review.test.mjs` pin 5 unedited |
| DR "Re-review" (`:99-109`), and mode `design`'s later round | the previous report's QUESTIONs | one bullet | TC-1 | M17, M18, M19 |
| The person | the `# Decided at the gate` comment on the story, named in the session | designs 2 and 3 | AC-2 | G7, G10, O13 |
| `plugin/skills/sdlc-install/SKILL.md:139`, "a RETURN or an open QUESTION waits at planned for a person" | nothing of Leeway: it is a sentence | no edit: still true | AC-1 rule 3 | `moves-when-asked.test.mjs:170` unedited |
| LWY-417's rule that a story with an open seam BLOCKER is not moved to `ready` | seam BLOCKERs, not QUESTIONs | no edit: mode `seams` asks no QUESTION | TC-1 | M7 |

### Blast radius

- `question-options.test.mjs`: its four DR phrases and four PI phrases stay; the new PI paragraph sits in the part
  it scans for "your pick first" and does not hold it. LWY-422.1 and LWY-422.2 run it unedited.
- `plan-ends-at-planned.test.mjs`: every sentence it quotes stays word for word (the posting sentence, "A report's
  QUESTIONs are …", "Say in the session, in this order", the reply, the two step 0 rows, RUN's first sentence and
  "One open waits …", PROCESS's four gate sentences and the Records row, which matches through its `.*`). Its row
  check needs the "answered and not applied" row above the row "the plan gate": the new row keeps that. Run
  unedited by all three tasks.
- `plan-moves-on-its-own.test.mjs` and `moves-when-asked.test.mjs`: no move sentence changes and none is added.
  Unedited.
- `escalation-rounds.test.mjs`: "Every other QUESTION goes out now, together.", the held-QUESTION sentence, "and
  one line per held QUESTION an answer settled. That reply is what makes them applied" and the Done-when phrase
  all stay. Unedited.
- `skills-wait.test.mjs`: LWY-422.3 adds one `sites` entry. LWY-422.2 writes no active raise. The "On resume"
  sentences stand inside that site, after its wait, and word the raise in the passive. The two rows at the head
  of step 0's table hold no raise at all. The test does not read RUN.
- `plan-branch-current.test.mjs`: reads RUN's "Run a sub-issue", step 0, from "3. **Check whether it is
  blocked.**" to "4. **Round 0, or straight to implementing.**". The new paragraph stands inside that slice, after
  "name the blockers and stop.", and holds neither phrase the test refuses. LWY-422.3 runs it unedited.
- `round-trip-strength.test.mjs` and `plan-moves-on-its-own.test.mjs`: both read every row of step 0's start
  table. The two rows at its head hold no "`shape`", no `--step` and neither refused phrase. Unedited.
- The shared contract, "Fixed forms": its sentence on step 0's row order and its sentence on a
  `# QUESTION … of c<other>` comment change with design 3, and so do the rows `# Decided at the gate` and
  `# QUESTIONs applied` of "Comment openings". The change is made in the contract first, with a line under
  `## Changes` (the planner's, before LWY-422.3 is built).
- `# Reopened answer applied` is a new opening, of a reply on a `# QUESTION` comment. Nothing else reads it: `run`
  does not (it reads only that the report has no newer `# QUESTIONs applied`), and the reviewer does not (a
  planner's reply, never passed and never read). It goes into the shared contract, "Comment openings", first.
- A story planned before this release has no `# Decided at the gate` comment, so it has no reopened line: neither
  check of `run` finds one, and a run of one of its tasks starts as today (K9f).
- `escalation-recommends.test.mjs`: PROCESS `:359` and PI's `clarification` sentence stay. Unedited.
- `task-size.test.mjs`: the QUESTION row changes; LWY-422.1 runs it (no size word).
- `re-review.test.mjs` pins DR's "What you receive", "Re-review", the read log and the first fenced template's
  sections: the new sentences and bullets stand beside the pinned ones and edit none. LWY-422.1 runs it unedited.
- `criteria-triage.test.mjs`, `criteria-triage-more.test.mjs`, `decide-and-continue.test.mjs`: they read PROCESS's
  escalations section by anchors the new paragraph does not hold. LWY-422.2 runs them unedited.
- `blocker-loop.test.mjs`, `self-check.test.mjs`, `developer-interview.test.mjs`, `round-trip.test.mjs`: untouched
  text; run.
- The test files the five earlier stories add (LWY-265's `report-per-story.test.mjs` and `compound-rules.test.mjs`,
  LWY-418's `departures-reviewer.test.mjs` and `departures.test.mjs`, LWY-416's `shared-contract-reviewer.test.mjs`
  and `shared-contract.test.mjs`, LWY-420's `design-review-agent.test.mjs` and `design-review.test.mjs`, LWY-417's
  `seam-review-agent.test.mjs` and `seam-review.test.mjs`): each task runs them with the lanes. No sentence they
  are known to pin is reworded here except the first sentence of "The QUESTIONs", which LWY-265's P11 does not
  read. Three of their pins are whole-file or whole-template refusals this story must not trip: LWY-420's A18
  (the design template's headings in order, and "2 to 5" and "`(suggested)`" under `## Questions for the human`:
  the mark is a bullet under that heading and adds no heading), its T34 (RUN holds no "Design review") and
  LWY-417's G28 (RUN holds no "Seam"), with S26 of its agent test (the seam template has no `## Questions for the
  human`, so it gets no mark).
- `skill-descriptions.test.mjs`: no description changes. DR's description still fits ("tagged findings").
- The seven generated copies of DR, PI's copy, PROCESS's copy and RUN's copy: each task regenerates.
- Reports posted before this release have no mark: every QUESTION in them goes out, by condition 1. Stories now
  at the plan gate with open QUESTIONs: read by the two pinned step 0 rows, unchanged.
- A repo on another agent that updated the skills and not the wired reviewer: no mark, so nothing is decided
  (owner: LWY-422.2 for the fallback, the release chore for the note).
- The 20,000-character comment cap: the decided comment is one line per QUESTION; a report has few.
- No migration, no cap or rate limit in the touched text.

### Completeness

- No screen, so no phone frame.
- No migration.
- `run` keeps the plan branch current, merging the integration branch into it before the run starts, and reads
  "blocked by" as merged into the plan branch, not as a person's step.
