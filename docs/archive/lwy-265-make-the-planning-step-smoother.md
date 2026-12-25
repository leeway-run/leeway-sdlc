# LWY-265: make the planning step smoother

The design doc for LWY-265 of the project "leeway-sdlc 0.4.0" (plan branch `feat/p_3053d7c3-leeway-sdlc-0-4-0`, in
`leeway-run/leeway-sdlc`). Two fixes to the plan gate, in `plugin/skills/plan-implementation/SKILL.md` and
`plugin/agents/sdlc-divergence-reviewer.md`. No screen.

## Decisions it rests on

- **LWY-265 e1**: the two skill fixes only. Questions stay in Leeway, and the limit of two automatic rounds after
  the gate's first report stays.
- **LWY-265 c4** (interview closed, settled from the repo): each rule of a skill is held by the skill's own steps
  and by a text pin in `plugin/test/`, as `self-check.test.mjs` and `shared-rule-question.test.mjs` do. No script
  and no new hook.

## What happens today

- **One report, one verdict, many stories.** The reviewer's report has one verdict line for the plan
  (`sdlc-divergence-reviewer.md:230`, "# Plan coverage: … — <plan or story id>") and one findings table whose rows
  carry a location, not a story (`:267-270`). The skill says to post it "on each story it covers: every row of
  that story's coverage table, every finding" (`plan-implementation/SKILL.md:661-662`). So every story receives
  every finding, and a RETURN caused by one story's BLOCKER holds every story at the gate.
- **The per-condition rule is a sentence, not a step.** "A rule made of conditions gets one row per condition"
  sits in the hazard-register prose (`SKILL.md:406-409`). Nothing before the delegation checks it was done, and
  the reviewer finds the missing conditions one review at a time (`sdlc-divergence-reviewer.md:161-170`).

## Fix 1: a story gets only its own report

**The reviewer says which story each line counts against.** In `sdlc-divergence-reviewer.md`, "The report":

- The findings table gains a **Story** column, after the tag. Every finding names exactly one story ref of the
  plan. A finding about something shared (the project, the design doc, a sweep) is written once per story it
  holds back, each row naming that story and what in it is affected; a shared finding that holds back no story is
  a NOTE on the first story of the read log and says so.
- The hazards table and the compound-rules table gain the same column (the owning task's story).
- A new section, `## Verdict per story`, before `## Findings`: one row per story traced, `Story | BLOCKERs |
  QUESTIONs | Verdict`, the verdict by "Verdict rules" applied to that story's findings alone. The title line's
  verdict stays the worst of them, so a report is still read at a glance.
- "Verdict rules" gains one sentence: with more than one story, the rules are applied per story.

**The planner cuts the report by that column.** In `plan-implementation/SKILL.md`, "Post the full report":

- The comment on story S holds, in the report's own order and wording: the title line with S's verdict from
  `## Verdict per story`; the proof of life; the read-log rows of S, of S's tasks and of what is shared (the
  project, the Plan record, the design doc); S's rows of earlier findings, coverage, tasks serving no criterion,
  hazards and compound rules; S's row of the verdict table; S's findings and their questions; and "Sweeps read",
  "Not examined" and "Summary" whole. No row that names another story.
- Nothing is dropped from the report as a whole: every row lands on the story it names.
- **Every move reads S's verdict.** `ready` on a PASS, the wording loop on a RETURN, the QUESTIONs: each is decided
  from S's row, never from the title line.
- **"Gate the reply"** gains one check: every finding names a story of the plan, and the verdict table has a row
  per story traced. A report without them is a truncated report, by the table that section already has: re-spawn.

A plan of one story is unchanged in effect: its one row is the report.

## Fix 2: rules made of conditions are tabled before the first review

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

**Where the skill holds it:**

- Step 4: the sentence at `SKILL.md:406-409` stays and points to the section; a short subsection "Compound rules"
  after the hazard register says what goes in it.
- Step 8, "Trace it yourself first", gains its last step: for every AC and TC clause, name the rule in the code it
  depends on; a rule with more than one condition is in the table, one row each.
- Step 8, "Delegate to the divergence reviewer": a new first line. **No `## Compound rules` section, no
  delegation**: write it first. A table with a condition that has no check, or one check for two conditions, is
  not sent either. The location of the section is passed with the sweeps' location.
- "Done when" names the section.
- The reviewer (`sdlc-divergence-reviewer.md`, step 5) reads the section as the planner's claim, still lists the
  conditions from the code itself, and reports a missing section as a BLOCKER, as it does a missing sweep. Its
  "Sweeps read" line gains the section: present or missing.

A re-review is not a first review: the rule applies to every delegation, so a plan returned for another reason
cannot lose its table on the way back.

## Boundaries

- Where questions go, the wording loop and its two automatic rounds: unchanged (AC-3). No sentence of "The
  wording loop" or "Where the human is asked" is edited.
- The reviewer's process for finding conditions is unchanged; it gains an input and a column.
- `shape-feature`, `run` and the task reviewers: untouched.
- Reports already posted keep their form. A re-review of a story whose previous report has no Story column reads
  that report as it reads one today.

## Tradeoffs

- **The reviewer attributes, the planner cuts.** The planner is the one reader who cannot judge its own plan, so
  it must not decide which story a finding belongs to. The cost is a wider findings table.
- **A shared finding is repeated per story it holds back.** It is the only honest way to keep "a story is counted
  as returned only for findings of its own" when the fault is in something shared. The reviewer has to say what in
  each story is affected, which stops a blanket copy.
