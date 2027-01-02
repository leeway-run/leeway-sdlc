# leeway-sdlc 0.3.3: the shared contract

Every name two stories of this release share, written once. A story's design doc and tasks cite this file by
name and do not restate it. A change is made here first, naming the stories that read the changed name.

Stories: LWY-265 (report per story, compound rules), LWY-416 (shared contract), LWY-417 (seam review), LWY-418
(departures), LWY-419 (checklist rows), LWY-420 (design review), LWY-421 (planning order), LWY-422 (decided QUESTIONs), LWY-440 (the project's plan in place of a Plan record), LWY-473 (escalations for a person who hasn't seen the code), LWY-508 (an issue's own plan and the versions of every plan, built in `leeway-run/leeway`), LWY-506 (design docs are written to Leeway), LWY-437 (the small reads, built in `leeway-run/leeway`), LWY-478 (the plugin uses them), LWY-491 (wrong versions a test lets through), LWY-493 (the tests a change can affect), LWY-494 (a review that fails only on the docs), LWY-507 (a departure a person already decided), LWY-537 (a slash command per skill in OpenCode). Plan record: LWY-424.

Abbreviations: **PI** `plugin/skills/plan-implementation/SKILL.md`, **SF** `plugin/skills/shape-feature/SKILL.md`,
**GC** `plugin/skills/shape-feature/references/gap-checklist.md`, **DR** `plugin/agents/sdlc-divergence-reviewer.md`,
**RUN** `plugin/skills/run/SKILL.md`, **PROCESS** `plugin/PROCESS.md`.

## Decisions it rests on

- LWY-424 e1: LWY-265 is in this release and is built first.
- LWY-418 e1: a yes to a departure's shown wording writes it.
- LWY-421 e1 and e2: the planner orders without asking; one planner drafts; questions and reviews run in parallel.
- LWY-420 e1: the design review's verdict decides inside the plan step; no process step is added.
- LWY-422 e1: the planner decides only QUESTIONs the reviewer marks as not changing what the user gets.
- Decided in planning, from the code: the three new reviews are **modes of `sdlc-divergence-reviewer`**, not new
  agents (a new agent needs the guard's name list, the cast, HARNESS and a wired copy per coding agent).
- LWY-440 e1 and e2: a project that has a Plan record issue keeps it; any other project is served by the project's plan, and where the server has none the plugin stops and creates nothing.
- LWY-440 e3, e4 and e5: the reviews of the whole plan and the plan's two end states are status updates on the plan; how the plan's body is brought up to date is LWY-440 TC-7.
- Decided in planning, from the code: LWY-440 adds one section to PROCESS that maps every use of the Plan record, and does not edit the sentences of the other stories that name it.

## The reviewer's modes

| Mode | Written by | Reads | Report opens with | Posted on |
|---|---|---|---|---|
| `full`, `re-review` | exists; LWY-265 adds the per-story parts | a story's plan | `# Plan coverage: <verdict> — <id>` (unchanged) | each story |
| `contract` | LWY-416 | the shared contract file and the stories' bodies; no tasks exist | `# Shared contract review: PASS \| RETURN — <project id>` | the Plan record |
| `design` | LWY-420 | one story's body, design doc and technical criteria; no tasks exist | `# Design review: PASS \| PASS WITH DECISIONS \| RETURN — <story>` | the story |
| `seams` | LWY-417 | every story of the project at the plan gate, their tasks, the shared contract, and any other story they cite or the prompt lists to read beside them, of this project past the gate or of another project of the product | `# Seam review: PASS \| RETURN — <project id>` | the Plan record, whole; each story's findings also as a reply to that story's latest coverage report, opening `# Seam findings of <record ref> c<N>` |

- A mode is passed in the delegation as `mode: <name>`. DR's "What you receive" lists the inputs of each mode;
  "Nothing else" stays true per mode.
- **Each new mode has its own section in DR**, named `## Mode contract: the shared contract alone`, `## Mode design: one story's design, before its tasks` and `## Mode seams: where the stories meet`, in that order, before `## The process, in order`. Its report template follows the existing one under the line "In the mode `<name>` the report is this instead". Later stories place their text by these.
- **LWY-265's rules apply to `full` and `re-review` only:** its two "Gate the reply" checks, the `Story` column, `## Verdict per story`, the per-story `## Summary` and the `## Compound rules` precondition of delegation. A review in mode `contract`, `design` or `seams` is gated by proof of life, `git status` and the read log, and each of those stories says so with a check.
- **PI's heading for the design review** is `### The design review`, the last subsection of step 3, with its paragraph "Where it stands, from Leeway alone" (LWY-420; read by LWY-421's resume).
- **No new report opens with `# Plan coverage:`.** PI step 0 counts those toward "Three RETURNs" and RUN reads one
  as proof the plan gate ran. Only `full` and `re-review` write that heading.
- The modes are added to DR in this order, each task editing DR after the one before it: LWY-265, LWY-418 (an
  input, no mode), LWY-416 `contract`, LWY-420 `design`, LWY-417 `seams`, LWY-422 (the QUESTION mark), LWY-440 (one paragraph in "What you receive", no mode).
- **Where this file says "the Plan record" as the place a comment is posted or read**, a project with no Plan record issue has its plan there instead, as PROCESS, `## A project's plan, or its Plan record` (LWY-440), maps it: a report is a status update with the same opening, "the latest comment opening X" is the first entry of `plan.updates` whose body opens X, and `<record ref>` is the plan's address `<KEY>-<project key>`. No story before LWY-440 writes for that case, and none of their sentences is edited for it.

## Comment openings

Each is parsed by PI's resume rules, so each is distinct and exact.

| Opening | Written by story | Who posts it, where | Read by |
|---|---|---|---|
| `# Planning order` | LWY-421 | planner, on the Plan record: which story waits on which and the dependency named, which waits on an open answer, and which is halted | PI resume, in every session that plans a story it names. LWY-421 also adds the sentence that the shared contract comes before any story, and edits the "When" paragraph of LWY-416's section so the contract can be written before the first round's answers; LWY-416's section still does not read this comment |
| `# Shared contract review: …` | LWY-416 | reviewer role, on the Plan record | LWY-421 (stories start when it passes), LWY-417 |
| `# Departures` | LWY-418 | planner, on the story, before the design doc: the list, or the one word `None`. A story whose interview closed before LWY-418 gets it before its design review (LWY-420) | LWY-420 and DR `full`/`re-review` (a departure not on it is a BLOCKER) |
| `# Departure question <n>: <ref>` | LWY-418 | planner, on the story, one per departure, with one escalation | PI resume; counted as a question comment of the interview |
| `# Departure written` | LWY-418 | the session as `<alias>/agent`, on the story, after writing approved wording | DR (the criterion changed since shaping) |
| `# Design review: …` | LWY-420 | reviewer role, on the story | PI resume (no task before a pass), LWY-421 |
| `# Design BLOCKERs fixed` | LWY-420 | planner, as a reply to a design review | PI resume (round count) |
| `# Seam review: …` and `# Seam findings of …` | LWY-417 | reviewer role | PI step 8 (a story of the reviewed project with an open seam BLOCKER is not moved to ready; a story the review releases is moved on its own verdict) and PI step 0 (a story a seam BLOCKER names is read as returned) |
| `# Decided at the gate, of c<report>` | LWY-422 | planner, on the story: one line per decided QUESTION (number, question, the reviewer's pick, its reason). `c<report>` is a coverage report or a design review | the person; PI step 8 and step 0; RUN (a line's number tells a reopened QUESTION) |
| `# QUESTION <n> of c<report>` | exists | planner | unchanged. With LWY-420 it and `# QUESTIONs applied` can also sit on a design review, a RETURN included. A **reopened** decided QUESTION is raised under this same opening (LWY-422): it is the comment whose number is a line of that report's `# Decided at the gate` comment, so RUN's check holds |
| `# QUESTIONs applied` | exists | planner, reply to the report | LWY-422 changes one rule: it lists decided QUESTIONs too, and RUN accepts it only when it is newer than the newest `# QUESTION … of c<report>` comment. A line reopened from another report of the story (an earlier coverage report or a design review) holds the build on the same two conditions, whenever it was posted, in an issue run and in a run of one task. A reopening posts it only when every QUESTION of that report is answered or settled, a held one raised first, and every answer is in the plan; it then lists the reopened QUESTION |
| `# Reopened answer applied` | LWY-422 | planner, as a reply to a reopened `# QUESTION <n> of c<report>` comment, only while another QUESTION of that report is open or held: what the answer changed, or that it changed nothing | PI step 0 (the resume row at the head of the start table does not fit that line while another raised QUESTION of its report is open; it fits again once none is, a held one or not, where no newer `# QUESTIONs applied` reply is there) and "A person may reopen any line", "On resume". Not read by RUN or by the reviewer |
| `# Plan status: in review` | LWY-440 | `run` as `<alias>/agent`, a status update on the plan of a project with no Plan record, at the plan's end | RUN, "The plan's end" and "Run a project" ("Nothing left") |
| `# Plan status: merged into `main`` | LWY-440 | `run` as `<alias>/agent`, a status update on the plan, once the plan has merged | RUN, the same two places: with it, the plan's end is not run again |
| `# Continued from c<N>` | LWY-440 | whoever posted the first part, a status update on the plan: the rest of a report over 20,000 characters | PI and DR: it is part of the report at `c<N>`, never a report of its own |

## The shared contract file (what LWY-416 builds for every project)

- Path: `<plans directory>/<first 8 hex of the project id>-shared-contract.md`. This file is the first one.
- Written when a plan covers more than one story; a plan of one story has none.
- Its required section is `## Names`: a table `Name | Kind | Written by | Read by`, one row per shared name, the
  last two columns holding story refs.
- It holds no product decision.
- It has a `## Changes` section: one line per change after its first review (the date, the name, what changed, the
  stories that read it).
- **Which stories the contract is written for** is in PI, `## The shared contract`, on LWY-416 e1. This file does not say it again. A story planned later enters the contract as a change.
- **A name the code already has, that stories only read, gets no row:** it is read from the code. A row is for a
  name at least one story of the plan writes (LWY-416 e2).

### Fixed forms inside those comments

- **`# Decided at the gate, of c<report>`** is one comment per report on a story (LWY-422 e3). The reviewer never reads it. Its last line says how to reopen a line and names the report: *To reopen a line, ask plan-implementation in a session: reopen `<n>` of `c<report>` on `<ref>`.*
- **A `# QUESTION` comment with no escalation on it is a QUESTION open,** in the planning skill and in `run`. A reopened line is a `# QUESTION <n> of c<report>` comment whose number is a line of the story's `# Decided at the gate, of c<report>` comment; it holds the build whenever it was posted. Any other `# QUESTION` comment of a report the latest coverage report replaced holds nothing.
- **PI's `## Planning order` section (LWY-421)** sits between "### Close it" and LWY-416's `## The shared contract`, with the subsections "Find what each story builds on", "Post it, and say it", "Who may start", "Reviews due together run together" and "On resume". The order holds a story only before it starts step 3, or by a halt. A story past the plan step has passed, with a design review or without: a story whose type writes no design doc, and a story that reached its plan gate before design reviews were made.
- **Step 0's rows, in order:** LWY-422.3's two reopening rows at the head of the table, above "the plan step" (the request row, then the resume row); further down, LWY-417's seam row, then LWY-422.2's row, then the existing "answered and not applied" row. Step 0 item 4 gains LWY-420's two sentences, then LWY-421's, before the count paragraph. After the count paragraph, LWY-417 adds one paragraph opening `**A seam BLOCKER returns its story too.**`; no sentence of the count paragraph is edited.
- **LWY-419's rule reads the date after `shaped by`,** never the one after `planned by`. The release chore sets the rule's date to the release day.
- **The release chore** ("Release leeway-sdlc 0.3.3: version files, release notes, regenerated targets") owns one hazard for LWY-416, LWY-417, LWY-418 and LWY-420: a repo on an agent other than Claude Code whose wired reviewer file is older than the skills does not know the new modes until it runs `sync-repo`.
- **New test files:** `report-per-story`, `compound-rules` (LWY-265); `departures-reviewer`, `departures` (LWY-418); `shared-contract-reviewer`, `shared-contract` (LWY-416); `design-review-agent`, `design-review` (LWY-420); `seam-review-agent`, `seam-review` (LWY-417); `decided-questions` (LWY-422); `planning-order` (LWY-421); `gap-checklist-rows` (LWY-419); `project-plan`, `project-plan-run` (LWY-440), each `plugin/test/<name>.test.mjs`.

- **A dropped line of a `# Departures` list** reads `<n>. (dropped: <why>)`. A line in force is a line of the list in force that is not dropped. A line's question is the latest `# Departure question <n>: <ref>` comment of its number, only while it holds the line as it now reads; any other is superseded and its answer accepts nothing. A line in force with no question is asked, but for one a person's earlier answer already decided (LWY-507 AC-1): that one is written with no question, and its comment opens `# Departure decided`. A departure is settled when its line's question is answered and, where the answer accepts the wording, its `# Departure written` is posted, or when its `# Departure decided` is posted.
- **A `# Departure written` comment holds** the escalation's `eN`, the question comment's `cN`, the `AC-n`, and the old and the new clause quoted.
- **What the reviewer may read of departures (LWY-418):** the `# Departures` comment in force, each `# Departure question` comment, the escalation a `# Departure written` names, and that comment; each `# Departure decided` comment and the whole escalation it names, with who answered it (LWY-507). It also reads the `step` entries of the story's thread, which are Leeway's record. A `# Departure written` comment is in force until a later one whose old clause is its new clause, a part of it, or a stretch that holds it or a part of it, or a later step into shaping, ends it; the body check applies only to one in force. This is the whole of the exception to "Never your summary".
- **The seam review in force** is taken per story: for a story, the latest `# Seam review:` comment on the Plan record whose read log lists the story with the kind `story`. A seam BLOCKER on a story is open until a later seam review lists that story so; a review that did not read the story, or read it only as cited, neither closes nor drops it. "An open seam BLOCKER" is the phrase the skill uses. A `# Seam findings of` comment is posted for a NOTE too. A BLOCKER on a story past the gate holds nothing while it is there, and one on a story of another project holds nothing.
- **What the `seams` mode reads of a story:** its body, its `# Technical criteria` comment where the body points to one, its tasks and blocking relations, and the part of a design doc a task points to for a value's wording. No other comment.
- **The seam report** has a `Story` column of its own on its findings and carries LWY-416's `**Shared contract:**` line. The planner checks that every finding's `Story` is in the read log, beside proof of life, `git status` and the read log. A finding that belongs to a story the reviewer did not read (the contract's writer not at the gate yet) is filed on the story read that meets it, and its text names the other. Its table `## Values that cross stories` has the status `not in the contract`: a value two stories' tasks both use that the contract has no row for is a BLOCKER on each of the two, as in DR's step 6, unless the code already has it and no story of the plan changes it. A value that one story of this project shares with stories of another project alone needs no row, since `Written by` and `Read by` name this project's stories only; its two sides are still compared (LWY-417.1). Every findings row names the other story of its seam by its ref, and the task where there is one; that ref is what the delegation of a later seam review lists as a story to read beside the named ones.
- **PI step 8 opens with the paragraph "No story moves with a departure not settled."** (LWY-418, on LWY-418 e3), before "A type without a plan gate". A later story that places text at the head of step 8 places it after this.
- **PI's heading for the seam review** is `### The seam review`, in step 8 between "Gate the reply" and "Post the full report" (LWY-417; LWY-422 and LWY-421 place text by it).
- **Names LWY-416 places its text by (LWY-418):** DR step 6's bullet `- **Departures.**` and the PROCESS Records row `departures`.

- **`# Departures` (LWY-418; read by LWY-420 and by DR).** One numbered line per departure, or the one word
  `None`. A line reads: `<n>. <AC-n>: "<the clause, quoted byte for byte>". The plan would: <what instead>.
  Because: <why>. Proposed wording: "<the clause as it would read>".` The latest `# Departures` comment on a story
  is the list in force; a later list is a new comment, never an edit, and keeps the numbers of the lines it keeps.
- **A departure question has two option labels (LWY-418; compared as strings by PI's resume and by DR).** They are worded in LWY-418's technical criteria, not here.
- **The fingerprint (LWY-416; read by PI's resume, DR, LWY-417 and LWY-421).** The first 12 hex characters of the
  SHA-256 of the shared contract file's bytes, read from disk. Every `# Shared contract review` report carries it
  on a line `**Contract:** <path> · **Fingerprint:** <12 hex>`. The latest such review on the Plan record is the
  review in force, and it holds only while its fingerprint is the file's.
- **The shared contract in Leeway (LWY-506; read by LWY-416, LWY-417 and LWY-421).** Its form there is the section `## Shared contract` of a
  plan, with `### Names` and `### Changes` in place of the file's `## Names` and `## Changes`. Its fingerprint is taken over that section alone,
  line ends as `\n` and white space at its end left out, and its review carries `**Contract:** <address>, "## Shared contract" ·
  **Fingerprint:** <12 hex>`. Which projects have it there and which keep the file follows LWY-506 AC-1, AC-3 and AC-4 and is not said here.
  This project has its design docs as files, so its contract is this file (LWY-506 AC-4).
- **Where a prompt names a design or the contract (LWY-506):** `design: <path>`, `design: the plan of <ref>, version <n>` or `design: none`;
  `contract: <path>`, `contract: the plan of <address>` or `contract: none`.
- **The plan's body after LWY-506:** a fifth section of the planner's, `## Shared contract`, after `## Design docs`.
- **The modes `contract` and `seams` have BLOCKER and NOTE only.** They ask no QUESTION, so LWY-422's mark has no place in them. A seam NOTE holds no story; only a seam BLOCKER does.
- **A seam finding on a story with no coverage report** (a cited story never gated) is posted as a top-level comment on it, under the same opening `# Seam findings of <record ref> c<N>`.
- **A design out of rounds** is a design whose latest review reads RETURN after the last automatic round of its window. What the planner does then is LWY-420 TC-2, on LWY-420 e2, and is not said here. LWY-422 sorts none of that review's QUESTIONs while the design is out of rounds, and sorts them first on one more review; its escalation is the planner's own question and is never decided at the gate. What LWY-421 does with the stories that wait on it is in PI, "Who may start".
- **The wait rule after LWY-421 (PI, "Wait, then read"):** the wait sentence ends "…says, polling nothing." While a question is open, in every round, the interview's first one too, every wait of the round is started first, nothing is written for a story the question holds (its escalation is on it, or on the Plan record or a sibling and names it) but a `TC-n` of it that a contract review returns, a review already delegated, which is posted, and the answer to a line of it a person reopened, unless the story is halted; "The shared contract" leaves it out of what it reads again, and it is read against the file once no question and no halt holds it; a design review's questions are waited on as the rest are; the planning order and the shared contract are done first, and every other story that may start is worked on to its next question or the end of its plan. What an answer starts is read story by story: a shared question belongs to the round of each story it names. The planning order is posted before the first round's answers, and a started story that an answer shows to build on a story that has not passed is halted by a line of a new `# Planning order` comment (LWY-421 e6). A halted story is left out of everything LWY-416's section reads again and brings in line, on a change, on a PASS and after a correction alike, until it goes on; only a `TC-n` of it that a contract review returns is corrected meanwhile, and the answer to a line of it a person reopened waits too. A pass of the story it is halted for ends the halt for good. When it goes on it is read against the whole file. A design review of it already delegated is posted and not applied until then. LWY-421.3 edits one pattern of `developer-interview.test.mjs` (line 252), and LWY-421.1 edits one entry of `shared-contract.test.mjs` (S3a), so "unedited" claims about those files in earlier stories' docs hold up to those tasks only. Every site that waits "as "Wait, then read" says" (LWY-418, LWY-420, LWY-422) gets the rule with it (LWY-421 e5).
- **The live proof of LWY-417, LWY-422 and LWY-421 (LWY-424 e2):** one combined scratch run, made by the orchestrator before LWY-421.2 merges, recorded on LWY-421.2 in a comment by `<alias>/agent` opening `# Live proof`. LWY-417's and LWY-422's tasks do not wait for it.
- **Which stories the seam review counts (LWY-417):** the project's stories at the plan gate that have a coverage report. A `cancelled` issue is not counted, and the Plan record is not a story. A story of the project at a step before the plan gate, one moved back there included, or a `cancelled` one, is not read, even where it is cited or listed: a value read from it has no writing task yet. The delegation lists, as stories to read beside the named ones, each other story that an open seam BLOCKER on a named story names in its row, as a ref with nothing of what was found.
- **PI step 0, item 2's sentence on the reviewer's reports**, after LWY-417, reads: The reviewer's reports (the gate's coverage report, the shared contract's review, the seam review with each story's seam findings, and a story's design review) are the only writes made `--as <alias>/reviewer`.
- **Which stories the planning order counts (LWY-421):** A new order is found among the stories this session plans. A `cancelled` issue is not counted, and the Plan record is not a story. A story this session does not plan, planned already or not started, is not counted and adds no wait. A wait the `# Planning order` comment in force already names is different: it binds every session that plans the waiting story, a session of one story too, until the story waited on has passed or has left the project (it is `cancelled`, or is no longer an issue of the project), and a new comment repeats every line that still holds (LWY-421 e4). So a session can have a shared contract and post no planning order, and still be held by one. A wait or a halt it repeats counts as the held story building on the other, so no new one closes a ring with it. A line goes from a new comment when the story it waits on or is halted for has passed or a story it names has left the project; and, only in a session that plans the story it holds, when its answer is in or when an answer or a `## Names` change shows it no longer meets the four conditions. A session of one story posts a comment only to keep up the lines of its own story after an answer or a `## Names` change. Every line names each of its stories by its ref; the line that waits on an answer reads `<B> waits on the answer to <ref> eN: <A> would define <the thing>`. On resume, a session of one story or of several finds again a line that holds one of its stories and waits on an answer that is in, or that an answer or a `## Names` change shows no longer meets the four conditions, whatever the dates of the comment and the answers.
- **A story alone at the gate, with siblings already past it, gets no seam review** (LWY-417 AC-1 as worded). Its coverage review reads the shared names it cites. The one exception: a story that an open seam BLOCKER names gets a seam review when its coverage report is newer than the review the BLOCKER is of, alone or not, or that BLOCKER could never be closed.
- **Which way a project is served (LWY-440)** is read from Leeway at the start of every invocation, before its first write: by its Plan record when a ref named for it (the description's last line, the *Nit collectors* row, or an issue titled `Plan record`) answers an issue of that project. One ref that counts is enough, whatever the other two places say; where two count and differ, the description's wins, then the table's, then the titled issue's. By its plan only when none counts. PROCESS, `## A project's plan, or its Plan record`, holds the rule and the table of what each use becomes.
- **A part of a report that is not its last** ends with the line `Continues in the next update.`
- **The delegation line for a project with no Plan record (LWY-440):** `plan: <KEY> <projectId> (<address>)`, one item of PI's "Delegate", passed in every delegation to the reviewer and in every mode (`contract`, `design`, `seams`, `full`, `re-review`), also where a section says to pass only what it lists. A delegation without it is of a project with a Plan record. With it, the reviewer reads the plan's updates in `plan.updates[]` and an escalation on the plan in `plan.questions[]`, both from `project get`.
- **The plan's body (LWY-440 e5).** What the planner may change in it is LWY-440 TC-7. Its sections are, by their headings, `## Stories`, `## Build order`, `## Design docs` and `## Plan branch`, and in them the lines that open `- <KEY>-<number>`, `- Shared contract:`, `- No story waits on another.` or `- Branch:`. PI writes the body at step 5.2 and once more at the head of step 8; `run` never does. A body is compared with white space at its start and end left out, since Leeway trims it.
- **The scripts' plan form (LWY-440)**: `<raise> … --plan <projectId> <KEY> <fields file> -- <cli>`, the file holding `"body"`, `"covers"` and `"reader"` (LWY-473 TC-4) and no `"comment"`; `wait-answer … --plan <projectId> <address> <eN> -- <cli>`.
- **A held shared question on a plan (LWY-440)** is a status update with the opening the question would have and its `Held on <ref> eN` lines. It is raised later by the scripts' plan form with the same text, `Held on` replaced by the line `Raised from c<N>`, `c<N>` being the held update. A held update with no question naming it so is still held. The plugin never posts an update tagged `question` without its escalation.
- **An escalation at a plan's address (LWY-440)** is read with `project get`, in `plan.questions[]`, wherever a skill reads one with `issue get <ref>`: the wait's exit 5 and the role to answer as, the re-read after an answer, "On resume". A question asked about it is answered with `clarification answer <address> eN qN`.
- **An old Plan record ref after Leeway moved the record (LWY-440):** in a heading or a `Held on`, it means the plan's address with the same `c<N>` or `eN`.

## The reviewer's report: what each story adds to DR's template

| Part of the report | Story | What it is |
|---|---|---|
| `Story` column on Findings, Hazards, Compound rules and Earlier findings; `## Verdict per story` | LWY-265 | as its design doc says; every finding names exactly one story |
| the per-story form of the prose sections | LWY-265 | `## Summary` is one paragraph per story, opening with its ref, with no plan-wide paragraph; story-specific lines of `## Sweeps read` and `## Not examined` open with the story's ref. `## Departures read` (LWY-418) follows the same form |
| the title line of a story's coverage comment | LWY-265 | carries that story's own verdict and ref. Step 0's count, `run`, LWY-417 and LWY-422 read it as "the story's latest coverage report" |
| `## Departures read` | LWY-418 | the `# Departures` comment's `cN` per story, and each departure found off the list |
| the line `**Changes what the user gets:** yes \| no` under each QUESTION | LWY-422 | written by the reviewer in every mode that can ask a QUESTION; unclear means `yes`; a QUESTION about what an `AC-n` means, or about what the user gets, is always `yes` (LWY-422 e4) |
| the three new report templates | LWY-416, LWY-420, LWY-417 | each its own fenced template in DR, after the existing one |
| the line `**Shared contract:** <path> and its fingerprint, or none` under the read log of the coverage report | LWY-416 | so a plan-gate report says which contract it was read against |
| `## Departures read` sits after `## Sweeps read`, before `## Compound rules` | LWY-418 | header `Story \| List \| Departure found \| On the list`; its rows go with their story when the report is divided |

## What the planner is given to the reviewer (PI "Delegate", DR "What you receive")

Added inputs, each by one story: where the compound rules are (LWY-265); the mode (LWY-416 first introduces the word for a non-plan review); the shared
contract's path or "none" (LWY-416); the `# Departures` comment's `cN` per story (LWY-418). The departures list is
the planner's own text and is the one named exception to "Never your summary": it is a list of quoted clauses,
not an account of coverage.

## The order in the plan step (PI), after this release

1. Product check, read, interview (as today), with `# Departures` and the departure questions in the interview's
   round (LWY-418).
2. `# Planning order` on the Plan record, before the first round's answers (LWY-421); then the shared contract written and reviewed in mode `contract` when the plan has more than one story (LWY-416).
3. Per story, in the order of step 2 and in parallel where nothing is named: design doc and technical criteria,
   then the review in mode `design` (LWY-420). No task before a pass.
4. Tasks, dependencies, branches (as today).
5. The plan gate per story (`full`), and one review in mode `seams` when more than one story is at the gate
   (LWY-417). QUESTIONs: decided or raised (LWY-422).

## Build order of this release

Most stories edit PI or DR, and each edit regenerates `targets/agents/`. So the stories are built one
after another, each story blocked by the one before it:

LWY-265 → LWY-418 → LWY-416 → LWY-420 → LWY-417 → LWY-422 → LWY-421 → LWY-440 → LWY-473 → LWY-478 → LWY-493 → LWY-494 → LWY-491 → LWY-508 → LWY-506 → LWY-537 → the release chore (LWY-439). LWY-437 is built in `leeway-run/leeway` before LWY-478. LWY-507 was a fix of its own, merged on 2026-12-31. LWY-508 is built in `leeway-run/leeway` and is on the server before LWY-506 is tested.

LWY-419 edits only GC and its generated copies and is blocked by nothing; the release chore waits on it too.

## Tests every task must keep green

The lanes: `node --test --test-reporter=tap "plugin/hooks/*.test.mjs" "plugin/hooks/adapters/*.test.mjs"
"plugin/test/*.test.mjs" "scripts/*.test.mjs"`, `node scripts/build-targets.mjs --check`,
`node .github/scripts/check-manifests.mjs`. Every task that edits a file under `plugin/` runs
`node scripts/build-targets.mjs` and commits `targets/agents/` with it.

Four tests fail on macOS before this release and are not this release's: three in `bin-wrappers.test.mjs`
("reached through a symlink") and `pre-push-guard.test.mjs:370`. A task's "lanes green" means no other failure.

Pins that bite ordinary wording, named so no task trips them unaware: `skills-wait` (every "raise it/one/the…"
must sit in a registered site), `moves-when-asked` (the tally of step and status writes in PI is exactly
`{plan: 3, ready: 5, build: 0}`), `developer-interview` (the resume table has exactly six rows; several sentences
verbatim), `self-check` (nothing in "Trace it yourself first" may tell the planner to post the mapping),
`skill-descriptions` (a description is at most 1,024 characters; PI's is at 1,021), `task-size` (no size words in
DR's BLOCKER and QUESTION rows), `plan-ends-at-main` (no sentence of RUN may hold "Plan record" or "collector" with a word that closes, outside "When the plan merges into `main`"; exactly two lines hold `--status done` for something that is not a story or a task), `run-refusals` (the bullets of "Refuse what is not work" are counted by their openings), `issue-summary` (it counts at least 7 `issue create` commands in the plugin, which has exactly 7: LWY-440.2 removes one and lowers the floor by one). A task that must change a pinned sentence changes the pin in the same commit and
says so.

## Names

The names above, in the table form LWY-416 requires of every shared contract.

| Name | Kind | Written by | Read by |
|---|---|---|---|
| `Story` column, `## Verdict per story` | report part | LWY-265 | LWY-416, LWY-417, LWY-422 |
| mode `contract`, `# Shared contract review: …`, the contract's fingerprint, `**Shared contract:**` line | reviewer mode, comment opening, value | LWY-416 | LWY-417, LWY-421, LWY-506 |
| the shared contract file's path and its `## Names` and `## Changes` sections | file shape | LWY-416 | LWY-417, LWY-421, LWY-506 |
| mode `design`, `# Design review: …`, `# Design BLOCKERs fixed` | reviewer mode, comment openings | LWY-420 | LWY-421, LWY-422, LWY-506 |
| a design out of rounds; the two option labels of its question, as LWY-420's text words them | state, option labels | LWY-420 | LWY-421, LWY-422 |
| mode `seams`, `# Seam review: …`, `# Seam findings of …` | reviewer mode, comment openings | LWY-417 | LWY-422, LWY-506 |
| `# Departures` and its line form, `# Departure question <n>: <ref>`, the two option labels, `# Departure written`, `## Departures read` | comment openings, labels, report part | LWY-418 | LWY-416, LWY-417, LWY-420, LWY-507 |
| `**Changes what the user gets:** yes \| no`, `# Decided at the gate, of c<report>`, `# Reopened answer applied` | report line, comment opening | LWY-422 | none in this release |
| `# Planning order` | comment opening | LWY-421 | none in this release |
| the word `mode` in the delegation and DR's "What you receive" | input name | LWY-416 | LWY-420, LWY-417, LWY-506 |
| `## Compound rules` | section of a design doc or of a `# Sweeps` comment | LWY-265 | LWY-417, LWY-506 |
| PI's section `## The shared contract` | section | LWY-416 | LWY-421, LWY-506 |
| ops `escalation.get` and `issue.read`, on the CLI `escalation get` and `issue read`, with the parts, `notFound`, `unknownParts`, `rest`, `next` and the fingerprint of `issue.read` | ops, fields | LWY-437 | LWY-478, LWY-508 |
| `--wait` on the CLI's `escalation get` | option | LWY-437 | LWY-478 |
| the full run's log, and when it counts as checked | file shape, state | LWY-493 | LWY-494 |
| PROCESS `## A project's plan, or its Plan record`; `# Plan status: in review`, `# Plan status: merged into `main``, `# Continued from c<N>`; the delegation line `plan: …`; the scripts' `--plan` form; the four headings and four line openings of a plan's body | section, comment openings, input line, script option, body form | LWY-440 | LWY-473, LWY-478, LWY-506 |
| the tab `Plan` on an issue's page (LWY-508 AC-1: "A Plan tab on an issue that has a plan") | label | LWY-508 | LWY-506 |
| op `plan.get`, on the CLI `plan get <ref>` with `--number <n>` for the version (the CLI takes `--version` for itself) | op: reads one version of a plan, the newest when no number is given; answers `plan`, with `body` and `version`, or `null` where there is no plan | LWY-508 | LWY-506 |
| op `plan.list`, on the CLI `plan list <ref>` | op: lists a plan's versions, newest first, without their text | LWY-508 | LWY-506 |
| op `plan.write`, on the CLI `plan write <ref> --stdin body` | op: writes an issue's plan, the first one or a new version | LWY-508 | LWY-506 |
| `<ref>` of `plan.get` and `plan.list` | value: an issue's ref, or the address of a project's plan (`<KEY>-<project key>`). `plan.write` takes an issue's ref only: a project's plan is written with `plan edit`, as LWY-440 does | LWY-508 | LWY-506 |
| `version`, added to what `plan.edit` and `project.get` answer (on the CLI `plan edit`, `project get`). Every field and error they have stays | field of two ops the code has | LWY-508 | LWY-440, LWY-506 |
| `plan` of `issue.get`, and the part `plan` of `issue.read` | field: `version`, `by` and `at` of the newest version, or `null`; never the text | LWY-508 | LWY-506 |
| `PLAN_MAX` | constant: the limit of one plan's text, an issue's or a project's. Its value is in LWY-508's design, not here | LWY-508 | LWY-506 |
| error `invalid_plan` | error code: the text is over the limit; nothing is written | LWY-508 | LWY-506 |
| the section `## Shared contract` of a plan, with `### Names` and `### Changes`, and the fingerprint of that section | section, value | LWY-506 | LWY-416, LWY-417, LWY-421 |
| the prompt lines `design: …` and `contract: …` | input lines | LWY-506 | LWY-417, LWY-420 |
| the generated command files `.opencode/commands/leeway-sdlc/<skill>.md` and the command names `/leeway-sdlc/<skill>` | generated file paths, command names | LWY-537 | none in this release |

## Changes

- 2026-12-25, before any review: the fixed forms, the fingerprint, the two decided readings and the `## Names`
  table were added from the LWY-418 and LWY-416 drafts. Read by every story.
- 2026-12-25, before any review: the `seams` row reads cited stories past the gate; the seam NOTE, the no-report case, the design stop and the story-alone case were added from the LWY-420 and LWY-417 drafts. Read by LWY-417, LWY-420, LWY-422.
- 2026-12-25, before any review: a decided or reopened QUESTION may belong to a design review or an earlier report (from the LWY-422 draft); the task template's Parity sentence is left as it is. Read by LWY-420, LWY-422.
- 2026-12-25, after LWY-265's first review (c6): the `Story` column on Earlier findings, the per-story prose sections, the per-story title line and the compound-rules input were added. Read by LWY-416, LWY-417, LWY-418, LWY-420, LWY-422.
- 2026-12-25, after the first reviews of LWY-416 (c4) and LWY-420 (c5): the mode sections' names, the scope of LWY-265's rules, the design review's heading, QUESTIONs on a design review and the late `# Departures` were added. Read by LWY-416, LWY-417, LWY-420, LWY-421, LWY-422.
- 2026-12-25, from the revised LWY-418 and LWY-417 plans: the dropped line, what `# Departure written` holds, what the reviewer reads of departures, the seam review in force, what `seams` reads, the seam report's `Story` column, two PI and DR placement names, and the exception for a story alone at the gate. Read by LWY-416, LWY-417, LWY-418, LWY-420, LWY-421, LWY-422.
- 2026-12-25, from the revised LWY-422, LWY-421 and LWY-419 plans: the decided comment's form, a QUESTION comment with no escalation, the `## Planning order` section, step 0's row order, the `shaped by` date, the release chore's hazard and the list of new test files. Read by every story.
- 2026-12-25, on the answers to LWY-416 e1 and e2: which stories count, and that a later story enters as a change. Read by LWY-416, LWY-417, LWY-421.
- 2026-12-25, on the answer to LWY-420 e2: a design out of rounds raises an escalation; it no longer stops quietly. Read by LWY-420, LWY-421, LWY-422.
- 2026-12-25, after LWY-418's first review (c7) and the answer to LWY-418 e3: a line in force, a line's question, settled, a `# Departure written` in force, and the paragraph at the head of step 8. Read by LWY-416, LWY-417, LWY-420, LWY-421.
- 2026-12-25, after LWY-416's second review (c8): LWY-416 added to the readers of the `Story` column and `## Verdict per story`. Read by LWY-416.
- 2026-12-25, after LWY-418's second review (c9): a later `# Departure written` ends an earlier one on any overlap of clauses. Read by LWY-418.
- 2026-12-25, bringing LWY-417, LWY-422 and LWY-421 up to the final LWY-265, LWY-418, LWY-416 and LWY-420: which stories the seam review and the planning order count, step 0 item 2's sentence, the order in step 0 item 4, and what LWY-421 and LWY-422 do with a design out of rounds. Read by LWY-417, LWY-421, LWY-422.
- 2026-12-26, on the answers to LWY-424 e2 and LWY-421 e4 and e5: the combined live proof, and the wait rule after LWY-421. Read by LWY-417, LWY-418, LWY-420, LWY-421, LWY-422.
- 2026-12-26, after LWY-422's first coverage report (c7) and the answers to LWY-422 e3 and e4: a reopened line is told by its number on the decided comment, not by its date; it holds a run of one task too; step 0 gets two reopening rows at its head; the list's last line names the report; the decided comment is one per report; the mark's `AC-n` rule follows the reworded AC-4. Read by LWY-421, LWY-422.
- 2026-12-26, from the LWY-440 plan: the story, its place in the build order, the bullet on what "the Plan record" means for a project without one, three openings, the continuation line, the delegation line, the scripts' plan form, the form of a plan's body, two test files and two pins that bite. Read by LWY-440; LWY-416, LWY-417 and LWY-421 are named in the bullet and are not edited.
- 2026-12-26, after LWY-422's second coverage report: a reopening's `# QUESTIONs applied` waits for the whole report, and `# Reopened answer applied` marks a reopened answer applied ahead of it. Read by LWY-421, LWY-422.
- 2026-12-26, after LWY-440's first review (its coverage report on LWY-440): one ref that counts is enough and which wins; the delegation line in every mode, with `plan.questions[]`; the body written again at step 8 and compared without outer white space; a held shared question on a plan; an escalation at a plan's address; an old Plan record ref; the `issue-summary` pin. Read by LWY-440.
- 2026-12-26, after LWY-421's first review (c10) and on the answer to LWY-421 e6: a wait in force binds every session, the order is posted before the first round's answers, a started story can be halted, and LWY-416's "When" paragraph and its pin S3a are edited by LWY-421.1. Read by LWY-416, LWY-417, LWY-418, LWY-420, LWY-421, LWY-422.
- 2026-12-26, after LWY-417's plan-gate review (c9) and on the answer to LWY-417 e2: a story of another project gets a seam finding as a comment and is not held; step 0's paragraph for a story a seam BLOCKER returned; a released story is moved on its own verdict; an unlisted shared value is a BLOCKER in mode `seams` too. Read by LWY-417, LWY-421, LWY-422.
- 2026-12-26, after LWY-421's second review (c12): when a line leaves the planning order, a session of one story, and the halt beside the change rule. Read by LWY-416, LWY-417, LWY-420, LWY-421.
- 2026-12-26, after LWY-417's second plan-gate review: the seam review in force is per story and a seam BLOCKER is open until its story is read again as a `story`; a finding is filed only on a story the reviewer read; the closing review is given the other story the BLOCKER names; a story moved back to the plan step is not read. Read by LWY-417, LWY-421, LWY-422.
- 2026-12-26, after LWY-417's third plan-gate review: every findings row of a seam names the other story by its ref. Read by LWY-417.
- 2026-12-26, after LWY-421's third plan-gate review (c13): the halt stands aside from every re-read of LWY-416's section but for a returned `TC-n`; every line of the planning order names its stories by ref; one resume rule for a stale line. Read by LWY-416, LWY-421, LWY-440.
- 2026-12-26, while LWY-417.1 was built: in the seam report, a value one story of this project shares only with another project's stories needs no contract row. Read by LWY-417.
- 2026-12-26, after LWY-422.3's first round-0 review (c7): a line marked `# Reopened answer applied` is taken by step 0's resume row again once no raised QUESTION of its report is open and no newer `# QUESTIONs applied` reply is there, a held one or not. Read by LWY-422.
- 2026-12-26, while LWY-421.1 was built: a `## Names` change, as well as an answer, makes a session find a stale line of its own story again. Read by LWY-421.
- 2026-12-26, after LWY-421.1's first round-0 review (c3, c4): a repeated wait or halt counts in the planning order's third condition, and a resumed session finds again any line of its own story that an answer or a `## Names` change shows no longer meets the four conditions. Read by LWY-421.
- 2026-12-26, while LWY-421.3 was built: in the wait rule after LWY-421, a returned `TC-n` is corrected for a story an open question holds, a design review's questions are waited on as the rest are, and the planning order and the shared contract are done while a question is open. Read by LWY-420, LWY-421.
- 2026-12-26, after LWY-421.3's first round-0 review (c6, c7, c9): in the wait rule after LWY-421, the shared contract's re-reads leave a held story out until nothing holds it, a reopened line's answer is written for a held story and waits for a halted one, and a pass ends a halt for good. Read by LWY-420, LWY-421, LWY-422.
- 2026-12-29: LWY-473 was added to the release after LWY-440, with its names. Read by no other story.
- 2026-12-31: LWY-508 and LWY-506 were added to the release. LWY-508's rows are new, on the answers to LWY-508 e3 and e4, and LWY-506 is added to the readers of the contract file, the design review and the plan's body. Read by LWY-506.
- 2026-12-31, after the first review of this file (LWY-424 c153): rows for the issue's `Plan` tab, `## Compound rules`, PI's section `## The shared contract`, LWY-437's small reads and `--wait`, and LWY-493's log; readers added to four rows; LWY-473's row removed, since no other story reads its names; the value of `PLAN_MAX` and the option labels are no longer set here. Nothing built changes. Read by LWY-417, LWY-421, LWY-473, LWY-478, LWY-494, LWY-506, LWY-508.
- 2026-12-31: the contract's place in Leeway, its fingerprint there and the two prompt lines were added from LWY-506's draft, and LWY-506 is a reader of the mode `contract` row. The file form is unchanged. Read by LWY-417, LWY-420, LWY-506.
- 2026-12-31, after the review LWY-424 c155: LWY-507's decided line and `# Departure decided` were added to the departure rules; what the planner does with a design out of rounds, what it may change in a plan's body and which stories get a contract are pointed to and no longer said here; `"reader"`, the fingerprint of `issue.read`, six stories and the build order were brought up to date. Nothing built changes. Read by LWY-416, LWY-417, LWY-420, LWY-421, LWY-422, LWY-440, LWY-478, LWY-506, LWY-507, LWY-508.
- 2026-12-31, after the review LWY-424 c156: a row for the `version` that `plan.edit` and `project.get` gain; which projects keep the contract as a file is no longer said here; LWY-416 and LWY-421 read the section `## Shared contract`; LWY-473 is in the list of stories. Read by LWY-416, LWY-417, LWY-421, LWY-440, LWY-506.
- 2026-12-31, after LWY-506's plan-gate review (c24): LWY-506 reads the mode `seams` and the word `mode` in the delegation. No name changes and nothing built changes. Read by LWY-417, LWY-420, LWY-422, LWY-506.
- 2027-01-02: LWY-537 was added to the release after LWY-506, with its names: the command files the kit's `wiring/opencode/` generates under `.opencode/commands/leeway-sdlc/`, and the command names they register. Read by no other story.
