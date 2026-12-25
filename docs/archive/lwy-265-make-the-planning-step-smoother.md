# LWY-265: make the planning step smoother

The design doc for LWY-265 of the project "leeway-sdlc 0.3.3" (plan branch `feat/p_afd11b27-leeway-sdlc-0-3-3`, in
`leeway-run/leeway-sdlc`). Two fixes to the plan gate, in `plugin/skills/plan-implementation/SKILL.md` (PI),
`plugin/agents/sdlc-divergence-reviewer.md` (DR) and one sentence of `plugin/PROCESS.md`. No screen.

The names this story shares with the release are in the shared contract,
`docs/archive/afd11b27-shared-contract.md` ("The reviewer's report: what each story adds to DR's template", and
`## Names`). This doc cites them and does not vary them. LWY-265 is built first ("Build order of this release").

Line numbers are of the plan branch at `456ff59`.

## Decisions it rests on

- **LWY-265 e1**: the two skill fixes only. Questions stay in Leeway, and the limit of two automatic rounds after
  the gate's first report stays.
- **LWY-265 c4** (interview closed, settled from the repo): each rule of a skill is held by the skill's own steps
  and by a text pin in `plugin/test/`. No script and no new hook.
- **LWY-424 e1**: LWY-265 is in 0.3.3 and is built first (LWY-265 c5).

## What happens today

- **One report, one verdict, many stories.** The report has one verdict line for the plan (`DR:230`) and one
  findings table whose rows carry a location, not a story (`DR:267-270`). PI says to post it "on each story it
  covers: every row of that story's coverage table, every finding" (`PI:661-662`). So every story receives every
  finding. `plugin/PROCESS.md:199` says the same: "The orchestrator posts the **full** report as a comment on the
  story".
- **Every report counts as a return.** Step 0 counts every comment opening `# Plan coverage:` in the window
  (`PI:67-81`), whatever its verdict. Only a `# BLOCKERs fixed` reply takes a report out of the count (`PI:78`,
  pinned at `plugin/test/blocker-loop.test.mjs:130`). So a story that received another story's RETURN is counted
  as returned, and after three it stops ("Three RETURNs", `PI:730`).
- **Earlier findings carry no story.** A re-review lists them as `c<n> #<k>` (`DR:238-242`). Comment numbers are
  per issue, so in a report on several stories `c3 #2` can be two different findings.
- **The summary is plan-wide.** `## Summary` (`DR:285-286`) says "what traces cleanly, and what must change before
  work starts" for the whole plan.
- **The per-condition rule is a sentence, not a step.** "A rule made of conditions gets one row per condition"
  sits in the hazard-register prose (`PI:406-409`). Nothing before the delegation checks it was done, and the
  reviewer finds the missing conditions one review at a time (`DR:161-170`).
- **What reads a posted report.** PI step 0 (the count, `PI:67-81`, and the start-table rows that read "the
  latest report's verdict", `PI:61-62`); PI step 8 ("Gate the reply" `PI:646-657`, "Post the full report"
  `PI:659-686`, "The QUESTIONs" `PI:688`, "Three RETURNs" `PI:730`, "Choose the mode" `PI:637`); DR "Re-review"
  (`DR:99-109`); and `run` (`plugin/skills/run/SKILL.md:1092-1102`), which needs a comment opening
  `# Plan coverage:` by the reviewer and reads `# QUESTION … of c<report>` and `# QUESTIONs applied`.

## Fix 1: a story gets only its own report (LWY-265.1)

The reviewer says which story each row counts against. The planner divides the report by what the reviewer wrote
and attributes nothing itself.

### 1.1 The reviewer names the story (DR)

**Text 1.1a, DR "Findings" (`DR:193`), a new paragraph after "Every finding carries one tag, a location … and
what would close it.":**

> **Every finding names exactly one story of the plan**, in the `Story` column: a story you traced. A finding
> about something shared (the project, the design doc, a sweep) is written once per story it holds back, each row
> naming that story and saying what in that story is affected; never one row for "all stories". A shared finding
> that holds back no story is a NOTE on the first traced story of the read log, and says so. The NOTE for a story
> held at the product check is one of these.

**Text 1.1b, DR "Verdict rules" (`DR:213-219`), a new paragraph after the three bullets:**

> **With more than one story, the rules are applied per story**: a story's verdict comes from the findings that
> name it and from nothing else. A story with a BLOCKER of its own is RETURN. A story with no BLOCKER and a
> QUESTION of its own is PASS WITH DECISIONS. A story with neither is PASS, whatever another story's verdict is.
> The title line carries the worst of them.

The three sentences are separate on purpose: each is one condition, with a pin of its own.

**Text 1.1c, DR "The report", the fenced template (`DR:229-287`). Four headers change and one section is new:**

- `## Earlier findings`: `| Finding | Story | Status | Why |`, its row `| c<n> #<k> <tag> | `<id>` | closed / not closed | |`.
- `## Hazards`: `| Hazard | Story | Owning task | Closing check | Status |`.
- `## Compound rules`: `| Rule | Story | Where in the code | Condition | Isolating check | Status |`.
- `## Findings`: `| # | Tag | Story | Finding | Location | What would close it |`.
- New, directly before `## Findings`:

  > `## Verdict per story`
  > One row per story traced, the verdict rules applied to that story's own findings. A held story has no row.
  > `| Story | BLOCKERs | QUESTIONs | Verdict |`
  > `| `<id>` | <count> | <count> | PASS / PASS WITH DECISIONS / RETURN |`

