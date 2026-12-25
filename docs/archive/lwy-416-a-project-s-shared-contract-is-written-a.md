# LWY-416: a project's shared contract is written and reviewed before its stories are planned

The design doc for LWY-416 of the project "leeway-sdlc 0.3.3" (plan branch `feat/p_afd11b27-leeway-sdlc-0-3-3`, in
`leeway-run/leeway-sdlc`). It changes `plugin/skills/plan-implementation/SKILL.md` (PI),
`plugin/agents/sdlc-divergence-reviewer.md` (DR) and `plugin/PROCESS.md`. No screen.

The shared contract of this release is `docs/archive/afd11b27-shared-contract.md`. This doc cites it as "the
release's contract" and restates none of it: the file's path and required section, the mode `contract`, the
heading its report opens with, where it is posted, the inputs the planner gives and the build order are read
there. "A shared contract", without "the release's", is the thing this story teaches the plugin to make for any
project.

Line numbers are of the plugin at 0.3.2. LWY-265 and LWY-418 are built before this story and move them, so each
task finds its place by the heading and the sentence quoted here.

## What exists today

- **Each story is designed alone.** PI 335-336: the design doc is per story, "`<dir>/<story ref lower>-<slug>.md`".
  PI 338-339: "without it no task can see the constraints of its siblings" means the tasks of one story. Nothing
  names a document for a project.
- **The only producer and consumer rule is private and inside one story.** PI 607: "Map every field or capability
  one task uses to the task that builds it." PI 609: "The mapping is written nowhere".
- **The Plan record is the one place for what several stories share.** PI 197: an interview question that binds
  several "goes on their project's Plan record". PI 462: its description says it holds "one comment per nit and
  per status update, and any interview question that binds several stories".
- **The reviewer has two modes and one report.** DR 99-109 (`re-review`, `full`); DR 230, the report opens
  `# Plan coverage:`. DR 26-30 ends its inputs with "Nothing else, except on a later report for a story". Its
  process needs tasks: DR 138-147 makes a criterion with no task a BLOCKER, so it cannot review a document that
  has no tasks yet.
- **The reviewer is used once, at the end.** DR 3 (the description): "Use once per plan, at the end of
  plan-implementation, and again after every RETURN." PI 595: "The last step, once the whole hierarchy exists."
  PROCESS 29: the divergence reviewer owns "the coverage report".
