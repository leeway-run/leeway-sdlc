# LWY-418: a plan that differs from the story's wording is asked, not decided

The design doc for LWY-418 of the project "leeway-sdlc 0.3.3" (plan branch `feat/p_afd11b27-leeway-sdlc-0-3-3`, in
`leeway-run/leeway-sdlc`). It changes `plugin/skills/plan-implementation/SKILL.md` (PI),
`plugin/agents/sdlc-divergence-reviewer.md` (DR) and `plugin/PROCESS.md`. No screen.

The shared contract of this release is `docs/archive/afd11b27-shared-contract.md`. This doc cites it as "the shared
contract" and varies none of it: the comment openings, who posts each, the fixed forms inside them ("Fixed forms
inside those comments"), the reviewer's inputs, the part of the report this story adds and the build order are read
there. Where a text below quotes one of those forms, it is because the text ships in the plugin, which cannot cite a
planning file of this release; the quote is the contract's, character for character.

Line numbers are of the plugin at 0.3.2 (`35a1b16`). LWY-265 is built before this story and moves them, so each task
finds its place by the heading and the sentence quoted here, not by the number.

## What exists today

- **The plan is traced against the criteria only after the tasks exist, and the result is written nowhere.** PI
  604-609, "Trace it yourself first": "Map every AC and TC clause to the task that delivers it" and "The mapping is
  written nowhere: not posted as a comment, not in the design doc, not in the reviewer's prompt."
- **A question about an acceptance criterion is not asked in planning.** PI 253: "**A product question is not asked
  here.** What the user gets, an `AC-n`, a scope call: it stays a product gap for the PO." PI 358: "**A `TC-n` never
  changes what the user gets.** If a technical finding does, it is a step 1 gap with your proposed wording, not a
  TC." Both send the story back to `shape`, which is a round trip per story (PROCESS 168-172).
- **The planner writes only its own section of the body.** PI 128: "**This step writes nothing to the story body and
  answers no product question.**" PI 364-366: "**Write only your section.** The body is the PO's part **byte for
  byte as you read it**". PROCESS 181: the body down to *Open questions for dev* is the product owner's, "Written
  through `shape-feature`, or by hand in the same shape".
- **The session already has a role that is not the planner's.** PROCESS 62: "The orchestrator's own words, and a
  skill acting for it, write as `<alias>/agent` (planning as `<alias>/planner` ...)". `shape-feature` writes the body
  in that role (`plugin/skills/shape-feature/SKILL.md:208`).
- **Nothing names a departure.** The word does not occur in PI, DR, PROCESS or HARNESS. A plan that would do
  something other than a clause says is found, if at all, by the reviewer at the plan gate, as an orphan criterion
  (DR 143-144, "Read the task, not its label") or as a QUESTION (DR 201). That is the late question LWY-418's scope
  describes.
- **The interview's resume rules are a six-row table,** PI 224-231, pinned row by row in
  `plugin/test/developer-interview.test.mjs` ("resume table: six rows, in this order"). "A story's question
  comments" are defined at PI 220-221, and step 3's guard at PI 330-333 reads them.
- **The reviewer is given no text of the planner's.** PI 632-635, "**Never your summary.**"; DR 42-45; PROCESS 194.
- **A re-review reads only what changed.** DR 104-106: an item whose fingerprint changed is read in full, and "On an
  unchanged item, check only the earlier findings that concern it." A comment has no fingerprint row.
- **A RETURN whose BLOCKERs are wording fixes is fixed without a person,** PI 680-683: "A BLOCKER that needs a new
  task or a decision is never listed in a `# BLOCKERs fixed` reply, and the story stops at the plan gate."
- **What reads a story's gate state.** PI step 0 (the count of coverage reports, PI 67-81, and the start-table rows,
  PI 61-63); `run` (`plugin/skills/run/SKILL.md:1092-1102`), which reads comments opening `# Plan coverage:`,
  `# QUESTION … of c<report>` and `# QUESTIONs applied`; PROCESS, "The plan gate" (194-212), which restates the
  gate.

## Decisions it rests on

- **LWY-418 e1.** What it means here: the product owner's yes to the wording a question showed is "the product
  owner's hand" of AC-2's third rule. The session writes those words, in the role `agent`, and a note that gives
  other wording is asked again.
- **LWY-418 e2 and c6** (`# Departure written`). AC-2's first rule now reads: "A departure seen before the first
  round is asked in that round with the plan's other questions; one found later is asked in the next round. Keeping
  the story's wording is always one of the answers." Section 1 delivers it as it reads.
- **LWY-424 e1.** What it means here: this story is built on LWY-265's DR and PI, so the reviewer's findings already
  name a story, each story has its own verdict, and the delegation already has a precondition paragraph.
- **The shared contract, "Comment openings", "Fixed forms inside those comments", "What the planner is given to the
  reviewer" and "The reviewer's report".** They give the three openings, who posts each, the line form, the two
  option labels, that the list is the one exception to "Never your summary", and that this story adds
  `## Departures read` after `## Sweeps read`, in LWY-265's per-story form.
- **LWY-418 c1** (shaped without a question round): a departure is a clause a reader would expect something of that
  the plan does not do; added detail is not one; a departure off the list stops the story.
- **Settled from the code, the story's one open question for dev:** the list is a comment of its own, so that the
  reviewer can be given its `cN` and a later list can replace it (the `# Technical criteria` comment is the
  precedent, PI 370-374).

## The design

### 1. A departure, defined once (PI, a new part of the interview)

A new part, `### The departures`, between "What is asked" (ends PI 259) and "The first round" (PI 261). Its text,
word for word. Each code span stays on one line in the file.