- Under `## Summary`, one added line: "With more than one story: one paragraph per story, opening with its ref."

**Text 1.1d, DR "The report", a new paragraph after the fenced template:**

> **A report on more than one story is written to be divided by story.** The orchestrator posts each story its
> own part, so every row and line says whose it is. In `## Summary`, write one paragraph per story, each opening
> with that story's ref in backticks and saying only that story's verdict and what in it must change; write no
> paragraph about the plan as a whole. In `## Sweeps read` and `## Not examined`, a line about one story (its
> sweeps, an item of it you did not read) opens with that story's ref in backticks; a line about the whole review
> opens with no ref and gives no story's result. Finding numbers run once through the whole report and are never
> restarted per story. In `## Hazards`, the story is the owning task's, and a hazard with no owner names the story
> that its BLOCKER names. In `## Compound rules`, the story is the one whose criterion depends on the rule, and a
> rule that criteria of two stories depend on has its rows once per story.

**Text 1.1e, DR "Re-review" (`DR:99-109`), a new bullet after the `## Earlier findings` bullet (`DR:107`, which
stays as it is: `plugin/test/re-review.test.mjs` pin 3 reads it):**

> - Each row of `## Earlier findings` names, in its `Story` column, the story whose previous report (`cN`) the
>   finding was read from. A previous report with no `Story` column and no `## Verdict per story` is read as
>   before, by its finding numbers: every finding of it is listed under the story whose `cN` it was read from,
>   and its one verdict is its title line's.

So the Story of an earlier finding is never judged, by the reviewer or the planner: it is the story on whose
comment the reviewer read it. An old report that was posted whole on two stories is listed under both, which is
what each story was told.

### 1.2 The planner divides the report (PI, step 8)

**Text 1.2a, "Post the full report, then stop at the gate", the first paragraph (`PI:661-664`) replaced.** The
heading stays, and so do the words `Post the **full report** as a comment on each story it covers`
(`plan-ends-at-planned.test.mjs:114` pins them) and the last two sentences of the paragraph.

> Post the **full report** as a comment on each story it covers, **`--as <alias>/reviewer`**, divided by story:
> each story's comment holds that story's own part, and the parts together are the whole report. The reviewer
> wrote which story each row counts against. You divide by what it wrote and attribute nothing yourself. The
> comment on story S holds, in the report's order and the reviewer's words:
>
> - the title line, with S's verdict from `## Verdict per story` and S's ref. These are the only words you set,
>   copied from S's row;
> - the proof of life;
> - from the read log: the rows of S, of S's tasks, and of what is shared (the project, the Plan record);
> - the rows that name S in `## Earlier findings`, `## Coverage`, `## Hazards`, `## Compound rules`,
>   `## Verdict per story` and `## Findings`, and the rows of `## Tasks serving no criterion` whose task is S's;
> - S's QUESTIONs under `## Questions for the human`;
> - from `## Sweeps read`, `## Not examined` and `## Summary`: the lines and paragraphs that open with S's ref,
>   and those that open with no ref.
>
> **No row, line or paragraph that names another story is in S's comment.** **Nothing is dropped: every row of
> the report lands on the story it names**, and a finding keeps the number the report gave it. A report on one
> story is posted whole. Post every story's comment before you move any story. Not a summary: the report reaches
> you as the agent's final message and is written nowhere else. A report over the 20,000-character comment cap
> goes across the comment and a reply (`comment add <ref> --parent cN --stdin body`), never cut.

A `# Technical criteria` comment's row is a row of S (it is S's comment). The phrase "every finding" leaves this
paragraph.

**Text 1.2b, a new paragraph after "**Planning ends here …**" (`PI:666-669`) and before "On a PASS" (`PI:671`):**

> **Each story is moved on its own verdict.** A story's verdict is its row of `## Verdict per story`, the one in
> the title line of its comment. The PASS, the RETURN and the PASS WITH DECISIONS below are that row, never the
> worst verdict of the whole report.

**Text 1.2c, the paragraph "A RETURN is not moved to `ready` …" (`PI:675-678`), one sentence added after its first
sentence.** This paragraph carries the wording loop's entry, because the loop's own two paragraphs (`PI:680-683`)
are not edited (TC-3).

> The RETURN is the story's own: a BLOCKER that names another story returns that story and leaves this one to its
> own row.

**Text 1.2d, "The QUESTIONs" (`PI:688`), one sentence added after "A verdict of PASS WITH DECISIONS has QUESTIONs
only a human can answer.":**

> The verdict is the story's own row of `## Verdict per story`, and a QUESTION is posted on the story it names
> and on no other.

**Text 1.2e, "Gate the reply" (`PI:646-657`), two new bullets after "The read log matches what you created", and
the symptom table's last row:**

