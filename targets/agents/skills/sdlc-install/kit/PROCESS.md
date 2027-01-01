# The contract for delegated work

**Status at this version.** `0.3.2` holds everything this file names: the hooks (`git-guard`, `leeway-guard`,
`version-notice`, and the adapters that run the guards in other agents), the four agents, the templates and the
skills (`sdlc-install`, `sdlc-tune`, `shape-feature`, `plan-implementation`, `run`, `update`, `sync-repo`).

**This file is the same in every agent; `HARNESS.md` is not.** It sits beside this file and says how the agent
running the loop delegates to a named agent, how the guards know a subagent's call from the orchestrator's,
where the instructions and local notes live, and how the plugin is updated. Where this file says "a hook" or
"delegate", `HARNESS.md` says what that is here.

Your repo's own floor binds all work in it, paired or delegated. This sits on top and binds only
**delegated** work — work broken into tasks and handed to subagents. **Never quote it at someone
pairing turn by turn:** there the human in the loop is the review, and a subagent round buys
nothing. Pairing is a first-class way to work, not a shortcut around the process.

Before any Leeway call, read the binding at `.sdlc/leeway.md` (server, product key, the CLI command).
Then read the process: `leeway process get <KEY> --json`. Everything below that the process can change
(the types, their steps, the caps) comes from that answer, never from this file.

## The cast

Six roles, four of them subagents:

| Role | Who | Owns | Never does |
|---|---|---|---|
| Orchestrator | the main session | Leeway writes, branches and worktrees, commits, merges and pushes, delegation, the verification gate; after a review that fails only on the docs, correcting a document, only this way (`run`, "A text correction") | writes feature code inline; skips the review; writes without `--as` |
| Planner | the orchestrator, before work starts | the design, in Leeway or a file ("Where a design is kept"), and the task breakdown | starts coding before the breakdown exists and the plan gate (if the type has one) has passed |
| Divergence reviewer | `sdlc-divergence-reviewer` subagent | the coverage report: each acceptance and technical criterion to the task that delivers it and the check that proves it, and a recommended verdict; for a plan of more than one story, the review of its shared contract before any story is designed; and, before a story's tasks exist, the design review of its design doc; and, where a project has more than one story at the plan gate, the seam review | edit anything, write to Leeway, approve its own gate |
| Implementer | `sdlc-implementer` subagent | code, tests, `git -C <worktree> add <paths>`, the handoff brief | commit, merge, push, write to Leeway |
| Reviewer | `sdlc-reviewer` subagent | running the tests the change can affect (all of them where the full run was not checked), the diff review at the depth the process sets, the verdict; in a text check, the corrected sentences alone, with no lanes | fix code, commit, write to Leeway |
| Question reader | `sdlc-question-reader` subagent | saying, for each drafted question it is given, what it understands is being decided and what it did not understand | open anything, say which option is right, edit anything, write to Leeway |

The human is not a role the loop plays. The human decides what only a human can, and is reached by an
escalation.