> **A departure is an acceptance clause the plan would not deliver as worded**: a reader of the clause would expect
> something the plan you are about to write does not do. A plan that adds detail the clause does not mention is not
> one. It is not a product gap: a gap is something the story does not say (step 1), a departure is something it says
> and the plan would do otherwise. You do not design around it and you do not reword it: it is asked.
>
> **List them before the first round goes out.** Walk every rule under every `AC-n` of the story, the lines of a
> "What must not happen" criterion too, against what step 2 showed and what you mean to build. Post the list as one
> comment on the story, as `<alias>/planner`, its body opening `# Departures`: one numbered line per departure, or
> the one word `None`. `None` is a list and is posted too. A body with no `AC-n` has the list `None`. Each line
> holds four things:
>
> `<n>. <AC-n>: "<the clause, quoted byte for byte>". The plan would: <what instead>. Because: <why>. Proposed wording: "<the clause as it would read>".`
>
> **The latest `# Departures` comment on the story is the list in force.** A later list is a new comment, never an
> edit. It keeps the number of every line it keeps, numbers a new one after the last, and writes a dropped one as
> `<n>. (dropped: <why>)`. A new one is posted only when a line is added, dropped or changed.
>
> **A story with no list gets one before anything else is written for it**, whatever its `# Interview closed` says:
> its interview closed before this rule, or a session ended before the list was posted. Post it now. `None` lets
> step 3 go on. A list with a line goes out as the next round.
>
> **Each departure is a question, in the round its list is posted in.** For each line of the list in force that no
> comment opening `# Departure question <n>: <ref>` holds as it now reads, post one top-level comment on the story
> opening `# Departure question <n>: <ref>`, holding the line, then raise that departure's escalation with `<raise>`
> as step 0 says, `"type": "clarification"`, on the story, with `"comment"` that comment's `cN`, the clause and the
> proposed wording quoted in full in `"context"`, the round's `"meanwhile"`, and exactly two options, your pick
> first:
>
> - `Keep the story's wording`: the plan delivers the clause as it stands; its argument says what that costs.
> - `Change it to the wording shown`: its argument repeats the proposed wording, word for word.
>
> `Keep the story's wording` is one of the two every time a departure is asked, the first time and again. They go
> out with "The first round" and are waited on with it. A story with a departure and no other open decision still
> has a round: its `# Interview closed` comes after the answers. On a type without `shape` the question goes to the
> human the same way.
>
> **On the answers,** per departure, the first row that fits:
>
> | The answer | So |
> |---|---|
> | a note that gives other wording than the one shown, whichever option was picked | nothing is written. A new list keeps the line under its number with the note's wording as proposed, and the departure is asked again in the next round, on a new `# Departure question <n>: <ref>` comment naming the `eN` it follows |
> | `Keep the story's wording` | nothing is written to the body, and the plan delivers the clause as worded |
> | `Change it to the wording shown`, and a `# Departure written` comment names its `eN` | it is done |
> | `Change it to the wording shown`, and none does | write it, below |
>
> **Writing an accepted wording** is the one write this skill makes above *Technical criteria*, and it is made as
> `<alias>/agent`, never as the planner: the yes to the wording shown is the hand that changes it. Read the
> description again now. The quoted clause occurs in it once: put the approved wording in its place and change
> nothing else, send it with `<cli> --server <server> --as <alias>/agent issue update <story> --stdin description`
> from a file outside the repo by absolute path, and read it back: the body you read, with that one clause changed.
> Then post a comment on the story, as `<alias>/agent`, opening `# Departure written`: the `eN`, the question's
> `cN`, the `AC-n`, and the old clause and the new, both quoted. Where the clause is gone and the approved wording
> is there, a session ended between the two writes: post the comment only. Where neither is there, or the clause
> occurs twice, the body changed since the question: write nothing, and the departure is asked again in the next
> round, quoting the clause as it now reads.
>
> **No word of an acceptance criterion changes any other way.** Not as the planner, not in step 3, not to make a
> task fit, not on the answer to another question.
>
> **A departure seen later**, while designing, writing a `TC-n` or cutting tasks, halts that story's writing: a new
> list is posted and the departure goes out as the next round, as a missed first-round decision does. Where a
> wording is written for a story that already has a `TC-n` or a task, that is an `AC-n` the PO changed: recheck every
> `TC-n` and task that serves it, as step 3 says for a re-plan.

Why each sentence is worded as it is:

- "it is asked", "is asked again", "is posted": passive on purpose. `skills-wait.test.mjs` reads any "raise it /
  one / the / that ..." as a raise that needs a registered wait. The one active raise, "raise that departure's
  escalation with `<raise>` as step 0 says", gets an `inRound` entry (below).
- "halts", not "stops": the word a wait's exit uses is kept for the exits.
- The two labels are fixed and exact, so that a later session and the reviewer both tell an accepted wording from a
  kept one by comparing a string (`escalations[].answer.label`), not by reading a note.
- A line is "asked" when a question comment holds it **as it now reads**, not when one exists for its number. So a
  new list that only adds line 3 does not ask lines 1 and 2 again, and a line whose proposed wording changed (a
  note gave other wording) is asked again. Both are read from Leeway by comparing text.