- **One write is made as the reviewer.** PI 28-29: "The gate's coverage report is the one write made `--as
  <alias>/reviewer`."
- **Ordering gaps are within the plan the reviewer walks.** DR 178-180: "A task that builds on another ... when that
  other task is not marked as its blocker." Nothing says a name must be spelled one way.

## Decisions it rests on

- **LWY-424 e1.** What it means here: DR and PI are LWY-265's and LWY-418's when this story edits them, so findings
  already name a story and a departure is already something the planner asks.
- **The release's contract, "Decisions it rests on", last item** (decided in planning, from the code): the review of
  a shared contract is a mode of `sdlc-divergence-reviewer`, not a new agent.
- **The release's contract, "The shared contract file".** It settles the first of the story's two open questions
  for dev: a file of its own in the plans directory, not a section of the Plan record.
- **Settled from the code, the second open question for dev** (how the reviewer is told a story spans two
  repositories): it is not told by the planner. Each story's repository is on the story in Leeway
  (`issue.repository.fullName`, the field PI 544 already reads), and the reviewer reads the story itself. Nothing is
  added to its prompt for it, which keeps "Never your summary" whole. The contract file lives in the repository the
  planning session runs in, and a story of another repository cites it as `<owner/repo>: <path>`.
- **LWY-416 c1** (shaped without a question round): more than one story is the trigger, with no threshold; error
  codes and file shapes count as shared names; the contract holds no product decision.

## The design

### 1. When there is one, and what is in it (PI, a new section)

A new section, `## The shared contract`, after the interview's "Close it" (PI 321-326) and before `## 3. Write the
design doc` (PI 328). Its text:

> **A plan of more than one story gets one shared contract, written and reviewed before any of its stories is
> designed.** The plan's stories are the project's issues that are not `done` or `cancelled`, the Plan record aside,
> whether this session plans them or not. With one story there is none: this section is skipped, and nothing else in
> this skill changes.
>
> **When.** Once every story of the plan that step 1 does not hold has its `# Interview closed`. Until then no
> design doc is written for any of them.
>
> **What it is.** A file in the repo, versioned with the code, beside the design docs: `<dir>/<first 8 hex of the
> project id>-shared-contract.md`, `<dir>` being the *Plans directory*, whatever the plan step's `designDoc` says.
> With no project yet, run step 5.1 and step 5.2 now: the path needs the project id, and the review is posted on the
> Plan record. Its required section is `## Names`:
>
> | Name | Kind | Written by | Read by |
> |---|---|---|---|
>
> - **One row per name two stories share**, spelled exactly as it will be written: a field, an option label, a step
>   list, a file shape, an error code. `Kind` is one of those five, or `other: <what>`.
> - **`Written by` holds one story ref:** the story whose tasks build the name or change it. **`Read by` holds the ref
>   of every other story that uses it.**
> - A name the code already has, that no story of the plan changes, is not a row: it is read from the code.
> - **It holds no product decision.** A name the user sees (an option label, a step list, an error text) is in it
>   only as an acceptance criterion already words it, quoted, with its story and `AC-n`. Where two stories word it
>   differently, or none words it, the contract does not settle it: it is a departure ("The departures") or a
>   product gap (step 1) on the story whose words would change.
> - What else the stories must agree on (an order, a file two of them edit) may follow in sections of its own. It
>   restates no story.
>
> **Have it reviewed, alone.** Delegate to the **sdlc-divergence-reviewer**, fresh, with the marker and the way to
> read Leeway as step 8, "Delegate to the divergence reviewer", says, and pass only: `mode: contract`; the project
> id and the refs of the plan's stories, the held ones named as held; the contract's path; whether it can read
> Leeway. No design doc, no sweeps and no task-size guidance: none exists yet, and step 8's preconditions for a
> coverage review are not this mode's. Gate the reply as step 8, "Gate the reply", says, the read log holding every
> story of the plan and the contract file. Post the report whole on the Plan record, `--as <alias>/reviewer`
> (`comment add <Plan record> --stdin body`). It opens `# Shared contract review: PASS — <project id>` or
> `# Shared contract review: RETURN — <project id>`, and carries the file's fingerprint.
>
> **The verdict decides.** No story's design doc, technical criteria or task is written before the Plan record
> holds a `# Shared contract review: PASS` whose fingerprint is the file's now.
>
> **Where it stands, from the Plan record and the file.** The fingerprint is the first 12 hex characters of the
> SHA-256 of the file's bytes:
>
> ```sh
> node -e 'console.log(require("crypto").createHash("sha256").update(require("fs").readFileSync(process.argv[1])).digest("hex").slice(0,12))' <path>
> ```
>
> The latest comment on the Plan record opening `# Shared contract review:` is the review in force. The first row
> that fits decides:
>
> | The plan has | So |
> |---|---|
> | one story | no contract: carry on at step 3 |
> | no contract file | write it |
> | a file, and no review on the Plan record | have it reviewed |
> | a review in force whose fingerprint is not the file's | the file changed since: have it reviewed again, by a fresh reviewer |
> | a review in force that is a RETURN, with the file's fingerprint | fix in the file what its BLOCKERs name, then have it reviewed again. A BLOCKER that needs a decision is not fixed alone: its question goes out as the interview's next round, on the Plan record, naming the stories it binds. After two reviews in a row that returned it, with no PASS and no answer on the Plan record between them, no BLOCKER of the next RETURN is fixed alone: each is asked that way |
> | a review in force that is a PASS, with the file's fingerprint | carry on at step 3 |
>
> A report that came back and was not posted is lost with its session. The table then reads as if the review never
> ran, and it runs again.
>
> **After the pass the contract is cited, never restated.** A design doc (step 3) and a task (step 6) that use a
> shared name cite the file by its name and spell the name exactly as its row does. Neither repeats what the row
> says. A story of another repository cites it as `<owner/repo>: <path>`.
>
> **A change is made in the file first.** Change the row, and add a line under `## Changes`: the date, the name,
> what changed, and the stories of its `Read by`. Then read the design doc and the tasks of each story named again
> and bring them in line. The fingerprint no longer matches, so the table above has it reviewed again. A name
> found to be shared only later is a change too.