**The alias and the role.** Every write carries `--as <alias>/<role>`, the role being `implementer`, `reviewer`,
`planner` or `agent` (the CLI's four). The alias names the agent instance: the orchestrator chooses one when the
session starts, before its first write, and keeps it for the session: an adjective and a bird, two lowercase words
joined by a hyphen (`quiet-wren`), which Leeway displays as a two-word name (Quiet Wren). Pick each word at random, not
the first in the list, so two sessions rarely land on the same pair:

- **Adjectives:** amber, bold, brave, bright, calm, candid, clever, deft, eager, fair, frank, gentle, keen, lively,
  merry, nimble, patient, plain, quiet, rapid, steady, tidy, wise.
- **Birds:** crane, curlew, dunnock, egret, finch, grebe, heron, kestrel, lark, magpie, osprey, owl, petrel, plover,
  puffin, raven, robin, rook, starling, tern, thrush, warbler, wren.

Two sessions running at once, or two people's agents, must not share one. Before taking the pair, read the aliases
active in the project the work belongs to (`leeway project get <KEY> <projectId> --json`, with the project id from
`issue get`'s `project.id`; its `activeAgents` lists those that acted in the last 24 hours, at most 50) and the ones
already visible on the issue (`issue get`'s `agents`). If the pair is in either, add `-2`, then `-3` and so on, until
the alias is in neither (`quiet-wren-2`). A server that predates the field returns no `activeAgents`; then the issue's
aliases are the only check. Given a project and no issue, `activeAgents` is the only check. Every alias this produces
matches `^[a-z][a-z0-9-]{1,23}$`, the CLI's check: the longest pair with `-99` is 19 characters. Aliases already in a
thread (`kestrel-b1`) keep their old form and still display as themselves. A task resumed in a later session carries
that session's alias, a new one chosen the same way, and the thread shows the handover.

**With no project in hand** there is nothing to read, and no `project get` can run without a project id. A session
whose first write creates the project, or changes the product's process with no issue named, takes a pair at random
and checks it against nothing, not sweeping other projects for aliases. It keeps that alias if it reaches a project
later. A session with an issue named has a project: its `issue get` gives `project.id`.

The orchestrator's own words, and a skill acting for it, write as `<alias>/agent` (planning as `<alias>/planner`, the
divergence reviewer's reports as `<alias>/reviewer`); subagents never write, so their entries are the orchestrator's
under their role. An accepted departure's wording and its `# Departure written` comment are written as `<alias>/agent`
too. So are a decided one's wording and its `# Departure decided` comment.

**A move the person asks for.** Any skill makes any move the person asks for in the session, from whatever step or
status the issue is at: `issue update <ref> --step <id>` or `--status <status>`, as `<alias>/agent`, and then says
which move it made, from where to where, and what it leaves unmet (an open or unapplied QUESTION, no coverage
report, no tasks). No skill tells the person to make a move in the UI because the skill may
not. Only `plan-implementation` moves a story out of the shaped step or the plan gate on its own, on the conditions "Before the
plan: shaping" and "The plan gate" give, and no other skill does: any other skill moves it only when a person asks.

**Two invariants make it work.**

- **One writer to Leeway, all readers.** Only the orchestrator writes: `issue create` and `update`,
  `comment add`, `iteration record`, `escalation raise`, `dependency`, `project` and `process` writes.
  Every write is attributed (`--as <alias>/<role>`), and a second writer makes the history unreadable.
  Reading touches none of that, so subagents read freely and are expected to: a ref in a code comment,
  a sibling task, an earlier round is context the next person to touch it needs.
- **One writer to git.** The orchestrator. Subagents may only `git -C <worktree> add <paths>`.

**Both are enforced for this plugin's own agents, by hooks.** `git-guard` blocks a governed agent's
git writes; `leeway-guard` blocks a governed agent's `leeway` call whose verb is outside
`get|list|read|whoami|help|version`, and any call it makes to the plugin's raise script. In Claude Code a governed agent is one whose type carries the `leeway-sdlc:`
prefix, so another plugin's agents are untouched. Other agents attribute calls differently, and some not at
all: there the orchestrator marks the window in which a subagent runs (`HARNESS.md`, "Governed-agent
marker"), and every shell call in it is judged as the subagent's. The hook is not a vault: a raw HTTP call to the MCP endpoint
is not seen by it, and for that the invariant stays prose. A framework that claims enforcement it does
not have is worse than one that admits the gap.

A subagent has no user to ask. Where a paired session would stop and ask, a subagent writes the doubt
under *Uncertainties* in its brief, or, for the stop list only, returns `BLOCKED` with a `## Question` ("Decide it yourself"). **Guessing silently is
the one failure that corrupts everything downstream.**

## How the plugin reaches Leeway

- **The `leeway` CLI**, not an MCP server. The plugin ships no `.mcp.json`. Attribution needs a different
  `--as <alias>/<role>` on each call (the brief as the implementer, the verdict as the reviewer), which
  one configured MCP connection cannot give.
- **The command is configurable.** `.sdlc/leeway.md` carries `cli: leeway` by default (the npm package
  `@leeway-run/cli`), or a path such as `node /path/to/leeway.js`. Its `server:` is passed as `--server` on every
  call; the CLI's own default, `https://app.leeway.run`, is only what `leeway login` uses without one.
- **No token in any repo file.** `leeway login` keeps it on the machine. A subagent is never handed a
  token, and `leeway-guard` stops its writes.
- **Verb first.** The plugin prints a call as `<cli> --server <server> <resource> <verb> <args> --as <alias>/<role> --json`,
  because a harness that asks about a call matches it as written (`HARNESS.md`, "Permissions for an unattended run"). The CLI
  takes the flags on either side, so an attended skill that still prints them before the verb works: it only prompts.
- Long bodies go in through `--stdin <field>`, so a brief or a verdict is not squeezed through a shell
  argument.
- **Size limits.** A comment body is 1 to 20,000 characters, a title at most 200, `--tests` at most 200,
  and `--stdin` is capped at 64 KiB. A brief over the comment cap goes in whole
  across the comment and a reply (`comment add <ref> --parent cN --stdin body`), never cut. A verdict that
  would exceed it shrinks: each finding is its own comment, posted before the verdict and anchored where it
  can be, and the verdict only names them by `cN`.
- Leeway's Markdown shows raw HTML as text, so no record, template or skill uses an HTML comment or any
  other marker that relies on it. A record opens with a heading instead (`# Handoff brief — <ref> · round <N>`).
- **Small reads.** Read only what the step uses. One escalation: `<cli> --server <server> escalation get <ref> <escalation> --json`.
  Several issues, whole or by part: `<cli> --server <server> issue read <ref>[,<ref>…] --parts <a,b> --json`, or for a
  project's `<cli> --server <server> issue read --productKey <KEY> --projectId <id> --parts <a,b> --json`. Once a
  session, ask the command's own help whether it is there: `escalation get --help` or `issue read --help` exits 0.
- **Without them,** read an issue with `issue get`, and a question at a plan's address with `project get`, in
  `plan.questions[]`: `issue get` answers `not_found` to that address.
- **A part has the same path in both reads,** inside its item (`items[]`) in the small one. So wherever a skill reads a
  field with `issue get <ref>`, the small read takes its place, and that sentence stays as the fallback.
  `issue.branch` and `issue.status` are in `fields`; `issue.description` is in `description`; `escalations[].answer` is
  in `escalations`, or `escalation get` reads one; `iterations[]`, `totals`, `comments` and `thread` are each in the
  part of their own name.
- **What stays on `issue get`.** A skill's first read of the issue it works on stays `issue get`. So does a command that
  a skill pipes into a filter, such as `run`'s round count, unless the skill prints a small-read form of it.
- **An incomplete read.** An item in `notFound`, a name in `unknownParts`, a ref in `rest` or a `next` that is not null
  means the read is not complete: read on (`--after` takes `next`), or stop as for an item that cannot be read. An
  answer your harness cut short, or saved to a file, is not a complete read either: ask for less at once. A project
  comes in pages of 50 and is read to the last one.

## The process, read at runtime

`leeway process get <KEY> --json` returns the product's process: a list of **issue types** (feature, bug,
hotfix, experiment, chore, debt, or whatever the product defined), each with a branch prefix and an
ordered list of **steps**. Every step lives inside one of the statuses `backlog`, `ready`, `in_progress`
or `in_review`, and has one of five kinds. The plugin does for each kind what this table says, and
nothing else:

| Step kind | What the plugin does for it |
|---|---|
| `shape` | The product owner shapes the story: scope, acceptance criteria (`AC-n`), design link, out of scope, the questions left for a developer. `shape-feature` writes the body into the issue description. Nothing is coded. A type without `shape` skips this and `plan-implementation` takes the issue as written |
| `plan` | The planner works the issue into tasks (sub-issues) with `dependency add` between them, writes the design, in Leeway or a file ("Where a design is kept"), where the story needs one, and adds technical criteria (`TC-n`) to the story. When the type also has `shape`, a product check comes first: it reads the product owner's part, writes nothing to it and sends any gap back as one comment. A clause the plan would not deliver as worded is a departure: it is listed on the story in a comment opening `# Departures` and asked before the design doc, or written with no question where a person's earlier answer already decided it (`plan-implementation`, "The departures"). Before the design doc it interviews the developer in rounds of escalations on the technical decisions the code leaves open (`plan-implementation`, "The developer interview"). A plan of more than one story first writes one shared contract of the names its stories share, and has it reviewed, before any design doc (`plan-implementation`, "The shared contract"). Where the story's design is written, the divergence reviewer reviews it against the story before any task is created, and its verdict decides inside this step ("The plan gate"). With more than one story it first posts the planning order on the Plan record, and plans the stories the others build on before the rest (`plan-implementation`, "Planning order"). |
| `gate` | One of two, told apart by position, never by id. The **shaped step**, a `gate` between `shape` and `plan`: shaping ends there ("Before the plan: shaping"). The **plan gate**, the type's first `gate` after its `plan` step: planning ends there (below). A type without a plan gate goes from plan to ready with no gate, after one review of a story with no written plan where its type asks for a design (`plan-implementation`, "The plan gate") |
| `build` | The loop (below), run by `run` for each sub-issue, for a whole story and for a project. Its params set the rest: `redTests`, `round0Cap`, `roundCap`, `review`, `blockingRungs`, `unattended`, and the optional per-story `budget` |
| `manual` | A human step: "try it", "verify on dev", "keep or drop". The plugin sets the step, says what it is waiting for and stops. It never does the work, and it moves the issue past it only when a person asks ("The cast") |

**A type without a `build` step is one the plugin does not run.** `run` says so and stops.

**Statuses and steps are set, never inferred.** The plugin moves an issue only with an explicit
`issue update <ref> --step <id>` or `--status <status>`. Setting a step also sets its status in the same
write. No iteration, escalation or comment moves an issue; a lasting state is something a person or the
orchestrator chose. `plan-implementation` moves a story from the plan gate to `ready` when its report passes; on a type without
a plan gate, it sets `--status ready`. `run` sets the build step when it starts, so an issue is never `in_progress` with nobody on it. Each sub-issue has two steps of
its own, `red-tests` and `implementing`, and is `in_review` while the reviewer has it.

## Before the plan: shaping

A story is shaped before it is planned, and by someone else, when its type has a `shape` step. The
**product owner** runs `shape-feature` and writes the story body: scope, acceptance criteria, design link,
out of scope, and the questions left for a developer. A developer then runs `plan-implementation`, whose first
step is a **product check**. A story that passes gets its **technical criteria** (`TC-n`) from the
developer, at the end of the same body, unless the change is small or trivial: the `AC-n` say what the
user gets, the `TC-n` what the build must hold to. Together they are final, and the tasks, the red tests
and the plan gate all work from both. A story planned before may point from its body to the latest comment
that opens `# Technical criteria` instead; that comment holds its technical criteria, and every reader reads
it with the body.

**Shaping ends at the shaped step**, the type's first `gate` step after `shape` with no `plan` step between them
(`shaped` in the presets). Once every question is answered and no answer leaves something new unclear,
`shape-feature` writes the body, posts one comment of what it inferred beyond the answers, sets that step and
stops. No escalation asks whether to write the body: the product owner's answers are the shaping, and the story
waits at the shaped step until `plan-implementation` runs on it. Two stories keep an approval escalation before the write: one
already planned, whose tasks were built against its criteria, and one whose type has no shaped step.

**Planning starts at the plan step.** Running `plan-implementation` on a story at the shaped step, with no shaping escalation
open, is the approval of the body: it moves the story to the plan step itself and posts `# Planning started`, saying
the run was the approval. Where shaping ends on a type with no shaped step, it starts from `shape` or from no step at
`backlog`, setting the plan step itself, since the approval escalation was the approval. A type with no `shape` starts
from no step at `backlog` the same way. On a type with a shaped step, a story at `shape`, or one at the shaped step
with a shaping escalation open, is not moved: `plan-implementation` says shaping is not finished and stops, writing nothing.
A story `plan-implementation` sends gaps back on goes back to `shape`, and on *Hold* a round trip starts.

**A round trip** is a story that planning sent back to the PO and shaping then takes up in the same session, with no
second invocation. A story is in a round trip when its latest gap comment (the comment whose closing sentence begins *"Answer these with `shape-feature` on `<ref>`"*, or *"Answer these with `shape-project` on `<ref>`"* in a comment from before the rename) has its escalation answered *Hold*, and the story is at `shape`, the shaped step or the plan step. Its shaping half is done once a `# Planning started` follows that gap comment. Its four steps:
1. `plan-implementation` raises its "how do we proceed?" escalation tied to the gap comment, and waits on it at once, beside its other waits.
2. On *Hold*, `plan-implementation` posts `# Shaping started` naming the gap comment's `cN` and the escalation's `eN`, and hands the story over to `shape-feature` (`HARNESS.md`, "Handing over to a skill"). *Split* and *Accept* hand nothing over.
3. In a round trip `shape-feature` writes the body from the PO's answers, sets the shaped step and hands the story back to `plan-implementation`.
4. In a round trip `# Planning started` says the PO's answers to shaping were the approval of the body, and planning resumes.

An answer is acted on under the skill whose role raised the escalation: `agent` for `shape-feature`, `planner` for `plan-implementation`, and for that story only. An answer to an escalation raised as `planner` is never acted on under `shape-feature`, nor one raised as `agent` under `plan-implementation`. Nothing counts round trips: a story goes back to shaping as often as planning needs the PO.

| Part of the story | Owner | Written through |
|---|---|---|
| The body down to *Open questions for dev*: scope, `AC-n`, `OPEN:` lines | the product owner | `shape-feature`, or by hand in the same shape; one clause at a time by `plan-implementation` as `<alias>/agent`, on a yes to the wording a departure's question showed, or on a person's earlier answer that already decided the clause |
| *Technical criteria* (`TC-n`) | the planner | `plan-implementation`, after the product check |
| The design doc, the tasks, the dependencies | the planner | `plan-implementation` |
| A change to a frozen test | the criterion's owner: the product owner for an `AC-n`, the planner for a `TC-n` | the round record, then the body |

**This does not break single-writer.** Shaping is not delegated work: no subagent runs. From the first
planned task on, the orchestrator is the one writer.

## The plan gate

For a type that has a plan gate (a `gate` step after `plan`), planned work passes one gate before any code
exists.

**A plan of more than one story passes one review before that.** Its shared contract, a list of every name two stories
share with the story that writes each and the stories that read it, is reviewed alone by the divergence reviewer in the
mode `contract`, before any design doc or task. The report is a comment on the Plan record opening
`# Shared contract review:`, and the latest one decides. At the plan gate a task that reads a shared name no task
writes, and a name spelled otherwise than the contract spells it, are BLOCKERs.

1. The divergence reviewer gets the **refs and the doc map, never the planner's summary**, and reads the
   plan, the stories and the tasks itself. A re-review also gets the previous report (its `cN`): that is the reviewer's own
   output, so it is not the planner's summary, and the planner's replies to a report are never passed.
   It is also given, per story, the `cN` of the `# Departures` comment: a list of quoted clauses, not an account of
   coverage. A departure it finds is a BLOCKER and is never fixed as wording.
2. It returns a coverage table, findings tagged BLOCKER / QUESTION / NOTE, and a recommended verdict:
   PASS, PASS WITH DECISIONS, or RETURN. The orchestrator gates the reply like any other.
3. The orchestrator posts each story its own part of the report as a comment on that story (the rows and findings
   that name it and the shared parts; `plan-implementation`, "Post the full report"), decides each QUESTION the reviewer
   marked as not changing what the user gets and gave a pick for, unless `plan-implementation` ("The QUESTIONs") still
   sends it to a person, listing them in one comment per story opening `# Decided at the gate, of c<report>`. Every
   other QUESTION is raised: it posts each QUESTION as its own top-level
   comment opening `# QUESTION <n> of c<report>` (`c<report>` the report's first comment) with one escalation on it,
   and waits on them. A report's QUESTIONs are the escalations on those comments. A
   QUESTION held for the next round goes out then, or never where an answer settled it (`plan-implementation`, "The QUESTIONs"). No
   escalation asks for the gate decision: **the verdict decides, and `plan-implementation` makes the move, per story.**
   `plan-implementation` moves the story from the plan gate to `ready` on a PASS, with a `# Moved to ready` comment naming the
   report's `cN` and its verdict. A RETURN stays at the plan gate: moving it back to the plan step returns it to planning.
   On a RETURN where every BLOCKER is a fix to existing items, plan-implementation fixes it, replies `# BLOCKERs fixed` and runs a re-review at most 2 times before the story stops at the plan gate.
   On a type with `shape`, Three RETURNs go through the gap path of `plan-implementation` step 1: a gap comment, the story back at `shape` and the escalation tied to it.
   **No task starts before the move to `ready`**, and an answer to a QUESTION is not that move. With QUESTIONs, the order
   is: answer them, and `plan-implementation` applies the answers (the session waiting on them does, or a re-invoke once it has
   ended; it replies `# QUESTIONs applied` to the report) and then moves the story to `ready` on PASS WITH DECISIONS,
   with the same comment. A QUESTION decided at the gate needs no answer unless a person reopens its line: its pick is
   put in the plan once it is listed, and the same reply names it. `run` reads the gate from the step and the record: it
   refuses a story with no coverage report, one still at the plan gate, and one whose latest report has a QUESTION open,
   or answered and not applied. A reopened line is a QUESTION open again: `run` refuses the story, and a task of it run
   on its own, until it is answered and applied.

**The design review comes first, inside the plan step.** For a story whose design is written, in Leeway or a file
("Where a design is kept"), the divergence reviewer reads the story, the design doc and the technical criteria in
mode `design` before any task is created. Its report is a comment on the story opening `# Design review:`, posted as the reviewer.
On a PASS
the planner writes the tasks at once. On a RETURN it fixes the design, replies `# Design BLOCKERs fixed` and has
it reviewed again, at most 2 times, and no task is written meanwhile. A design still returned after that is put
to the person as one escalation on the story, typed `blocker`, tied to the latest design review. Its QUESTIONs, on either verdict that has
them, are posted, waited on and applied as the plan gate's are, before the next review. A PASS WITH DECISIONS
passes once they are applied, with no further review. No step is added, no person approves the design, and the
plan gate's review still runs on the finished task list.

**Where a project has more than one story at the plan gate, one more review reads only the seams.** The
divergence reviewer, in mode `seams`, gets the refs and reads the stories and their tasks itself, never the
planner's account of them. It checks that every value a task reads from another story is written by a task,
under the same name, label and shape, and that two tasks of different stories that change the same file are
ordered by a blocking relation. It does not trace a story's own criteria again. The whole report is a comment on
the Plan record opening `# Seam review:`, and each story's findings are also a reply to that story's latest
coverage report, opening `# Seam findings of`, or a comment of their own where the story has no report. A story
that a seam BLOCKER names is not moved to `ready` on its own PASS. A NOTE holds no story. A story of another
project gets the finding as a comment and is not held. A seam BLOCKER is fixed as a RETURN's BLOCKER is, and
only a later seam review that read the story closes it. A story that review releases is moved to `ready` by
`plan-implementation` where its own verdict lets it. A project with one story gets no seam review.

**Why.** An artifact cannot audit itself. The planner reads its own breakdown with the story it had in
mind, not the story as written, and fills every gap from memory without seeing one. A fresh context with
no memory of the decisions reads only what is on the items, which is all an implementer will ever see.
The gap it finds costs one edit to a description; the same gap found in diff review costs a round, and
found after release costs a story. A decision stays with a human because the reviewer only measures
divergence: whether a divergence is a defect or a choice is a judgement about intent, so a QUESTION or a BLOCKER that
needs one goes to a person, and the story does not move until it is answered. A QUESTION whose answer changes nothing
the user gets is not a judgement about intent: the reviewer's pick decides it, on a list the person can overrule.
**What is lost:** it checks the plan against the story, not the story against what anyone wanted. A criterion never
written down cannot be found missing.

## The loop

One task at a time, each through the full loop, in a worktree of its own. Do not batch several into one
implementer run, and do not defer review to the end. `run` on a sub-issue runs one task through it; `run` on an
issue runs every task of a story through it in turn, unattended, and only for a type whose `build` step says
`unattended`; it waits for a human only where one of its stop conditions fires, each ending in one
escalation, or one per independent question where a round has more, that it waits on, carrying on when every answer has come ("Questions to the human are escalations"). `run`
on a project runs its issues that way, one after another, and stops at the first that stops. It skips an issue its
issue run refuses, and goes on.

A task at evidence rung R1 or above, in a type whose `build` params say `redTests`, first runs
**round 0**: the implementer writes only the failing tests its criteria call for, `AC-n` and `TC-n`
alike, skipped with the criterion named. Each is run un-skipped against a temporary stand-in, deleted
before it is staged (or the brief says why none can be written), the tests are type-checked before they are committed, and a reviewer checks them against the
criteria. In a round 0 with `review: adversarial` the stand-in is written in a copy and stays there, and the implementer
tries a wrong version per condition on it, closes each gap that lets one through, and reports it in the brief. The reviewer checks a few of those results and looks for what the list misses. Round 0 is capped by `round0Cap`. On a PASS the tests are **frozen**: later rounds turn them green by changing
production code, and changing a frozen test is a spec amendment only the criterion's owner can make, except a mechanical fix the
implementer names in the brief's `## Frozen test fix` section and the reviewer finds meets all three conditions. A
task whose type says `redTests: false` goes straight to implementing.

1. Delegate to the implementer. **Embed critical inputs; do not reference them.** A prompt carrying its
   own content survives a failed tool call; an agent whose first call fails silently fabricates
   everything downstream.
2. **Gate.** Independently run `git -C <worktree> status --short` and `git -C <worktree> diff --cached --stat` and compare against
   what the brief reported. That comparison is what catches a round that never happened. After the commit, check the
   log of the implementer's full run against that sha; one that does not check out stops nothing.
3. Commit and push the task branch, then record the round (see the records table). Not a summary: the
   full brief, because nothing else keeps it.
4. Delegate to the reviewer, at the `review` depth the process sets (`light`, `standard` or
   `adversarial`). It runs the tests the change can affect first, all of them where the full run was not checked,
   and stops at a red one without reviewing code.
5. Gate again, record the full verdict, then act on PASS or FAIL. A code round that fails only on plain sentences in
   documents may be corrected by the orchestrator and checked by a fresh reviewer, with no new implementer, where the
   conditions of `run`, "Then", all hold.

**The round, and counting it.** A round is one **iteration** (the commit, the lane line and whether it
passed), one **brief** (the implementer's handoff), the **findings** (the reviewer's anchored comments)
and one **verdict**. They are joined by the iteration number `N`: the brief opens `# Handoff brief — <ref> · round <N>`, the
verdict `# Review verdict: PASS | FAIL — <ref> · round <N>` (`round <N>` is the iteration number: the round and
the iteration are the same count), and each finding carries the anchor `iteration N`. **The round
count is the number of iterations on the sub-issue**, read from Leeway, never from text. Round-0
attempts are the iterations recorded before the `step_set` entry whose `to` is `implementing`. A text correction
(item 5) is a round too: it has no implementer, and its `# Text correction` comment takes the brief's place.

**The round cap.** The `build` step's `roundCap` is the most adversarial rounds a task gets. If the cap is
reached without convergence the task is mis-specified, not mis-implemented. That is a human decision,
not another loop: one escalation, and the work waits on its answer ("Questions to the human are
escalations"). **You may override a PASS, and you may not override the cap.** If a finding is under-rated
and you can say why, send it back and record the reason. An override spends a round; the cap is what stops you
spending them forever.

**Why it is shaped this way**, worth thirty seconds before shortcutting it:

- **Separate implementer and reviewer contexts.** An author reviewing their own diff rationalises it. A
  fresh adversarial context with no memory of the decisions finds what the author cannot see.
- **Tests before code review.** Reviewing a diff whose tests are red wastes the expensive pass.
- **Per task, not per story.** Small diffs get real review. A whole story in one run produces a diff
  nobody reviews properly.
- **The verification gate.** Delegation is only as trustworthy as your ability to check it.

**Spend rounds on the risk, not on the artifact.** A round that only polishes a fix that was already
correct buys nothing. Sometimes the test watching the fix is worth the round; notice when you are
spending one on it.

## The evidence ladder

How much a change must prove depends on what it can break. **Rungs are cumulative**: a change at R4 also
owes R3's proof. Find the highest rung the change touches; when two apply, take the higher one.

| Rung | The change | What it must prove |
|---|---|---|
| R0 | Docs, comments, renames with no behaviour change, test-only edits | Nothing beyond the repo's gate |
| R1 | Internal logic: pure functions, sanitizers, mappers, parsers | The new test fails before the change and passes after |
| R2 | User-facing behaviour: a page, a form, a flow | The changed screen, and the action that produced it, checked as a user would meet it |
| R3 | Runtime surfaces with no visual output: an API, a tool, a job | A caller-side transcript of the call and its result against the running target |
| R4 | Auth, ownership, isolation, exposure, and any other security control | The refusal, and proof that this control is what refused: the same attack refused, then the same attack with the control disabled. For an isolation boundary, two principals, one query, and the negative case |
| R5 | Migrations, destructive scripts, anything touching a real deployment | The dry run, the target named, then the after-state read back |

A security control that is not an isolation boundary is still R4. A refusal alone proves the request
failed, not that the guard is why.

**Which rungs block comes from the process, not from this table.** The `build` step's `blockingRungs`
lists the rungs at which an unproven claim blocks the verdict rather than being noted as a finding
(the presets: `[R4, R5]` for a maintained product, `[]` for an mvp). **The instruments are the repo's own:**
its evidence standard (the `evidence` doc in its doc map) names the exact commands, viewports and
transcripts, and where it differs from the wording above, it wins. A repo may record where the proof is
committed durably in `.sdlc/CONFIG.md`. A claim about runtime behaviour is settled by running something,
and the result is read from what it left behind.

## Decide it yourself

An implementer and a reviewer are asked only what they cannot sensibly decide. These are theirs to decide, never a question:

- States that cannot happen: an unreachable branch or an impossible value. Pick the simplest handling and carry on.
- Error wording: what an error message says, where the criteria are silent.
- A choice between data sources that are equally good: take either, and name it.
- A fix to test plumbing that leaves every assertion unchanged (a fixture, a query, a lookup); for a frozen test, report it in the brief's `## Frozen test fix` section.

Other behaviour the criteria leave open: decide and continue. Only the stop list stops.

Both agent definitions carry this list word for word, since an agent cannot read this file at run time. An implementer builds a
question off the stop list with its pick and reports it in the brief's `## Decided and continued` section; `BLOCKED` with a
`## Question` is for the stop list only. A reviewer's question off the stop list carries a *Test*, the test that would pin its
suggested answer, for the next round to write, and is raised as an escalation that does not block ("Stop, or decide and
continue", in `run`).

## Questions to the human are escalations

**No agent asks the human a question in the terminal.** A question for the human is a Leeway escalation,
because an escalation keeps the options that were put and the argument for each, and the human's answer,
as a decision record on the issue. This replaces "returns `BLOCKED`" for anything the human must decide;
an implementer still writes the doubt it can live with under *Uncertainties*.

**One kind of question is not put to the human at all.** A QUESTION of a plan review that the reviewer marks as not
changing what the user gets, and gives a pick for, is decided with that pick by the planner and listed in a comment
opening `# Decided at the gate, of c<report>` (`plan-implementation`, "The QUESTIONs", which still sends some of those
to a person). It is still a record on the issue, a person may reopen any line, and a reopened line is an escalation like
any other. Nothing about it is asked in the terminal. No other question is decided this way: not an agent's own, and not
one the reviewer did not mark.

Write the escalation's fields to a file, then raise it with the plugin's raise script, by the command `HARNESS.md`,
"Running the plugin's scripts", names (`<raise>` here):

```json
{"type":"<type>","question":"…","context":"…","tradeoff":"…","advice":"…","options":[{"label":"…","argument":"…","suggested":true},{"label":"…","argument":"…"}],"meanwhile":"…","comment":"cN","reader":"<clear, unclear: <what> or not read: <why>>"}
```

```sh
<raise> --server <server> --as <alias>/<role> <ref> <fields file> -- <cli>
```

**Every field goes in the file, never on a command line.** A question, a context, an argument or a piece of advice
is drawn from a report or the code, and holds backticks, `$` and apostrophes that a shell would run, expand or end a
quote on, so the text would arrive cut or changed. The script reads the file and runs the CLI's `escalation raise`
once, each field but `"reader"` an argument of its own and none through a shell, so every field arrives as written. It prints what
the CLI prints, the raised escalation as JSON (`escalation.escalation` is its `eN`), and exits with the CLI's code;
for a file it cannot use (not JSON, a field missing or of the wrong kind, or one it does not know) it raises
nothing and exits 2, with a line starting `raise:`: fix the file and raise again. An exit of 126 or 127 means the script, or the CLI
it runs, could not be started (not executable, or not on the `PATH`): the file is not at fault, so stop the turn and say so. Write the file as JSON with the `Write` tool: in `run`, where run's other bodies go (run, "Where `run`'s own files go"); in
any other skill, a file outside the repo, by absolute path. `"type"`, `"question"`, `"context"`, `"options"`, `"meanwhile"` and `"reader"` always; `"tradeoff"`, `"advice"` and `"comment"` where the asker has them. The CLI's own raise, with
the fields as flags, is not a call a run makes.

An escalation is decided from what it carries, so a person can make the decision from the escalation alone, without
opening the report behind it. **What each text says** is in `craft/HOW-WE-ASK.md`.

- **`"type"`, always, by what kind of question it is.** `blocker`: the work has stopped on a failure or a block,
  and cannot go on as planned until a person decides: a `BLOCKED` brief, a stalled round, a cap, a frozen test that
  needs a spec amendment, a stop of an issue run. `clarification`: a decision the plan or the operation needs from a
  person before the work it shapes, where nothing has failed: an op question, a plan-gate QUESTION, a shaping,
  interview or floor question, an install, sync or tune question. A stop holds the work that depends on it until it is
  answered; anything else is decided and continued (`run`, "Stop, or decide and continue"). A block is a stop when going on would touch production, a merge into `main` or real data; involve a
  secret; take the wider of two access options; or when it marks no option `(suggested)` (no sensible pick), or reports an action
  the permission check refused. When the orchestrator cannot tell, it is a stop. `debt` for a debt proposal, `nit` for a friction proposal. Each skill names the type of each of its
  raises.
- **Never only a reference**: "See c12", a URL or a ref alone is no context, and the server refuses it (`invalid_context`). A `cN`
  may follow a line as where the detail is, never stand in for it.
- **2 to 5 options**, each a `label` and an `argument` that says what happens if it is picked. A question with one
  option is an instruction; a question with six has not been thought through.
- **The pick comes first and is marked `"suggested": true`**, the only option so marked, and Advice says why. Where
  the agent truly has no pick it invents none: no option is suggested, and Advice says there is no pick and why. No
  argument repeats the pick: the recommendation is in Advice and on the option, nowhere else. An orchestrator
  raising an implementer's `## Question` or a reviewer's `Escalates` block first does the triage (`run`, "Before raising a
  block: do the criteria decide it?") and, for what it does not decide, raises the block with its decision, options, order and pick as given, its words made readable ("Written for the person, then read by a fresh reader").
  One option that follows from the story's `AC-n` and `TC-n` while every other leaves one unmet or
  contradicts one is decided, and nothing is raised. A block is always raised, with its decision, options, order and pick as given, its words made readable ("Written for the person, then read by a fresh reader"), where one of these holds:
  the criteria allow more than one answer; a product or scope choice;
  a new op or whether something is an op; removing or renaming a response field; the schema; auth; an ownership boundary;
  a rule in the intent doc.
  A spec amendment never comes to the triage. `shape-feature` suggests an answer like every other skill, and never
  takes its suggestion as the PO's answer.
- **What a skill reads back stays as the skill has it.** A label a skill names is used word for word, because the
  skill reads the answer back by it, and the argument explains it. So are the words a skill says a question begins with,
  since it finds the question by them. Any other label may be reworded as the question is made readable: an answer is
  then compared with the label as it was raised, never with the one in a block or a report.
- **The asker compares a reworded question with its first wording**, the text itself and before the reader gets it: the
  same decision, the same choices, nothing lost that the person needs to choose. The reader never sees the first
  wording, so its `CLEAR` does not settle this.
- **At most 1,000 characters** each in the question, the context, the trade-off, the advice and each argument; a
  label at most 60 and `"meanwhile"` at most 500. A context that would not fit lists the worst items, then says how
  many more there are and where they are ("and 4 more MINOR findings, in c12").
- **`"meanwhile"`** says what continues while the question is open, or that nothing does.
- **Longer context goes in a comment first**, then `"comment": "cN"` ties the escalation to it. The comment holds the
  whole of it; `"context"` still carries the specific thing.
- **A raise the server refuses is not retried as it was.** The CLI's message names the code, `invalid_context` and
  the like. Fix the field in the file and raise once more:
  - `invalid_context` has two causes. A context that is only a reference: write the specific thing behind it, one
    plain line each. A context over 1,000 characters: cut it to the worst items, one line each, and end with how many
    more there are and where.
  - `invalid_question` (empty, or over 1,000 characters), `invalid_tradeoff` and `invalid_advice` (over 1,000),
    `invalid_meanwhile` (over 500) and `invalid_options` (not 2 to 5, a label empty, over 60 or repeated, an
    argument over 1,000, or more than one suggested): shorten or fix that field, keeping what decides the question.
  - **A second refusal stops the turn**: raise nothing more, and say which escalation on which issue was not raised
    and what the CLI printed. The work that would have waited on it does not go on.

  A raise the CLI refuses with `Unknown option '--type'` (or `--context`, `--tradeoff`, `--advice`) is a Leeway
  server older than LWY-159, which this plugin needs: raise nothing more and stop the turn, saying that the
  escalation was not raised because the server at `<server>` has no escalation type, context, trade-off or advice
  yet, and needs a Leeway with LWY-159.
- **Then wait for the answer, in every skill that raises**: `run`, `plan-implementation`, `shape-feature`, `sync-repo`,
  `sdlc-install` and `sdlc-tune`. Say once what it waits on and until when, start one background wait per open escalation of the round, all together, on
  `scripts/wait-answer.mjs` (as `HARNESS.md`, "Waiting for an answer", says), act on each exit as run's "Wait, then carry on"
  does, and on an answer, once every escalation of the round is answered, carry on as a re-invoke of that skill would, writing nothing twice: each skill says where an answer takes it. An
  answer that needs a person to act first is put to them as an escalation and waited on too (run's "Wait, then carry
  on"). Where `HARNESS.md` says `wait: stop`, no wait starts: act at once as for exit 2. A wait that holds work stops
  the turn only when:
  - it ends without an answer (exit 2, about 16 hours; exit 3, Leeway unreachable), naming the escalation and the issue;
  - it ends on a blocker outside Leeway (exit 4, `leeway login`), naming the action;
  - it ends in a bug (exit 1) or never ran (any other exit), saying so;
  - the answer to a question asked of the agent is not written (the next point);
  - or the answer ends the work.

  A debt proposal is not waited on (run, "Reading the answers behind"): it is raised and the run carries on, and `run`
  reads its answer at its next reading point. Where a wait stops the turn, do not continue the work that depends on the
  answer, and do not ask again somewhere else.
  A question asked of the agent while it waits does not end the wait (the next point).
- **A question asked of the agent is answered, then the wait starts again.** A person can ask the agent about an open
  escalation before deciding it, and the wait exits 5 on the question, printing
  `{"clarification":"qN","question":"…","askedAt":<ms>}`. The orchestrator answers it, never a subagent:
  1. **Answer from what you know**, reading the code where that settles it, and the questions already answered on
     that escalation, so the answer agrees with them: `leeway clarification list <ref> <eN> --json`. At most 1,000
     characters. An answer that changes the options or the advice says so in its text; the escalation itself is not
     changed.
  2. **Write it as the role that raised the escalation**: `<role>` is `by.actor.role` of the escalation's entry in
     `escalations[]` of `leeway issue get <ref> --json` (the entry whose `ref` is `<ref>` and `number` is N; a null `by.actor.role` is answered as `<alias>/agent`), and
     `<ref>` and `<eN>` are those of the wait. The answer goes in from a file, never inline, since an answer drawn
     from the code can hold a backtick or a `$` the shell would run: in `run`, a file where run's other bodies go
     (run, "Where `run`'s own files go"); in any other skill, a file outside the repo, by absolute path.

     ```sh
     leeway clarification answer <ref> <eN> <qN> --as <alias>/<role> --stdin answer < <file>
     ```

  3. **Say once in the session** that qN on eN is answered, and until when the new wait runs: "Answered q1 on e2 of
     DRY-2.1; waiting again until <the time 16 hours from now>."
  4. **Wait again on the same escalation**, the same command, with 16 hours of its own.

  Nothing else is written: no second escalation and no comment for it. A question is not the answer: do no work
  that depends on the escalation, and carry on only on exit 0. A CLI refusal is not at once an outage: a refusal with `invalid_clarification_answer`
  (an answer over 1,000 characters) is shortened and written once more, not treated as an outage; an empty answer refused the same way is written again with its text. **If the answer is not
  written** (the CLI refuses it, Leeway does not answer, or it asks for `leeway login`), do not wait again, because the question still open
  would end the next wait at once: act as for exit 4 where the CLI asked for `leeway login`, and as for exit 3
  otherwise, naming the escalation and the question and saying what the CLI said. Where the wait holds work, that
  stops the turn, and a re-invoke waits again and meets the question again. Where it blocks nothing, say once in the
  session that qN on eN is unanswered, and carry on as on exit 3 or 4.
- **On resume**, read the answer on the issue (`leeway issue get <ref> --json`). An open escalation with
  no answer means do not proceed, and only its answer is one: a comment, a status change or an edited
  description is not.

**Escalations go out in rounds.** A round is the escalations raised together, for one person to answer in one
sitting. These hold for every skill, however few or many questions it has:

- **Check the round before raising it.** Would one answer settle or change another question? Merge them into
  one, or hold the dependent one for the next round.
- **Independent questions go out together.** Do not ration them: the first round covers as much ground as it
  can, and later rounds are follow-ups only.
- **A later round drops what an answer settled.** It is not asked again, and it is not raised for confirmation.

An implementer that returns `BLOCKED` carries a `## Question` section. The orchestrator runs the gate on the brief,
posts the brief as a comment, raises the escalation from the block, and waits. Where the orchestrator raises that
section, it goes with its decision, options, order and pick as given, its words made readable ("Written for the person, then read by a fresh reader").
**An escalation never moves an issue**; a status changes only by `--step` or `--status`.

### Written for the person, then read by a fresh reader

Every question any skill raises goes through these steps, a `debt` or `nit` proposal included. Read
`craft/HOW-WE-ASK.md` before the first raise of a session: it says how a question is written.

1. **Draft** every question of the round in the short form of `craft/HOW-WE-ASK.md`.
2. **Read:** start one `sdlc-question-reader`, fresh, for the whole round, and give it only the drafts, numbered: no
   ref, no path and no reason. Delegate it as `HARNESS.md` says, with the marker around it where that is required.
3. **Compare** what it says is being decided with what the first wording asks. Where it answers `CLEAR` and names the
   same decision, the question is ready to raise. Otherwise rewrite it, and have one fresh reader read the rewritten
   questions of the round.
4. **At most two rewrites** of a question. One that still does not pass step 3 after the second is raised all the same,
   and its context ends with the line `A fresh reader could not tell: <what>`.
5. **Raise** it with `"reader"` in the fields file: `"clear"`, `"unclear: <what>"` or `"not read: <why>"`. The script
   refuses a file without one of these, and one with `unclear:` or `not read:` whose context lacks the line that goes
   with it. It never sends the key to Leeway.

**The reader never holds a question back.** Where the harness cannot start it, or it fails once, raise the question
with `"reader": "not read: <why>"`, end its context with the line `Not checked by a fresh reader: <why>`, and say so
in the session. No question is dropped or answered because it was hard to rewrite.

The context stays within its 1,000 characters with either line in it.

**What a rewrite may not touch**, whoever wrote the question: what is being decided, what each option does and what it
costs, how many options there are, their order, and which one is suggested. A subagent's question and a review's
QUESTION are reworded for the person and are otherwise passed on as given.

**Wording quoted from a story is never reworded.** A departure question quotes a clause and its proposed wording, and
one of its options repeats the proposed wording: quoted wording stays word for word, and the plain words go around it.

**The first wording stays one click away.** Where what is raised differs from the first wording, the first wording is
whole under `## As first written` in the comment the escalation is tied to, or in a reply to it. Whole means its
question, context, trade-off, advice and every option with its argument and the pick. The one exception is a comment
that already holds all of that: a brief with its `## Question` block, and `# Decided and continued`, which keeps the
block as written. No other comment holds it all, so every other one gets the section.

- **A comment posted for the question** (a `# QUESTION`, first or reopened, an interview, floor or departure
  question, a gap list, a proposal) is posted once the wording is settled, with the section at its end. In a
  `# QUESTION`, the section holds the report's question, options, pick and advice.
- **A comment that is there already, or that is posted for another reason** (a finding, whose `Escalates:` block is in
  the verdict): the section goes in a reply to it.
- **The plan form** (`--plan`) takes no comment: the section goes in its `"body"`.
- **Any other raise tied to no comment** (`sdlc-install`'s questions, a verdict's question about the round as a whole),
  where the wording changed: post a comment holding the section first, and tie the escalation to it.

### The overview in the session

After a round of questions is raised, and whenever the session stops, waits or finishes with a question open, show one
table of the open questions, without being asked. Show it at every such moment, also when nothing changed since the
last one. With no question open, show no table.

Read the questions from Leeway each time, with
`<cli> --server <server> escalation list <KEY> --projectId <project.id> --json`, so that one from an earlier run is in
it, and keep those of the issue, story or project the session works on. Those of a story include its tasks' questions,
every shared question that names it, though that one is filed on the plan or the Plan record, and every question a
`Held on` of it names. The list does not say which stories a shared question names: a plan's question has them in
`covers` (`project get`), and one on a Plan record has them in its comment.

The table has four columns: the ref and `eN`, the question, the suggested answer and the catch. Where a question has no
suggested answer, its row says so. Where no catch is written for it, the row says that too: never make one up. First come the questions that hold up work, marked so, then the ones that matter
most, marked so too. Under the table, say that the person can answer in Leeway or right there in the session.

### An answer given in the session

A person's reply in the session that clearly picks an option of an open question is their answer to it. It is recorded
also where a rule says to write nothing while the question is open, or before its answer. The orchestrator
records it, never a subagent, as `<alias>/agent`, with the note in a file:

```sh
<cli> --server <server> escalation answer <ref> <eN> --as <alias>/agent --option '<label>' --stdin note < <file>
```

Keep the label inside those single quotes and write each apostrophe in it as `'\''`: the shell then passes it on as it
is and runs nothing in it.

The note opens `In the person's words, in the session on <YYYY-MM-DD>: "<their words>"` and ends
`Recorded by the agent.` A note holds at most 1,000 characters, its fixed opening and end included: of a reply that
does not fit beside them, quote the part that picks the option and every condition on it, as written. **A secret in the
reply** is never quoted: quote the words around it and put `[left out]` where it stood. A yes to several questions at
once is recorded on each one it clearly picks an option of, with the same quote. **A write the CLI refuses records
nothing:** tell the person so, with what the CLI printed.

**Once it is recorded, only a session that raised the question or waited on it carries on.** Any other session does
nothing more about it: it says which skill, run on which ref, takes it from there. One that carries on does what the
skill that raised the question does when a wait for it exits 0, without waiting for a wait to report it. That holds
whether a wait for the question is still running, has ended or never started, and whatever a running one exits with
later needs nothing more. Another question of the round that is still open, with no wait running for it, is treated as
a re-invoke of that skill would treat it. A question raised without a wait, a debt proposal for one, is not acted on
now: it is read where the skill says.

**Not clear which option:** ask in the session what they meant, and record nothing until a reply picks one. This is the
one exception to "No agent asks the human a question in the terminal": the question is already in Leeway.

**Never record** an answer the person did not give or a guess, and never put your own words in the quote. A standing
instruction, such as "do what you think best", is never recorded as a pick.

## A project's plan, or its Plan record

Every project has one place for what belongs to the plan and to no single story: its status lines, its nits, the
questions several stories share, the planning order and the reviews of the whole plan. That place is the
project's own plan in Leeway. A project planned before 0.3.3 has an issue titled `Plan record` instead, and keeps
it. A project is served one way only.

**Which way is read from Leeway at the start of every invocation, before its first write.**

- **By its Plan record**, when the project has that issue. A ref is named for it in one of three places: the last
  line of the project's description (`Plan record: <ref>`), the project's row in the *Nit collectors* table of
  `.sdlc/leeway.md`, or an issue titled `Plan record` in the project's `issue list`. The ref counts only when
  `issue get <ref>` answers an issue whose `project.id` is this project. **One ref that counts is enough**,
  whatever the other two places say: a stale row beside a good description line is still a project with a Plan
  record. Where two refs count and differ, the description's wins, then the table's, then the titled issue's.
  Everything the skills say about the Plan record then holds as written, the collector is that ref, and no plan
  command is run for the project. The one exception is a section `## Shared contract` that the project's plan already
  has: it is read with `plan get` and `plan list`, and planning edits that section alone.
- **By its plan**, only when none of the three names a ref that counts: a project this session creates, a
  project nobody gave a Plan record, and a project whose every named ref answers `not_found` or names an issue of
  another project. No issue titled `Plan record` is created for it, no `Plan record:` line is written, and no row
  is added to the table.

The way holds for every write of the invocation. A row that names a ref which is no longer an issue is left as it
is and said once in the session: Leeway turned that Plan record into the project's plan, and the row can be
deleted. Leeway kept that record's comments and escalations with their numbers, so an old Plan record ref in a
heading or a `Held on` (`# Seam findings of <old ref> c<N>`, `Held on <old ref> eN`) means the plan's address
with the same `c<N>` or `eN`, and is read so.

**A project served by its plan needs a server that has one.** Before the first write, run `<cli> --server
<server> plan ask --help`. Exit 0: go on. A non-zero exit whose error holds `unknown command`: write nothing,
stop, and say *"This Leeway server (`<server>`) has no project plan, and this project has no Plan record issue.
Update the server, then run this again. Nothing was created."* Any other failure is a failed Leeway call, not an
old server. A project served by its Plan record is not checked: it works on any server.

**What each use becomes.** Where a skill names the Plan record, a project served by its plan does this instead.
The plan's address is `<KEY>-<project key>`: `plan.address`, and the `ref` of each of its questions.

| For a project with a Plan record | For a project served by its plan |
|---|---|
| create the issue, write `Plan record: <ref>` into the project's description, append the table row | write the plan's body, and bring it up to date at every planning: `plan edit <KEY> <projectId> --as <alias>/planner --stdin body`, built from the body `project get` reads now, the planner's own lines replaced and every other line kept (`plan-implementation`, step 5.2) |
| a status line, a status update, the `# Planning order` comment: `comment add <record> --stdin body` | `plan post <KEY> <projectId> --tag status --stdin body`, the same opening |
| a nit: one line as a comment on the collector | `plan post <KEY> <projectId> --tag nit --stdin body` |
| a review of the whole plan posted on the Plan record (`# Shared contract review:`, `# Seam review:`), `--as <alias>/reviewer` | `plan post <KEY> <projectId> --tag status --as <alias>/reviewer --stdin body`, the same opening |
| a report over the 20,000-character cap goes across the comment and a reply | it goes across updates, posted in order. Every part but the last ends with the line `Continues in the next update.`, and every part after the first opens `# Continued from c<N>`, `c<N>` being the first part. A first part with that last line and no later update naming it is a report that was not posted whole: the review is still due |
| a question several stories share: a comment on the Plan record, then an escalation with `"comment"` set to its `cN` | one call, `<raise> --server <server> --as <alias>/<role> --plan <projectId> <KEY> <fields file> -- <cli>`. The file also holds `"body"`, the text the comment would have had, opening as it would have, and `"covers"`, the refs of the stories it binds, and it holds no `"comment"`. The update and its escalation are written together or not at all |
| a shared question that is held: a comment on the Plan record holding `Held on <ref> eN`, with no escalation, raised later "on that comment" | a status update with the same opening and the same `Held on <ref> eN` lines: `plan post <KEY> <projectId> --tag status --stdin body`. Once every escalation it holds on is answered and it is still undecided, it is raised by the one call above, its `"body"` the same text with `Held on` replaced by the line `Raised from c<N>`, `c<N>` being the held update. A held update with no later question naming it so is still held |
| read it: `issue get <record> --json`, `comments` and `escalations[]` | `project get <KEY> <projectId> --json`: `plan.updates[]`, newest first, and `plan.questions[]` |
| read one escalation of the Plan record with `issue get <ref> --json` (the wait's exit 5 and the role to answer as, the re-read after an answer, "On resume") | `project get <KEY> <projectId> --json`, `plan.questions[]`: the entry whose `ref` is the address and whose `number` is N, its `by.actor.role` included. A question asked about it is answered with `clarification answer <address> eN qN` |
| "the latest comment on the Plan record opening X" | the first entry of `plan.updates` whose `body` opens X |
| "after", by `createdAt` | by `at` |
| wait on an escalation of the Plan record: `wait-answer … <record> <eN>` | `wait-answer … --plan <projectId> <address> <eN>`, the address and `eN` as the raise printed them (`escalation.ref`, `escalation.escalation`) |
| `<record ref>` in a heading or a `Held on <ref> eN` | the plan's address: `# Seam findings of LWY-L1 c12`, `Held on LWY-L1 e2` |
| the collector's status: `in_review` at the plan's end, `done` once the plan has merged into `main` | no status is set. The plan's end posts a status update opening `# Plan status: in review`, and the merge one opening `# Plan status: merged into main`; the latest of the two says where the plan stands |
| "the Plan record aside", "never run the Plan record", "the Plan record is not a story" | nothing to set aside: the plan is not an issue and is in no list |

**A refused plan write is never written somewhere else.** `comment_limit` (500 updates), `escalation_limit` (50
questions), `project_archived` or any other refusal is a failed Leeway call: say the code and handle it as the
skill handles any failed write. Never fall back to a comment on an issue, and never create a Plan record for it.

**Three things the plugin never does on a plan:** post an update tagged `question` without its escalation, drop or
reword a line of the body that is not the planner's own, and write to the plan of a project that has a Plan record. The
one exception to the third is a section `## Shared contract` that the plan already has: planning edits that section alone.

## Where a design is kept

A design is kept in Leeway or as a file in the repo. This is read at the start of every invocation, right after
the way the project is served, and again for a design just before it is written. For each design, and for the
shared contract, the first row that fits decides:

| The design | It is |
|---|---|
| has a text in Leeway: the story has a plan, or, for the shared contract, the project's plan has a `## Shared contract` section | that text, in any project and whatever the repo's setting |
| is a file already | that file, revised there |
| is of a project that has a Plan record issue, as "A project's plan, or its Plan record" tells it | a file, until the project is done |
| is of any other project, where the repo's `.sdlc/leeway.md` holds `design-docs: files` | a file |
| is of any other project: the line is absent or is `design-docs: leeway`. A project not created yet follows the same line | in Leeway |

- **A design is a file already** when the story's description, the project's description or a line under
  `## Design docs` of the project's plan names a path that ends `/<ref lower>-<slug>.md` for that story, or when
  the *Plans directory* holds such a file on the plan branch, or on the integration branch where the repo has no plan
  branch. For the shared contract the name is `<first 8 hex of the project id>-shared-contract.md`. Any other `.md`
  path is an archived plan or a discussion and decides nothing.
- **The repo planning runs in decides**, for every story of the project: it is the one whose `.sdlc/` planning
  reads.
- In a project with no Plan record, any other value of the line is a stop before the first write:
  *"`.sdlc/leeway.md` has `design-docs: <value>`. It takes `leeway` or `files`."* In a project with a Plan record
  the line decides nothing, so it is not read there.
- **The *Plans directory* row of `.sdlc/CONFIG.md` is read only for files.** It says where a design file goes,
  never whether a design is a file.
- No file that exists is moved, changed or deleted because of this rule.

**A story's plan is not the project's.** Where "A project's plan, or its Plan record" says that no plan command
is run for a project with a Plan record, that is about the project's plan. `plan get` and `plan write` on a story
that has a plan are run there too.

**Leeway wins where there is both.** A person can copy a file into a story's Plan tab, or a team can choose files
after planning began in Leeway. From then on the text in Leeway is the design: planning, the reviewers and the
builder read it, and every revision is written to that text. A Markdown file of the same design is left as it is,
and nobody reads or updates it. Nothing is compared or carried over from it. The session says once, when it first
finds both: *"The design of `<ref>` is its plan in Leeway. The file `<path>` is no longer used."* This holds in a
project with a Plan record too. The shared contract of such a project is in Leeway only where a person put that
section in the project's plan. Planning never makes such a copy itself. A copy made after the design review
passed does not undo the pass, and a task that cites the file by a heading is read against the same heading in
Leeway.

## Records

Every artifact of the loop is a Leeway record. The orchestrator writes each one.

**An issue the agent files always has a summary**: every `issue create` passes `--summary`, at most 280 characters
saying what the issue is and why, in plain words. An issue a skill adopts with an empty summary gets one with
`issue update <ref> --summary "…"`, naming only that field.

| Loop artefact | Record |
|---|---|
| plan / story / task | project / issue (its type from the process) / sub-issue |
| branch | `issue update <ref> --branch <prefix>/<ref lower>-<slug40> --repository owner/repo`, read back |
| round | commit and push the task branch, then `iteration record <ref> <sha> --tests "<lane line>" [--passed] --addresses '["c1","c2"]' [--tokens N] [--minutes N] [--testMinutes N] --note "…" --as <impl>/implementer` (`--passed` is a valueless flag: a lane that failed omits it and starts `--tests` with `FAILED:`; `--tokens` is new tokens, input + cache writes + output summed over the agent's model calls and never cache reads, counted by `scripts/session-tokens.mjs` as `HARNESS.md`, "Counting tokens", says, and left out when they cannot be counted, never `0`); the round count is the iterations; round-0 attempts are those before the `step_set {to: implementing}` entry |
| text correction, a round with no implementer | commit and push, then `iteration record <ref> <sha> --tests "<lane line>" … --note "text correction: <paths>" --as <alias>/agent`, and in the brief's place a comment by `<alias>/agent` opening `# Text correction — <ref> · round <N>`; the text check's findings and verdict are recorded as any review's |
| spend outside a round | `spend record <ref> <minutes> [--tokens N] --note "…"`: a round's review, its orchestration, or a round that records no iteration, on its sub-issue, and the run's own time (the baseline, landing a task, the story gate) on the story; totals are read back from `issue get <ref>` (`totals`), never from a comment |
| brief / finding / verdict | `comment add --stdin body --as <impl>/implementer` (opens `# Handoff brief — <ref> · round <N>`) / `comment add --anchor '{"iteration":N,"path":…,"start":s,"end":e}' --as <rev>/reviewer` / `comment add --kind review --iteration N --settles … --disputes … --raises … --as <rev>/reviewer` (opens `# Review verdict: PASS — <ref> · round <N>` or `# Review verdict: FAIL — <ref> · round <N>`) |
| dispute needing a human; a hard stop of `run` on an issue | an escalation, raised by `<raise>` from a file of its fields: `type`, `question`, `context`, `tradeoff`, `advice`, `options`, `meanwhile` (Needs you is the one interrupt) |
| plan gate | the coverage report as a comment per story by `<div>/reviewer` (`<div>` is the divergence reviewer's alias); a QUESTION decided at the gate as a line of the one comment by `<alias>/planner` opening `# Decided at the gate, of c<report>`, otherwise each QUESTION in it a top-level comment of its own opening `# QUESTION <n> of c<report>` (`c<report>` the report's first comment), with one escalation tied to that comment with `--comment cN`, and the answers applied as a reply to it opening `# QUESTIONs applied`; the story at the plan gate step, then `--status ready` by `plan-implementation` on a PASS (on PASS WITH DECISIONS after `# QUESTIONs applied`), with a comment opening `# Moved to ready` that names the report's `cN` and its verdict; a RETURN stays at the plan gate, and moving it back to the plan step returns it |
| design review | the report as a comment on the story by `<div>/reviewer`, opening `# Design review:`; the planner's fix as a reply to it opening `# Design BLOCKERs fixed`; its QUESTIONs as the plan gate's; a design out of rounds as one `blocker` escalation tied to the latest design review's comment; no step and no status is set |
| seam review | the whole report as a comment on the Plan record by `<div>/reviewer`, opening `# Seam review:`, latest wins; each named story's findings as a reply to its latest coverage report by `<div>/reviewer`, or a top-level comment where it has none, opening `# Seam findings of <record ref> c<N>`; no step and no status is set |
| shaped step to plan step | `plan-implementation`'s move of the story from the shaped step to the plan step, with a comment opening `# Planning started` saying running it was the approval of the body |
| technical criteria a story body points to | the comment opening `# Technical criteria`, latest wins |
| departures | the list as a comment on the story by `<alias>/planner` opening `# Departures`, latest wins; one comment per departure opening `# Departure question <n>: <ref>` with one escalation on it; an accepted wording written into the criterion with `issue update <story> --stdin description` as `<alias>/agent`, then a comment opening `# Departure written`; one a person's earlier answer already decided gets no question: its wording is written the same way, then a comment opening `# Departure decided` that quotes the answer |
| shared contract | the section `## Shared contract` of the project's plan, or the file `<plans directory>/<first 8 hex of the project id>-shared-contract.md`, for a plan of more than one story; its review a comment on the Plan record by `<div>/reviewer` opening `# Shared contract review:`, carrying the fingerprint of the section or of the file, latest wins |
| planning order | a comment on the Plan record by `<alias>/planner` opening `# Planning order`: which story waits on which and for what thing, which waits on an open answer and which is halted; the latest is in force, in every session that plans a story it names |
| nits / friction | comments on the project's nit collector, or nit updates on the project's plan where it has no Plan record ("A project's plan, or its Plan record") / one issue of type chore per item in the product's friction project (`friction-project:` in `.sdlc/leeway.md`) |
| status | always `issue update --step` or `--status`; never by iteration or escalation; a move the person asks for as `<alias>/agent`, named in the session ("The cast") |

## Where a finding goes

Not every finding is open work. **If you cannot name the consequence of leaving it, it is a nit.**

| The finding is | What you do |
|---|---|
| Security, isolation or data exposure — any severity. Or a correctness bug reachable in production | **File it now** as an issue. No approval, no delay |
| Technical debt — the fix is a design decision, not a chore | **Propose it, and file only on a human yes** |
| Anything else | **One line, as a comment on the nit collector, or as a nit update on the project's plan where the project has no Plan record.** No issue |
| Friction — a tooling, test-data, local-setup or process gap that cost the task time | **Propose it for the friction project, and file only on a human yes**, one issue per item |

Without this bar every finding becomes a ticket: most hang off no story, stay open, and some say in their
own description that nothing is broken. A ticket costs a human's attention; a nit costs a line. A finding
accepted at PASS but left unaddressed is **already recorded**, in full, in the round it came from.

## Definition of done

On top of what your repo's floor says every change owes:

- Evidence per the ladder, in the task's round record, and committed durably for a change at or above the
  rung `.sdlc/CONFIG.md` names.
- The round records carry the **full** brief (in a text correction, its comment) and the **full** verdict, not a summary, within the size
  limits in "How the plugin reaches Leeway": over the comment cap, the brief spans a comment and a reply and
  the verdict names findings posted as their own comments. Both reach the
  orchestrator as the subagent's final message and are written to no file by the subagent, so the record
  in Leeway is the only lasting copy.
- A task lands deliberately: PASS, merge into the story's worktree, `--status done`. The story is closed at
  the story gate, by the orchestrator setting `--step` or `--status`, and nothing else moves it.
- A plan is done once it has merged into `main`, on the person's word. With a plan branch, at its last story
  the Plan record goes `in_review`, with the plan's pull request linked on the project, and it goes `done` only
  once that pull request reads `merged` (`run`, "When the plan merges into `main`"). With no plan branch, the
  stories merge into `main` one by one, and the Plan record goes `done` only once every `done` story reads merged
  into `main`, and `in_review` until then (`run`, "The plan's end").
  A project served by its plan has no issue to move: the two states are the status updates opening
  `# Plan status: in review` and `# Plan status: merged into main`, posted at the same two points.