- The line format is one line, so the list stays a list of quoted clauses and never becomes an account of coverage
  (the shared contract's reason for the exception to "Never your summary").

### 2. Where the interview and step 3 read it (PI)

- **Step 0, item 2, PI 25-29.** One sentence after "Reads carry no `--as`.": "The one write this skill makes as
  `<alias>/agent` without being asked is an accepted departure's wording, with its `# Departure written` comment
  ("The departures")." The sentence before it, which LWY-416 and later stories edit, is not touched.
- **"Where it stands, from Leeway alone", PI 220-221.** After the sentence "**A story's question comments** are these
  and any `# Floor question: <refs>`, on it or on the Plan record naming it." add: "A comment on it opening
  `# Departure question <n>: <ref>` is one of them too ("The departures")." The six rows of the table do not change.
- **"What is asked", PI 253-259.** The pinned paragraph stays byte for byte. A new paragraph after it: "**A
  departure is asked here, and is not a gap.** The story says something and the plan would do otherwise: that goes
  to the person as "The departures" says, in this round, and the story does not go back to `shape` for it."
- **"The first round", PI 263-271.** A first sentence in a paragraph of its own, before "**Every open decision**":
  "**The story's `# Departures` list is posted first**, unless one is in force, and each of its departures is a
  question of this round ("The departures")." The pinned sentences of the part stay.
- **"The first round", PI 277-280.** The pinned sentence "With no decision open, no floor question left to raise and
  no shared question naming it, post `# Interview closed` saying why, raise nothing, and carry on at step 3." stays.
  One sentence is added after it: "A departure is an open decision: a story with one is not past the interview
  until it is answered and, where its wording was accepted, written."
- **"The next round", after PI 318-319** (after "it goes out here, its comment saying it was missed."), a new
  paragraph: "An answered departure is acted on before anything else of the round is read, as "The departures"
  says: its wording written, or asked again. A line of the list in force that no question comment holds goes out in
  this round."
- **"Close it", PI 323-326.** No edit. "one line per escalation (`<ref> eN`, and which question)" already lists a
  departure's escalation.
- **Step 3's guard, PI 330-333.** The two pinned sentences stay. Added after "beyond what the interview needed.",
  three sentences, one per condition: "Nor before the story's departures are settled ("The departures"). A story
  with no `# Departures` comment gets its list first. A line of the list in force with no answered question goes
  back to "The developer interview". An accepted wording with no `# Departure written` is written first." LWY-416
  adds its own sentence after these.
- **Step 3, "Write only your section", PI 364-368.** One sentence added after "stop if it changed since you read
  it.": "An accepted departure is not written here: it was written before the design doc, as `<alias>/agent` ("The
  departures")."
- **Step 7, PI 582-591.** No edit: a departure moves no story.

**Resume, from Leeway alone.** The table keeps its six rows. With the one sentence above, they and the texts of
section 1 decide every state:

| State a new session finds | What decides it |
|---|---|
| no `# Departures` comment, interview not started | row 6, "The first round": the list is posted first |
| no `# Departures` comment, and a `# Interview closed` (a story planned before this release, or returned to planning) | row 5 sends it to step 3; step 3's guard, first sentence: the list first. `None` goes on; a line goes out as the next round (row 5: "a decision nobody was asked") |
| the list is posted and no question of the round is raised yet | row 6, "The first round": the list is in force, so only the questions are posted |
| the list is posted, other questions of the round are open, and a line has no question comment (a session ended mid-round) | row 3 waits; then row 4, "The next round": the line goes out in that round |
| a `# Departure question` comment with no escalation (a session ended between the two calls) | row 1: "raise it now, with no second comment" |
| its escalation is open | row 3: wait |
| answered `Keep the story's wording` | row 4, "The next round", then "On the answers", row 2: nothing to write |
| answered with a note that gives other wording, and the list still has the old proposed wording | "On the answers", row 1: a new list. The line as it now reads has no question, so it is asked again |
| answered `Change it to the wording shown`, and the body still has the old clause | "On the answers", row 4: write it, then the comment |
| the body has the new wording and no `# Departure written` names the `eN` (a session ended between the two writes) | "Writing an accepted wording": "post the comment only" |
| `# Departure written` names the `eN` | "On the answers", row 3: it is done |

### 3. The plan gate (PI step 8)

- **"Trace it yourself first", PI 604-609.** One sentence before "The mapping is written nowhere": "Read the plan
  once more for a departure: a clause a task would not deliver as worded, on the list in force or not ("The
  departures")." It names no mapping, trace or check, so `self-check.test.mjs` pin 5 does not read it.
- **"Delegate to the divergence reviewer", PI 611-630.** Into the precondition paragraph LWY-265 adds at the top,
  after its sentences, two sentences: "Nor is a story delegated with no `# Departures` comment on it: post its list
  first ("The departures"). Where a list first posted at this point has a line, the story is not delegated: it stays
  where it is, and the next plan asks the departure." A new list item after the sweeps item (PI 620) and LWY-265's compound-rules item:
  "Per story, the `cN` of its `# Departures` comment in force." And in the fallback paste (PI 628-630), added to
  what is pasted when the reviewer cannot read Leeway: "and each story's `# Departures` comment in force, its
  `# Departure written` comments, and the question comment and the answer of each escalation those name".
- **"Never your summary.", PI 632-635.** One sentence added at the end: "The `# Departures` list is the one text of
  yours the reviewer is given, by its `cN`: it quotes clauses and what the plan would do, and says nothing of which
  task covers what."
- **"Post the full report", the first paragraph as LWY-265 leaves it.** One sentence added directly after its list
  of what the comment on story S holds, before "**No row, line or paragraph**": "S's comment also holds the rows
  that name S in `## Departures read`." LWY-265's list item is not edited, so `report-per-story.test.mjs` stays as
  it is.
- **"Post the full report", after PI 683,** a paragraph of its own: "**A departure is never a wording fix.** A
  BLOCKER for a clause the plan would not deliver as worded, for a story with no list in force, or for a
  `# Departure written` no accepted answer backs opens a decision, so it is never listed in a `# BLOCKERs fixed`
  reply: the story stays at the plan gate with its report, and the next plan asks it ("The departures"). It is the
  BLOCKER of the story it names and returns no other story." No sentence of the two loop paragraphs (PI 680-683) is
  edited.
- **"Done when", PI 762-767.** Added after the `# Interview closed` sentence: "Every planned story has a
  `# Departures` comment, posted before its design doc, every departure on it answered, and a `# Departure written`
  for each wording that was accepted."

### 4. The reviewer (DR)

- **"What you receive", DR 26-30.** After "**where the sweeps are** (...)" and LWY-265's "**where the compound rules
  are** (...)" add "and, per story, the **`cN` of its `# Departures` comment**". A new paragraph after "You never
  receive the planner's summary" (DR 42-45):

  > **The `# Departures` list is the planner's, and you read it for one thing.** It is the list of acceptance
  > clauses the planner asked about before designing. A line reads
  > `<n>. <AC-n>: "<the clause, quoted byte for byte>". The plan would: <what instead>. Because: <why>. Proposed wording: "<the clause as it would read>".`
  > A line `<n>. (dropped: <why>)` is one the planner no longer holds. The one word `None` is a list too. The latest
  > comment on the story opening `# Departures` is the list in force. For this you read four things, and no other
  > comment of the planner's: the list, by its `cN`; the story's comments opening `# Departure written`, each of
  > which names an escalation `eN`, the question's `cN`, the `AC-n`, and the old clause and the new, both quoted;
  > each escalation one of them names, for its answer's label, which is `Keep the story's wording` or
  > `Change it to the wording shown`; and the comment opening `# Departure question <n>: <ref>` that escalation is
  > tied to, which holds the line that was shown. The list tells you what was asked. It never tells you what is
  > covered: a clause is delivered when a task builds it, whatever the list says.

  The existing rule stays: the planner's replies to a report (`# QUESTIONs applied`, `# BLOCKERs fixed`) are never
  read (DR 32-35), and `# Interview closed` is not in the four.
- **"Re-review", DR 99-109.** One new bullet, after the bullets LWY-265 leaves there: "- The departures are read on
  every story, changed or not: a list and a `# Departure written` comment are comments and have no fingerprint. So
  `## Departures read` has its rows in a re-review too, and step 6's "Departures" bullet is checked on every story.
  A clause is read again as its reader would (step 3) wherever the story's body or a task that delivers it
  changed." An accepted wording changes the body, so its story's fingerprint changes and the story is traced in
  full by the rule already there (DR 104).
- **Step 3, after DR 143-144** ("Read the task, not its label."), a new paragraph: "**Read each clause as its reader
  would.** Take every rule under every `AC-n` as it stands in the body now. Where a reader of the clause would
  expect something the delivering task does not do, that is a **departure**. A task that adds detail the clause
  does not mention is not one. A departure is a BLOCKER, on the planner's list or not, answered or not: an accepted
  one is already in the body, so what you find is one nobody accepted. The finding names the story whose clause it
  is. It is never a QUESTION: the planner asks it before the design, and you do not ask it at the gate."
- **Step 6, a new bullet after "Sweeps" (DR 191),** one sentence per condition:

  > - **Departures.** A story with no `cN` given for its `# Departures` comment is a BLOCKER. A story with no comment
  >   opening `# Departures` at the `cN` given is a BLOCKER. A `cN` that is not the story's latest comment opening
  >   `# Departures` is a BLOCKER: that list is not in force. A `# Departure written` comment that names no
  >   escalation of the story answered `Change it to the wording shown` is a BLOCKER. One whose new wording is not
  >   the wording that question showed is a BLOCKER. One whose new wording is not in the body is a BLOCKER. In each
  >   of the last three a clause changed and nobody said yes to it. A held story needs no list.

- **"Findings", the BLOCKER row (DR 200).** Appended to "Typical": "; a departure (an acceptance clause the plan
  would not deliver as worded), on the `# Departures` list or not; a story with no `# Departures` list in force; a
  `# Departure written` that no accepted answer backs". The QUESTION and NOTE rows do not change.
- **"Verdict rules", the PASS line (DR 218-219).** "the three sweeps are present and complete" stays; added after
  it: ", no departure is found". With more than one story the rules apply per story, as LWY-265's paragraph there
  says: a departure returns the story it names and no other.
- **"The report", the fenced template, after `## Sweeps read` (DR 258-259) and before `## Compound rules`:**

  ```markdown
  ## Departures read
  | Story | List | Departure found | On the list |
  |---|---|---|---|
  | `<id>` | `c<N>`: `None`, or <k> lines; or "no list" | "<the clause, quoted>": what the task does instead; or "none" | line <n> / no |
  One row per story with no departure found, one per departure otherwise.
  ```

  The section name and its place are the shared contract's. It has a `Story` column, so the planner divides it as
  LWY-265's other tables (section 3).

The frontmatter description (DR 3) is not edited.

### 5. PROCESS.md

- **The `plan` step row, PROCESS 129.** After "sends any gap back as one comment." add: "A clause the plan would
  not deliver as worded is a departure: it is listed on the story in a comment opening `# Departures` and asked
  before the design doc (`plan-implementation`, "The departures")."
- **The owner table, PROCESS 181.** The "Written through" cell becomes: "`shape-feature`, or by hand in the same
  shape; one clause at a time by `plan-implementation` as `<alias>/agent`, on a yes to the wording a departure's
  question showed".
- **"The plan gate", item 1, PROCESS 194-196.** The sentence about the re-review stays (`re-review.test.mjs` reads
  it). Added at the end of the item: "It is also given, per story, the `cN` of the `# Departures` comment: a list of
  quoted clauses, not an account of coverage. A departure it finds is a BLOCKER and is never fixed as wording."
- **"Records", a new row after "technical criteria a story body points to" (PROCESS 489):** "| departures | the
  list as a comment on the story by `<alias>/planner` opening `# Departures`, latest wins; one comment per
  departure opening `# Departure question <n>: <ref>` with one escalation on it; an accepted wording written into
  the criterion with `issue update <story> --stdin description` as `<alias>/agent`, then a comment opening
  `# Departure written` |". The plan gate row above it is not edited. LWY-416 adds its row after this one.

`plugin/skills/run/SKILL.md` is not edited: see "Read paths".

### 6. How the earlier story's rules, and this story's own, apply

LWY-265 is the one story built before this one.

| Rule | Applies here? | Where it is said, and its pin |
|---|---|---|
| LWY-265: every finding names exactly one story | Yes. A departure BLOCKER names the story whose clause it is | DR step 3 (V13) |
| LWY-265: a story's verdict comes from its own findings | Yes. A departure returns the story it names and no other | PI, "A departure is never a wording fix" (P26) |
| LWY-265: the report is divided by its `Story` column | Yes. `## Departures read` has the column, and PI says its rows go with their story | V20, P24 |
| LWY-265: "Gate the reply" (every finding names a story; a verdict row per traced story) | Unchanged. This story adds no review and no check to "Gate the reply" | `report-per-story.test.mjs` green, unedited |
| LWY-265: no `## Compound rules` section, no delegation | Unchanged. This story adds two sentences to the same paragraph and removes none | `compound-rules.test.mjs` green, unedited; P21, P22 |
| LWY-418 itself: a story with no `# Departures` list in force is a BLOCKER | It applies to a story planned before this release too. The planner posts the list before step 3 and before any delegation, so such a story is not returned for it | P8, P29a, P21; the resume table above |
| The wording loop's re-review | The reviewer reads the list and the `# Departure written` comments on every story, changed or not | V22, V23 |
| QUESTIONs on a RETURN | Unchanged. A departure is never a QUESTION, so this story adds none | V12, V18 |

## Tradeoffs

- **The six-row table is left alone.** A departure question is made a question comment by one sentence, so the rows
  that already handle a half-raised, open or answered question handle it too. The cost is that the departure's own
  states (list posted, wording written) are decided in "The departures" and in step 3's guard, not in the table.
  The gain is that 12 row pins and the interview's order do not move.
- **Two fixed options.** A third wording comes back through the note and one more round. That is slower than
  offering three wordings at once, and it keeps the write mechanical: one label means write these exact words.
- **Every departure the reviewer finds is a BLOCKER, on the list or not.** The story (AC-3) asks for the off-list
  case. An on-list one that still shows in the plan means the answer was `Keep the story's wording` and the plan
  departs anyway, or the wording was accepted and never written; both must stop the story too, and one rule is
  simpler than two.
- **A departure found at the gate is not asked at the gate.** The story stays there, as any RETURN that needs a
  decision does, and a person moves it back to the plan step. The other way, asking from the gate, would need a
  second place that raises and waits and a rule for what an accepted wording does to tasks that already exist.
- **The write is made by the same session that planned.** LWY-418 e1 chose that over a round trip through shaping.
  What holds it is narrow: the role is `agent`, the words are the ones the question showed, one clause changes, and
  the comment that follows names the answer.
- **A dropped line stays in the list as `<n>. (dropped: <why>)`.** It keeps the numbers stable without reading
  earlier lists. The shared contract's fixed form does not have this line yet: see the planner's report, "Contract
  rows to add".
- **A text pin proves what the skill says, not what a session does.** The reviewer's check of `# Departure written`
  is the one place a wrong write is caught after the fact. No live run is owed by a task: an implementer never
  writes to Leeway. The first plan made with the released plugin is a person's look, after the merge.

## The pins

Both test files are new. Each pin is a fixed phrase or a pattern on one section, read from the plugin's files only.
`V` pins are LWY-418.1's, in `plugin/test/departures-reviewer.test.mjs` (it reads DR only). `P` pins are
LWY-418.2's, in `plugin/test/departures.test.mjs` (it reads PI and PROCESS).

| Pin | File, section | It pins |
|---|---|---|
| V1 | DR "What you receive", first paragraph | "per story, the **`cN` of its `# Departures` comment**" |
| V2 | DR "What you receive" | a paragraph opening "**The `# Departures` list is the planner's, and you read it for one thing.**" |
| V3 | same paragraph | the line form: `The plan would:`, `Because:` and `Proposed wording:` in one code span; and "The one word `None` is a list too" |
| V4 | same | "`<n>. (dropped: <why>)`" |
| V5 | same | "The latest comment on the story opening `# Departures` is the list in force" |
| V6a-d | same | what is read, one assertion each: "the list, by its `cN`"; "comments opening `# Departure written`"; "each escalation one of them names"; "the comment opening `# Departure question <n>: <ref>` that escalation is tied to" |
| V7 | same | "and no other comment of the planner's" |
| V8a-b | same | each label byte for byte: `Keep the story's wording`; `Change it to the wording shown` |
| V9 | same | "It never tells you what is covered" |
| V10 | DR step 3 | "**Read each clause as its reader would.**" with "as it stands in the body now" |
| V11 | DR step 3 | "A task that adds detail the clause does not mention is not one" |
| V12 | DR step 3 | "A departure is a BLOCKER, on the planner's list or not, answered or not"; and "It is never a QUESTION" |
| V13 | DR step 3 | "The finding names the story whose clause it is" |
| V14a | DR step 6, the bullet opening `- **Departures.**`, after the "Sweeps" bullet | the sentence "A story with no `cN` given for its `# Departures` comment is a BLOCKER." |
| V14b | same bullet | the sentence "A story with no comment opening `# Departures` at the `cN` given is a BLOCKER." |
| V14c | same bullet | the sentence holding "is not the story's latest comment opening `# Departures`" and "BLOCKER" |
| V15a | same bullet | the sentence holding "names no escalation of the story answered `Change it to the wording shown`" and "BLOCKER" |
| V15b | same bullet | the sentence "One whose new wording is not the wording that question showed is a BLOCKER." |
| V15c | same bullet | the sentence "One whose new wording is not in the body is a BLOCKER." |
| V16 | same bullet | "A held story needs no list." |
| V17a-c | DR "Findings", the BLOCKER row | one assertion each: "a departure (an acceptance clause the plan would not deliver as worded), on the `# Departures` list or not"; "a story with no `# Departures` list in force"; "a `# Departure written` that no accepted answer backs" |
| V18 | DR "Findings" | the QUESTION row and the NOTE row match no `/departure/i` |
| V19 | DR "Verdict rules", the PASS line | "no departure is found" |
| V20 | DR template | the line `## Departures read` after `## Sweeps read` and before `## Compound rules`, with the header `\| Story \| List \| Departure found \| On the list \|` |
| V21 | DR template | "One row per story with no departure found, one per departure otherwise." |
| V22 | DR "Re-review" | "The departures are read on every story, changed or not" |
| V23 | DR "Re-review" | "wherever the story's body or a task that delivers it changed" |
| V24 | DR, whole file | exactly one line opens `# Plan coverage:` |
| P1 | PI "The departures" | "**A departure is an acceptance clause the plan would not deliver as worded**" and "A plan that adds detail the clause does not mention is not one" |
| P2 | same | "You do not design around it and you do not reword it: it is asked." |
| P3 | same | "**List them before the first round goes out.**" with "every rule under every `AC-n`" and "as `<alias>/planner`" |
| P4 | same | "`None` is a list and is posted too"; and "A body with no `AC-n` has the list `None`" |
| P5 | same | the line form in one code span, equal to the shared contract's, character for character |
| P6 | same | "**The latest `# Departures` comment on the story is the list in force.**" with "never an edit" |
| P7 | same | "keeps the number of every line it keeps" and "`<n>. (dropped: <why>)`" |
| P8 | same | "**A story with no list gets one before anything else is written for it**, whatever its `# Interview closed` says" |
| P9 | same | "that no comment opening `# Departure question <n>: <ref>` holds as it now reads" |
| P10 | same | the opening `# Departure question <n>: <ref>`; `"type": "clarification"`; "exactly two options" |
| P11a-b | same | each label byte for byte |
| P12 | same | "`Keep the story's wording` is one of the two every time a departure is asked" |
| P13a-d | same, "On the answers" | four rows in this order, one assertion per row: a note with other wording writes nothing and is asked again; `Keep the story's wording` writes nothing to the body; an accepted one with a `# Departure written` naming its `eN` is done; an accepted one with none is written |
| P14a-e | same, "Writing an accepted wording" | one assertion per condition: "as `<alias>/agent`, never as the planner"; "change nothing else"; "read it back"; "post the comment only"; "write nothing" where "neither is there, or the clause occurs twice" |
| P14f | same | the `# Departure written` comment holds "the `eN`, the question's `cN`, the `AC-n`, and the old clause and the new, both quoted" |
| P15 | same | "**No word of an acceptance criterion changes any other way.**"; and the part prints no call with `<alias>/planner issue update` |
| P16 | same | "**A departure seen later**" with "goes out as the next round"; and "recheck every `TC-n` and task that serves it" |
| P17 | PI step 0, item 2 | "The one write this skill makes as `<alias>/agent` without being asked is an accepted departure's wording" |
| P18 | PI "Where it stands" | "A comment on it opening `# Departure question <n>: <ref>` is one of them too" |
| P19 | PI "What is asked" | "**A departure is asked here, and is not a gap.**" with "does not go back to `shape` for it" |
| P20a-c | PI "The first round", "The next round" | "**The story's `# Departures` list is posted first**, unless one is in force"; "A departure is an open decision"; "An answered departure is acted on before anything else of the round is read" with "A line of the list in force that no question comment holds goes out in this round" |
| P21 | PI "Delegate" | "Nor is a story delegated with no `# Departures` comment on it: post its list first", before the sentence "Delegate to the **sdlc-divergence-reviewer**" |
| P22 | same | "Where a list first posted at this point has a line, the story is not delegated" |
| P23a-b | same | the list item "Per story, the `cN` of its `# Departures` comment in force."; the fallback paste names "each story's `# Departures` comment in force" |
| P23c | PI "Trace it yourself first" | "Read the plan once more for a departure" with "on the list in force or not" |
| P23d | PI "Never your summary." | "The `# Departures` list is the one text of yours the reviewer is given" with "says nothing of which task covers what" |
| P24 | PI "Post the full report" | "S's comment also holds the rows that name S in `## Departures read`." |
| P25 | same | "**A departure is never a wording fix.**" with "never listed in a `# BLOCKERs fixed` reply" and "the next plan asks it" |
| P26 | same | "returns no other story" |
| P27 | PI "Done when" | "Every planned story has a `# Departures` comment, posted before its design doc" |
| P28a-d | PROCESS | the `plan` row names `# Departures`; the owner row holds "as `<alias>/agent`, on a yes to the wording a departure's question showed"; gate item 1 holds "the `cN` of the `# Departures` comment" and "never fixed as wording", and still holds "re-review" and "previous report"; the Records row `departures` names the three openings |
| P29a-c | PI step 3, the guard | one assertion per sentence: "A story with no `# Departures` comment gets its list first."; "A line of the list in force with no answered question goes back to "The developer interview"."; "An accepted wording with no `# Departure written` is written first." The two older guard sentences are still there byte for byte |
| P29d | PI step 3, "Write only your section" | "An accepted departure is not written here" |

**Existing pins a change trips.** Two, both in LWY-418.2, each changed in the same commit and named in the brief:

- `plugin/test/skills-wait.test.mjs`: one new `inRound` entry, `['plan-implementation', "raise that departure's
  escalation with `<raise>` as step 0 says", 'Then wait on the round as `run` does: start one background wait per
  open escalation of the round, all together']`. Without it, "every raise in a skill that waits" fails on "raise
  that".
- `plugin/test/escalation-recommends.test.mjs`: one new `PROSE_RAISES` entry, `['plan-implementation: a departure
  question', plan, "raise that departure's escalation with `<raise>` as step 0 says,", 'clarification']`. The type
  follows the anchor at once, inside the test's 260-character window.

No other existing pin needs an edit when the texts above are used as written. The ones a looser edit would trip are
in "Blast radius".

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| The reviewer still raises a departure as a QUESTION, so it reaches the product owner late | LWY-418.1 | V12, V18 | R1 |
| The reviewer takes the planner's list as proof of coverage | LWY-418.1 | V9 | R1 |
| The reviewer reads the planner's other comments as its account of the plan | LWY-418.1 | V6a-d, V7 | R1 |
| A clause is reworded with no yes behind it and passes the gate | LWY-418.1 | V15a, V15b, V15c | R1 |
| The reviewer is given an old list, not the one in force | LWY-418.1 | V14c | R1 |
| A re-review skips the departures on an unchanged story | LWY-418.1 | V22, V23 | R1 |
| The reviewer cannot read a list because its form is only in the planning skill | LWY-418.1 | V3, V4, V5, V8a-b | R1 |
| A real session lists nothing and writes `None` to get past | LWY-418.1 | V12 (a departure is a BLOCKER "on the planner's list or not"), V10. Stated limit: the pin proves the reviewer is told to look, not that a session looked | R1 |
| A size word lands in the BLOCKER row | LWY-418.1 | `task-size.test.mjs` green, unedited | R1 |
| The planner rewords a criterion as the planner | LWY-418.2 | P14a, P15, P17 | R1 |
| A design doc is written while a departure is unanswered, or accepted and unwritten | LWY-418.2 | P29a, P29b, P29c | R1 |
| A session that ended between the body write and `# Departure written` writes the clause twice or never records it | LWY-418.2 | P14d | R1 |
| The body changed between the question and the answer, and the write lands on the wrong text | LWY-418.2 | P14e | R1 |
| A new list asks every earlier line again, or a changed line is never asked again | LWY-418.2 | P9 | R1 |
| A departure question is raised with no wait registered, so a session ends its turn on it | LWY-418.2 | `skills-wait.test.mjs` with the new `inRound` entry; removing the entry fails "every raise in a skill that waits" | R1 |
| A departure BLOCKER is "fixed" by the wording loop without a person | LWY-418.2 | P25; `blocker-loop.test.mjs` green, unedited | R1 |
| One story's departure returns another story | LWY-418.2 | P26; V13 (LWY-418.1) | R1 |
| A story's `## Departures read` rows are dropped when the report is divided | LWY-418.2 | P24; `report-per-story.test.mjs` green, unedited | R1 |
| The resume table grows a row and the interview's order shifts | LWY-418.2 | `developer-interview.test.mjs` green, unedited (`git diff --stat` shows no change to it) | R1 |
| A story whose interview closed before this release is designed, or sent to the reviewer, with no list | LWY-418.2 | P8, P29a, P21 | R1 |
| A repo on another agent keeps an old reviewer file that does not know the `# Departures` input | the release chore, the issue titled "Release leeway-sdlc 0.3.3: version files, release notes, regenerated targets" (filed by the planner with this plan) | its `RELEASE_NOTES.md` "Upgrading" paragraph says such a repo must run `sync-repo` | R1 |

## Compound rules

| Rule | Where in the code | Condition | The check in which only it fails | Task |
|---|---|---|---|---|
| A line of the list is asked | PI, "The departures" (built here) | a question comment holds the line as it now reads | P9 | LWY-418.2 |
| An accepted wording is written | PI, "The departures" (built here) | the answer's label is `Change it to the wording shown` | P13b: `Keep the story's wording` writes nothing to the body | LWY-418.2 |
| | | the note gives no other wording | P13a: a note with other wording writes nothing and is asked again | LWY-418.2 |
| | | no `# Departure written` names its `eN` | P13c: with one, "it is done" | LWY-418.2 |
| | | the quoted clause occurs once in the body | P14d (gone, with the new wording there: the comment only) and P14e (neither, or twice: nothing written) | LWY-418.2 |
| Step 3 may start for a story | PI 330-333, and the three sentences built here | a `# Departures` comment is on it | P29a | LWY-418.2 |
| | | every line of the list in force has an answered question | P29b | LWY-418.2 |
| | | every accepted wording has its `# Departure written` | P29c | LWY-418.2 |
| | | the conditions the guard has today (no open escalation, no question comment after `# Interview closed`, a `# Interview closed`) | `developer-interview.test.mjs` "AC-6", unedited | none: unchanged |
| A story may be delegated | PI, "Delegate" (LWY-265's paragraph, and the two sentences built here) | it has a `# Departures` comment | P21 | LWY-418.2 |
| | | a list first posted at this point has no line (a list from the interview, with its lines answered, does not hold it) | P22 | LWY-418.2 |
| | | LWY-265's three conditions | `compound-rules.test.mjs` C2a to C2c, unedited | none: unchanged |
| A story's departures pass the gate | DR step 3 and step 6 (built here) | no clause is delivered otherwise than worded | V12 | LWY-418.1 |
| | | a `cN` was given for its list | V14a | LWY-418.1 |
| | | a `# Departures` comment is at that `cN` | V14b | LWY-418.1 |
| | | that comment is the latest one | V14c | LWY-418.1 |
| | | every `# Departure written` names an escalation answered `Change it to the wording shown` | V15a | LWY-418.1 |
| | | its new wording is the wording the question showed | V15b | LWY-418.1 |
| | | its new wording is in the body | V15c | LWY-418.1 |

## Sequence

1. LWY-418.1: the reviewer reads the list and reports departures. Blocked by the last task of LWY-265 (the shared
   contract, "Build order of this release"), written `'LAST:LWY-265'` in the script.
2. LWY-418.2: the planner lists, asks and writes; PROCESS records it. Blocked by LWY-418.1, since both regenerate
   `targets/agents/`.

LWY-416 follows: its first task is blocked by LWY-418.2.

## Sweeps

### Read paths

Every place that reads something this story adds or changes, with its criterion and its test.

| Reader | What it reads | Change | Criterion | Test |
|---|---|---|---|---|
| PI, "The departures" | the `# Departures` list in force; the question comments; `escalations[].answer` (label and note); `# Departure written`; the body | built here | AC-1, AC-2, TC-2 | P1 to P16 |
| PI, "Where it stands" and its six rows | a story's question comments, now a departure's too | one sentence | TC-3 | P18; `developer-interview.test.mjs` unedited |
| PI, "Wait, then read", "The next round", "Close it" | the round's escalations | the next round gains a paragraph | AC-2 | P20c; `developer-interview.test.mjs` unedited |
| PI step 3, the guard | the list, the questions' answers, `# Departure written` | three sentences | AC-2, second rule | P29a, P29b, P29c |
| PI step 1 and step 3, on a re-plan | an `AC-n` that changed since planning | "A departure seen later": a written wording is such a change | AC-2 | P16 |
| PI step 8, "Delegate" | the list's `cN` | two sentences, a list item, the fallback paste | AC-3, TC-1 | P21, P22, P23a-b |
| PI step 8, "Post the full report" (LWY-265's division by story) | the report's rows by their `Story` column | one sentence for `## Departures read` | AC-3 | P24; `report-per-story.test.mjs` unedited |
| PI step 8, the wording loop (PI 680-683) | the report's BLOCKERs | no edit; a paragraph after it | TC-4 | P25; `blocker-loop.test.mjs` unedited |
| PI step 0, the count of coverage reports (PI 67-81) and the start-table rows (PI 61-63) | comments opening `# Plan coverage:`, the latest report's verdict | no edit: a departure BLOCKER makes the story's report a RETURN, counted as any RETURN is | AC-3, second rule | V12; `plan-ends-at-planned.test.mjs` and `blocker-loop.test.mjs` unedited |
| DR, "What you receive", step 3, step 6, "Re-review" | the list by its `cN`, `# Departure written`, the escalations those name, the question comment, the body | built here | AC-3, TC-1, TC-4 | V1 to V23 |
| LWY-420's mode `design` and LWY-416's "Shared names" bullet (later stories) | the `# Departures` comment's `cN`; the place after the "Departures" bullet and the `departures` Records row | none here; the names are the shared contract's | the shared contract, `## Names` | V14a (the bullet's opening), P28d (the row's name) |
| `run`, preconditions (`plugin/skills/run/SKILL.md:1092-1102`) | a comment opening `# Plan coverage:`; comments opening `# QUESTION … of c<report>`; the reply `# QUESTIONs applied` | no edit: this story adds none of the three, changes none, and a departure is never a QUESTION | AC-3 | V12, V24; `plan-ends-at-planned.test.mjs` "run reads the plan gate from the step and from the record", unedited |
| PROCESS, "The plan gate" (194-212), the `plan` row, the owner table, "Records" | what the plan step and the gate do | section 5 | AC-2, AC-3 | P28a-d; `re-review.test.mjs`, `plan-ends-at-planned.test.mjs` unedited |
| Every reader of the story body (`shape-feature`, the reviewer, `run`'s agents through the tasks) | the body as it stands after an accepted wording | none: none reads a history | AC-2, third rule | P14b, P14c (one clause changes and is read back) |

### Blast radius

- `plugin/test/skills-wait.test.mjs`: LWY-418.2 adds the one `inRound` entry given under "The pins". No other new
  sentence uses an active "raise".
- `plugin/test/escalation-recommends.test.mjs`: LWY-418.2 adds the one `PROSE_RAISES` entry given there. The pinned
  sentence at PI 94-95 ("The type is `clarification` for every question this skill asks (...)") is not edited: a
  departure question is a question of the interview's round.
- `plugin/test/developer-interview.test.mjs`: unaffected, because every pinned sentence stays byte for byte and the
  table keeps six rows; the new part has its own `### ` heading, so `part()` of the others does not reach it, and
  the guard's new sentences come after its two pinned ones. LWY-418.2 runs it unedited.
- `plugin/test/self-check.test.mjs`: unaffected, because the sentence added to "Trace it yourself first" names no
  mapping, trace, check or map, and "**Never your summary.**" stays. LWY-418.2 runs it.
- `plugin/test/re-review.test.mjs`: unaffected, because "What you receive" keeps its three pinned blocks, "Re-review"
  keeps its bullets and gains one, and the report template keeps `## Earlier findings`; PROCESS gate item 1 keeps
  "re-review" and "previous report". LWY-418.1 and LWY-418.2 run it.
- `plugin/test/planning-sweeps.test.mjs` and `planning-sweeps-more.test.mjs`: unaffected, because the BLOCKER row
  keeps its sweep phrase, the new bullet is its own list item after "Sweeps", and the delegation list keeps the
  sweeps item. LWY-418.1 and LWY-418.2 run them.
- `plugin/test/task-size.test.mjs`: the BLOCKER row gains text with none of its size words. LWY-418.1 runs it.
- `plugin/test/blocker-loop.test.mjs`: unaffected, because the two loop paragraphs are not edited; the new
  paragraph follows them and holds no "at most". LWY-418.2 runs it unedited.
- `plugin/test/moves-when-asked.test.mjs`: unaffected, because no `--step` or `--status` write is added, so the
  tally stays `{plan: 3, ready: 5, build: 0}`, and no new sentence holds "cannot" or "may not" with "move".
  LWY-418.2 runs it.
- `plugin/test/parallel-waits.test.mjs`: unaffected, because the departure questions are waited on by the round's
  existing sentence. LWY-418.2 runs it.
- `plugin/test/skill-descriptions.test.mjs`: unaffected, because no frontmatter description is edited (PI's is at
  1,021 of 1,024).
- `plugin/test/report-per-story.test.mjs` and `compound-rules.test.mjs` (LWY-265's, new in this release): the new
  report section carries a `Story` column; LWY-265's list item in "Post the full report" is not edited, a sentence
  is added after the list; the delegation precondition gains two sentences and loses none. Both tasks run them
  unedited.
- `plugin/test/no-allow-rules.test.mjs` scans PROCESS for printed calls, and does not scan PI: the Records row
  prints `issue update <story> --stdin description` with no CLI word in front, as its neighbours do. LWY-418.2 runs
  it.
- `scripts/build-targets.mjs --check`: both tasks regenerate `targets/agents/` (DR is built into seven copies, PI
  and PROCESS into one each).
- `plugin/skills/shape-feature/SKILL.md`: unaffected, because it reads the body as it stands and writes as
  `<alias>/agent` itself; an accepted wording is a body it would have written the same way.
- The caps the touched flow already has: a comment's 20,000 characters (a list line is one line), an escalation's
  1,000-character `context` and 60-character labels (the two labels are 24 and 30 characters; a clause and its
  proposed wording that do not fit 1,000 characters together are cut to the clause's rule and the changed words,
  with the full line in the question comment the escalation is tied to, which the reviewer reads). Owner:
  LWY-418.2.
- A story planned before this release: at the plan step it gets its list at step 3's guard; at the plan gate, before
  its next delegation. One already at `ready` is not planned again and gets none. Owner: LWY-418.2 (P8, P29a, P21).
- A repo on another agent, before `sync-repo`: its wired reviewer file does not know the input. Owner: the release
  chore (the hazard table's last row).
- No migration. Nothing was timed.

### Completeness

- No screen, so no phone frame.
- No migration, so no rollout order.
- `run` keeps the plan branch current, merging the integration branch into it before the run starts, and reads
  "blocked by" as merged into the plan branch, not as a person's step.
