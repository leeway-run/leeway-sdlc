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
- **LWY-418 e3** (QUESTION 7 of the first plan-gate report, c7), answered "Ask it at once, as the next round". What it
  means here: a departure the planner first sees when the plan is about to go to review is asked there, and the
  story is moved and delegated after the answer. AC-2 stands as worded. The sentences that rest on this answer are
  marked "(e3)" below.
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

Added while LWY-418.2 was built, from its round 0 review: in "The departures", that a departure question is never
merged, shared or left out (a shared or settled question would leave a story with no escalation of its own, which the
reviewer returns); in step 3's `TC-n` bullet, that a technical finding against a clause is a departure (the bullet
sent every such finding back to `shape`, against AC-2); and in PROCESS "The cast", that an accepted wording and its
`# Departure written` are written as `<alias>/agent` (the sentence there gave planning the `planner` role only,
against TC-2).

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
> edit. It keeps the number and the text of every line it keeps, numbers a new one after the last, and writes a
> dropped one as `<n>. (dropped: <why>)`. A new one is posted only when a line is added, dropped or changed. **A line
> in force** is a numbered line of the list in force that is not a dropped one. A dropped line is not asked and holds
> nothing back.
>
> **A story with no list gets one before anything else is written for it**, whatever its `# Interview closed` says:
> its interview closed before this rule, or a session ended before the list was posted. Post it now. `None` lets
> step 3 go on. A list with a line goes out as the next round.
>
> **On a re-plan, a changed `AC-n` is walked again.** Where the PO changed an `AC-n` after the list in force was
> posted, walk its rules again before the design doc is changed, and post a new list where a line is added, dropped
> or changed.
>
> **A line's question** is the latest comment on the story opening `# Departure question <n>: <ref>` with the line's
> number, and only while that comment holds the line as it now reads. An earlier comment of that number, and one that
> holds other text, is superseded: its answer accepts nothing, and nothing is written on it.
>
> **Each departure is a question, in the round its list is posted in.** For each line in force that has no question,
> post one top-level comment on the story opening `# Departure question <n>: <ref>`, holding the line, then raise
> that departure's escalation with `<raise>` as step 0 says, `"type": "clarification"`, on the story, with
> `"comment"` that comment's `cN`, the clause and the proposed wording quoted in full in `"context"`, the round's
> `"meanwhile"`, and exactly two options, your pick first:
>
> - `Keep the story's wording`: the plan delivers the clause as it stands; its argument says what that costs.
> - `Change it to the wording shown`: its argument repeats the proposed wording, word for word.
>
> Where the clause and the proposed wording do not fit a field's 1,000 characters, that field holds the words that
> change, with enough around them to find them, and says that the whole line is in the comment the escalation is tied
> to. The comment always holds the whole line.
>
> `Keep the story's wording` is one of the two every time a departure is asked, the first time and again. They go
> out with "The first round" and are waited on with it. A story with a departure and no other open decision still
> has a round: its `# Interview closed` comes after the answers. On a type without `shape` the question goes to the
> human the same way.
>
> **A line in force with no question is never left for a later plan.** Whatever the story's `# Interview closed`
> says, and wherever it is seen (on resume, at step 3 or at step 8), it goes out as the next round: its question
> comment, its escalation and the wait, then a new `# Interview closed` once the answer is acted on.
>
> **On the answers,** per departure, to its line's question and no other, the first row that fits:
>
> | The answer | So |
> |---|---|
> | a note that gives other wording than the one shown, whichever option was picked | nothing is written. A new list keeps the line under its number with the note's wording as proposed, and the departure is asked again in the next round, on a new `# Departure question <n>: <ref>` comment naming the `eN` it follows |
> | `Keep the story's wording` | nothing is written to the body, and the plan delivers the clause as worded |
> | `Change it to the wording shown`, and a `# Departure written` comment names its `eN` | it is done |
> | `Change it to the wording shown`, and none does | write it, below |
>
> **A departure is settled** when its line in force has its question, that question's escalation is answered, the
> note gives no other wording than the one shown, and either the label is `Keep the story's wording`, or it is
> `Change it to the wording shown` and a `# Departure written` comment names its `eN`.
>
> **Writing an accepted wording** is the one write this skill makes above *Technical criteria*, and it is made as
> `<alias>/agent`, never as the planner: the yes to the wording shown is the hand that changes it. Read the
> description again now, and take the first of these three that fits. **The approved wording stands in it, and the
> old clause is gone, or every place it stands lies inside the approved wording:** the body is already written, by a session that
> ended between the two writes. Write nothing to the body and post the comment only, the one described next. **The
> quoted clause occurs in it once:** put the approved wording in its place and change nothing else, send it with
> `<cli> --server <server> --as <alias>/agent issue update <story> --stdin description` from a file outside the repo
> by absolute path, and read it back: the body you read, with that one clause changed. Then post a comment on the
> story, as `<alias>/agent`, opening `# Departure written`: the `eN`, the question's `cN`, the `AC-n`, and the old
> clause and the new, both quoted. **Neither fits**, because the clause is gone or occurs twice: the body changed
> since the question, so write nothing. Post a new list instead: its line quotes the
> clause as it now reads, with as much of its rule as makes it occur once, or is a dropped line where the clause is
> gone. A line that changed has no question, so it is asked again in the next round.
>
> **No word of an acceptance criterion changes any other way.** Not as the planner, not in step 3, not to make a
> task fit, not on the answer to another question.
>
> **A departure seen later**, while designing, writing a `TC-n`, cutting tasks or at step 8, halts that story's
> writing: a new list is posted and the departure goes out as the next round, as a missed first-round decision does.
> Where a wording is written for a story that already has a `TC-n` or a task, that is an `AC-n` the PO changed:
> recheck every `TC-n` and task that serves it, as step 3 says for a re-plan.

