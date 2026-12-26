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
- **LWY-416 e1.** What it means here: the contract covers the stories being planned and the ones planned already.
  A story of the project nobody has started to plan is not waited for; its names come in as a change when it is
  planned.
- **LWY-416 e2.** What it means here: a name the code already has, that the stories only read, gets no row.

## The design

### 1. When there is one, and what is in it (PI, a new section)

Changed while LWY-416.2 was built: the text says that the third check of the gate asks for no row but the stories' and
the file's (S41), because a report of the mode `contract` reads no task and was judged a hallucination by that check
as written (TC-3); that a project with no Plan record gets one (S42), because the report is posted there (TC-1); and
that a change reads the writing story's design doc and tasks again (S43), because a renamed name left them writing the
old one (AC-3, first rule); that a `TC-n` wording a name otherwise is corrected on its story, in a returned review
(S47, S47a) and in a change (S23, S43), because the review reads the technical criteria and could otherwise only be
passed by undoing a rename (AC-2, AC-3). Also that the design doc and tasks of a story whose `TC-n` is corrected are
brought in line too (S47b: "The design doc and the tasks of a story whose `TC-n` is corrected this way are read again
and brought in line too."), because the row does not change and no other sentence reaches them (AC-3, second rule);
and that a session carrying on at step 3 on a PASS first reads those a story already has (S22d), because a story
planned before the contract may differ only there, which the review does not read, and a session may have ended before
they were read (AC-2, AC-3). Also that what is built is not respelled (S22e) and that a row spelled otherwise than
it was built takes the built spelling or is renamed by a task still to be built (S22f), because a respelled `done`
story or task reads as writing a name that no code writes, so the gate would pass it (AC-3, first rule).

A new section, `## The shared contract`, after the interview's "Close it" (PI 321-326) and before `## 3. Write the
design doc` (PI 328). Its text:

> **A plan of more than one story gets one shared contract, written and reviewed before any of its stories is
> designed.** The plan's stories are the project's issues that this session plans or that are planned already: one
> with a `# Interview closed` comment, or with tasks. A `cancelled` issue is not counted; a `done` story is. The Plan record
> is not counted. A story of the project that nobody has started to plan is not counted yet: its names come into
> the contract when it is planned ("A change is made in the file first"). With one story there is none: this
> section is skipped, and nothing else in this skill changes.
>
> **When.** Once every story this session plans that step 1 does not hold has its `# Interview closed`. A story
> this session does not plan is not waited for and is not interviewed here. Until then no design doc is written
> for any story this session plans. Where the project has a contract already, read each story this session plans
> against it first and make the changes it needs ("A change is made in the file first").
>
> **What it is.** A file in the repo, versioned with the code, beside the design docs: `<dir>/<first 8 hex of the
> project id>-shared-contract.md`, `<dir>` being the *Plans directory*, whatever the plan step's `designDoc` says.
> With no project yet, run step 5.1 and step 5.2 now: the path needs the project id, and the review is posted on the
> Plan record. In a project that has no Plan record, run step 5.2 now. Its required section is `## Names`:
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
>   restates no story, and it holds no product decision either.
>
> **Have it reviewed, alone.** Delegate to the **sdlc-divergence-reviewer**, fresh, with the marker and the way to
> read Leeway as step 8, "Delegate to the divergence reviewer", says, and pass only: `mode: contract`; the project
> id and the refs of the plan's stories, the held ones named as held; the contract's path; whether it can read
> Leeway. Where it cannot, paste the verbatim description of every story of the plan, each with its repository, and
> the latest `# Technical criteria` comment of every story whose body points to one. No design doc, no sweeps, no
> `# Departures` `cN`, no previous report and no task-size guidance: none belongs to this review, and step 8's
> preconditions for a coverage review, its `## Compound rules` section among them, are not this mode's.
>
> Gate the reply by the first three checks of step 8, "Gate the reply": the report is the agent's final message
> with its proof of life and a read log, `git status --short` is what it was, and the read log holds every story of
> the plan and the contract file. The third check asks for no other row here: a project, a task or a `# Technical
> criteria` comment with no row is no fault. The checks **Every finding names a story** and **Every traced story has a
> verdict** are the coverage report's and are not applied: this report has one verdict and names its stories in a
> `Stories` column, and that is not a truncated report.
>
> Post the report whole on the Plan record, `--as <alias>/reviewer` (`comment add <Plan record> --stdin body`). One
> over the 20,000-character comment cap goes across the comment and a reply (`comment add <Plan record> --parent cN
> --stdin body`), never cut. It opens `# Shared contract review: PASS — <project id>` or
> `# Shared contract review: RETURN — <project id>`, and carries the file's fingerprint.
>
> **The verdict decides.** No story's design doc, technical criteria or task is written unless the latest comment
> on the Plan record opening `# Shared contract review:` is a PASS whose fingerprint is the file's now. An earlier
> PASS under a later RETURN does not count.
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
> | a review in force that is a RETURN, with the file's fingerprint | fix in the file what its BLOCKERs name, then have it reviewed again. A `TC-n` that words a name otherwise than a row that is right is corrected in the story's body, not taken into the row: that correction is written before the pass. Where the story's `TC-n` are in a `# Technical criteria` comment, they are moved to the body with that correction, as "A story whose criteria are in a comment" says. The design doc and the tasks of a story whose `TC-n` is corrected this way are read again and brought in line too. A BLOCKER that needs a technical decision is not fixed alone: its question goes out as the interview's next round, on the Plan record, naming the stories it binds. One that needs a product decision is never settled in the file: it goes the way "It holds no product decision" gives, on the story whose words would change. After two reviews in a row that returned it, with no PASS and no answer on the Plan record between them, no BLOCKER of the next RETURN is fixed alone: each is asked one of those two ways |
> | a review in force that is a PASS, with the file's fingerprint | carry on at step 3 |
>
> A report that came back and was not posted is lost with its session. The table then reads as if the review never
> ran, and it runs again.
>
> **After the pass the contract is cited, never restated.** A design doc (step 3) and a task (step 6) that use a
> shared name cite the file by its name and spell the name exactly as its row does. Neither repeats what the row says.
> A story of another repository cites it as `<owner/repo>: <path>`. Before it carries on at step 3 on a PASS, a
> session reads the design doc and the tasks that a story of the plan already has against the file and brings them in
> line: each shared name spelled as its row does, and the file cited. No name in a `done` task, or in the design doc
> or the tasks of a `done` story, is respelled, here, after a correction or on a change: they record what was built.
> Where a row spells a name otherwise than a `done` story or task built it, the row takes the built spelling, or a
> task still to be built renames it and the row's `Written by` holds that task's story.
>
> **A change is made in the file first.** Change the row, and add a line under `## Changes`: the date, the name,
> what changed, and the stories of its `Read by`. Then read the design doc, the technical criteria and the tasks of
> each story named again and bring them in line. The design doc, the technical criteria and the tasks of the story in
> the row's `Written by` are read again and brought in line too. The
> fingerprint no longer matches, so the table above has it reviewed again. A name
> found to be shared only later is a change too. A story planned into the project after the contract passed is a
> change too: add its ref to the `Read by` of every row whose name it uses, and a row for each name it shares with
> another story that is not one yet. Where it uses no shared name the file is not changed, and the review in force
> stands.

Why each sentence is worded as it is:

- "its question goes out", "each is asked": passive or without the verb "raise", so `skills-wait.test.mjs` reads no
  new raise. The question itself is an interview question on the Plan record, raised and waited on by the existing
  "The next round" text. A product decision goes out by step 1's gap path or by "The departures", which have their
  own registered waits.
- The section is a `## ` heading with no `### ` inside it. `developer-interview.test.mjs` cuts the interview at
  `## 3. Write the design doc`, so this section falls inside its slice (and inside its `part('Close it')`, which
  only matches sentences and forbids none); with no `### ` heading it adds no part, and with no table inside
  "Where it stands, from Leeway alone" the six rows stay six.
- The fingerprint is of the file's bytes, read from disk, never pasted: the same reason DR 94-97 gives for a
  description.
- The two checks named in "Gate the reply" are LWY-265's bullets, named by their bold openings. A contract review
  has neither a `Story` column nor a `## Verdict per story`, so without this sentence LWY-265's "Truncated report"
  row would re-spawn every one.
- "Which stories count" is written as separate sentences so that each condition has a pin of its own.

### 2. Where the rest of PI reads it

Changed while LWY-416.2 was built: the sentence of "Trace it yourself first" (S31) no longer counts a write in the
reading story, because "Shared names" (section 3) returns a plan in which the story its row's `Written by` names has no
writing task (AC-1, AC-3).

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
  plan with a shared contract, every shared name a task reads has a task that writes it in the story its row's
  `Written by` names." It names no mapping, trace, check or map.
- **Step 8, "Delegate", PI 611-630.** Two list items and one sentence. After the design doc's path: "The **shared
  contract's path**, or `none` for a plan of one story." The mode item (PI 626-627) gains at its start: "The mode
  is passed as `mode: <name>`." Its pinned words (per story, the previous report `cN`, `re-review`, `full`) stay.
  After the last item's sentence on what is pasted when the reviewer cannot read Leeway (not edited): "In a plan
  with a shared contract, paste too the latest comment on the Plan record opening `# Shared contract review:`, and
  the description of every task of each story a row's `Written by` names."
- **Step 8, "Post the full report", after LWY-265's sentence "A report on one story is posted whole."** (LWY-265's
  Text 1.2a, whose sentences are not edited): "The line `**Shared contract:**` under the read log is shared: it is
  in every story's comment." LWY-265 divides the report by story; this line names no story, and the list of what a
  story's comment holds does not mention it.