Why each sentence is worded as it is:

- "its question goes out", "each is asked that way": passive or without the verb "raise", so
  `skills-wait.test.mjs` reads no new raise. The question itself is an interview question on the Plan record, raised
  and waited on by the existing "The next round" text.
- The section is a `## ` heading with no `### ` inside it. `developer-interview.test.mjs` cuts the interview at
  `## 3. Write the design doc`, so this section falls inside its slice; with no `### ` heading it adds no part, and
  with no table inside "Where it stands, from Leeway alone" the six rows stay six.
- The fingerprint is of the file's bytes, read from disk, never pasted: the same reason DR 94-97 gives for a
  description.

### 2. Where the rest of PI reads it

- **Step 0, item 2, PI 28-29.** "The gate's coverage report is the one write made `--as <alias>/reviewer`." becomes
  "The reviewer's reports (the gate's coverage report, and the shared contract's review) are the only writes made
  `--as <alias>/reviewer`."
- **Step 3's guard, PI 330-333.** After LWY-418's added sentence: "Nor, in a plan of more than one story, before the
  shared contract passed its review ("The shared contract")."
- **Step 3, the design doc, PI 335-341.** After "Nothing in it is left open.": "Where the plan has a shared
  contract, the doc cites it by file name for every shared name it uses, and restates none of it."
- **Step 5, item 5, PI 508.** After "a sub-issue has no children.": "In a plan of more than one story no task is
  created before the shared contract passed its review."
- **Step 6, PI 571-574.** After the *Serves* sentence: "A task that uses a shared name cites the shared contract by
  file name under *What to build*, and spells the name as the contract does."
- **Step 8, "Trace it yourself first", PI 604-609.** One sentence before "The mapping is written nowhere": "In a
  plan with a shared contract, every shared name a task reads has a task that writes it, in this story or in the
  story its row's `Written by` names." It names no mapping, trace, check or map.
- **Step 8, "Delegate", PI 611-630.** Two list items. After the design doc's path: "The **shared contract's path**,
  or `none` for a plan of one story." The mode item (PI 626-627) gains at its start: "The mode is passed as `mode:
  <name>`." Its pinned words (per story, the previous report `cN`, `re-review`, `full`) stay.
- **"Done when", PI 756-760.** After "its design doc linked from it where the type asks for one": ", its shared
  contract in the *Plans directory* with a `# Shared contract review: PASS` on the Plan record whose fingerprint is
  the file's, where the plan has more than one story".

### 3. The reviewer (DR)

- **The description, DR 3.** "Use once per plan, at the end of plan-implementation, and again after every RETURN."
  becomes "Use at the plan gate, once per plan and again after every RETURN, and for the other plan reviews
  plan-implementation names by mode." The later modes (LWY-420, LWY-417) need no further edit to it.
- **"What you receive", DR 26-30.** The first paragraph gains "and the **shared contract's path**, or `none`". A
  new paragraph at the end of the section: "**A mode other than `full` or `re-review` has its own inputs, and
  nothing else.** The mode is given as `mode: <name>`. `contract`: the project id, the refs of the plan's stories
  with the held ones named, the shared contract's path, and how to read Leeway. No design doc, no sweeps and no
  task-size guidance come with it, and their absence is not a finding."