Why each sentence is worded as it is:

- "it is asked", "is asked again", "is posted": passive on purpose. `skills-wait.test.mjs` reads any "raise it /
  one / the / that ..." as a raise that needs a registered wait. The one active raise, "raise that departure's
  escalation with `<raise>` as step 0 says", gets an `inRound` entry (below).
- "halts", not "stops": the word a wait's exit uses is kept for the exits.
- The two labels are fixed and exact, so that a later session and the reviewer both tell an accepted wording from a
  kept one by comparing a string (`escalations[].answer.label`). The note is read for one thing only, other wording
  than the one shown.
- **A line in force, a line's question and "settled" are each defined once, and every other sentence uses the
  three names.** A dropped line is still a line of the comment, so the rules say "a line in force" and a dropped one
  is neither asked nor counted by step 3's guard. A line has its question only while the latest question comment of
  its number holds the line **as it now reads**. So a new list that only adds line 3 does not ask lines 1 and 2
  again (their text is kept, and so their questions hold), and a line that changed is asked again, because the
  comment that asked it holds other text. Both are read from Leeway by comparing text.
- **An answer counts only on a line's question.** An answer whose note gave other wording, and one whose clause was
  gone or stood twice when it came to be written, each end in a new list with the line changed. From then on the
  older question is superseded, so its `Change it to the wording shown` is not "an accepted wording" for the guard,
  or for "On the answers", and nothing waits on a `# Departure written`
  that will never be posted.
- **The write checks first whether it was already made.** An approved wording often holds the old clause whole (a
  qualifier is added). After the body write the old clause is then still there once, inside the new wording, so a
  rule that began with "the clause occurs once: replace it" would write a second time on resume. The first case
  therefore asks whether the approved wording stands and every place the old clause stands lies inside it. A
  wording that shortens its clause does not meet that case before the write (the old clause stands, and is longer
  than the wording, so it does not lie inside it) and meets it after. Run on 2026-12-25 as a small script that
  takes the three cases in order, with the plan-gate report's example, "on the step the person left" changed to
  "on the step the person left, or the first one where that step is gone", and with a wording that shortens its
  clause: each wrote once, and on the second pass chose "post the comment only".
- **A clause that stands twice gets a longer quote.** The line then reads otherwise, so the one rule "a line with no
  question is asked" also makes this re-ask, with no rule of its own. A clause that is gone becomes a dropped line.
- **"never left for a later plan" (e3).** One sentence says where an unasked line goes, for every place it can be
  seen. The interview's table sends a story with a `# Interview closed` to step 3 (its fifth row), and step 3's
  guard and step 8 both send an unasked line to "The next round" by this sentence.
