# LWY-421: planning a large project starts with a thin slice

The design doc for LWY-421 of the project "leeway-sdlc 0.3.3" (plan branch `feat/p_afd11b27-leeway-sdlc-0-3-3`, in
`leeway-run/leeway-sdlc`). With more than one story to plan, the planner finds which stories the others build on,
plans and reviews those first, plans everything else in the same pass, and delegates reviews that are due together
in one turn. No screen.

Every name another story shares is in `docs/archive/afd11b27-shared-contract.md` ("the shared contract"), and is
used here as written there: the comment opening `# Planning order`, the openings `# Design review: …` and
`# Shared contract review: …` this story reads, the shared contract file's `## Names` table, "The order in the plan
step" and the build order (this story follows LWY-422 and is the last before the release chore).

Abbreviations, as in the shared contract: **PI** `plugin/skills/plan-implementation/SKILL.md`, **DR**
`plugin/agents/sdlc-divergence-reviewer.md`, **RUN** `plugin/skills/run/SKILL.md`, **PROCESS** `plugin/PROCESS.md`.

**Line numbers are of the plugin at 0.3.2 (`35a1b16`), which the plan branch still holds for every file under
`plugin/`.** Six stories edit PI before this one, so each task finds its place by the heading or sentence quoted
here, not by the number.

## What exists today

- **Nothing orders the stories of a plan.** PI has no sentence on which story is planned first, and the word
  "parallel" does not occur in it. The only rule for several stories is step 1's (`:174`): "**Several stories:**
  the ones that pass go on; the held ones wait."
- **The interview is already one round for all stories.** PI `:194`: "Several stories share one round." `:263`:
  "Every open decision that depends on no other answer goes out together". Both are pinned
  (`plugin/test/developer-interview.test.mjs:46` and `:51`). While the round is open the planner waits, "polling
  nothing and doing no other work of this plan" (`:285`, pinned in the same file).
- **Step 3 is per story.** `:335-336`: one design doc per story, `<dir>/<story ref lower>-<slug>.md`. The skill
  does not say whether one story's design doc waits for another's.
- **One planner writes everything.** `:13`: "You are the single writer to Leeway". The plugin has no drafting
  role (LWY-421 e2 keeps it that way).
- **Reviews are delegations, and nothing says two may run together.** `plugin/HARNESS.md:21-25`, "Delegating to a
  named agent": "Every delegation starts a **fresh** agent. Its final message comes back to you as the tool
  result." The other agents' harness text is built by `scripts/targets.mjs:245` and says the same, no more. Five
  of the six other harnesses say `governed-marker: required` (`scripts/targets.mjs:256-260`; OpenCode says `not
  used`), and while a marker is live every shell call is judged as the subagent's, so the planner cannot write to
  Leeway until it is off.
- **A harness claim is written only after a probe.** `plugin/HARNESS.md`, "Handing over to a skill", rests on
  `docs/targets/claude.md`, "Handing over to a skill": a headless `claude -p` session with stand-in skills and a
  fake `leeway` on the `PATH`, so nothing was written to Leeway. `plugin/test/hand-over.test.mjs` holds the two
  files to each other.
- **The Plan record is where a plan's own comments go.** PI `:451-477`; a question that binds several stories
  already goes there (`:197`), and it can be made early: "With neither and such a question to raise, run step 5.1
  and step 5.2 now" (`:199-200`).
- **`run` orders the build by blocking relations** (RUN `:1105`), set task by task in PI step 5.6 (`:519-520`).
  That is out of this story's scope and is not touched.