- **A new section, `## Mode contract: the shared contract alone`,** after "Re-review" (DR 99-109) and before "The
  process, in order". Its text:

  > When your prompt names the mode `contract`, there are no tasks and no design doc yet. You check one file
  > against the stories' bodies, and nothing of "The process, in order" applies. Read the file at the path given,
  > and every story of the plan in Leeway: its body, and its `issue.repository`. A held story is read and listed,
  > and its names count.
  >
  > The file passes when all six hold. Each one that fails is a BLOCKER, and a finding has only two tags here,
  > BLOCKER and NOTE: the contract holds nothing a person decides, so what would be a QUESTION is a BLOCKER that
  > says a decision is needed.
  >
  > 1. **The section is there.** `## Names`, with the header `Name | Kind | Written by | Read by`.
  > 2. **Every name has one writer.** `Written by` holds exactly one ref.
  > 3. **Every ref is a story of the plan,** in `Written by` and in `Read by`, as Leeway lists the project.
  > 4. **No shared name is missing.** List from the bodies yourself the names two stories both use (a field, an
  >    option label, a step list, a file shape, an error code). One that is not a row is a BLOCKER, unless the code
  >    already has it and no story changes it: check the code.
  > 5. **No story words a name differently.** A body that spells a row's name another way is a finding, not a
  >    variant.
  > 6. **It holds no product decision.** A name the user sees is quoted from an acceptance criterion the row
  >    names. One that no criterion words, or that the file words differently from the criterion, is a BLOCKER.
  >
  > A row whose `Read by` is empty is a NOTE: the name is not shared. A name written in one repository and read
  > in another is a NOTE naming both. **RETURN** on any BLOCKER, **PASS** otherwise. Compute the file's
  > fingerprint from its bytes, with the command below, and put it in the report.

  followed by the fingerprint command of section 1 in a `sh` fence.
- **In the modes `full` and `re-review`:** step 1 (DR 113-116) gains "and the shared contract, when your prompt
  gives its path". Step 6 gains a bullet after LWY-418's "Departures":

  > - **Shared names.** With a shared contract in your prompt: a task that reads a name of the contract when no
  >   task of the story its row's `Written by` names writes it is a BLOCKER on the reading story, and so it is when
  >   that story has no tasks yet. A design doc or a task that spells a name of the contract another way, or says
  >   of it something its row does not, is a BLOCKER: a finding, never a variant. One that uses a name of the
  >   contract and does not cite the file is a BLOCKER. A name two stories' tasks both use that is not a row is a
  >   BLOCKER. A plan of more than one story with `none` for the path, or whose Plan record holds no `# Shared
  >   contract review: PASS` with the fingerprint the file has now, is a BLOCKER on every story traced. A
  >   restatement that agrees with its row word for word is a NOTE.

  To judge the first case the reviewer reads the tasks of the writing story in Leeway even when that story is not
  one it was asked to trace, and logs them in the read log.
- **"Findings", the BLOCKER row (DR 200).** Appended: "; a contract name a task reads that no task writes; a
  contract name spelled or described otherwise than its row; a contract name used with no citation of the file; a
  shared name the contract lacks; a plan of more than one story with no shared contract that passed its review".
- **"The report".** In the existing template, one line under the read log: "**Shared contract:** `<path>` and its
  fingerprint, or `none`." A second fenced template after the existing one, under the line "In the mode
  `contract` the report is this instead":

  ```markdown
  # Shared contract review: PASS | RETURN — <project id>

  <proof of life output, verbatim>

  **Contract:** `<path>` · **Fingerprint:** `<12 hex>`

  ## Read log
  | Item | Kind | Title, verbatim | Read via | Repository | Fingerprint |
  |---|---|---|---|---|---|

  ## Names
  | Name | Kind | Written by | Read by | Status |
  |---|---|---|---|---|
  | | | `<story>` | `<story>`, `<story>` | holds / no writer / two writers / not a story of the plan / worded otherwise in `<story>` / a product decision / not shared |

  ## Shared names the contract lacks
  | Name | Stories | Where each uses it |
  |---|---|---|
  Write "none", with the stories read.

  ## Findings
  | # | Tag | Stories | Finding | Location | What would close it |
  |---|---|---|---|---|---|
  | 1 | BLOCKER / NOTE | | | | |

  ## Not examined

  ## Summary
  ```

  The heading is the release's contract's, byte for byte, and no line of it opens `# Plan coverage:`.

### 4. PROCESS.md

- **"The cast", the divergence reviewer's row, PROCESS 29.** "the coverage report: ..." gains at its end: "; for a
  plan of more than one story, the review of its shared contract before any story is designed".
- **The `plan` step row, PROCESS 129.** After LWY-418's sentence: "A plan of more than one story first writes one
  shared contract of the names its stories share, and has it reviewed, before any design doc (`plan-implementation`,
  "The shared contract")."
- **"The cast", PROCESS 62-63.** "(planning as `<alias>/planner`, the plan gate's report as `<alias>/reviewer`)"
  becomes "(planning as `<alias>/planner`, the divergence reviewer's reports as `<alias>/reviewer`)".