> - **Every finding names a story.** Each row of `## Findings` has, in its `Story` column, the ref of a story the
>   reviewer traced.
> - **Every traced story has a verdict.** `## Verdict per story` has one row for each story you passed that is
>   not held.

> | **Truncated report** | the read log matches, and the report is cut short, a finding names no story, or a traced story has no row in `## Verdict per story` | re-spawn: there is no staged work to lose |

They are two bullets so that each has a pin in which only it fails. The check runs on the whole report, before it
is divided.

### 1.3 A story is counted as returned only for its own findings (PI, step 0)

**Text 1.3, the count paragraph (`PI:78`).** The sentence "A report without a `# BLOCKERs fixed` reply is
counted." would no longer be true as written, so it becomes:

> A report titled RETURN, without a `# BLOCKERs fixed` reply, is counted.

Three sentences follow it, before "None in the window":

> A coverage report whose title line gives a verdict other than RETURN is not counted: the title line of a report
> posted on a story is that story's own verdict (step 8), and a report from before the reports were divided by
> story has only the one verdict, read the same way. Two reports in the window, neither with a `# BLOCKERs fixed`
> reply, one titled RETURN and one titled PASS WITH DECISIONS, count as one. Where the window holds reports and
> none is counted, do not plan it afresh: read the latest report and the comments since it, and gate it again
> (step 8).

- **How a report with no `## Verdict per story` counts:** as it reads, by its title line. That is every report
  posted before this change. A whole-plan RETURN that was posted on a story still counts against it, as today.
  One titled PASS or PASS WITH DECISIONS no longer counts, which is the story's rule (AC-1: "counted as returned
  only for findings of its own"; a QUESTION is not a return).
- **Why the title line and not the table.** Text 1.2a puts S's verdict in the title line of S's comment, so one
  rule reads old and new reports, and no reader has to find a table row. The same line serves the start-table
  rows at `PI:61-62` ("the latest report's verdict"), which are not edited.