- **The 1,000-character sentence** is the cap rule `PROCESS.md` already has ("Longer context goes in a comment
  first"), said for this question because its text otherwise says "quoted in full" and "word for word". The
  question comment always holds the whole line, and the reviewer compares a written wording with that comment.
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
  until it is settled ("The departures")."
- **"The next round", after PI 318-319** (after "it goes out here, its comment saying it was missed."), a new
  paragraph: "An answered departure is acted on before anything else of the round is read, as "The departures"
  says: its wording written, or asked again. A line in force with no question goes out in this round."
- **"Close it", PI 323-326.** No edit. "one line per escalation (`<ref> eN`, and which question)" already lists a
  departure's escalation.
- **Step 3's guard, PI 330-333.** The two pinned sentences stay. Added after "beyond what the interview needed.",
  six sentences, the first naming the rule and the other five one per condition: "Nor before the story's departures
  are settled ("The departures"). A story with no `# Departures` comment gets its list first. A line in force with
  no question goes out as the next round, whatever the story's `# Interview closed` says. A line in force whose
  question is not answered goes back to "The developer interview". An answer whose note gives other wording is
  acted on first, as "On the answers" says. An accepted wording with no `# Departure written` is written first."
  "An accepted wording" is an answer `Change it to the wording shown` on a line's question, with no note giving
  other wording: section 1 defines a line's question, so a superseded answer is not one. LWY-416 adds its own
  sentence after these.
- **Step 3, "Write only your section", PI 364-368.** One sentence added after "stop if it changed since you read
  it.": "An accepted departure is not written here: it was written before the design doc, as `<alias>/agent` ("The
  departures")."
- **Step 7, PI 582-591.** No edit: a departure moves no story.

**Resume, from Leeway alone.** The table keeps its six rows. With the one sentence above, they and the texts of
section 1 decide every state:

| State a new session finds | What decides it |
|---|---|
| no `# Departures` comment, interview not started | row 6, "The first round": the list is posted first |
| no `# Departures` comment, and a `# Interview closed` (a story planned before this release, or returned to planning) | row 5 sends it to step 3; step 3's guard, "gets its list first". `None` goes on; a line goes out as the next round ("A story with no list gets one") |
| the list is posted and no question of the round is raised yet | row 6, "The first round": the list is in force, so only the questions are posted |
| the list is posted, other questions of the round are open, and a line in force has no question (a session ended mid-round) | row 3 waits; then row 4, "The next round": the line goes out in that round |
| a later list is posted after a `# Interview closed`, and a line in force has no question (a session ended between the list and its question comment, or the line changed) | row 5 sends it to step 3; the guard's "A line in force with no question goes out as the next round, whatever the story's `# Interview closed` says", and "never left for a later plan". Its question comment then sits after the `# Interview closed`, so rows 1, 3 and 4 carry it from there, and "Close it" posts a new `# Interview closed` |
| a `# Departure question` comment with no escalation (a session ended between the two calls) | row 1: "raise it now, with no second comment" |
| its escalation is open | row 3: wait |
| a dropped line, with or without an earlier question | nothing: it is not a line in force, so it is not asked and step 3's guard does not count it |
| answered `Keep the story's wording` | row 4, "The next round", then "On the answers", row 2: nothing to write |
| answered with a note that gives other wording, and the list still has the old proposed wording | "On the answers", row 1: a new list. Reached through row 4, or, after a `# Interview closed`, through the guard's "An answer whose note gives other wording is acted on first" |
| answered with a note, and the new list is posted with no question for the changed line | the older question is superseded and its answer counts for nothing; the line has no question, so the two rows above for an unasked line decide |
| answered `Change it to the wording shown`, and the body still has the old clause once | "On the answers", row 4: write it, then the comment |
| the body has the approved wording, every place the old clause still stands lies inside it, and no `# Departure written` names the `eN` (a session ended between the two writes; the approved wording may hold the old clause) | "Writing an accepted wording", its first case, read before the second: "post the comment only" |
| answered `Change it to the wording shown`, and neither of the first two cases fits: the clause is gone with no approved wording there, or it occurs twice | "write nothing", then a new list: the line quotes the clause as it now reads so that it occurs once, or is dropped. The old answer is superseded, and the changed line is asked again |
| `# Departure written` names the `eN` | "On the answers", row 3: it is done |
| at the plan step with tasks, a departure question raised at step 8 before the move, and the session gone (e3) | step 0 reads it as a re-plan, and the interview's table carries it: row 3 waits, row 4 acts on the answer, row 5 and step 3's guard after that. No person's move is needed |
| at the plan gate with a departure question open: one seen while tracing or in an automatic round of the wording loop, and the session gone (e3) | step 0's plan-gate row, unedited: the story waits on the gate, as one whose "session ended before step 8 moved it" does today. When a person moves it to the plan step, the row above decides. The question and its answer stay on the story |

### 3. The plan gate (PI step 8)

- **The head of step 8, before "**A type without a plan gate**" (PI 597) (e3).** A new paragraph: "**No story moves
  with a departure not settled.** Before the move below, to the plan gate or to `ready`, read the plan once more
  for a departure: a clause a task would not deliver as worded, on the list in force or not ("The departures"). A
  story with no `# Departures` comment gets its list now. A line in force that is not settled goes out at once as
  the next round, and the story moves after it is settled." The story is still at the plan step while its question
  is open, so a session that ends there is resumed by the interview's table with no person's move.
- **"Trace it yourself first", PI 604-609.** No edit. The first design added the read for a departure here, after
  the move to the plan gate; it is in the head paragraph now, before the move. Pin P23c of the first design is gone
  with it (P30b pins the read where it now is), and no pin is put on this part, so a later story's text there
  trips nothing of this one.
- **"Delegate to the divergence reviewer", PI 611-630 (e3).** Into the precondition paragraph LWY-265 adds at the
  top, after its sentences, two sentences, one per condition: "Nor is a story delegated with no `# Departures`
  comment on it: post its list first ("The departures"). Nor is one delegated with a line in force that is not
  settled: the line goes out at once as the next round, and the story is delegated after it is settled." They hold
  for every delegation, an automatic round of the wording loop included, as LWY-265's paragraph says of itself. A
  new list item after the sweeps item (PI 620) and LWY-265's compound-rules item: "Per story, the `cN` of its
  `# Departures` comment in force." And after the fallback paste's sentence (PI 628-630), one sentence: "Paste too
  each story's `# Departures` comment in force, its `# Departure written` comments, the question comment and the
  answer of each escalation those name, and the story's `thread` entries of kind `step`."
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
  edited. This paragraph is about a departure the reviewer reports: the reviewer's finding is not asked from the
  gate (see "Tradeoffs"). One the planner sees itself is asked at once, by the two sentences above.
- **"Done when", PI 762-767.** Added after the `# Interview closed` sentence: "Every planned story has a
  `# Departures` comment, posted before its design doc, and every line in force of it settled ("The
  departures")."

### 4. The reviewer (DR)

Changed while LWY-418.1 was built: the two texts below read the answer's note as well as its label, since other
wording in a note is asked again and is no yes to the shown one (LWY-418 e1).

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
  > each escalation one of them names, for its answer's note and its label, which is `Keep the story's wording` or
  > `Change it to the wording shown`; and the comment opening `# Departure question <n>: <ref>` that escalation is
  > tied to, which holds the line that was shown. The story's `thread`, which `issue get` returns, is Leeway's
  > record and not the planner's: its `step` entries say when the story went back to `shape` (step 6). The list
  > tells you what was asked. It never tells you what is covered: a clause is delivered when a task builds it,
  > whatever the list says.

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
  >   escalation of the story answered `Change it to the wording shown` without a note giving other wording than
  >   the one shown is a BLOCKER. One whose new wording is not the wording that question showed is a BLOCKER. One in
  >   force whose new wording is not in the body is a BLOCKER.
  >   In each of the last three a clause changed and nobody said yes to it. A `# Departure written` comment is in
  >   force until a hand that may change the clause changes it again. A later `# Departure written` comment whose
  >   old clause is its new clause, a part of it, or a stretch that holds it or a part of it, ends it. A `step` entry into `shape` in the story's
  >   `thread`, later than the comment, ends it too: the product owner has had the body since. One no longer in
  >   force is still held to the two checks before, and never to the body. A held story needs no list.

  Why any overlap ends it: a later departure may quote a longer stretch than the earlier one wrote ("as much of
  its rule as makes it occur once", section 1), or a shorter one. In each case the earlier comment's wording has
  left the body by a yes, so it is no longer held to the body.

  Why "in force": a comment is never edited, and a clause may be changed again by a later accepted departure or by
  the product owner in shaping. Without the limit, the older comment's wording is missing from the body for good
  and the story is returned at every review with nothing that could close it. The first two checks compare a
  comment with its own question, and neither changes afterwards, so they hold for every such comment. A body
  changed by hand at the plan step, with no shaping and no accepted departure, is still a BLOCKER: a person closes
  it by sending the story through shaping or by a new departure question.

- **"Findings", the BLOCKER row (DR 200).** Appended at the end of "Typical", after LWY-265's last case: "; a departure (an acceptance clause the plan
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
| LWY-418 itself: a story with no `# Departures` list in force is a BLOCKER | It applies to a story planned before this release too. The planner posts the list before step 3, before the move to the gate and before any delegation, so such a story is not returned for it | P8, P29a, P30b, P21; the resume table above |
| LWY-418 itself: a `# Departure written` whose wording is not in the body is a BLOCKER | Only for a comment in force. One followed by a later accepted departure on the same clause, or by a return through shaping, is not held to the body | V15c to V15g |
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
- **A departure the reviewer finds is not asked from the gate.** The story stays there with its report, as any
  RETURN that needs a decision does, and a person moves it back to the plan step. The other way, asking on the
  reviewer's finding, would need a rule for whose words the question carries and what a report already posted
  means after the answer.
- **A departure the planner sees itself is asked at once, wherever it is seen (LWY-418 e3).** AC-2
  says "one found later is asked in the next round", and the session is running and can wait. So the read for a
  departure sits before the move to the plan gate: the story is then still at the plan step, and the interview's
  table resumes it. The cost is one paragraph at the head of step 8. One seen after the move (while tracing, or in
  an automatic round) is asked at once too; if that session ends, the story waits at the gate until a person moves
  it, which is what step 0 already does for a story whose session ended there.
- **The reviewer learns of a return through shaping from the story's `thread`.** It is Leeway's record, so it is
  not a text of the planner's. The cost is one more thing the reviewer reads, and the fallback paste carries it.
- **The write is made by the same session that planned.** LWY-418 e1 chose that over a round trip through shaping.
  What holds it is narrow: the role is `agent`, the words are the ones the question showed, one clause changes, and
  the comment that follows names the answer.
- **A dropped line stays in the list as `<n>. (dropped: <why>)`.** It keeps the numbers stable without reading
  earlier lists. It is not a line in force: every rule that asks, counts or waits names "a line in force".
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
| V3a | same paragraph | the whole line form in one code span, equal to the shared contract's, character for character, from `<n>. <AC-n>:` to the closing `".` (as P5) |
| V3b | same paragraph | "The one word `None` is a list too" |
| V4 | same | "`<n>. (dropped: <why>)`" |
| V5 | same | "The latest comment on the story opening `# Departures` is the list in force" |
| V6a-d | same | what is read, one assertion each: "the list, by its `cN`"; "comments opening `# Departure written`"; "each escalation one of them names, for its answer's note and its label"; "the comment opening `# Departure question <n>: <ref>` that escalation is tied to" |
| V6e | same | what a `# Departure written` comment holds: "each of which names an escalation `eN`, the question's `cN`, the `AC-n`, and the old clause and the new, both quoted" |
| V6f | same | "The story's `thread`, which `issue get` returns, is Leeway's record and not the planner's" with "its `step` entries" |
| V7 | same | "and no other comment of the planner's" |
| V8a-b | same | each label byte for byte: `Keep the story's wording`; `Change it to the wording shown` |
| V9 | same | "It never tells you what is covered" |
| V10 | DR step 3 | "**Read each clause as its reader would.**" with "as it stands in the body now" |
| V10b | DR step 3 | the definition: "Where a reader of the clause would expect something the delivering task does not do, that is a **departure**." |
| V11 | DR step 3 | "A task that adds detail the clause does not mention is not one" |
| V12 | DR step 3 | "A departure is a BLOCKER, on the planner's list or not, answered or not"; and "It is never a QUESTION" |
| V13 | DR step 3 | "The finding names the story whose clause it is" |
| V14a | DR step 6, the bullet opening `- **Departures.**`, after the "Sweeps" bullet | the sentence "A story with no `cN` given for its `# Departures` comment is a BLOCKER." |
| V14b | same bullet | the sentence "A story with no comment opening `# Departures` at the `cN` given is a BLOCKER." |
| V14c | same bullet | the sentence holding "is not the story's latest comment opening `# Departures`" and "BLOCKER" |
| V15a | same bullet | the sentence holding "names no escalation of the story answered `Change it to the wording shown`" and "BLOCKER" |
| V15h | same bullet | in the sentence of V15a, the note's condition: "without a note giving other wording than the one shown is a BLOCKER" |
| V15b | same bullet | the sentence "One whose new wording is not the wording that question showed is a BLOCKER." |
| V15c | same bullet | the sentence "One in force whose new wording is not in the body is a BLOCKER."; and the bullet has no sentence "One whose new wording is not in the body is a BLOCKER." |
| V15d | same bullet | "A `# Departure written` comment is in force until a hand that may change the clause changes it again." |
| V15e | same bullet | the sentence "A later `# Departure written` comment whose old clause is its new clause, a part of it, or a stretch that holds it or a part of it, ends it."; and the three cases, one assertion each: "is its new clause", "a part of it", "or a stretch that holds it or a part of it" |
| V15f | same bullet | the sentence holding "A `step` entry into `shape` in the story's `thread`, later than the comment, ends it too" |
| V15g | same bullet | the accepted case: "One no longer in force is still held to the two checks before, and never to the body." |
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
| P7a | same | "keeps the number and the text of every line it keeps" and "`<n>. (dropped: <why>)`" |
| P7b | same | "**A line in force** is a numbered line of the list in force that is not a dropped one" |
| P7c | same | "A dropped line is not asked and holds nothing back." |
| P6b | same | "A new one is posted only when a line is added, dropped or changed." |
| P8b | same | "`None` lets step 3 go on. A list with a line goes out as the next round." |
| P8 | same | "**A story with no list gets one before anything else is written for it**, whatever its `# Interview closed` says" |
| P9a | same | "**A line's question** is the latest comment on the story opening `# Departure question <n>: <ref>` with the line's number" |
| P9b | same | "and only while that comment holds the line as it now reads" |
| P9c | same | "is superseded: its answer accepts nothing, and nothing is written on it" |
| P9d | same | "For each line in force that has no question" |
| P10a | same | the opening `# Departure question <n>: <ref>`; `"type": "clarification"`; "exactly two options" |
| P10b | same | the 1,000 characters: "says that the whole line is in the comment the escalation is tied to" and "The comment always holds the whole line." |
| P11a-b | same | each label byte for byte |
| P12 | same | "`Keep the story's wording` is one of the two every time a departure is asked" |
| P13e | same, "On the answers" | "to its line's question and no other" |
| P13a-d | same, "On the answers" | four rows in this order, one assertion per row: a note with other wording writes nothing and is asked again; `Keep the story's wording` writes nothing to the body; an accepted one with a `# Departure written` naming its `eN` is done; an accepted one with none is written |
| P14a-e | same, "Writing an accepted wording" | one assertion per condition: "as `<alias>/agent`, never as the planner"; "change nothing else"; "read it back"; "Write nothing to the body and post the comment only"; "**Neither fits**, because the clause is gone or occurs twice" with "so write nothing" |
| P14i | same | the already-written case, and its place: "**The approved wording stands in it, and the old clause is gone, or every place it stands lies inside the approved wording:**", after "take the first of these three that fits" and before "**The quoted clause occurs in it once:**" |
| P14f | same | the `# Departure written` comment holds "the `eN`, the question's `cN`, the `AC-n`, and the old clause and the new, both quoted" |
| P14g | same | the posting, its role and its opening: "Then post a comment on the story, as `<alias>/agent`, opening `# Departure written`" |
| P14h | same | after "write nothing": "Post a new list instead" with "with as much of its rule as makes it occur once"; and "A line that changed has no question, so it is asked again in the next round." |
| P15 | same | "**No word of an acceptance criterion changes any other way.**"; and the part prints no call with `<alias>/planner issue update` |
| P16a-c | same | "**A departure seen later**", one assertion each: "halts that story's writing"; "goes out as the next round"; "recheck every `TC-n` and task that serves it" |
| P31 | same | "**On a re-plan, a changed `AC-n` is walked again.**" with "before the design doc is changed" |
| P32a-e | same, the sentence opening "**A departure is settled**" | one assertion per condition: "its line in force has its question"; "that question's escalation is answered"; "the note gives no other wording than the one shown"; "either the label is `Keep the story's wording`"; "`Change it to the wording shown` and a `# Departure written` comment names its `eN`" |
| P33 | same | "**A line in force with no question is never left for a later plan.**" with "Whatever the story's `# Interview closed` says" and "it goes out as the next round" |
| P17 | PI step 0, item 2 | "The one write this skill makes as `<alias>/agent` without being asked is an accepted departure's wording" |
| P18 | PI "Where it stands" | "A comment on it opening `# Departure question <n>: <ref>` is one of them too" |
| P19 | PI "What is asked" | "**A departure is asked here, and is not a gap.**" with "does not go back to `shape` for it" |
| P20a-d | PI "The first round", "The next round" | "**The story's `# Departures` list is posted first**, unless one is in force"; "A departure is an open decision" with "until it is settled"; "An answered departure is acted on before anything else of the round is read"; "A line in force with no question goes out in this round." |
| P21 | PI "Delegate" | "Nor is a story delegated with no `# Departures` comment on it: post its list first", before the sentence "Delegate to the **sdlc-divergence-reviewer**" |
| P22 | same | "Nor is one delegated with a line in force that is not settled" with "the story is delegated after it is settled", before the sentence "Delegate to the **sdlc-divergence-reviewer**" |
| P23a-b | same | the list item "Per story, the `cN` of its `# Departures` comment in force."; the fallback paste names "each story's `# Departures` comment in force" and "the story's `thread` entries of kind `step`" |
| P30a | PI step 8, its head | "**No story moves with a departure not settled.**", before "**A type without a plan gate**" |
| P30b | same paragraph | "read the plan once more for a departure" with "on the list in force or not"; and "A story with no `# Departures` comment gets its list now." |
| P30c | same paragraph | "A line in force that is not settled goes out at once as the next round, and the story moves after it is settled." |
| P23d | PI "Never your summary." | "The `# Departures` list is the one text of yours the reviewer is given" with "says nothing of which task covers what" |
| P24 | PI "Post the full report" | "S's comment also holds the rows that name S in `## Departures read`." |
| P25 | same | "**A departure is never a wording fix.**" with "never listed in a `# BLOCKERs fixed` reply" and "the next plan asks it" |
| P26 | same | "returns no other story" |
| P27 | PI "Done when" | "Every planned story has a `# Departures` comment, posted before its design doc" |
| P28a-d | PROCESS | the `plan` row names `# Departures`; the owner row holds "as `<alias>/agent`, on a yes to the wording a departure's question showed"; gate item 1 holds "the `cN` of the `# Departures` comment" and "never fixed as wording", and still holds "re-review" and "previous report"; the Records row `departures` names the three openings |
| P29h | PI step 3, the guard | the sentence "Nor before the story's departures are settled ("The departures")." after "beyond what the interview needed." |
| P29a | PI step 3, the guard | the sentence "A story with no `# Departures` comment gets its list first." The two older guard sentences are still there byte for byte |
| P29b | same | the sentence "A line in force with no question goes out as the next round, whatever the story's `# Interview closed` says." |
| P29c | same | the sentence "An accepted wording with no `# Departure written` is written first." |
| P29e | same | the sentence "A line in force whose question is not answered goes back to "The developer interview"." |
| P29f | same | the sentence "An answer whose note gives other wording is acted on first, as "On the answers" says." |
| P29g | same | the guard has no sentence holding "A line of the list in force with no answered question" (the first design's wording, which counted a dropped line) |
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

**Run, not only read.** On 2026-12-25 the texts of sections 1 to 4 (the reviewer's template aside) were put into a
scratch copy of the plugin at 0.3.2 (`node scripts/scratch-copy.mjs`), and `node --test "plugin/test/*.test.mjs"`
was run there. Before the two entries above were added, one test failed that passes on the unedited copy:
`skills-wait.test.mjs`, "every raise in a skill that waits", on "raise that". With the two entries, the only
failures were the four the shared contract names as older than this release. LWY-265's texts were not in that copy,
so `report-per-story.test.mjs` and `compound-rules.test.mjs` were not part of the run.

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| The reviewer still raises a departure as a QUESTION, so it reaches the product owner late | LWY-418.1 | V12, V18 | R1 |
| The reviewer takes the planner's list as proof of coverage | LWY-418.1 | V9 | R1 |
| The reviewer reads the planner's other comments as its account of the plan | LWY-418.1 | V6a-d, V7 | R1 |
| A clause is reworded with no yes behind it and passes the gate | LWY-418.1 | V15a, V15h, V15b, V15c. Stated limit: the reviewer can compare only where a `# Departure written` comment exists. A clause reworded with no such comment leaves it nothing to compare, and the one guard there is the planning skill's own rule, P15 (LWY-418.2) | R1 |
| An older `# Departure written`, its clause since changed again by an accepted departure (one that quotes the same text, a part of it or a longer stretch) or by shaping, returns the story at every review | LWY-418.1 | V15c (only one in force is held to the body), V15d, V15e, V15f, V15g | R1 |
| The reviewer cannot tell what a `# Departure written` comment holds, or reads the line form loosely | LWY-418.1 | V6e, V3a | R1 |
| The reviewer is given an old list, not the one in force | LWY-418.1 | V14c | R1 |
| A re-review skips the departures on an unchanged story | LWY-418.1 | V22, V23 | R1 |
| The reviewer cannot read a list because its form is only in the planning skill | LWY-418.1 | V3a, V3b, V4, V5, V6e, V8a-b | R1 |
| A real session lists nothing and writes `None` to get past | LWY-418.1 | V12 (a departure is a BLOCKER "on the planner's list or not"), V10. Stated limit: the pin proves the reviewer is told to look, not that a session looked | R1 |
| A size word lands in the BLOCKER row | LWY-418.1 | `task-size.test.mjs` green, unedited | R1 |
| The planner rewords a criterion as the planner | LWY-418.2 | P14a, P15, P17 | R1 |
| A design doc is written while a departure is unanswered, or accepted and unwritten | LWY-418.2 | P29a, P29b, P29c, P29e, P29f; P32a-e | R1 |
| A dropped line is asked, or holds step 3 for good | LWY-418.2 | P7b, P7c, P9d, P29g | R1 |
| An answer that was superseded (a note gave other wording, or the clause was gone or stood twice) is counted as accepted, and step 3 waits on a `# Departure written` that never comes | LWY-418.2 | P9b, P9c, P13e | R1 |
| A clause that stands twice is "asked again" with the same line, which reads as already asked | LWY-418.2 | P14h | R1 |
| A line with no question is never asked once `# Interview closed` exists | LWY-418.2 | P29b, P33, P20d | R1 |
| A departure first seen when the plan goes to review is left for a later plan, against AC-2 (e3) | LWY-418.2 | P30a-c, P22 | R1 |
| A departure seen late does not halt the story's writing | LWY-418.2 | P16a | R1 |
| `# Departure written` is posted as the planner, or under another opening | LWY-418.2 | P14g | R1 |
| A clause and its wording over 1,000 characters make the raise fail, or are cut with nothing saying where the whole line is | LWY-418.2 | P10b | R1 |
| A re-plan after shaping changed an `AC-n` designs on the old list | LWY-418.2 | P31 | R1 |
| A session that ended between the body write and `# Departure written` writes the clause twice or never records it, the case where the approved wording holds the old clause included | LWY-418.2 | P14d, P14i (the already-written case is read before "occurs in it once") | R1 |
| The body changed between the question and the answer, and the write lands on the wrong text | LWY-418.2 | P14e | R1 |
| A new list asks every earlier line again, or a changed line is never asked again | LWY-418.2 | P7a (a kept line keeps its text), P9a, P9b | R1 |
| A departure question is raised with no wait registered, so a session ends its turn on it | LWY-418.2 | `skills-wait.test.mjs` with the new `inRound` entry; removing the entry fails "every raise in a skill that waits" | R1 |
| A departure BLOCKER is "fixed" by the wording loop without a person | LWY-418.2 | P25; `blocker-loop.test.mjs` green, unedited | R1 |
| One story's departure returns another story | LWY-418.2 | P26; V13 (LWY-418.1) | R1 |
| A story's `## Departures read` rows are dropped when the report is divided | LWY-418.2 | P24; `report-per-story.test.mjs` green, unedited | R1 |
| The resume table grows a row and the interview's order shifts | LWY-418.2 | `developer-interview.test.mjs` green, unedited (`git diff --stat` shows no change to it) | R1 |
| A story whose interview closed before this release is designed, or sent to the reviewer, with no list | LWY-418.2 | P8, P29a, P30b, P21 | R1 |
| A repo on another agent keeps an old reviewer file that does not know the `# Departures` input | the release chore, LWY-439 ("Release leeway-sdlc 0.3.3: version files, release notes, regenerated targets"), which names this hazard under "Serves" | LWY-439's negative case "The LWY-418 hazard": the notes' upgrade paragraph names `# Departures` with `sync-repo`, and a section that names the three modes and not `# Departures` is refused | R1 |

## Compound rules

| Rule | Where in the code | Condition | The check in which only it fails | Task |
|---|---|---|---|---|
| A line of the list is asked | PI, "The departures" (built here) | it is a line in force, not a dropped one | P7b, P7c | LWY-418.2 |
| | | no comment of its number is the latest one | P9a | LWY-418.2 |
| | | or the latest one does not hold the line as it now reads | P9b | LWY-418.2 |
| An accepted wording is written | PI, "The departures" (built here) | the answer is on the line's question, not on a superseded one | P9c, P13e | LWY-418.2 |
| | | the answer's label is `Change it to the wording shown` | P13b: `Keep the story's wording` writes nothing to the body | LWY-418.2 |
| | | the note gives no other wording | P13a: a note with other wording writes nothing and is asked again | LWY-418.2 |
| | | no `# Departure written` names its `eN` | P13c: with one, "it is done" | LWY-418.2 |
| | | the approved wording does not already stand in the body with the old clause nowhere outside it | P14i, P14d: where it does, the comment only | LWY-418.2 |
| | | the quoted clause occurs once in the body | P14e (gone, or twice: nothing written) and P14h (then a new list, and the line is asked again) | LWY-418.2 |
| A departure is settled | PI, "The departures" (built here) | its line in force has its question | P32a | LWY-418.2 |
| | | the question's escalation is answered | P32b | LWY-418.2 |
| | | the note gives no other wording | P32c | LWY-418.2 |
| | | the label is `Keep the story's wording` | P32d | LWY-418.2 |
| | | or it is `Change it to the wording shown` and a `# Departure written` names its `eN` | P32e | LWY-418.2 |
| Step 3 may start for a story | PI 330-333, and the sentences built here | a `# Departures` comment is on it | P29a | LWY-418.2 |
| | | every line in force has its question (a dropped line counts for nothing: P29g, P7c) | P29b | LWY-418.2 |
| | | each such question is answered | P29e | LWY-418.2 |
| | | no answer's note gives other wording that is not yet acted on | P29f | LWY-418.2 |
| | | every accepted wording has its `# Departure written` | P29c | LWY-418.2 |
| | | the conditions the guard has today (no open escalation, no question comment after `# Interview closed`, a `# Interview closed`) | `developer-interview.test.mjs` "AC-6", unedited | none: unchanged |
| A story may move to the plan gate or to `ready` (e3) | PI step 8, its head (built here) | it has a `# Departures` comment | P30b | LWY-418.2 |
| | | every line in force is settled | P30c | LWY-418.2 |
| A story may be delegated | PI, "Delegate" (LWY-265's paragraph, and the two sentences built here) | it has a `# Departures` comment | P21 | LWY-418.2 |
| | | every line in force is settled (e3) | P22 | LWY-418.2 |
| | | LWY-265's three conditions | `compound-rules.test.mjs` C2a to C2c, unedited | none: unchanged |
| A story's departures pass the gate | DR step 3 and step 6 (built here) | no clause is delivered otherwise than worded | V12 | LWY-418.1 |
| | | a `cN` was given for its list | V14a | LWY-418.1 |
| | | a `# Departures` comment is at that `cN` | V14b | LWY-418.1 |
| | | that comment is the latest one | V14c | LWY-418.1 |
| | | every `# Departure written` names an escalation answered `Change it to the wording shown` | V15a | LWY-418.1 |
| | | that answer's note gives no other wording than the one shown | V15h | LWY-418.1 |
| | | its new wording is the wording the question showed | V15b | LWY-418.1 |
| | | where it is in force, its new wording is in the body | V15c | LWY-418.1 |
| A `# Departure written` comment is in force | DR step 6 (built here) | no later `# Departure written` has an old clause that overlaps its new clause: the same text, a part of it, or a longer stretch that holds it or a part of it | V15e | LWY-418.1 |
| | | no `step` entry into `shape` in the story's `thread` is later than it | V15f | LWY-418.1 |
| | | one not in force is still held to V15a and V15b, and not to the body | V15g | LWY-418.1 |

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
| PI, "The departures" | the `# Departures` list in force and its lines in force; each line's question; `escalations[].answer` (label and note); `# Departure written`; the body | built here | AC-1, AC-2, TC-2 | P1 to P16, P31 to P33 |
| PI, "Where it stands" and its six rows | a story's question comments, now a departure's too | one sentence | TC-3 | P18; `developer-interview.test.mjs` unedited |
| PI, "Wait, then read", "The next round", "Close it" | the round's escalations | the next round gains a paragraph | AC-2 | P20c, P20d; `developer-interview.test.mjs` unedited |
| PI step 3, the guard | the list, its lines in force, each line's question and its answer, `# Departure written` | six sentences | AC-2, second rule | P29a, P29b, P29c, P29e, P29f, P29g |
| PI step 1 and step 3, on a re-plan | an `AC-n` that changed since planning | "On a re-plan, a changed `AC-n` is walked again"; "A departure seen later": a written wording is such a change | AC-1, AC-2 | P31, P16a-c |
| PI step 8, its head (e3) | the list, its lines in force and whether each is settled | one paragraph, before the move | AC-2, first and second rule; TC-3 | P30a-c |
| PI step 8, "Delegate" | the list's `cN`; whether each line in force is settled | two sentences, a list item, the fallback paste | AC-2, AC-3, TC-1, TC-3 | P21, P22, P23a-b |
| PI step 0, the start table's plan-gate row (PI 63) | a story at the plan gate | no edit: a story whose departure question was raised after the move, and whose session ended, waits on the gate as the row says, and is resumed at the plan step | AC-2 | `plan-ends-at-planned.test.mjs`, unedited (it pins the row) |
| PI step 8, "Post the full report" (LWY-265's division by story) | the report's rows by their `Story` column | one sentence for `## Departures read` | AC-3 | P24; `report-per-story.test.mjs` unedited |
| PI step 8, the wording loop (PI 680-683) | the report's BLOCKERs | no edit; a paragraph after it | TC-4 | P25; `blocker-loop.test.mjs` unedited |
| PI step 0, the count of coverage reports (PI 67-81) and the start-table rows (PI 61-63) | comments opening `# Plan coverage:`, the latest report's verdict | no edit: a departure BLOCKER makes the story's report a RETURN, counted as any RETURN is | AC-3, second rule | V12; `plan-ends-at-planned.test.mjs` and `blocker-loop.test.mjs` unedited |
| DR, "What you receive", step 3, step 6, "Re-review" | the list by its `cN`, `# Departure written`, the escalations those name, the question comment, the body, and the `step` entries of the story's `thread` | built here | AC-3, TC-1, TC-4 | V1 to V23 |
| Leeway's `issue get`, `thread` | entries of kind `step` with `data.from` and `data.to` | none: read on LWY-418's own record on 2026-12-25, which has `{"from":"shaped","to":"plan"}` and `{"from":"plan","to":"gate"}`. PI's "Choose the mode" already reads "a thread `step` into `shape`" | TC-4 | V15f |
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
- `plugin/test/self-check.test.mjs`: unaffected, because "Trace it yourself first" is not edited and "**Never your
  summary.**" stays, with one sentence after its last. LWY-418.2 runs it.
- `plugin/test/plan-ends-at-planned.test.mjs` and `plan-moves-on-its-own.test.mjs`: unaffected, because the new
  paragraph at the head of step 8 prints no call and edits no sentence there. LWY-418.2 runs them.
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
  1,000-character `context` and argument and 60-character labels (the two labels are 24 and 30 characters). A
  clause and its proposed wording that do not fit a field hold the words that change there, and the field says the
  whole line is in the question comment, which always holds it and which the reviewer reads (section 1, P10b).
  Owner: LWY-418.2.
- A story planned before this release: at the plan step it gets its list at step 3's guard, or, where a returned
  story goes from step 0 to step 8, at the head of step 8 before the move; at the plan gate, before its next
  delegation. A line on such a list is asked at once (e3). One already at `ready` is not planned again and gets
  none. Owner: LWY-418.2 (P8, P29a, P30b, P30c, P21, P22).
- A `# Departure written` comment from before a later change of its clause (LWY-418's own c6 is the first such
  comment, and it is in force): held to the body only while in force. Owner: LWY-418.1 (V15c to V15g).
- A repo on another agent, before `sync-repo`: its wired reviewer file does not know the input. Owner: the release
  chore, LWY-439 (the hazard table's last row).
- No migration. Nothing was timed.

### Completeness

- No screen, so no phone frame.
- No migration, so no rollout order.
- `run` keeps the plan branch current, merging the integration branch into it before the run starts, and reads
  "blocked by" as merged into the plan branch, not as a person's step.