- **"The plan gate", a paragraph before the numbered list (before PROCESS 194):** "**A plan of more than one story
  passes one review before that.** Its shared contract, a file of every name two stories share with the story that
  writes each and the stories that read it, is reviewed alone by the divergence reviewer in the mode `contract`,
  before any design doc or task. The report is a comment on the Plan record opening `# Shared contract review:`.
  At the plan gate a task that reads a shared name no task writes, and a name spelled otherwise than the contract
  spells it, are BLOCKERs." The numbered items are not edited.
- **"Records", a new row after LWY-418's `departures` row:** "| shared contract | the file `<plans
  directory>/<first 8 hex of the project id>-shared-contract.md`, for a plan of more than one story; its review a
  comment on the Plan record by `<div>/reviewer` opening `# Shared contract review:`, carrying the file's
  fingerprint, latest wins |".

`plugin/skills/run/SKILL.md` is not edited. `run` reads a story's step, its coverage report on the story and its
QUESTIONs (RUN 1092-1102); the contract's review is on the Plan record under another heading. An implementer
reaches the contract the way it reaches the design doc: through the path its task cites.

## Tradeoffs

- **A file, not a section of the Plan record.** A file is versioned with the code and is read by an implementer
  from a path in its task. The cost is that its state is in two places (the file, and its review on the Plan
  record); the fingerprint is what ties them.
- **The fingerprint instead of a reply.** The wording loop marks a fixed report with a `# BLOCKERs fixed` reply.
  Here the file's own hash says whether the review in force is of the file as it is, so no new comment opening is
  needed and a session that ended anywhere leaves a state the table can read.
- **Only two tags in the mode `contract`.** The heading the release's contract gives has no PASS WITH DECISIONS, and
  the contract may hold no product decision, so nothing in it is a person's to choose between; a BLOCKER that needs
  one goes out as an interview question, which the skill already has.
- **A reader's plan waits for its writer's tasks.** "No task writes it" cannot be shown false while the writing
  story has no tasks, so the reading story is returned until it has. That makes writers planned first, which is the
  order LWY-421 then states. Until LWY-421 is built the planner finds that order by being returned once.
- **The reviewer reads another story's tasks for one check.** It is the least that delivers AC-3's first rule in
  this story. The full check between finished plans stays LWY-417's.
- **Names already in the code are left out.** The table's last two columns hold story refs (the release's
  contract), so a name no story writes has no row. A plan in which two stories only read an existing field relies
  on the code for it.
- **A text pin proves what the skill says, not what a session does.**

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| A report of the new mode opens `# Plan coverage:`, is counted toward "Three RETURNs" and read by `run` as the gate | LWY-416.1 | `plugin/test/shared-contract-reviewer.test.mjs`: the file has exactly one line opening `# Plan coverage:`, and the second template opens `# Shared contract review: PASS \| RETURN — <project id>` | R1 |
| In the mode `contract` the reviewer runs the coverage process and returns a BLOCKER per criterion, there being no tasks | LWY-416.1 | pin: the section says "nothing of "The process, in order" applies" and that the missing design doc, sweeps and guidance are "not a finding" | R1 |
| A story's own spelling of a name is let through as a variant | LWY-416.1 | pin: "a finding, not a variant" in the mode's rule 5, and "a finding, never a variant" in the "Shared names" bullet | R1 |
| A task reads a shared name nobody writes and the plan passes | LWY-416.1 | pin: the first sentence of the "Shared names" bullet, with "and so it is when that story has no tasks yet" | R1 |
| A product decision is made in the contract, unseen by the product owner | LWY-416.1, LWY-416.2 | pins: the mode's rule 6 (DR); "It holds no product decision" with the departure and gap routes (PI) | R1 |
| The agent's description still says "once per plan, at the end" and a harness withholds the agent before the design | LWY-416.1 | pin: the description holds "for the other plan reviews plan-implementation names by mode" and no "at the end of plan-implementation" | R1 |
| A design doc or a task is written before the contract passed | LWY-416.2 | `plugin/test/shared-contract.test.mjs`: step 3's guard, step 5.5's sentence and "The verdict decides", one pin each | R1 |
| The contract is changed after its review and stories are planned against the unreviewed text | LWY-416.2 | pin: the table's row "a review in force whose fingerprint is not the file's" | R1 |
| A session that ended between writing the file and its review, or between the review and its post, skips the review | LWY-416.2 | pins: the rows "a file, and no review on the Plan record" and the sentence "A report that came back and was not posted is lost" | R1 |
| The review loops without end on a contract nobody can fix alone | LWY-416.2 | pin: "After two reviews in a row that returned it ... no BLOCKER of the next RETURN is fixed alone" | R1 |
| A plan of one story is slowed or changed | LWY-416.2 | pin: "With one story there is none: this section is skipped, and nothing else in this skill changes", and the table's first row | R1 |
| The new section adds a row or a part to the interview's pinned table | LWY-416.2 | `developer-interview.test.mjs` green, unedited | R1 |
| A new active "raise" with no registered wait | LWY-416.2 | `skills-wait.test.mjs` green, unedited | R1 |
| A harness for another agent runs an old reviewer file that does not know `mode: contract` | no task of this story: the release chore's notes say to run `sync-repo` | named in the release notes; stated as a limit | R2, stated limit |