- **After the six stories before this one**, PI also has, by the shared contract: the `# Departures` comment and
  the departure questions in the interview's round (LWY-418), the section `## The shared contract` with its review
  in mode `contract` (LWY-416), the design review in mode `design` with "no task before a pass" and a sentence in
  step 0, item 4, on where a story's design review stands (LWY-420), the seam review (LWY-417), QUESTIONs decided
  at the gate (LWY-422), and the `## Compound rules` precondition of the plan gate's delegation (LWY-265). LWY-416
  is built before this story and its text does not read `# Planning order` (the shared contract, "Comment
  openings").

## The design

### 1. A new section of PI: "Planning order"

A `##` section of its own, after "The developer interview" (it ends with "### Close it") and before the section
`## The shared contract` that LWY-416 added, which is before "## 3. Write the design doc, then the technical
criteria". That is the place "The order in the plan step" of the shared contract gives it: item 2, first half. The
text, word for word:

```
## Planning order

**With more than one story to plan, the ones the others build on are planned and reviewed first, and everything
else together.** This section runs once every story of the session has passed step 1 or is held there. It also
waits until every story that passed has its `# Interview closed`. Nothing of step 3 is written for any story
before it. **A plan of one story has no planning order**: it is planned as before, and nothing below applies to it.

**The order is never asked.** No escalation and no question in the session asks whether to plan a story first, or
in which order. You find the order, post it and say it.

### Find what each story builds on

For each story, from its body, its interview's answers and the code step 2 read, list what it **defines**:
something that does not exist yet and that it brings, such as a field, a table, an op, a file or a section of one,
a setting, a name another story would use. Then list what it **reads or changes**. Story B **waits on** story A
only when all four hold:

- A defines a thing, and B reads or changes that thing. Two stories that both change a thing that already exists
  do not wait on each other for it;
- the thing can be named in one line. A dependency that cannot be named holds nothing back;
- B does not also define a thing that A reads or changes. Two stories that define things for each other are
  planned together, and the names they share go in the shared contract;
- A is a story this session plans and has not passed its design review. A story already past it, or a story of
  another plan, holds nothing back.

**Size holds no story back**, and neither does a guess that one story is harder than another. With no dependency
that can be named, every story is planned together: one story at a time is never the default.

Once the plan's shared contract is written ("The shared contract"), its `## Names` table must say the same: for a
name, a story under *Read by* waits on the story under *Written by*, by the four conditions above. Where the table
and the order disagree, one of them is wrong: correct it before any design doc is written.

### Post it, and say it

Post one comment on the Plan record, as `<alias>/planner`, with a body opening `# Planning order`:

- a first line naming the stories that wait on nothing: they start now, together;
- one line per wait, `<B> waits on <A>: <the thing A defines that B reads or changes>`;
- one line naming the stories held at step 1, or saying there are none;
- where no story waits, the one line *"No story waits on another: all are planned together."*

The Plan record is found as "The developer interview" says; with none yet, run step 5.1 and step 5.2 now. Say
the same lines in the session. **The latest `# Planning order` comment is in force.** Post a new one, never an
edit, in two cases only: the set of stories changed (one was added, or one came back from shaping); or the shared
contract's `## Names` table now names a different writer or reader.

**The shared contract comes before any story.** Where the plan has one ("The shared contract"), it is written and
reviewed after this comment is posted, and no story starts step 3 before it has passed.

**It is not the build order.** It adds no blocking relation between stories or between tasks, and `run` reads
none of it. The order in which stories are built is step 5.6's, as before.

### Who may start

A story **may start** step 3 when both hold:

- every story it waits on, by the latest `# Planning order` comment, has passed its design review: its design has
  passed, as step 3, "The design review", reads it from that story's comments opening `# Design review:` ("Where
  it stands, from Leeway alone", there). A story
  whose type writes no design doc gets no design review: it has passed when its technical criteria are in its
  body. A story that waits on nothing meets this at once;
- where the plan has a shared contract, that contract has passed its review, as "The shared contract" reads the
  review in force from the Plan record's comments opening `# Shared contract review:`.

Then:

- **Every story that may start is worked on in the same pass.** Write the design doc and the technical criteria
  of each, one after another, and wait for no review of one before writing the next. Their interview questions
  went out in one round ("The developer interview"), and their design reviews are delegated together ("Reviews due
  together run together").
- **When a story passes its design review, the stories whose waits are now all released start together in the
  next pass.** The next pass begins once the reviews of the current pass have all come back. Say which started,
  and on whose pass.
- A story whose design review came back RETURN, or whose design has stopped, keeps the stories that wait on it
  waiting, and only those. Say which story waits on which each time you report where the plan is.
- A story that has passed its design review goes on to its tasks and its plan gate. It does not wait for the
  stories that wait on it.
- **The order holds a story only before it starts step 3.** A story that already has a design doc or technical
  criteria is not held again, whatever happens later to the story it waited on: a RETURN at its plan gate, a
  re-plan.

### On resume

From Leeway alone, after the interview's "Where it stands". With more than one story and no `# Planning order` comment on the Plan
record, a session ended before it was posted: find the order and post it now, before anything more of step 3.
With one, read the latest and each story's `# Design review:` comments, work out again who may start, and say it:
nothing is carried from the earlier session. A story the latest comment does not name was added since: post a
new one.
```

It holds no active "raise" (`skills-wait.test.mjs`), no `--step` or `--status`, no sentence with both "cannot" or
"may not" and "move" (`moves-when-asked.test.mjs`), and adds no row to the interview's resume table, which stays
at six (`developer-interview.test.mjs`).

**Step 0, item 4** (`PI:66`), one sentence after the one LWY-420 added there ("… a story with criteria and a design
that has not passed gets no task yet."):

```
With more than one story to plan, read where the planning order stands as well ("Planning order", "On resume").
```

It is how a resumed session reaches the section from step 0. The start table and the interview's table are not
edited: the order belongs to the plan, not to one story, so it has no row in either.

**The story's two clauses that changed today** (LWY-421 e3, written into the body by c7) are what this section
delivers: stories with no named dependency are planned "in the same pass", with "their questions and their reviews"
going out together; and the stories that waited start "together in the next pass" when the story they waited on
"passes its design review".

**The second open question for dev, settled by that clause: a returned first-slice story holds its dependents
until its design review passes, not until its plan gate.** What a dependent reads is what the first story
defines, and the design doc and the technical criteria fix that; the tasks add nothing to it.

**The first open question for dev, settled: "builds on" is read from the stories and the code first, and from the
shared contract's `## Names` table once it is written.** The order is posted before the shared contract exists
(the shared contract, "The order in the plan step", item 2), so it cannot be read from the table alone; the two
must agree, and a new comment is posted when the table changes who writes or reads a name.

**"Done when" (PI `:754-771`)** gains one sentence, after "Every planned story, a new one too, has a `# Interview
closed`, posted before its design doc, and no escalation of its interview open.": "A plan of more than one story
has a `# Planning order` comment on its Plan record, posted before the first design doc, and no story's design doc
was written while a story it waits on had not passed its design review."

### 2. Reviews that are due together are delegated together

**PI**, one more subsection of "Planning order", after "Who may start" and before "On resume":

```
### Reviews due together run together

**When more than one delegation to the divergence reviewer is due at the same time, make them in one turn**,
each as its own fresh agent, whatever their modes: the design reviews of the stories of one pass, a plan gate
beside them. This holds where `HARNESS.md`, "Delegating to a named agent", says that delegations made together run
side by side. Gate each reply and post each report as its own section says, one story after another: you are still
the single writer to Leeway. Where `HARNESS.md` does not say so, or says `governed-marker: required`, delegate one
after another, in the planning order. Delegating together changes nothing else of a delegation: each still passes
what its own section lists and meets that section's preconditions. The interview already works this way: several
stories share one round, and every question that depends on no other answer goes out together.
```

**`plugin/HARNESS.md`, "Delegating to a named agent"** (`:21-25`), one sentence after "Its final message comes back
to you as the tool result.":

```
Delegations made in one message run side by side, and each comes back as its own tool result.
```

It is a claim about what Claude Code does, so it is measured before it is written: the task records the probe in
`docs/targets/claude.md`, in the form that file uses for "Handing over to a skill" (what was run, what came back,
what was not shown). The implementer can run it, as LWY-222.1 ran that one: a headless session with stand-in
agents and a fake `leeway`, so nothing is written to Leeway. If the probe does not show it, or cannot be run where
the task is built, the sentence is not written, PI's fallback applies in Claude Code too, and the brief says so.

**The other agents' harness text is not changed** (`scripts/targets.mjs`, the `delegate` strings and line 245).
None of them says delegations run side by side, so PI's fallback applies there: one after another. Five of the
six also say `governed-marker: required`, where running two at once would keep the planner from writing to Leeway
until both are off. No probe has shown parallel delegation in any of them.

### 3. PROCESS

- "The process, read at runtime", the `plan` row (`:129`), one sentence at its end, after the one LWY-420 added:
  "With more than one story it first posts the planning order on the Plan record, and plans the stories the others
  build on before the rest (`plan-implementation`, "Planning order")."
- "Records" (`:479-491`), one new row after the plan-gate row and the rows the earlier stories added below it:
  `| planning order | a comment on the Plan record by \`<alias>/planner\` opening \`# Planning order\`: which
  story waits on which, and the thing it waits for; the latest is in force |`.

### 4. What the earlier stories' rules mean here

This story adds one comment of the planner's and no review. It changes when reviews are delegated, not what a
delegation holds. For each rule an earlier story of the release adds:

- **LWY-265, "Gate the reply"** (every finding names a story; a verdict row per story): applies to each coverage
  report as before, and to no review in mode `contract`, `design` or `seams` (the shared contract, "The reviewer's
  modes"). Each reply of a turn is gated on its own, "as its own section says" (pin T4).
- **LWY-265, the `## Compound rules` precondition of delegation**: holds for each plan-gate delegation made in a
  turn, and not for a `design` delegation, exactly as those sections say. Delegating together changes neither (pin
  T5).
- **LWY-418, a missing `# Departures` is a BLOCKER**: `# Departures` is posted on a story in the interview's round.
  The order is found only after every story's `# Interview closed` (pin S3), so every story has its list before
  the order is posted. The `# Planning order` comment is on the Plan record and needs no `# Departures`.
- **LWY-416, the shared contract**: written and reviewed after the order is posted and before any story starts
  step 3 (pins S14, S16). Its section is read, not edited. "The review in force" and its fingerprint are
  LWY-416's (the shared contract, "Fixed forms"); this section points to them and does not restate them.
- **LWY-420, the design review**: "the design has passed" is read through its table, PASS WITH DECISIONS with its
  QUESTIONs applied included (and, after LWY-422, decided). A design that has stopped keeps its dependents waiting
  until a person asks to plan it again (pin S19).
- **LWY-417, the seam review**: it is one more delegation that may be due beside a plan gate; "whatever their
  modes" covers it. It is the check on a first-slice story that changed after its dependents started.
- **What a reviewer reads.** No mode of DR is given the `# Planning order` comment, and no mode's reading list
  names it: it is the planner's account of the plan. DR is not edited (pin S27).

### What does not change

- PI `:285`, "polling nothing and doing no other work of this plan": the order is found after the round's
  answers, so the sentence stays and its pin is not edited.
- The interview, its six-row resume table, step 1 and the round trip through shaping.
- Step 5.6 (blocking relations) and everything `run` reads: the planning order is not the build order (the
  story's Out of scope).
- DR: no edit. The modes and their inputs are the other stories'.
- PI's frontmatter description (1,021 of 1,024 characters): not edited.

## Decisions it rests on

- LWY-421 e1: the planner orders without asking; parallel is the default and a sequence needs a clear
  dependency. It is why the section opens with "never asked" and why a dependency must be named in one line.
- LWY-421 e2: one planner drafts; questions and reviews run in parallel. It is why design 1 says "one after
  another" for the writing and design 2 is about delegations only. A drafting role is a later story.
- LWY-421 e3 (written into the body by c7, `# Departure written`): "in the same pass" and "together in the next
  pass", on the design review's pass. It is what "Who may start" says.
- LWY-420 e1: the design review's verdict decides inside the plan step. It is what "Who may start" reads, through
  the table LWY-420 puts in step 3, under the heading `### The design review` and its paragraph "Where it stands,
  from Leeway alone" (the shared contract, "The reviewer's modes"): "the design has passed".
- LWY-424 e1: LWY-265 is in this release, so a review's verdict is read per story.
- LWY-421 c2: "a dependency the planner can name" is the test for clear; the session says which story waits on
  which.

## Tradeoffs

- **The order waits for the interview's answers.** A story with no question of its own still waits for the
  round, as today. Ordering before the answers would mean ordering on choices nobody has made yet, and would trip
  the pinned sentence at `:285`. The cost is that an independent story does not start while another's question
  is open.
- **"In the same pass" is one planner, not several writers** (LWY-421 e2 and e3). The design docs of a pass are
  written one after another. What runs side by side is the reviews.
- **A dependent starts in the next pass, not the instant its story passes** (LWY-421 e3). Delegations made in one
  turn come back together, so the planner learns of every pass of that turn at once.
- **Design review, not plan gate, releases a dependent** (LWY-421 e3). A first-slice story can still be returned
  at its plan gate after its dependents started. Their design docs were written against a design that passed its
  own review, the order does not hold them again, and the seam review (LWY-417) is the check on what changed
  after.
- **Other agents review one after another.** The plan is still ordered and still not one story at a time; only
  the reviews are slower there. Saying more would be a claim nobody has measured.
- **Two stories that define things for each other are planned together.** Any other rule would deadlock them or
  pick one by guess. The shared contract carries the names both need.
- **A comment on the Plan record, not a field.** It is read by people and by a resumed session, it is small, and
  the latest one wins, as `# Technical criteria` comments do.
- **A text pin proves what the skill says, not what a session does.** No task can plan a real project: an
  implementer never writes to Leeway. The first real plan of three or more stories is a person's check after the
  release ("Sequence").

## Sequence

By the shared contract, "Build order of this release": LWY-422, then this story, then the release chore.

1. LWY-421.1: the section "Planning order" but for its delegation subsection, step 0's sentence, "Done when",
   PROCESS. Blocked by the last task of LWY-422 (`'LAST:LWY-422'`), because both edit PI and PROCESS.
2. LWY-421.2: the probe, the harness sentence, "Reviews due together run together". Blocked by LWY-421.1.

The release chore is blocked by LWY-421.2.

**A person's follow-up after the release, owed by no task:** on the first real plan of three or more stories,
check that the Plan record has a `# Planning order` comment and that a story named as waiting had no design doc
before the design review of the story it waited on passed.

## The pins

All are in the new `plugin/test/planning-order.test.mjs`. Each is a fixed phrase or a pattern on one section,
matched on one line, read from the repo's files only. `S` pins are LWY-421.1's, `T` pins are LWY-421.2's.

| Pin | File, section | It pins |
|---|---|---|
| S1 | PI | a section `## Planning order` after "### Close it" and before `## The shared contract`, which is before `## 3. Write the design doc` |
| S2 | PI "Planning order", opening | "This section runs once every story of the session has passed step 1 or is held there." |
| S3 | same | "It also waits until every story that passed has its `# Interview closed`." with "Nothing of step 3 is written for any story before it." |
| S4 | same | "**A plan of one story has no planning order**" with "it is planned as before" |
| S5 | same | "**The order is never asked.** No escalation and no question in the session asks whether to plan a story first, or in which order."; the section matches none of the wordings of `RAISE_AT` in `skills-wait.test.mjs` (the regex copied into this test, with a comment naming its source) |
| S6 | "Find what each story builds on" | "Story B **waits on** story A only when all four hold"; the list under it has exactly four bullets |
| S7a | same, bullet 1 | "A defines a thing, and B reads or changes that thing" with "Two stories that both change a thing that already exists do not wait on each other for it" |
| S7b | same, bullet 2 | "A dependency that cannot be named holds nothing back" |
| S7c | same, bullet 3 | "Two stories that define things for each other are planned together" |
| S7d | same, bullet 4 | "A story already past it, or a story of another plan, holds nothing back" |
| S8 | same | "**Size holds no story back**" |
| S9 | same | "one story at a time is never the default" |
| S10 | same | "Where the table and the order disagree, one of them is wrong: correct it before any design doc is written." with *Read by* and *Written by* |
| S11 | "Post it, and say it" | the opening `# Planning order`, posted "on the Plan record, as `<alias>/planner`" |
| S12 | same | the line form `<B> waits on <A>: <the thing A defines that B reads or changes>`; "a first line naming the stories that wait on nothing"; "one line naming the stories held at step 1"; "No story waits on another: all are planned together." |
| S13 | same | "Say the same lines in the session." |
| S14 | same | "**The shared contract comes before any story.**" with "no story starts step 3 before it has passed" |
| S15a | same | "**The latest `# Planning order` comment is in force.** Post a new one, never an edit" with "the set of stories changed" |
| S15b | same | "the shared contract's `## Names` table now names a different writer or reader" |
| S16 | "Who may start" | the second condition: "that contract has passed its review" with `# Shared contract review:` |
| S17 | same | the first condition: "every story it waits on, by the latest `# Planning order` comment, has passed its design review" with "The design review" and `# Design review:` |
| S18 | same | "A story whose type writes no design doc gets no design review: it has passed when its technical criteria are in its body." |
| S19 | same | "or whose design has stopped, keeps the stories that wait on it waiting, and only those" |
| S20 | same | "**Every story that may start is worked on in the same pass.**" with "wait for no review of one before writing the next" and "Their interview questions went out in one round" |
| S21 | same | "the stories whose waits are now all released start together in the next pass" with "The next pass begins once the reviews of the current pass have all come back." |
| S22 | same | "It does not wait for the stories that wait on it." |
| S23 | same | "**The order holds a story only before it starts step 3.**" with "a RETURN at its plan gate, a re-plan" |
| S24 | "Post it, and say it" | "**It is not the build order.** It adds no blocking relation between stories or between tasks, and `run` reads none of it."; the section holds no `dependency add`, no `--step` and no `--status` |
| S25a | "On resume" | "no `# Planning order` comment on the Plan record, a session ended before it was posted: find the order and post it now" |
| S25b | same | "With one, read the latest and each story's `# Design review:` comments" with "nothing is carried from the earlier session" |
| S25c | same | "A story the latest comment does not name was added since: post a new one." |
| S26 | PI step 0 | "With more than one story to plan, read where the planning order stands as well" |
| S27 | DR; RUN | refused: neither file holds "Planning order" |
| S28 | PI "Done when" | "has a `# Planning order` comment on its Plan record, posted before the first design doc" |
| S29 | PROCESS, the `plan` row; "Records" | "it first posts the planning order on the Plan record"; a Records row whose first cell is `planning order` |
| T1 | PI "Reviews due together run together" | "**When more than one delegation to the divergence reviewer is due at the same time, make them in one turn**, each as its own fresh agent, whatever their modes" |
| T2 | same | "Where `HARNESS.md` does not say so" with "delegate one after another, in the planning order" |
| T3 | same | "or says `governed-marker: required`" |
| T4 | same | "Gate each reply and post each report as its own section says, one story after another: you are still the single writer to Leeway." |
| T5 | same | "Delegating together changes nothing else of a delegation: each still passes what its own section lists and meets that section's preconditions." |
| T6 | same | "several stories share one round, and every question that depends on no other answer goes out together" |
| T7 | `plugin/HARNESS.md`, between "## Delegating to a named agent" and "## Handing over to a skill" | "Delegations made in one message run side by side" (skipped, with the reason in the test's name, if the probe did not show it) |
| T8 | `targets/agents/HARNESS.md`, `targets/agents/skills/sdlc-install/kit/HARNESS.md`, every file under `targets/agents/skills/sdlc-install/kit/harness/` | refused: none holds "side by side" |
| T9 | `docs/targets/claude.md` | a section on delegations made together, with a "Not shown" line; and T7's sentence is in `plugin/HARNESS.md` only if that section says both ran before either came back |

**Existing pins a change trips: none, if the texts above are used as written.** The ones that would trip on a
looser edit, each named in its task: `developer-interview.test.mjs` (the six resume rows; "doing no other work of
this plan"; its slice of the interview runs from `## The developer interview` to `## 3. Write the design doc`, so
the new section is inside that slice: it adds no table and repeats none of the interview's headings);
`skills-wait.test.mjs` (no active "raise it/one/the/a/its…");
`moves-when-asked.test.mjs` (no `--step` or `--status`; no sentence with both "cannot" or "may not" and "move":
"A dependency that cannot be named holds nothing back" holds no "move"); `hand-over.test.mjs` ("Handing over to a
skill" comes after "Delegating to a named agent", and its sentences are held to `docs/targets/claude.md`);
`self-check.test.mjs` (scans "Trace it yourself first" only). If a pin does need an edit, the task changes it in
the same commit and says which and why in its brief.

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| The planner asks whether to slice | LWY-421.1 | S5 | R1 |
| A story is held back for its size, or for a dependency nobody can name | LWY-421.1 | S8, S7b | R1 |
| One story at a time becomes the default | LWY-421.1 | S9, S20 | R1 |
| A plan of one story gets a planning order | LWY-421.1 | S4 | R1 |
| Two stories wait on each other and neither starts | LWY-421.1 | S7c | R1 |
| Two stories that change the same existing thing are put in sequence | LWY-421.1 | S7a | R1 |
| A held story's wait is silent | LWY-421.1 | S12, S13, S19 | R1 |
| A dependent starts before its story's design passed | LWY-421.1 | S17 | R1 |
| A story starts before the shared contract passed | LWY-421.1 | S14, S16 | R1 |
| A returned story holds stories that do not wait on it | LWY-421.1 | S19 ("and only those") | R1 |
| A story already designed is held again after a gate RETURN of the story it waited on | LWY-421.1 | S23 | R1 |
| The planning order is taken for the build order | LWY-421.1 | S24, S27; `git diff --stat` shows no change to RUN | R1 |
| A session ends between the last `# Interview closed` and the order, or between a pass and its dependents' start | LWY-421.1 | S25a, S25b, S26 | R1 |
| A story is added and the order in force does not name it | LWY-421.1 | S25c, S15a | R1 |
| The order and the shared contract's `## Names` disagree | LWY-421.1 | S10, S15b | R1 |
| The interview's pinned wait sentence or its six rows change | LWY-421.1 | `developer-interview.test.mjs` green, unedited | R1 |
| A reviewer is given the planner's order as input | LWY-421.1 | S27 | R1 |
| Reviews due together are still delegated one by one in Claude Code | LWY-421.2 | T1, T7, T9 | R1, R2 |
| The planner writes to Leeway from two reviews at once, or while a marker is live | LWY-421.2 | T4, T3 | R1 |
| A delegation made in a turn skips its section's precondition or inputs | LWY-421.2 | T5 | R1 |
| A harness that was never measured is told to run reviews side by side | LWY-421.2 | T8, T9 | R1 |
| The generated copies fall behind | LWY-421.1, LWY-421.2 | `node scripts/build-targets.mjs --check` green in each | R1 |

## Compound rules

| Rule | Where in the code | Condition | The check in which only it fails | Task |
|---|---|---|---|---|
| Story B waits on story A | PI, "Find what each story builds on" (built here) | A defines a thing that B reads or changes | S7a, with its refused case: both change an existing thing neither defines | LWY-421.1 |
| | | the thing can be named in one line | S7b | LWY-421.1 |
| | | B does not also define a thing A reads or changes | S7c | LWY-421.1 |
| | | A is planned in this session and has not passed its design review | S7d | LWY-421.1 |
| | | all four hold (accepted) | S6 | LWY-421.1 |
| A planning order is posted | PI, "Planning order", first paragraph (built here) | more than one story | S4 | LWY-421.1 |
| | | every story passed step 1 or is held there | S2 | LWY-421.1 |
| | | each that passed has its `# Interview closed` | S3 | LWY-421.1 |
| A new `# Planning order` comment is posted | PI, "Post it, and say it" (built here) | the set of stories changed | S15a, S25c | LWY-421.1 |
| | | or the `## Names` table names a different writer or reader | S15b | LWY-421.1 |
| A story may start step 3 | PI, "Who may start" (built here) | every story it waits on has passed its design review | S17 | LWY-421.1 |
| | | the shared contract, where there is one, has passed | S16, S14 | LWY-421.1 |
| | | the wait is read from the latest `# Planning order` comment | S15a ("in force"), S25b | LWY-421.1 |
| The order holds a story | PI, "Who may start" (built here) | it has not started step 3 | S23 | LWY-421.1 |
| Delegations are made in one turn | PI, "Reviews due together run together" (built here) | more than one is due at the same time | T1 | LWY-421.2 |
| | | `HARNESS.md` says delegations made together run side by side | T2 | LWY-421.2 |
| | | `HARNESS.md` does not say `governed-marker: required` | T3 | LWY-421.2 |
| The harness sentence is written | `plugin/HARNESS.md` (built here) | the probe showed both ran before either came back | T9 | LWY-421.2 |

"The design has passed" and "the review in force" are compound rules of LWY-420 and LWY-416. They are read here
through those stories' sections and are tabled in their design docs.

## Resume: a session that ended between two writes

| The session ended after | And before | What Leeway holds | Read by | Pin |
|---|---|---|---|---|
| the last `# Interview closed` | the `# Planning order` comment | more than one story, no such comment | step 0's sentence, then "On resume", first case | S26, S25a |
| the Plan record did not exist yet | the comment | no Plan record | "Post it, and say it": run step 5.1 and step 5.2 now | S11 |
| the `# Planning order` comment | the shared contract's review | the comment, no review in force | "Who may start", second condition; LWY-416's own resume rows | S16 |
| a design review that passed | its dependents' design docs | the comment, the `# Design review:` comments | "On resume", second case | S25b, S17 |
| a story was added or came back from shaping | a new comment | a story the latest comment does not name | "On resume", third case | S25c |

A plan in flight when a repo takes the release has no `# Planning order`: "On resume" posts one before anything
more of step 3, and its stories that already have a design doc are not held (S23). A story returned at its plan
gate is not held again and holds no story that already started (S23); a story that had not started still waits
for its design review in the new window (S17).

## Sweeps

### Read paths

Everything that reads the planning order or what it rests on, with its criterion and its test.

| Reader | What it reads | Change | Criterion | Test |
|---|---|---|---|---|
| PI "Planning order", "Who may start" | the latest `# Planning order` comment on the Plan record | built by LWY-421.1 | AC-1, TC-1 | S15a, S17 |
| PI step 0, item 4 (`:66`) | where the planning order stands | one sentence | TC-1 | S26 |
| PI "Planning order", "On resume" | the comment, and each story's `# Design review:` comments | built by LWY-421.1 | TC-1 | S25a to S25c |
| PI "Who may start" | `# Design review: …` (written by LWY-420), through "The design review" | read, not edited | AC-2 rule 2 | S17, S18 |
| PI "Who may start" | `# Shared contract review: …` and the review in force (written by LWY-416), through "The shared contract" | read, not edited | AC-1 rule 2 | S16, S14 |
| PI "Find what each story builds on" | the shared contract file's `## Names` table, columns *Written by* and *Read by* (LWY-416) | read, not edited | AC-1 rule 1 | S10, S15b |
| PI step 0's count of coverage reports (`:67-81`) and its start table | a story's `# Plan coverage:` comments, step and status | no edit: the comment is on the Plan record and opens `# Planning order` | AC-3 rule 3, TC-3 | S11; `plan-ends-at-planned.test.mjs` unedited |
| PI "The developer interview", its table (`:224-231`) | a story's question comments and `# Interview closed` | no edit | TC-3 | `developer-interview.test.mjs` unedited |
| PI "Reviews due together run together" | `plugin/HARNESS.md`, "Delegating to a named agent", and its `governed-marker:` line | LWY-421.2 writes the sentence | TC-2 | T2, T3, T7 |
| `hand-over.test.mjs` | `plugin/HARNESS.md` against `docs/targets/claude.md` | the new sentence sits in the earlier section | TC-2 | `hand-over.test.mjs` unedited; T9 |
| RUN (`:1092-1105`) | a story's coverage report, QUESTION comments and blocking relations | no edit: it reads none of the order | TC-1, the story's Out of scope | S24, S27 |
| DR, every mode | the items it is given | no edit: no mode is given the comment | TC-1 | S27 |
| PROCESS, the `plan` row and "Records", read by every skill as the contract | what the plan step does | one sentence and one row | AC-1 | S29 |
| The person | the comment on the Plan record and the same lines in the session | built by LWY-421.1 | AC-1 rule 3 | S12, S13, S19 |

### Blast radius

- `developer-interview.test.mjs` pins the interview's sentences, its six resume rows, and the anchors
  `## 3. Write the design doc`, `### The technical criteria`, `4. **Floor questions, per story` and
  `5. **The tasks**`: unaffected, because the new section comes after "### Close it" and before `## 3.`, and
  edits none of them. Its part "Close it" now runs to the new section's first `###` heading; it has no pin that
  refuses text there. LWY-421.1 runs it unedited.
- `skills-wait.test.mjs`: unaffected, because the section holds no "raise" in any wording it matches. Run.
- `moves-when-asked.test.mjs`: unaffected, no `--step` or `--status` in the new text. Run.
- `self-check.test.mjs` scans "Trace it yourself first" only: unaffected. The planning order is a list of
  stories and names, not the criterion-to-task mapping.
- `round-trip.test.mjs`, `round-trip-strength.test.mjs`: step 1 and the hand-over are not edited, and no row is
  added to step 0's start table; a held story is only named in the comment. Run.
- `plan-ends-at-main.test.mjs` pins the Plan record's states and step 5: step 5 is not edited. Run.
- `hand-over.test.mjs`: LWY-421.2 adds one sentence inside "Delegating to a named agent". Run.
- `harness-opencode.test.mjs` and `scripts/build-targets.test.mjs` compare the generated harness files with
  `docs/targets/*` and with a build: `scripts/targets.mjs` is not edited, so the other agents' files do not
  change; LWY-421.2 regenerates and runs both.
- `skill-descriptions.test.mjs`: no description changes.
- `parallel-waits.test.mjs` pins the waits of a round, not delegations: unaffected.
- The test files the six earlier stories add (named in their design docs): each task runs them with the lanes.
  LWY-416's and LWY-420's sections are read, and no sentence of them is edited.
- The generated copy of PI and of PROCESS: each task regenerates. `plugin/HARNESS.md` is Claude Code's own
  harness and is not copied; the other agents' harness files are generated from `scripts/targets.mjs`, which is
  not edited.
- A plan in flight when a repo takes the release, and a story returned at its plan gate: "Resume", above (owner:
  LWY-421.1).
- A repo on another agent: reviews run one after another, by PI's fallback (owner: LWY-421.2, pins T2, T3, T8).
- No migration, no cap or rate limit in the touched text.

### Completeness

- No screen, so no phone frame.
- No migration.
- `run` keeps the plan branch current, merging the integration branch into it before the run starts, and reads
  "blocked by" as merged into the plan branch, not as a person's step.