- **"Done when", PI 756-760.** After "its design doc linked from it where the type asks for one": ", its shared
  contract in the *Plans directory* with the latest `# Shared contract review:` on the Plan record a PASS whose
  fingerprint is the file's, where the plan has more than one story".

### 3. The reviewer (DR)

Changed while LWY-416.1 was built: the report paragraph of "Mode contract" says the read log has a row for the
contract file (D76), because the gate of the reply in section 1 requires one and nothing told the reviewer to write
it; "Shared names" says which command gives the file's fingerprint (D77), because the reviewer's file holds two
commands and they hash different things.

- **The description, DR 3.** "Use once per plan, at the end of plan-implementation, and again after every RETURN."
  becomes "Use at the plan gate, once per plan and again after every RETURN, and for the other plan reviews
  plan-implementation names by mode." The later modes (LWY-420, LWY-417) need no further edit to it.
- **"What you receive", DR 26-30.** The first paragraph gains, after LWY-265's "where the compound rules are":
  "and the **shared contract's path**, or `none`". A new paragraph at the end of the section: "**A mode other than
  `full` or `re-review` has its own inputs, and nothing else.** The mode is given as `mode: <name>`. `contract`: the
  project id, the refs of the plan's stories with the held ones named, the shared contract's path, and how to read
  Leeway (where you cannot, the stories' verbatim bodies, each with its repository). No design doc, no sweeps, no
  compound rules, no `# Departures` `cN`, no previous report and no task-size guidance come with it, and their
  absence is not a finding."
- **A new section, `## Mode contract: the shared contract alone`,** after "Re-review" (DR 99-109) and before "The
  process, in order". Its text:

  > When your prompt names the mode `contract`, there are no tasks and no design doc yet. You check one file
  > against the stories' bodies, and nothing of "The process, in order" applies. Read the file at the path given,
  > and every story your prompt names, in Leeway: its body, its `issue.repository`, and the latest `# Technical
  > criteria` comment where the body points to one. Read no other comment, but for one thing: whether an issue
  > has a comment opening `# Interview closed`, by its heading alone, never its body. A held story is read and listed, and
  > its names count. Every review in this mode is a whole one: you are given no earlier report and write no
  > `## Earlier findings`.
  >
  > **The plan's stories are the refs your prompt gives.** Check them against the project (`project get`, `issue
  > list`). Each is an issue of the project that is not `cancelled`; a `done` story is one of them. None is the Plan
  > record. An issue of the project that is not `cancelled`, has a `# Interview closed` comment or tasks, and is
  > missing from your prompt is a BLOCKER: a planned story was left out. An issue nobody has started to plan is not
  > one of the plan's stories, and is not read. Where the items were pasted and you cannot read the project, this
  > check of the prompt against the project is skipped, and you say so under "Not examined".
  >
  > The file passes when all six hold. Each one that fails is a BLOCKER, and a finding has only two tags here,
  > BLOCKER and NOTE: the contract holds nothing a person decides, so what would be a QUESTION is a BLOCKER that
  > says a decision is needed.
  >
  > 1. **The section is there.** `## Names`, with the header `Name | Kind | Written by | Read by`.
  > 2. **Every name has one writer.** `Written by` holds exactly one ref.
  > 3. **Every ref is a story of the plan,** in `Written by` and in `Read by`. A `done` story of the project is one
  >    of them: its tasks are built. A `cancelled` issue, the Plan record and an issue of another project are not.
  > 4. **No shared name is missing, and no reader.** List from the bodies yourself the names two stories both use
  >    (a field, an option label, a step list, a file shape, an error code). One that is not a row is a BLOCKER,
  >    unless the code already has it and no story changes it: check the code. A story whose body uses a row's
  >    name, and that is neither the row's `Written by` nor in its `Read by`, is a BLOCKER too.
  > 5. **No story words a name differently.** A body that spells a row's name another way is a finding, not a
  >    variant.
  > 6. **It holds no product decision, anywhere in it.** A name the user sees is quoted from an acceptance
  >    criterion the row names. One that no criterion words, or that the file words differently from the
  >    criterion, is a BLOCKER. So is any sentence of the file, in the table or in a section after it, that says
  >    what the user sees or gets (a cap, a default, a hidden state, a dropped behaviour, who may do it) when no
  >    `AC-n` of a story of the plan says it.
  >
  > A row whose `Read by` is empty is a NOTE: the name is not shared. A name written in one repository and read
  > in another is a NOTE naming both. **RETURN** on any BLOCKER, **PASS** otherwise.
  >
  > **The report is this mode's own** ("The report"). A finding names every story it concerns in the `Stories`
  > column. The `Story` column, `## Verdict per story` and the per-story form of `## Summary` are the coverage
  > report's and are not used here: the contract has one verdict and one summary. In this mode the read log also has a
  > row for the contract file: its path under `Item`, `contract` as its `Kind`, and its fingerprint. Compute the
  > file's fingerprint from its bytes, with the command below, and put it in the report.

  followed by the fingerprint command of section 1 in a `sh` fence.
- **In the modes `full` and `re-review`:** step 1 (DR 113-116) gains "and the shared contract, when your prompt
  gives its path, with the comments on the Plan record opening `# Shared contract review:`".
- **"Re-review" (DR 99-109), one new bullet** after the one LWY-265 adds. The existing bullets are not edited
  (`re-review.test.mjs` pins them):

  > - The shared contract has no row in the read log, so, like the design doc, it is read in full every time.
  >   "Shared names" (step 6) is run against the body, the design doc and every task of every story you trace,
  >   changed or not: a changed row, or a writing task that dropped the write, makes an unchanged item wrong.

- **Step 6 gains a bullet** after LWY-418's "Departures":

  > - **Shared names.** With a shared contract in your prompt, check every story you trace against it. A task that
  >   reads a name of the contract when no task of the story its row's `Written by` names writes it is a BLOCKER
  >   on the reading story, and so it is when that story has no tasks yet. A story body (its `AC-n` and `TC-n`), a
  >   design doc or a task that spells a name of the contract another way, or says of it something that
  >   contradicts its row or the file, is a BLOCKER: a finding, never a variant. Saying more about a name than its
  >   row holds is not a finding. A design doc or a task that uses a name of the contract and
  >   does not cite the file is a BLOCKER. A name two stories' tasks both use that is not a row is a BLOCKER on
  >   each of the two, unless the code already has it and no story of the plan changes it: check the code. A story whose tasks use a row's name when it is neither the row's `Written by` nor in its
  >   `Read by` is a BLOCKER on that story. A plan of more than one story with `none` for the path is a BLOCKER on
  >   every story traced. So is one whose latest comment on the Plan record opening `# Shared contract review:`
  >   is not a PASS: an earlier PASS under a later RETURN does not count. So is one whose latest review carries a
  >   fingerprint that is not the file's now. The file's fingerprint is what the command under "Mode contract" prints
  >   for it. Count the plan's stories as the planner does: the issues of the
  >   project with a `# Interview closed` comment or tasks. A `cancelled` issue is not counted; a `done` story is.
  >   The Plan record is not counted. Where the items were pasted, count the stories you were given. A restatement that agrees with its row word for word is a NOTE. To judge the
  >   first case, read the tasks of the writing story in Leeway even when it is not a story you were asked to
  >   trace, and log them in the read log; where the items were pasted, they come pasted, and a writing story
  >   whose tasks you were not given is an item you cannot read.

- **"Findings", the BLOCKER row (DR 200).** Appended: "; a contract name a task reads that no task writes; a
  contract name spelled otherwise than its row, or described in a way that contradicts it; a contract name used with no citation of the file; a
  shared name the contract lacks; a story that uses a contract name and is not in its row; a plan of more than one
  story with no shared contract whose latest review passed the file as it is".
- **"The report".** In the existing template, one line under the read log's table and before `## Earlier findings`:
  "**Shared contract:** `<path>` and its fingerprint, or `none`." A second fenced template after the existing one,
  under the line "In the mode `contract` the report is this instead":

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
  | | | `<story>` | `<story>`, `<story>` | holds / no writer / two writers / not a story of the plan / a reader not listed: `<story>` / worded otherwise in `<story>` / a product decision / not shared |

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

  The heading is the release's contract's, byte for byte, and no line of it opens `# Plan coverage:`. It has no
  `## Questions for the human`, no `## Earlier findings` and no `## Verdict per story`.

How LWY-265's and LWY-418's new rules meet this story, each with its pin (the pins are listed below):

| Earlier rule | In the mode `contract` | At the gate (`full`, `re-review`) |
|---|---|---|
| LWY-265: every finding names one story, in a `Story` column | not used: `Stories` column, one verdict (D17) | applies: each "Shared names" finding says which story it is a BLOCKER on (D21, D24a, D25, D26a) |
| LWY-265: `## Verdict per story`, per-story `## Summary`, the per-story title line | not used (D17, D32) | unchanged |
| LWY-265: two more checks in "Gate the reply" | not applied (S12) | unchanged; the `**Shared contract:**` line goes on every story's comment (S33) |
| LWY-265: no `## Compound rules` section, no delegation | not this mode's (S11, D3) | unchanged |
| LWY-418: a story with no `# Departures` comment is a BLOCKER | no `# Departures` `cN` is passed and its absence is not a finding (S11, D3) | unchanged |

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
  before any design doc or task. The report is a comment on the Plan record opening `# Shared contract review:`,
  and the latest one decides. At the plan gate a task that reads a shared name no task writes, and a name spelled
  otherwise than the contract spells it, are BLOCKERs." The numbered items are not edited.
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
  one goes out as an interview question, a departure or a product gap, which the skill already has.
- **A reader's plan waits for its writer's tasks.** "No task writes it" cannot be shown false while the writing
  story has no tasks, so the reading story is returned until it has. That makes writers planned first, which is the
  order LWY-421 then states. Until LWY-421 is built the planner finds that order by being returned once.
- **The reviewer reads another story's tasks for one check.** It is the least that delivers AC-3's first rule in
  this story. The full check between finished plans stays LWY-417's.
- **A re-review runs "Shared names" on unchanged items too.** A re-review otherwise checks an unchanged item only
  against its earlier findings. The contract can change under an unchanged task, so this one check is run whole
  every time. The cost is one more read of each traced story per round.
- **Names already in the code are left out** (LWY-416 e2). The table's last two columns hold story refs (the
  release's contract), so a name no story writes has no row. A plan in which two stories only read an existing
  field relies on the code for it.
- **The contract covers the stories being planned, not every open story** (LWY-416 e1). Adding one story to a
  project does not force every other open story through an interview. The cost: the contract is not complete for
  stories nobody has planned, and each one planned later may change it and cost one more review. The gate's
  "Shared names" check is what catches a planner that skipped that change.
- **A contract review of a later story that shares no name is not run.** The planner says the story uses no
  shared name; nothing checks that before the design. The gate does: a name two stories' tasks both use that is
  not a row, and a story not in its row, are BLOCKERs there.
- **A text pin proves what the skill says, not what a session does.**

## Hazards

Pins are named as in "The pins" below. `D` pins are in `plugin/test/shared-contract-reviewer.test.mjs`, `S` pins in
`plugin/test/shared-contract.test.mjs`.

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| A report of the new mode opens `# Plan coverage:`, is counted toward "Three RETURNs" and read by `run` as the gate | LWY-416.1 | D32 | R1 |
| In the mode `contract` the reviewer runs the coverage process and returns a BLOCKER per criterion, there being no tasks | LWY-416.1 | D3, D4 | R1 |
| A story's own spelling of a name is let through as a variant, in a task, a design doc or a story body | LWY-416.1 | D12 (the mode), D22a (the gate, the story body named) | R1 |
| A task reads a shared name nobody writes and the plan passes, on a first review or on a re-review of unchanged items | LWY-416.1 | D21, D20 | R1 |
| A row leaves out a story that reads the name, so a later change does not name it | LWY-416.1, LWY-416.2 | D11c, D25 (DR); S7 (PI) | R1 |
| A product decision is made in the contract, in a row or in a free section, unseen by the product owner | LWY-416.1, LWY-416.2 | D13a, D13b (DR); S9, S10 (PI) | R1 |
| An older PASS is taken for the review in force over a later RETURN | LWY-416.1, LWY-416.2 | D26b (DR); S15, S16, S17 (PI) | R1 |
| The planner and the reviewer count the plan's stories differently, so a plan of one open story is failed for having no contract | LWY-416.1, LWY-416.2 | D6a to D6d, D27a to D27c (DR); S2a to S2d (PI) | R1 |
| LWY-265's two new "Gate the reply" checks judge every contract review truncated | LWY-416.2 | S12 | R1 |
| LWY-265 divides the coverage report and the `**Shared contract:**` line lands on no story | LWY-416.2 | S33 | R1 |
| The agent's description still says "once per plan, at the end" and a harness withholds the agent before the design | LWY-416.1 | D1 | R1 |
| A design doc or a task is written before the contract passed | LWY-416.2 | S15, S27, S29 | R1 |
| The contract is changed after its review and stories are planned against the unreviewed text | LWY-416.2 | S18d | R1 |
| A session that ended between writing the file and its review, or between the review and its post, skips the review | LWY-416.2 | S18c, S21 | R1 |
| The review loops without end on a contract nobody can fix alone | LWY-416.2 | S20 | R1 |
| A plan of one story is slowed or changed | LWY-416.2 | S1, S18a | R1 |
| The new section adds a row or a part to the interview's pinned table | LWY-416.2 | S35; `developer-interview.test.mjs` green, unedited | R1 |
| A new active "raise" with no registered wait | LWY-416.2 | `skills-wait.test.mjs` green, unedited | R1 |
| A reviewer that cannot read Leeway is not given the Plan record's review or the writing story's tasks | LWY-416.2, LWY-416.1 | S32 (the paste); D29 (a missing one is an item it cannot read) | R1 |
| The gate returns a correct plan: two stories that only read a name the code has, or a task that says more of a name than its row holds | LWY-416.1 | D24b, D22b | R1 |
| The mode `contract` cannot see which issues are planned, or checks a project it was not given | LWY-416.1 | D5, D6e, D27d | R1 |
| A harness for another agent runs an old reviewer file that does not know `mode: contract` | the release chore, the issue titled "Release leeway-sdlc 0.3.3: version files, release notes, regenerated targets" | that issue's "Negative case": the notes' upgrade paragraph names `sync-repo` and "an agent other than Claude Code" | R1 in that issue; here a stated limit |

## Compound rules

| Rule | Where in the code | Condition | The check in which only it fails | Task |
|---|---|---|---|---|
| A shared contract passes its review | DR, "Mode contract" (built here) | the `## Names` section and header are there | D8 | LWY-416.1 |
| | | every name has exactly one writer | D9 | LWY-416.1 |
| | | every ref is a story of the plan, a `done` one included | D10a (refused: another ref), D10b (accepted: `done`), D10c (refused: `cancelled`, the Plan record, another project) | LWY-416.1 |
| | | no shared name is missing | D11a, with its one accepted case D11b (the code has it and no story changes it) | LWY-416.1 |
| | | every story that uses a row's name is its writer or in its `Read by` | D11c | LWY-416.1 |
| | | no story words a name differently | D12 | LWY-416.1 |
| | | no user-seen name is worded without, or against, a criterion | D13a | LWY-416.1 |
| | | no other sentence of the file says what the user gets | D13b | LWY-416.1 |
| | | no planned story is missing from the prompt | D6c | LWY-416.1 |
| A plan's shared names pass the gate | DR step 6, "Shared names" (built here) | every name a task reads has a writing task | D21 | LWY-416.1 |
| | | every name is spelled as its row and nothing said of it contradicts the row or the file, in the body, the design doc and the tasks | D22a (refused), D22b (accepted: saying more than the row holds) | LWY-416.1 |
| | | every use in a design doc or a task cites the file | D23 | LWY-416.1 |
| | | every name two stories' tasks share is a row | D24a, with its one accepted case D24b (the code has it and no story of the plan changes it) | LWY-416.1 |
| | | every story that uses a row's name is in the row | D25 | LWY-416.1 |
| | | a plan of more than one story has a contract (the path is not `none`) | D26a | LWY-416.1 |
| | | the latest review on the Plan record is a PASS | D26b | LWY-416.1 |
| | | that review carries the fingerprint the file has now | D26c, with D77 for the command that gives it | LWY-416.1 |
| | | on a re-review the check is run on unchanged items too | D20 | LWY-416.1 |
| Step 3 may start, in a plan of more than one story | PI, "The shared contract" (built here) | the file exists | S18b | LWY-416.2 |
| | | a review exists on the Plan record | S18c | LWY-416.2 |
| | | the review in force is of the file as it is | S18d | LWY-416.2 |
| | | the review in force is a PASS | S18e | LWY-416.2 |
| | | the review in force is the latest one | S16 (an earlier PASS under a later RETURN), S17 | LWY-416.2 |
| An issue counts as a story of the plan | PI, "The shared contract", and DR, both places (built here) | this session plans it, or it has a `# Interview closed` comment or tasks | S2a, S2d (refused: nobody has started to plan it); D6d, D27a | LWY-416.2, LWY-416.1 |
| | | it is not `cancelled` (a `done` story counts) | S2b; D6a, D27b | LWY-416.2, LWY-416.1 |
| | | it is not the Plan record | S2c; D6b, D27c | LWY-416.2, LWY-416.1 |
| A plan needs a shared contract | PI, "The shared contract" | it has more than one such story | S1 (accepted: one story has none), S18a | LWY-416.2 |

## The pins

Both test files are new. Each pin is a fixed phrase or a pattern on one named section, read from the plugin's
files only.

`plugin/test/shared-contract-reviewer.test.mjs` (LWY-416.1), on `plugin/agents/sdlc-divergence-reviewer.md`:

| Pin | Section | It pins |
|---|---|---|
| D1 | the frontmatter description | holds "for the other plan reviews plan-implementation names by mode"; holds no "at the end of plan-implementation"; at most 1,024 characters |
| D2 | "What you receive", first paragraph | "the **shared contract's path**, or `none`" |
| D3 | "What you receive", last paragraph | opens "**A mode other than `full` or `re-review` has its own inputs, and nothing else.**"; holds `mode: <name>`, the inputs of `contract`, "no `# Departures` `cN`", "no compound rules" and "their absence is not a finding" |
| D4 | "Mode contract" | "nothing of "The process, in order" applies" |
| D5 | same | "Read no other comment, but for one thing" with "by its heading alone, never its body"; "you are given no earlier report" |
| D6a | same, "The plan's stories" | "Each is an issue of the project that is not `cancelled`; a `done` story is one of them."; the paragraph holds no "`done` or `cancelled`" |
| D6b | same | "None is the Plan record." |
| D6c | same | "is missing from your prompt is a BLOCKER", in a sentence that holds "`# Interview closed` comment or tasks" |
| D6d | same | "An issue nobody has started to plan is not one of the plan's stories" |
| D6e | same | "Where the items were pasted and you cannot read the project, this check of the prompt against the project is skipped" with "Not examined" |
| D7 | same | "a finding has only two tags here, BLOCKER and NOTE"; the only "QUESTION" in the section is in "what would be a QUESTION is a BLOCKER" |
| D8 | same, rule 1 | the header `Name \| Kind \| Written by \| Read by` |
| D9 | same, rule 2 | "holds exactly one ref" |
| D10a | same, rule 3 | "Every ref is a story of the plan" with "in `Written by` and in `Read by`" |
| D10b | same, rule 3 | "A `done` story of the project is one of them" |
| D10c | same, rule 3 | "A `cancelled` issue, the Plan record and an issue of another project are not." |
| D11a | same, rule 4 | "One that is not a row is a BLOCKER" |
| D11b | same, rule 4 | "unless the code already has it and no story changes it" |
| D11c | same, rule 4 | "neither the row's `Written by` nor in its `Read by`, is a BLOCKER too" |
| D12 | same, rule 5 | "a finding, not a variant" |
| D13a | same, rule 6 | "One that no criterion words, or that the file words differently from the criterion, is a BLOCKER." |
| D13b | same, rule 6 | "So is any sentence of the file, in the table or in a section after it" with "when no `AC-n` of a story of the plan says it" |
| D14 | same | "A row whose `Read by` is empty is a NOTE" |
| D15 | same | "A name written in one repository and read in another is a NOTE" |
| D16 | same | "**RETURN** on any BLOCKER, **PASS** otherwise." |
| D17 | same | "names every story it concerns in the `Stories` column"; "are the coverage report's and are not used here" |
| D18 | same, the `sh` fence | the printed command, run on a file holding `Line one\n`, prints `e2748aeafb42`; on another file it prints another 12 hex characters |
| D19 | "1. Read everything before judging anything" | "and the shared contract, when your prompt gives its path" with "`# Shared contract review:`" |
| D20 | "Re-review" | "it is read in full every time" and "changed or not"; the four existing bullets are still there (`re-review.test.mjs` unedited) |
| D21 | step 6, "Shared names" | "when no task of the story its row's `Written by` names writes it is a BLOCKER on the reading story" and "and so it is when that story has no tasks yet" |
| D22a | same | "A story body (its `AC-n` and `TC-n`), a design doc or a task that spells a name of the contract another way", "says of it something that contradicts its row or the file" and "a finding, never a variant"; the bullet holds no "something its row does not" |
| D22b | same | "Saying more about a name than its row holds is not a finding." |
| D23 | same | "A design doc or a task that uses a name of the contract and does not cite the file is a BLOCKER." |
| D24a | same | "A name two stories' tasks both use that is not a row is a BLOCKER on each of the two" |
| D24b | same | in that sentence, "unless the code already has it and no story of the plan changes it: check the code" |
| D25 | same | "A story whose tasks use a row's name when it is neither the row's `Written by` nor in its `Read by` is a BLOCKER on that story." |
| D26a | same | "A plan of more than one story with `none` for the path is a BLOCKER on every story traced." This sentence holds no "PASS" and no "fingerprint" |
| D26b | same | "is not a PASS: an earlier PASS under a later RETURN does not count". This sentence holds no "fingerprint" |
| D26c | same | "So is one whose latest review carries a fingerprint that is not the file's now." This sentence holds no "PASS" |
| D27a | same | "the issues of the project with a `# Interview closed` comment or tasks" |
| D27b | same | "A `cancelled` issue is not counted; a `done` story is."; the bullet holds no "`done` or `cancelled`" |
| D27d | same | "Where the items were pasted, count the stories you were given." |
| D27c | same | "The Plan record is not counted." |
| D28 | same | "A restatement that agrees with its row word for word is a NOTE." |
| D29 | same | "read the tasks of the writing story in Leeway even when it is not a story you were asked to trace, and log them in the read log"; "is an item you cannot read" |
| D30 | "Findings", the BLOCKER row | six assertions, one per appended case, each on that row only; the QUESTION and NOTE rows hold no "contract" |
| D31 | "The report", the first fenced block | the line "**Shared contract:** `<path>` and its fingerprint, or `none`." after the read log's table and before the line `## Earlier findings` |
| D32 | "The report", the whole file | exactly one line of the file opens `# Plan coverage:`; the line "In the mode `contract` the report is this instead" comes before the second fenced block; that block opens `# Shared contract review: PASS \| RETURN — <project id>`, holds `**Fingerprint:**`, "a reader not listed" and a findings header with `Stories`, and holds no `## Questions for the human`, no `## Earlier findings` and no `## Verdict per story` |
| D76 | "Mode contract", the paragraph "**The report is this mode's own**" | "In this mode the read log also has a row for the contract file: its path under `Item`, `contract` as its `Kind`, and its fingerprint.", after the sentence on one verdict and one summary and before "Compute the file's fingerprint" |
| D77 | step 6, "Shared names" | "The file's fingerprint is what the command under "Mode contract" prints for it.", directly after "So is one whose latest review carries a fingerprint that is not the file's now." |

`plugin/test/shared-contract.test.mjs` (LWY-416.2), on `plugin/skills/plan-implementation/SKILL.md` unless
PROCESS is named. "The section" is `## The shared contract`.

| Pin | Section | It pins |
|---|---|---|
| S1 | the section | "With one story there is none: this section is skipped, and nothing else in this skill changes" |
| S2a | the section | "that this session plans or that are planned already: one with a `# Interview closed` comment, or with tasks" |
| S2b | the section | "A `cancelled` issue is not counted; a `done` story is."; the section holds no "`done` or `cancelled`" |
| S2c | the section | "The Plan record is not counted." |
| S2d | the section | "A story of the project that nobody has started to plan is not counted yet" |
| S3 | the section, "When" | "Once every story this session plans that step 1 does not hold has its `# Interview closed`"; "is not waited for and is not interviewed here"; "Where the project has a contract already" |
| S4 | the section | the path `<dir>/<first 8 hex of the project id>-shared-contract.md`; the header `\| Name \| Kind \| Written by \| Read by \|` |
| S5 | the section | "**One row per name two stories share**" with the five kinds (a field, an option label, a step list, a file shape, an error code) and "`other: <what>`" |
| S6 | the section | "`Written by` holds one story ref" |
| S7 | the section | "`Read by` holds the ref of every other story that uses it" |
| S8 | the section | "A name the code already has, that no story of the plan changes, is not a row" |
| S9 | the section | "**It holds no product decision.**" with both routes: "The departures" and step 1 |
| S10 | the section | "It restates no story, and it holds no product decision either." |
| S11 | the section, the delegation | `mode: contract`; "are not this mode's" in a sentence that holds "`## Compound rules`" and "no `# Departures` `cN`"; "Where it cannot, paste the verbatim description of every story of the plan, each with its repository" |
| S12 | the section | "by the first three checks of step 8"; "**Every finding names a story**" and "**Every traced story has a verdict**" in a sentence that holds "are not applied"; "that is not a truncated report" |
| S13 | the section | "Post the report whole on the Plan record, `--as <alias>/reviewer`" |
| S14 | the section | "goes across the comment and a reply (`comment add <Plan record> --parent cN --stdin body`), never cut" |
| S15 | the section, "The verdict decides" | "unless the latest comment on the Plan record opening `# Shared contract review:` is a PASS whose fingerprint is the file's now" |
| S16 | the section | "An earlier PASS under a later RETURN does not count." |
| S17 | the section | "The latest comment on the Plan record opening `# Shared contract review:` is the review in force." |
| S18 | the section, the table | exactly six rows, in this order, one pin per row by its first cell and by what it leads to: S18a one story; S18b no contract file ("write it"); S18c a file and no review; S18d a fingerprint that is not the file's ("by a fresh reviewer"); S18e a RETURN with the file's fingerprint; S18f a PASS with the file's fingerprint. Only S18a and S18f lead to "carry on at step 3" |
| S19 | the section, the RETURN row | "A BLOCKER that needs a technical decision is not fixed alone"; "One that needs a product decision is never settled in the file" |
| S20 | the section, the RETURN row | "After two reviews in a row that returned it" and "no BLOCKER of the next RETURN is fixed alone" |
| S21 | the section | "A report that came back and was not posted is lost with its session." |
| S22 | the section | "cited, never restated" |
| S22d | the section | "Before it carries on at step 3 on a PASS, a session reads the design doc and the tasks that a story of the plan already has against the file and brings them in line: each shared name spelled as its row does, and the file cited." |
| S22e | the section | "No name in a `done` task, or in the design doc or the tasks of a `done` story, is respelled, here, after a correction or on a change: they record what was built." |
| S22f | the section | "Where a row spells a name otherwise than a `done` story or task built it, the row takes the built spelling, or a task still to be built renames it and the row's `Written by` holds that task's story." |
| S23 | the section | "A change is made in the file first" with `## Changes` and "the stories of its `Read by`"; "Then read the design doc, the technical criteria and the tasks of each story named again and bring them in line." |
| S24 | the section | "A story planned into the project after the contract passed is a change too"; "the review in force stands" |
| S25 | the section, the `sh` fence | the command is byte for byte the one in the reviewer's file, and prints `e2748aeafb42` for a file holding `Line one\n` |
| S26 | step 0, item 2 | three phrases of one sentence, so that LWY-420 and LWY-417 can add a report to its brackets without tripping it: "The reviewer's reports (the gate's coverage report", "the shared contract's review" and "are the only writes made `--as <alias>/reviewer`"; the item no longer holds "is the one write made" |
| S27 | step 3, the guard | "Nor, in a plan of more than one story, before the shared contract passed its review" |
| S28 | step 3, the design doc paragraph | "the doc cites it by file name for every shared name it uses, and restates none of it" |
| S29 | step 5, item 5 | "no task is created before the shared contract passed its review" |
| S30 | step 6 | "cites the shared contract by file name under *What to build*, and spells the name as the contract does" |
| S31 | step 8, "Trace it yourself first" | "every shared name a task reads has a task that writes it in the story its row's `Written by` names" |
| S32 | step 8, "Delegate" | "or `none` for a plan of one story"; "The mode is passed as `mode: <name>`."; "paste too the latest comment on the Plan record opening `# Shared contract review:`" with "every task of each story a row's `Written by` names" |
| S33 | step 8, "Post the full report" | "The line `**Shared contract:**` under the read log is shared: it is in every story's comment." |
| S34 | "Done when" | "with the latest `# Shared contract review:` on the Plan record a PASS whose fingerprint is the file's, where the plan has more than one story" |
| S35 | the section; the whole skill | the section holds no line starting `### `; the skill has exactly one table whose first row's first cell is "a question comment after its latest `# Interview closed`, if any, with no escalation and no `Held on`" |
| S36 | PROCESS, "The cast", the divergence reviewer's row | "the review of its shared contract before any story is designed" |
| S37 | PROCESS, "The cast" | "the divergence reviewer's reports as `<alias>/reviewer`" |
| S38 | PROCESS, the `plan` row | "first writes one shared contract of the names its stories share" |
| S39 | PROCESS, "The plan gate" | the paragraph opening "**A plan of more than one story passes one review before that.**" comes before "\n1. ", names `# Shared contract review:` and holds "the latest one decides" |
| S40 | PROCESS, "Records" | a row `shared contract` with the path and "latest wins" |
| S41 | the section | "The third check asks for no other row here: a project, a task or a `# Technical criteria` comment with no row is no fault." |
| S42 | the section | "In a project that has no Plan record, run step 5.2 now." |
| S43 | the section | "The design doc, the technical criteria and the tasks of the story in the row's `Written by` are read again and brought in line too." |
| S47 | the section, the RETURN row | "A `TC-n` that words a name otherwise than a row that is right is corrected in the story's body, not taken into the row: that correction is written before the pass." |
| S47a | the section, the RETURN row | "Where the story's `TC-n` are in a `# Technical criteria` comment, they are moved to the body with that correction, as "A story whose criteria are in a comment" says." |
| S47b | the section, the RETURN row | "The design doc and the tasks of a story whose `TC-n` is corrected this way are read again and brought in line too." |

**Existing pins a change trips: none, if the texts above are used as written.** The ones that would trip on a
looser edit are named in the blast radius.

## Sequence

1. LWY-416.1: the reviewer's mode `contract`, its report, and the shared-name findings at the gate. Blocked by the
   last task of LWY-418 (the release's contract, "Build order"). That dependency is added in Leeway by the planner:
   on the story LWY-418 while it has no tasks, moved to its last task when they are cut. LWY-418 in turn is ordered
   after LWY-265.2, the same way.
2. LWY-416.2: the planning skill writes the contract, has it reviewed and holds the stories to it; PROCESS records
   it. Blocked by LWY-416.1, since both regenerate `targets/agents/`.

## Sweeps

### Read paths

Every place that reads a thing this story adds, with its criterion and its test.

| Reader | What it reads | Built by | Criterion | Test |
|---|---|---|---|---|
| PI, "The shared contract", the table | the contract file (its fingerprint); the latest `# Shared contract review:` on the Plan record | LWY-416.2 | AC-2, TC-2 | S15 to S18, S25 |
| PI step 3, step 5 item 5, step 6 | whether the contract passed; the file's name, to cite it | LWY-416.2 | AC-2, AC-3 | S27 to S30 |
| PI step 8, "Gate the reply", as the contract review's gate | the contract review as it comes back | LWY-416.2 | AC-2 first rule | S12 |
| PI step 8, "Post the full report" | the `**Shared contract:**` line of a coverage report | LWY-416.2 | TC-1 | S33 |
| PI step 0, the count of coverage reports (PI 67-81), and its start-table rows (PI 61-62) | comments opening `# Plan coverage:` on a story | no edit: a contract review opens otherwise and is on the Plan record | TC-1 second rule | D32 |
| DR, the mode `contract` | `mode: contract`, the refs, the path; the file; each story's body and repository | LWY-416.1 | AC-1, AC-3, TC-3 | D3 to D18 |
| DR step 1, step 6 and "Re-review", at the gate | the path or `none`; the file; the Plan record's `# Shared contract review:` comments; the writing story's tasks; the code, for a name no row holds | LWY-416.1 | AC-1 first rule, AC-3 first and second rules, TC-2 | D19 to D29 |
| DR, the fallback when it cannot read Leeway | the pasted review comment and the writing stories' tasks | LWY-416.2 pastes, LWY-416.1 reads | AC-3 first rule | S32, D29 |
| `run` (RUN 1092-1102) | a story's `# Plan coverage:` report, `# QUESTION … of c<report>`, `# QUESTIONs applied` | no edit: none of the three is written or changed here | TC-1 second rule | D32; `plan-ends-at-planned.test.mjs` and `run-refusals.test.mjs` unedited |
| PROCESS, "The plan gate", "The cast" and "Records", read by every skill as the contract | where the review is posted and in which role | LWY-416.2 | TC-1 | S36 to S40 |
| An implementer | the contract file, through the path its task cites | LWY-416.2 (step 6's sentence) | AC-2 second rule | S30 |
| LWY-417, LWY-421 (later stories) | the file, the `# Shared contract review:` comment, the fingerprint | this story writes them under the release's contract's names ("The reviewer's modes", "Comment openings") | their own | theirs |

### Blast radius

- `plugin/test/developer-interview.test.mjs`: unaffected, because the new section is a `## ` heading with no `### `
  inside it and no pinned sentence is edited; step 3's guard keeps its two pinned sentences. LWY-416.2 runs it
  unedited.
- `plugin/test/skills-wait.test.mjs`: unaffected, because no new sentence holds an active "raise" or a turn-ending
  word. LWY-416.2 runs it unedited.
- `plugin/test/re-review.test.mjs`: "Re-review" gains one bullet and keeps its four; the three pinned blocks of
  "What you receive", the first fenced template (the one its `reportTemplate` reads, being the first after "## The
  report") and PI's mode item keep their pinned words. The second template comes after the first, so the regex
  still takes the first. LWY-416.1 and LWY-416.2 run it unedited.
- `plugin/test/planning-sweeps.test.mjs`, `planning-sweeps-more.test.mjs`, `task-size.test.mjs`: the BLOCKER row
  gains text with no sweep word moved and no size word; the delegation list keeps the sweeps item and the
  task-size item. LWY-416.1 and LWY-416.2 run them.
- `plugin/test/self-check.test.mjs`: unaffected, because the sentence added to "Trace it yourself first" names no
  mapping, trace, check or map. LWY-416.2 runs it.
- `plugin/test/moves-when-asked.test.mjs`: unaffected, because no `--step` or `--status` write is added and no new
  sentence holds "cannot" or "may not" with "move".
- `plugin/test/plan-moves-on-its-own.test.mjs` and `moves-when-asked.test.mjs` read "The cast": the sentence at
  PROCESS 62-63 changes four words; the paragraph "A move the person asks for" is not edited. LWY-416.2 runs both
  and updates a pin only if one quotes "the plan gate's report as `<alias>/reviewer`".
- `plugin/test/plan-ends-at-planned.test.mjs`: pins the opening of "Post the full report" and step 0's paragraph.
  LWY-416.2 adds one sentence after "A report on one story is posted whole." and edits none; it runs the test.
- `plugin/test/no-markers.test.mjs`: the agent file gains no HTML comment.
- `plugin/test/no-allow-rules.test.mjs` scans PROCESS for printed calls: the new PROCESS text prints none.
- `plugin/test/skill-descriptions.test.mjs`: PI's description is not edited. The agent's description changes and
  gets shorter by the words it loses and longer by the ones it gains; LWY-416.1 keeps it under 1,024 characters and
  runs `description-length.test.mjs`.
- `plugin/test/report-per-story.test.mjs` and `compound-rules.test.mjs` (LWY-265), `departures-reviewer.test.mjs`
  and `departures.test.mjs` (LWY-418), new in this release: the new bullets, sentences and template follow theirs
  and edit none of their sentences. In particular LWY-265's pin R7 reads every sentence of DR that holds "all
  stories": no new DR sentence holds those two words. Both tasks run them.
- LWY-265's "Gate the reply" bullets and its precondition "No `## Compound rules` section, no delegation" are for a
  coverage review. LWY-416.2's text says which of them the contract review uses, and pins it (S11, S12).
- `scripts/build-targets.mjs --check`: both tasks regenerate `targets/agents/`. DR goes into seven copies.
- `plugin/skills/sdlc-install/scaffold/CONFIG.md.tmpl` (the *Plans directory* row) is not edited: a change there
  reaches no repo already installed, and the path is stated in the skill.
- `plugin/skills/sync-repo/SKILL.md`: unaffected, because no copied file changes. For agents other than Claude
  Code the reviewer's file is in the kit a repo syncs. Owner: the release chore, the issue titled "Release
  leeway-sdlc 0.3.3: version files, release notes, regenerated targets", whose notes tell those repos to run
  `sync-repo`.
- The caps the touched flow already has: a comment's 20,000 characters. The section's text says a review over it
  goes across the comment and a reply (S14).
- No migration. Nothing was timed.

### Completeness

- No screen, so no phone frame.
- No migration, so no rollout order.
- `run` keeps the plan branch current, merging the integration branch into it before the run starts, and reads
  "blocked by" as merged into the plan branch, not as a person's step.
- A project planned before this release has no shared contract. Planning one more story into it makes the plan one
  of more than one story when another is planned and not cancelled, a `done` one included, and the contract is
  written then, for those stories. The gate checks only the stories it traces, so an earlier story's tasks are read as the writer's tasks
  and are not themselves returned for citing no file.
- A later contract review is always a whole one by a fresh reviewer. The mode has no re-review, so there is no
  unchanged item to skip.
- A QUESTION cannot come out of a contract review, so nothing of step 8's "The QUESTIONs" is reached from it.