## Compound rules

| Rule | Where in the code | Condition | The check in which only it fails | Task |
|---|---|---|---|---|
| A shared contract passes its review | DR, "Mode contract" (built here) | the `## Names` section and header are there | pin: rule 1 | LWY-416.1 |
| | | every name has exactly one writer | pin: rule 2 | LWY-416.1 |
| | | every ref is a story of the plan | pin: rule 3 | LWY-416.1 |
| | | no shared name is missing | pin: rule 4, with its one accepted case (the code has it and no story changes it) | LWY-416.1 |
| | | no story words a name differently | pin: rule 5 | LWY-416.1 |
| | | it holds no product decision | pin: rule 6 | LWY-416.1 |
| A plan's shared names pass the gate | DR step 6, "Shared names" (built here) | every name a task reads has a writing task | pin: sentence 1 | LWY-416.1 |
| | | every name is spelled and described as its row | pin: sentence 2 | LWY-416.1 |
| | | every use cites the file | pin: sentence 3 | LWY-416.1 |
| | | every name two stories' tasks share is a row | pin: sentence 4 | LWY-416.1 |
| | | the contract passed, with the fingerprint the file has now | pin: sentence 5 | LWY-416.1 |
| Step 3 may start, in a plan of more than one story | PI, "The shared contract" (built here) | the file exists | pin: row "no contract file" | LWY-416.2 |
| | | the review in force is of the file as it is | pin: row "whose fingerprint is not the file's" | LWY-416.2 |
| | | the review in force is a PASS | pin: row "a RETURN, with the file's fingerprint" | LWY-416.2 |
| A plan needs a shared contract | PI, "The shared contract" | it has more than one story that is not `done` or `cancelled`, the Plan record aside | pin: the first paragraph; the accepted case is the table's first row | LWY-416.2 |

## Sequence

1. LWY-416.1: the reviewer's mode `contract`, its report, and the shared-name findings at the gate. Blocked by the
   last task of LWY-418 (the release's contract, "Build order").
2. LWY-416.2: the planning skill writes the contract, has it reviewed and holds the stories to it; PROCESS records
   it. Blocked by LWY-416.1, since both regenerate `targets/agents/`.

## Sweeps

### Read paths

Who reads each thing this story adds:

- The contract file: PI "The shared contract" (its fingerprint), DR in the mode `contract`, DR step 1 and step 6 at
  the gate, and an implementer through its task. PI is LWY-416.2's, pinned in `shared-contract.test.mjs`; DR is
  LWY-416.1's, pinned in `shared-contract-reviewer.test.mjs`. LWY-417 reads it too (the release's contract, "The
  reviewer's modes").
- `# Shared contract review:` on the Plan record: PI's table "Where it stands, from the Plan record and the file"
  (LWY-416.2), DR's "Shared names" bullet (LWY-416.1). LWY-421 and LWY-417 read it too (the release's contract,
  "Comment openings").
- The fingerprint in the review: PI's table and DR's bullet, both computed by the one printed command; each test
  file runs that command on a fixed input and compares the 12 characters, as `re-review.test.mjs` pin 1 does.