- **The pins that already hold this paragraph stay green and unedited:** `blocker-loop.test.mjs:130` (needs a
  sentence that a report with a `# BLOCKERs fixed` reply is not counted and one, with "without" and no "not" or
  "never", that a report is counted; the reworded sentence is still that one, checked on a scratch copy), `plan-ends-at-planned.test.mjs:146` (the four marks, "With no mark, count all of
  them.", "None in the window: plan it afresh; … One or two: … Three or more: …"), and `round-trip.test.mjs`
  (no sentence ties a count to a round trip; the new sentences name coverage reports and no trip to shaping).

- **"Three RETURNs" (`PI:730`) is not edited.** It says "Step 0 counts them, before any re-planning: three or
  more coverage reports in its window", and two tests pin that sentence. It gives no rule of its own: the count
  is step 0's, and step 0 now says which reports are counted.

### 1.4 PROCESS.md says the same

**Text 1.4, `plugin/PROCESS.md`, "The plan gate", item 3 (`:199`).** "The orchestrator posts the **full** report as
a comment on the story," becomes:

> The orchestrator posts each story its own part of the report as a comment on that story (the rows and findings
> that name it and the shared parts; `plan-implementation`, "Post the full report"),

The rest of item 3 stays, from "posts each QUESTION as its own top-level comment" on
(`plan-ends-at-planned.test.mjs:179` pins it from there). The Records row (`:487`) already says "a comment per
story" and is not edited.

### 1.5 Resume, and a session that ends between two writes

Fix 1 adds no comment opening and no state. A story's report still opens `# Plan coverage:`.

- **Between two stories' comments.** Text 1.2a posts every comment before any move. A session that ends after S's
  comment and before T's leaves both at the plan gate, T without a report of this round. The start table's row
  "the plan gate" (`PI:63`) already covers it: say it waits on the gate, and stop. T's next review is a `full`
  one, or a `re-review` of T's earlier report, as "Choose the mode" says per story.
- **Between the last comment and a move.** As today: the same row.

A plan of one story is unchanged in effect: its one row is the report, posted whole.

## Fix 2: rules made of conditions are tabled before the first review (LWY-265.2)

**A section of its own, so that its absence can be seen.** The design doc gains `## Compound rules`, after the
hazard table and before `## Sweeps`. For a type whose plan step writes no design doc it is a section of the
`# Sweeps` comment, as the sweeps are. It holds either the table or the line "none", with what was read to say so.

| Rule | Where in the code | Condition | The check in which only it fails | Task |
|---|---|---|---|---|

- One row per condition, the conditions listed from the code (the predicate, the gate method, the query) and
  not from the story, each with a test or fixture in which only that condition fails, and the task that writes it.
- A rule that does not exist yet (the plan builds it) is listed from the design, with the task that builds it in
  place of a line number.
- "none" is followed by the criteria that were checked and the files read for them.

**Where the skill holds it (PI).** Each text is given word for word, because the pins quote it.

**Text 2.1a, step 4, the paragraph "A rule made of conditions gets one row per condition." (`PI:406-409`).** Its
four sentences stay as they are. One sentence is added at its end:

> The rows go in `## Compound rules`, below.

**Text 2.1b, step 4, a new subsection after the paragraph "Do not turn the hazard list into the task list." and
before `### The three sweeps` (`PI:414`):**

> ### Compound rules
>
> The design doc has a section `## Compound rules`, after the hazard table and before `## Sweeps`. Where the
> type's plan step writes no design doc, it is a section of the story comment opening `# Sweeps`. It holds this
> table, with one row per condition, never one row per rule:
>
> | Rule | Where in the code | Condition | The check in which only it fails | Task |
> |---|---|---|---|---|
> | who may open a report | `<file>:<line>` | the viewer is a member | `<test>`: a non-member, every other condition met | `<task>` |
> | | | the report is published | `<test>`: a draft, every other condition met | `<task>` |
>
> List the conditions from the code (the predicate, the gate method, the query), not from the story. A rule the
> plan builds is listed from the design, with the task that builds it in place of a line. Each condition has a
> test or fixture of its own, and no test or fixture serves two conditions. With no such rule, the section holds
> the one word "none", followed by the criteria that were checked and the files read for them. The table lists
> rules and their checks. It is not the criterion-to-task mapping of step 8, which is still written nowhere.

**Text 2.2, step 8, "Trace it yourself first" (`PI:604-609`), one sentence added after "Check your own three
sweeps the same way (step 4): …" and before "The mapping is written nowhere: …", which stays last:**

> Then name, for every AC and TC clause, the rule in the code it depends on: a rule with more than one condition
> has a row per condition in `## Compound rules` (step 4), and each row has a test of its own.

It holds none of the words `self-check.test.mjs` pin 5 looks for ("mapping", "self-check", "the trace", "the
check", "the map"), so that test does not read it as an order to hand the mapping on.

**Text 2.3, step 8, "Delegate to the divergence reviewer" (`PI:611`), a new first paragraph, before "Delegate to
the **sdlc-divergence-reviewer** agent":**

> **No `## Compound rules` section, no delegation**: write it first (step 4). A table with a condition that has
> no check is not sent. A table with one check for two conditions is not sent. This holds for every delegation of
> this section, a re-review included.

Three sentences, one per reason, and a fourth for the re-review.

- **The pass list**, a new bullet after `PI:620`: "Where the compound rules are: the design doc's
  `## Compound rules` section, or the story comment opening `# Sweeps`." The sweeps' own bullet is not edited
  (`planning-sweeps.test.mjs` pins it word for word).
- **"Done when" (`PI:762`)**, a new sentence after the sweeps sentence, which is not edited (same pin): "Every plan
  has its `## Compound rules` section, the table or "none" with what was read, in the design doc or in the story
  comment opening `# Sweeps`."

**Where the reviewer holds it (DR):**

- **"What you receive" (`DR:29`)**, added after "**where the sweeps are** (…)": "and **where the compound rules
  are** (the design doc's `## Compound rules` section or the story comment opening `# Sweeps`)". "Nothing else"
  stays true: the list names it. And at `DR:64`, after the sweeps sentence: "The compound rules are in the design
  doc's `## Compound rules` section or in that `# Sweeps` comment, where your prompt says."
- **Text 2.4, step 5 (`DR:161-170`)**, a new paragraph after "**A condition with no isolating check is a
  BLOCKER.**": "**The plan's `## Compound rules` section is the planner's claim, not your list.** Read it where
  your prompt says, list the conditions from the code yourself as above, and compare. A missing
  `## Compound rules` section is a BLOCKER, as a missing sweep is."
- **The BLOCKER row of "Findings" (`DR:200`)** gains "; a missing `## Compound rules` section" **at the end of
  its typical cases**, after "a blast-radius item with no owner or reason". Anywhere earlier breaks the phrase
  `planning-sweeps.test.mjs` (TC-7) pins in that row.
- **The template's `## Sweeps read` (`DR:258-259`)** gains a second sentence: "Then the plan's `## Compound rules`
  section: present / missing."

A re-review is not a first review, but the rule applies to every delegation, so a plan returned for another
reason cannot lose its table on the way back. Fix 2 adds no comment opening and no state, so no resume row.

## Boundaries

- Where questions go, the wording loop and its two automatic rounds: unchanged (AC-3). No sentence of the loop's
  two paragraphs (`PI:680-683`) or of "Where the human is asked" is edited.
- The reviewer's method for finding conditions is unchanged; it gains an input and columns.
- `shape-feature`, `run` and the task reviewers: no file of theirs is edited.
- Reports already posted keep their form and are read as Text 1.1e and Text 1.3 say.
- The modes `contract`, `design` and `seams` of the shared contract are later stories'. Nothing here writes a
  report that opens with anything but `# Plan coverage:`.

## Tradeoffs

- **The reviewer attributes, the planner divides.** The planner is the one reader who cannot judge its own plan,
  so it must not decide which story a finding belongs to. The cost is a wider findings table.
- **A shared finding is repeated per story it holds back.** It is the only honest way to keep "a story is counted
  as returned only for findings of its own" when the fault is in something shared. The reviewer has to say what in
  each story is affected, which stops a blanket copy.
- **Review finding 3, the plan-wide prose: the reviewer writes it per story.** The other way was to leave
  `## Summary` (and the story-specific lines of `## Not examined`) out of a story's comment. That needs a second
  place for what is left out, or it is lost, and the skill says the report "is written nowhere else". A second
  place is a new comment with an opening and a resume row. Writing it per story costs one paragraph in DR and one
  list item in PI, keeps "nothing is dropped" true, and keeps the planner to dividing by a ref the reviewer wrote.
  It touches no sentence of the wording loop or of "Where the human is asked", so TC-3 holds.
- **Review finding 1, the count: by the title line.** The other way was to have step 0 open the report and find
  the story's row of `## Verdict per story`. The title line of S's comment already carries S's verdict, an old
  report has only a title line, and `run` and the start table already read that line. One rule for both forms.
  The cost: an old report titled PASS WITH DECISIONS stops counting, which AC-1 asks for.
- **Review finding 2, earlier findings: the Story is the story whose `cN` was read.** It needs no judgement and
  works for old reports. The cost: an old whole-plan report is listed once under each story it was posted on.
- **Review finding 10, the loop's entry: one sentence in the "A RETURN is not moved" paragraph**, plus the
  paragraph "Each story is moved on its own verdict". The loop's own sentences keep saying "a RETURN"; what RETURN
  means is said once above them.
- **A section in the design doc, not a script.** c4 settled it. A text pin proves the skill says it; it cannot
  prove a session did it. The delegation precondition and the reviewer's BLOCKER are the two places a skipped
  table is caught before a round is lost.
- **"none" costs a few lines on most plans.** That is the price of a section whose absence means something.

## Sequence

1. LWY-265.1: DR's Story columns, verdict table and per-story prose; PI divides the report, moves each story on
   its own verdict and counts only its own RETURNs; PROCESS item 3.
2. LWY-265.2: the `## Compound rules` section, the trace step, the delegation precondition, the reviewer's read.
   Blocked by LWY-265.1, because both edit PI and DR.

## The pins

Both test files are new. Each pin is a fixed phrase or a pattern on one section, read from the plugin's files
only. `R` and `P` pins are LWY-265.1's, in `plugin/test/report-per-story.test.mjs`. `C` pins are LWY-265.2's, in
`plugin/test/compound-rules.test.mjs`.

| Pin | File, section | It pins |
|---|---|---|
| R1 | DR template | the `## Findings` header `\| # \| Tag \| Story \| Finding \| Location \| What would close it \|` |
| R2 | DR template | the `## Hazards` header has `Story` after `Hazard` |
| R3 | DR template | the `## Compound rules` header has `Story` after `Rule` |
| R4 | DR template | the `## Earlier findings` header `\| Finding \| Story \| Status \| Why \|` |
| R5 | DR template | a line `## Verdict per story`, before the line `## Findings`, with the header `\| Story \| BLOCKERs \| QUESTIONs \| Verdict \|` |
| R6 | DR "Findings" | "Every finding names exactly one story of the plan" |
| R7 | DR "Findings" | "once per story it holds back" and "what in that story is affected"; every sentence of DR holding "all stories" also holds "never" |
| R8 | DR "Findings" | "is a NOTE on the first traced story of the read log" |
| R9a | DR "Verdict rules" | "A story with a BLOCKER of its own is RETURN." |
| R9b | DR "Verdict rules" | "A story with no BLOCKER and a QUESTION of its own is PASS WITH DECISIONS." |
| R9c | DR "Verdict rules" | "A story with neither is PASS, whatever another story's verdict is." |
| R10 | DR "Verdict rules" | "The title line carries the worst of them." |
| R11 | DR "The report" | "one paragraph per story, each opening with that story's ref" and "no paragraph about the plan as a whole" |
| R12 | DR "The report" | "a line about one story" with "opens with that story's ref"; "a line about the whole review opens with no ref" |
| R13 | DR "The report" | "never restarted per story" |
| R16 | DR "The report" | "In `## Hazards`, the story is the owning task's" with "a hazard with no owner names the story that its BLOCKER names"; "In `## Compound rules`, the story is the one whose criterion depends on the rule" |
| R14 | DR "Re-review" | "the story whose previous report (`cN`) the finding was read from" |
| R15 | DR "Re-review" | "A previous report with no `Story` column" with "is read as before" |
| P1 | PI "Post the full report" | "each story's comment holds that story's own part"; the section no longer holds "every finding" |
| P2 | same | "the title line, with S's verdict from `## Verdict per story` and S's ref" |
| P3a-d | same | one assertion per list item: "the proof of life"; "the rows of S, of S's tasks, and of what is shared"; the item naming the six sections and "`## Tasks serving no criterion` whose task is S's"; "S's QUESTIONs under `## Questions for the human`" |
| P3e | same, the last list item | "the lines and paragraphs that open with S's ref" |
| P3f | same, the last list item | "those that open with no ref" |
| P4 | same | "No row, line or paragraph that names another story is in S's comment." |
| P5 | same | "Nothing is dropped: every row of the report lands on the story it names" |
| P6 | same | "a finding keeps the number the report gave it" |
| P7 | same | "A report on one story is posted whole." |
| P8 | same | "Post every story's comment before you move any story." |
| P9 | same | "Each story is moved on its own verdict." with `## Verdict per story` and "never the worst verdict of the whole report" |
| P10 | same, the RETURN paragraph | "The RETURN is the story's own" with "a BLOCKER that names another story returns that story" |
| P11 | PI "The QUESTIONs" | "The verdict is the story's own row of `## Verdict per story`" and "posted on the story it names and on no other" |
| P12 | PI "Gate the reply" | a bullet opening `- **Every finding names a story.**`; that bullet does not hold "Verdict per story" |
| P13 | same | a bullet opening `- **Every traced story has a verdict.**` naming `## Verdict per story`; that bullet does not hold "finding" |
| P14a | same, the "Truncated report" row | "a finding names no story" |
| P14b | same row | "a traced story has no row in `## Verdict per story`" |
| P20 | PI step 0, the same span as P15 | "A report titled RETURN, without a `# BLOCKERs fixed` reply, is counted." |
| P15 | PI step 0, from "Count its coverage reports" to "Three or more: do not re-plan" | one sentence with "title line", "other than RETURN" and "is not counted" that does not hold "`# BLOCKERs fixed`" |
| P16 | same | the worked case: "neither with a `# BLOCKERs fixed` reply, one titled RETURN and one titled PASS WITH DECISIONS, count as one" |
| P17 | same | "a report from before the reports were divided by story has only the one verdict" |
| P18 | same | "Where the window holds reports and none is counted, do not plan it afresh" |
| P19 | PROCESS "The plan gate" | "posts each story its own part of the report as a comment on that story"; the section no longer holds "**full** report" |
| C1 | PI "Delegate to the divergence reviewer" | the precondition paragraph sits before "Delegate to the **sdlc-divergence-reviewer**" |
| C2a | same | "No `## Compound rules` section, no delegation" |
| C2b | same | a sentence: a condition that has no check, "is not sent" |
| C2c | same | a sentence: one check for two conditions, "is not sent" |
| C3 | same | the precondition holds for "a re-review included" |
| C4 | same, the pass list | "Where the compound rules are: the design doc's `## Compound rules` section, or the story comment opening `# Sweeps`." |
| C5 | PI step 4, "Compound rules" | the conditions are listed "from the code"; and "Trace it yourself first" names "the rule in the code" |
| C13a | PI step 4, "Compound rules" | "with one row per condition, never one row per rule" |
| C13b | same | the table header line, exactly `\| Rule \| Where in the code \| Condition \| The check in which only it fails \| Task \|` |
| C13c | same | "Each condition has a test or fixture of its own, and no test or fixture serves two conditions." |
| C14 | PI "Trace it yourself first" | "a rule with more than one condition has a row per condition in `## Compound rules`" |
| C15 | PI step 4, the paragraph at 406 | "The rows go in `## Compound rules`, below." and, unchanged, "give each its own row, proven by a check in which **only that condition fails**" |
| C6 | PI step 4 | "Where the type's plan step writes no design doc, it is a section of the story comment opening `# Sweeps`." |
| C7 | PI step 4 | "the one word "none", followed by the criteria that were checked and the files read for them" |
| C8 | PI "Done when" | "Every plan has its `## Compound rules` section" |
| C9 | DR "What you receive" | "**where the compound rules are**" |
| C10 | DR step 5 | "A missing `## Compound rules` section is a BLOCKER"; step 5 still holds "List its conditions from there, not from the plan's description of it" |
| C11 | DR template, `## Sweeps read` | "Then the plan's `## Compound rules` section: present / missing." |
| C12 | DR "Findings", the BLOCKER row | "a missing `## Compound rules` section"; the QUESTION and NOTE rows do not hold "Compound rules" |

**Existing pins a change trips: none, if the texts above are used as written.** The ones that would trip on a
looser edit, each named in its task: `plan-ends-at-planned.test.mjs:114` (the opening words of "Post the full
report") and `:146` (step 0's paragraph); `blocker-loop.test.mjs:130`; `planning-sweeps.test.mjs` TC-7 (the
BLOCKER row's sweep phrase: the new case goes at the row's end); `planning-sweeps.test.mjs` (the sweeps'
bullet, "Done when" sentence and DR sentence, word for word); `self-check.test.mjs` pin 5 (no sentence of "Trace
it yourself first" may hold "the check", "the trace", "the map" or "mapping" together with a word such as list,
write, record, add, design doc or comment); `moves-when-asked.test.mjs` (no new `--step` or `--status` text, and
no sentence with both "cannot" or "may not" and "move"); `skills-wait.test.mjs` (no "raise it/one/the/a…" in new
text); `task-size.test.mjs` (no size word in DR's BLOCKER row).

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| A story still receives another story's findings | LWY-265.1 | P1, P4 | R1 |
| A story's comment carries another story's result in the summary or the limits | LWY-265.1 | R11, R12, P3e, P3f, P4 | R1 |
| The reviewer has a `Story` column in `## Hazards` and `## Compound rules` and no rule for filling it | LWY-265.1 | R16 | R1 |
| A finding is lost when the report is divided | LWY-265.1 | P5, P6, R6, P12 | R1 |
| One story's BLOCKER still holds the others | LWY-265.1 | P9, P10, P11 | R1 |
| A story is counted as returned for a report that did not return it | LWY-265.1 | P15, P16; `blocker-loop.test.mjs:130` and `plan-ends-at-planned.test.mjs:146` green and unedited | R1 |
| An old report with no verdict table is counted by a rule it cannot meet | LWY-265.1 | P17 | R1 |
| A story with only uncounted reports in its window is planned afresh and loses its report | LWY-265.1 | P18 | R1 |
| A shared finding is copied to every story blindly | LWY-265.1 | R7 | R1 |
| An earlier finding cannot be told apart by story (`c3 #2` twice) | LWY-265.1 | R4, R14 | R1 |
| The new columns break a re-review of an old report | LWY-265.1 | R15; `re-review.test.mjs` green and unedited | R1 |
| `run` or the start table no longer finds a story's report or verdict | LWY-265.1 | P2; `plan-ends-at-planned.test.mjs` ("run reads the plan gate from the step and from the record", "answered QUESTIONs are applied before the move") green and unedited | R1 |
| PROCESS.md still says the full report goes on the story | LWY-265.1 | P19 | R1 |
| A session ends between two stories' comments and one story has moved | LWY-265.1 | P8 | R1 |
| A plan goes to review without the table | LWY-265.2 | C1, C2a, C3 | R1 |
| The skill asks for one row per rule, not one per condition | LWY-265.2 | C13a, C13b, C13c, C14, C15 | R1 |
| The table is written from the story, not the code | LWY-265.2 | C5 | R1 |
| One check stands for two conditions | LWY-265.2 | C2c | R1 |
| A type with no design doc has nowhere to put it | LWY-265.2 | C6 | R1 |
| The reviewer is not told where the section is | LWY-265.2 | C4, C9 | R1 |
| The trace step reads as an order to post the mapping | LWY-265.2 | `self-check.test.mjs` green and unedited | R1 |
| The two-round limit or the no-terminal rule shifts | LWY-265.1, LWY-265.2 | `blocker-loop.test.mjs`, `developer-interview.test.mjs` and `skills-wait.test.mjs` green with no edit to them (`git diff --stat` shows none) | R1 |

## Compound rules

| Rule | Where in the code | Condition | The check in which only it fails | Task |
|---|---|---|---|---|
| A report counts toward "Three RETURNs" | `PI:67-81` | it was posted after the window's mark | `plan-ends-at-planned.test.mjs:146`, the marks sentences alone (exists) | none: unchanged |
| | | it has no `# BLOCKERs fixed` reply | `blocker-loop.test.mjs:130` (exists) | none: unchanged |
| | | its title line reads RETURN | P15, a sentence that names no reply; P16, two reports that differ only in the verdict | LWY-265.1 |
| A story's verdict | `DR:213-219`, and Text 1.1b | a BLOCKER of its own: RETURN | R9a | LWY-265.1 |
| | | no BLOCKER, a QUESTION of its own: PASS WITH DECISIONS | R9b | LWY-265.1 |
| | | neither: PASS, whatever another story's is | R9c | LWY-265.1 |
| "Gate the reply" accepts the report (the two conditions Fix 1 adds; the three it has are unchanged) | `PI:646-657`, and Text 1.2e | every finding names a traced story | P12 (the bullet names no verdict table), P14a | LWY-265.1 |
| | | every traced story has a verdict row | P13 (the bullet names no finding), P14b | LWY-265.1 |
| A row or line is in S's comment | Text 1.2a (built here) | it names S: in | P3c for rows, P3e for lines | LWY-265.1 |
| | | it names no story: in | P3b for the shared read-log rows, P3f for lines | LWY-265.1 |
| | | it names another story: out | P4 | LWY-265.1 |
| The plan may be delegated | Text 2.3 (built here) | the section exists | C2a | LWY-265.2 |
| | | every condition has a check | C2b | LWY-265.2 |
| | | no check serves two conditions | C2c | LWY-265.2 |

## Sweeps

### Read paths

Every place that reads the reviewer's report or a posted report, with its criterion and its test.

| Reader | What it reads | Change | Criterion | Test |
|---|---|---|---|---|
| PI step 8, "Gate the reply" (`PI:646-657`) | the whole report, before it is divided | Text 1.2e | TC-1 | P12, P13, P14a, P14b |
| PI step 8, "Post the full report" (`PI:659-678`) | the report's columns; each story's verdict row | Texts 1.2a to 1.2c | AC-1, TC-1 | P1 to P10 |
| PI step 8, "The QUESTIONs" (`PI:688`) | the report's QUESTION findings | Text 1.2d | TC-1 | P11 |
| PI step 0, the count (`PI:67-81`) | every `# Plan coverage:` comment in the window | Text 1.3 | AC-1, second rule | P15 to P18; `blocker-loop.test.mjs:130`, `plan-ends-at-planned.test.mjs:146` |
| PI step 0, the start-table rows (`PI:61-62`) | "the latest report's verdict" | no edit: S's comment carries S's verdict in its title line | AC-1, AC-3 | P2; `plan-ends-at-planned.test.mjs` "answered QUESTIONs are applied before the move" |
| PI step 8, "Three RETURNs" (`PI:730`) | step 0's count; the latest report's `cN` | no edit: it reads the count | AC-1, AC-3 | P15; `plan-ends-at-planned.test.mjs:146` |
| PI step 8, "Choose the mode" (`PI:637`) | the previous report's `Fingerprint` column | no edit: S's comment keeps its read-log rows | AC-3 | P3b; `re-review.test.mjs` pin 9 |
| PI, the wording loop (`PI:680-683`) | "a RETURN", the report's BLOCKERs and their numbers | no edit: RETURN is defined above it, numbers are kept | AC-3, TC-3 | P9, P10, P6; `blocker-loop.test.mjs` unedited |
| DR "Re-review" (`DR:99-109`) | the previous report, by the story's `cN` | Text 1.1e | TC-1 | R4, R14, R15; `re-review.test.mjs` |
| `run`, preconditions (`plugin/skills/run/SKILL.md:1092-1102`) | a comment by the reviewer opening `# Plan coverage:`; the comments opening `# QUESTION … of c<report>`; the reply `# QUESTIONs applied` | no edit: the three openings are unchanged, and a story with no QUESTION of its own gets a report with none | AC-3 | P2; `plan-ends-at-planned.test.mjs` "run reads the plan gate from the step and from the record" |
| PROCESS.md, "The plan gate" item 3 (`:199`), read by every skill as the contract | where the report is posted | Text 1.4 | AC-1 | P19; `plan-ends-at-planned.test.mjs:179` |
| DR step 1 and step 5 | the design doc's `## Compound rules`, where the prompt says | Fix 2: the pass list, "What you receive", step 5 | TC-2 | C4, C9, C10 |
| The planner, at step 4 and at "Trace it yourself first" | the skill's own rule for the table | Texts 2.1a, 2.1b, 2.2 | AC-2, TC-2 | C13a, C13b, C13c, C14, C15 |
| DR `## Sweeps read` | whether the section is there | Fix 2 | TC-2 | C11 |
| A person on the story's page | the story's own report | Fix 1 | AC-1 | R2 evidence of LWY-265.1 (a real gate on two stories) |

The later stories of the release read the `Story` column and `## Verdict per story` (LWY-417, LWY-422; the shared
contract, `## Names`). The names are the contract's and are not varied here.

### Blast radius

- `plugin/test/plan-ends-at-planned.test.mjs`: pins the opening of "Post the full report" (`:114`), step 0's
  paragraph (`:146`), `run`'s precondition (`:167`) and PROCESS item 3 (`:179`). LWY-265.1 keeps every pinned
  phrase and runs it unedited.
- `plugin/test/blocker-loop.test.mjs`: pins the wording loop and step 0's two sentences on `# BLOCKERs fixed`.
  LWY-265.1 edits neither and runs it unedited (TC-3).
- `plugin/test/re-review.test.mjs`: pins the read log, `## Earlier findings` (its heading line in the template and
  the bullet at `DR:107`) and the mode rules. LWY-265.1 adds a column and a bullet and runs it unedited.
- `plugin/test/round-trip.test.mjs`: scans PI and PROCESS for a count tied to a round trip. LWY-265.1's step 0
  sentences name coverage reports only; it runs the test.
- `plugin/test/plan-moves-on-its-own.test.mjs`: sentence patterns for the moves. LWY-265.1 adds sentences beside
  them, edits none, and runs it.
- `plugin/test/moves-when-asked.test.mjs`: the tally of `--step` and `--status` writes in PI. LWY-265.1 adds no
  such text; unaffected, because no command is added.
- `plugin/test/question-options.test.mjs`: pins `## Questions for the human` up to `## Not examined`. Unaffected,
  because that span is not edited; LWY-265.1 runs it.
- `plugin/test/planning-sweeps.test.mjs` and `planning-sweeps-more.test.mjs`: pin step 4's sweeps, the sweeps'
  bullet in the pass list, the "Done when" sentence, DR's sweeps sentence, the BLOCKER row's sweep phrase,
  "**where the sweeps are**" and `## Sweeps read` with "Where they were read". LWY-265.2 adds lines beside each
  and edits none, so both run unedited.
- `plugin/test/task-size.test.mjs`: no size word in DR's BLOCKER and QUESTION rows; the pass list's task-size
  bullet. LWY-265.2 adds a phrase with no size word and runs it.
- `plugin/test/self-check.test.mjs`: the planner's mapping is written nowhere. LWY-265.2's new trace step is
  worded without "the check" and runs the test unedited.
- `plugin/test/skills-wait.test.mjs`, `developer-interview.test.mjs`: unaffected, because no new text holds a
  raise and the interview is not edited; both tasks run them unedited (TC-3).
- `plugin/test/skill-descriptions.test.mjs`, `description-length.test.mjs`: unaffected, because no description
  changes.
- `scripts/build-targets.mjs --check`: `targets/agents/` holds a copy of PI (`targets/agents/skills/
  plan-implementation/SKILL.md`) and of the reviewer. Both tasks regenerate and commit it.
- The 20,000-character comment cap: a story's part is no longer than the whole report was.
- The four macOS failures the shared contract names ("Tests every task must keep green") are not this story's.

### Completeness

- No screen, so no phone frame.
- No migration.
- `run` keeps the plan branch current, merging the integration branch into it before the run starts, and reads
  "blocked by" as merged into the plan branch, not as a person's step.