- **A section in the design doc, not a script.** c4 settled it. A text pin proves the skill says it; it cannot
  prove a session did it. The delegation precondition and the reviewer's BLOCKER are the two places a skipped
  table is caught before a round is lost.
- **"none" costs a few lines on most plans.** That is the price of a section whose absence means something.

## Sequence

1. LWY-265.1: the reviewer's Story column and verdict table; the planner posts each story its own part and moves
   it on its own verdict.
2. LWY-265.2: the `## Compound rules` section, the trace step, the delegation precondition, the reviewer's read.
   Blocked by 1, because both edit the same two files.

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| A story still receives another story's findings | LWY-265.1 | `plugin/test/report-per-story.test.mjs`: "Post the full report" says only the rows naming the story, and no longer says "every finding" without it | R1 |
| A finding is lost in the cut | LWY-265.1 | text pin: the reviewer's findings each name exactly one story; "Gate the reply" refuses a report where one does not | R1 |
| One story's BLOCKER still holds the others | LWY-265.1 | text pin: the move to `ready`, the wording loop and the QUESTIONs each name the story's own row of `## Verdict per story` | R1 |
| A shared finding is copied to every story blindly | LWY-265.1 | text pin on the reviewer: a shared finding is written per story it holds back, saying what in that story is affected | R1 |
| The report's new columns break a re-review | LWY-265.1 | `re-review.test.mjs` green; a pin that a previous report with no Story column is read as today | R1 |
| A plan goes to review without the table | LWY-265.2 | `plugin/test/compound-rules.test.mjs`: the delegation section opens with the precondition, before "Delegate to" | R1 |
| The table is written from the story, not the code | LWY-265.2 | text pin: "from the code" in the section's rule and in the trace step | R1 |
| One check stands for two conditions | LWY-265.2 | text pin: one row per condition, and a table with a shared check is not sent | R1 |
| A type with no design doc has nowhere to put it | LWY-265.2 | text pin: the `# Sweeps` comment carries the section | R1 |
| The two-round limit or the no-terminal rule shifts | LWY-265.1, LWY-265.2 | `blocker-loop.test.mjs`, `developer-interview.test.mjs` and `skills-wait.test.mjs` green with no edit to them (`git diff --stat` shows none) | R1 |

## Compound rules

| Rule | Where in the code | Condition | The check in which only it fails | Task |
|---|---|---|---|---|
| A story's verdict | `plugin/agents/sdlc-divergence-reviewer.md:213-219` | a BLOCKER of its own → RETURN | pin: a story with one BLOCKER and no QUESTION reads RETURN while a second story with none reads PASS | LWY-265.1 |
| | | no BLOCKER, a QUESTION of its own → PASS WITH DECISIONS | pin: the second row of the rule, per story | LWY-265.1 |
| | | neither → PASS | pin: the third row, per story | LWY-265.1 |
| The plan may be delegated | `plan-implementation/SKILL.md`, "Delegate to the divergence reviewer" (built here) | the section exists | pin: no section, no delegation | LWY-265.2 |
| | | every condition has a check | pin: a condition with no check is not sent | LWY-265.2 |
| | | no check serves two conditions | pin: a shared check is not sent | LWY-265.2 |

## Sweeps

### Read paths

- The reviewer's report is read by `plan-implementation` in three places: "Gate the reply", "Post the full
  report" (the move, the loop) and "The QUESTIONs". All three are LWY-265.1's.
- A posted report is read again by the next reviewer as the previous report (`sdlc-divergence-reviewer.md`,
  "Re-review"): LWY-265.1 states how one with and one without the Story column is read.
- `run` reads a story's status, never the report: no change.
- The design doc's sections are read by the reviewer (step 1) and by implementers through the task: LWY-265.2 adds
  the section to what the reviewer is pointed at.

### Blast radius

- `plugin/test/re-review.test.mjs` pins the report's read log, `## Earlier findings` and the tag rules: LWY-265.1
  runs it and adds nothing that changes those sections.
- `plugin/test/question-options.test.mjs` pins `## Questions for the human`: untouched text; LWY-265.1 runs it.
- `plugin/test/planning-sweeps.test.mjs` and `planning-sweeps-more.test.mjs` pin step 4's three sweeps, step 8's
  delegation list and "Done when": LWY-265.2 adds a line to the delegation list and to "Done when", and updates
  the pins that quote them.
- `plugin/test/task-size.test.mjs` pins the task-size line of the delegation list: LWY-265.2 runs it.
- `plugin/test/plan-moves-on-its-own.test.mjs` pins "a PASS moves the story to `ready` with a comment naming the
  report cN and the verdict": LWY-265.1 keeps the sentence and adds whose verdict; it updates the pin if the
  quoted phrase moves.
- `plugin/test/blocker-loop.test.mjs` pins the wording loop inside "Post the full report": LWY-265.1 edits the
  section's first paragraph only and runs it unchanged.
- `plugin/test/self-check.test.mjs` pins that the planner's mapping is written nowhere: LWY-265.2's table is a
  list of rules and checks, not the criterion-to-task mapping; it runs the test, and the section's text says the
  difference in one sentence.
- `plugin/test/description-length.test.mjs`, `agent-descriptions`: the agent's description does not change.
- `scripts/build-targets.mjs --check`: both tasks regenerate `targets/agents`; the reviewer's file is also built
  into each agent's wiring.
- The 20,000-character comment cap: a per-story report is shorter than today's, never longer.

### Completeness

- No screen, so no phone frame.
- No migration.
- `run` keeps the plan branch current, merging the integration branch into it before the run starts, and reads
  "blocked by" as merged into the plan branch, not as a person's step.