- `mode: contract` in the delegation: DR "What you receive" and the new section (LWY-416.1). PI passes it
  (LWY-416.2).
- The shared contract's path, or `none`, in the gate's delegation: DR "What you receive" and step 6 (LWY-416.1). PI
  "Delegate" passes it (LWY-416.2).
- `run`: reads none of it. `plan-ends-at-planned.test.mjs` and `run-refusals.test.mjs` stay unedited.

### Blast radius

- `plugin/test/developer-interview.test.mjs`: unaffected, because the new section is a `## ` heading with no `### `
  inside it and no pinned sentence is edited; step 3's guard keeps its two pinned sentences. LWY-416.2 runs it
  unedited.
- `plugin/test/skills-wait.test.mjs`: unaffected, because no new sentence holds an active "raise" or a turn-ending
  word. LWY-416.2 runs it unedited.
- `plugin/test/re-review.test.mjs`: unaffected, because "Re-review", the three pinned blocks of "What you receive",
  the first fenced template (the one its `reportTemplate` reads, being the first after "## The report") and PI's
  mode item keep their pinned words. The second template comes after the first, so the regex still takes the
  first. LWY-416.1 and LWY-416.2 run it.
- `plugin/test/planning-sweeps.test.mjs`, `planning-sweeps-more.test.mjs`, `task-size.test.mjs`: the BLOCKER row
  gains text with no sweep word moved and no size word; the delegation list keeps the sweeps item and the
  task-size item. LWY-416.1 and LWY-416.2 run them.
- `plugin/test/self-check.test.mjs`: unaffected, because the sentence added to "Trace it yourself first" names no
  mapping, trace, check or map. LWY-416.2 runs it.
- `plugin/test/moves-when-asked.test.mjs`: unaffected, because no `--step` or `--status` write is added.
- `plugin/test/plan-moves-on-its-own.test.mjs` and `moves-when-asked.test.mjs` read "The cast": the sentence at
  PROCESS 62-63 changes four words; the paragraph "A move the person asks for" is not edited. LWY-416.2 runs both
  and updates a pin only if one quotes "the plan gate's report as `<alias>/reviewer`".
- `plugin/test/no-markers.test.mjs`: the agent file gains no HTML comment.
- `plugin/test/no-allow-rules.test.mjs` scans PROCESS for printed calls: the new PROCESS text prints none.
- `plugin/test/skill-descriptions.test.mjs`: PI's description is not edited. The agent's description changes and
  gets shorter by the words it loses and longer by the ones it gains; LWY-416.1 keeps it under 1,024 characters and
  runs `description-length.test.mjs`.
- `plugin/test/report-per-story.test.mjs`, `compound-rules.test.mjs`, `departures-reviewer.test.mjs`,
  `departures.test.mjs` (new in this release, from LWY-265 and LWY-418): the new bullet and template follow theirs
  and edit none of their sentences. Both tasks run them.
- LWY-265's precondition "no `## Compound rules` section, no delegation" is for a coverage review. LWY-416.2's text
  says step 8's preconditions are not the mode `contract`'s, and pins it.
- `scripts/build-targets.mjs --check`: both tasks regenerate `targets/agents/`. DR goes into seven copies.
- `plugin/skills/sdlc-install/scaffold/CONFIG.md.tmpl` (the *Plans directory* row) is not edited: a change there
  reaches no repo already installed, and the path is stated in the skill.
- `plugin/skills/sync-repo/SKILL.md`: unaffected, because no copied file changes. For agents other than Claude
  Code the reviewer's file is in the kit a repo syncs: the release chore's notes name it.
- The caps the touched flow already has: a comment's 20,000 characters (a review over it goes across the comment
  and a reply, as PI 663-664 says of a coverage report).
- No migration. Nothing was timed.

### Completeness

- No screen, so no phone frame.
- No migration, so no rollout order.
- `run` keeps the plan branch current, merging the integration branch into it before the run starts, and reads
  "blocked by" as merged into the plan branch, not as a person's step.
- A project planned before this release has no shared contract. Planning one more story into it makes the plan one
  of more than one story when another is not yet done, and the contract is written then, for the stories not done.
