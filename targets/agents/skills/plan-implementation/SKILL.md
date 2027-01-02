---
name: plan-implementation
description: Use whenever work is filed in Leeway - an issue with sub-issues, more than one issue, or anything touching the schema, auth, a product rule or an ownership boundary - in a new project or an existing one, including requests worded "file issues", "write this up", "break it down", "park it for later" or "turn this feedback into tickets", unless `.sdlc/leeway.md` sets `filing-work` to `manual`. Plans before any code is written - checks each issue's product side and sends its gaps back to the PO (when its type has a shape step), interviews the developer on what the code leaves open, writes the design doc and each issue's technical criteria, creates the Leeway project, its issues, sub-issues and dependencies, reads back the branches, ends at the plan gate (when the type has one) - a coverage review, then moves a passing issue to ready. Moves a shaped issue to the plan step, and hands a held one to `shape-feature`. Runs only for an issue whose type has a plan step. Skip it for a one-file fix with an obvious test.
---

> **leeway-sdlc for agents other than Claude Code.** This plugin's files (`PROCESS.md`, `HARNESS.md`, `craft/`,
> `agents/`, `hooks/`, `scripts/` and `skills/`, not `harness/` or `wiring/`) are in **`.sdlc/kit/`** at the repo root once `sdlc-install` has
> run: "in this plugin" below means there, except that `skills/<name>/SKILL.md` is the `<name>` skill itself
> (load it as a skill; its other files are in `.sdlc/kit/skills/<name>/`). Read `.sdlc/kit/HARNESS.md` for how this agent delegates, marks a
> subagent's run and updates. With no `.sdlc/kit/` yet, run `sdlc-install` first; it reads them from its own `kit/`.

# Plan a project

**Read `PROCESS.md` and `HARNESS.md` in this plugin first** (`HARNESS.md`: how this agent delegates, and whether
you write the governed-agent marker around it). Of `PROCESS.md`: "The cast", "How the plugin reaches Leeway", "The process, read at
runtime", "Before the plan: shaping", "The plan gate", "Questions to the human are escalations" and "Records". It is
the contract this skill executes, and invoking this skill is what opts the session into it.

You are the orchestrator wearing the planner hat. **You are the single writer to Leeway**: the hierarchy you
build is the one the subagents will read, and they are told to read only.

**Create the breakdown before any code exists.** Planning after the fact is not planning, it is documentation of
whatever happened.

## 0. Orient: the binding, the process, the type

1. **The binding.** Read `.sdlc/leeway.md`: `server:`, `product:` (the key, `<KEY>` below), `cli:` (`<cli>` below
   is that command) and the *Nit collectors* table (a row only for a project that has a Plan record). Read `.sdlc/CONFIG.md`: the doc map, *Plans directory*,
   *Plan branch*, *Ticket templates*. Pass `--server <server>` on every call. No token and no credential is
   written to a file or shown.
2. **Who writes.** `--as <alias>/planner` on every write, the alias this session's: an adjective and a bird
   (`quiet-wren`), one per session, chosen as `PROCESS.md`, "The cast", says, against the `activeAgents` of the story's
   project (`project.id`, from `issue get` in the next item) and the story's `agents`. Planning into a project this
   session is about to create, there is no project to read: a pair at random. The reviewer's reports (the gate's
   coverage report, the shared contract's review, the seam review with each story's seam findings, and a story's design
   review) are the only writes made `--as <alias>/reviewer`. Reads carry no `--as`. The one write this skill makes as
   `<alias>/agent` without being asked is an accepted departure's wording, with its `# Departure written` comment ("The
   departures"). A decided line's wording, with its `# Departure decided` comment, is written the same way.
3. **The process, and the story's type.** `<cli> --json process get <KEY>`, then `<cli> --json issue get <story>`:
   `issue.type`, `issue.step` (an object: `issue.step.id`, or null), `issue.description`, `comments`, `escalations`. **In this skill an issue's escalations are only the entries whose
   `ref` is that issue:** a story's list also carries its sub-issues', with numbers that collide. A sub-issue's open one, on
   a re-plan, is `run`'s and holds nothing here: name it in the session, and do not wait on it. From the type's steps decide, and
   say, what this plan does:

   | The type has | So |
   |---|---|
   | no `plan` step | **Say so and stop.** Create no project, issue, comment or step; point at `run` for a type with `build`. Never plan a type the process does not plan |
   | a `shape` step | step 1, the product check, runs |
   | a `plan` step | "The developer interview" runs, before step 3 |
   | a `plan` step | step 3 decides whether the story gets a design, and a written one is reviewed before any task is created ("The design review") |
   | a `gate` step after `plan` | step 8 ends planning at the plan gate |

   **The plan step** is the type's step of kind `plan`. **The plan gate** is the type's first step of kind `gate`
   after its `plan` step (`gate` "planned" in the presets). A `gate` step before `plan` is the shaped step, where
   shaping ends: it is not the plan gate. Find each in `process get` by kind and position, never by id.
   The type's `branchPrefix` names its branches (step 6). A sub-issue takes its story's type.

   **The project's plan, or its Plan record.** Decide which way the story's project is served, as `PROCESS.md`, "A
   project's plan, or its Plan record", says, and for a project served by its plan run the server check there before
   anything is written. A story in no project yet goes into a project this skill creates, which is served by its
   plan. From here on, wherever this skill names the Plan record, a project served by its plan does what that
   section's table gives in its place, and wherever it reads an escalation with `issue get <ref>` and the ref is a
   plan's address, it reads as that table says. Several stories in several projects are decided per project.

   **Where a design is kept.** Read it as `PROCESS.md`, "Where a design is kept", says, at the start of every
   invocation, right after the way the project is served, and again for a design just before it is written.

   **The server check for a story's plan.** Where a new design of the project goes to Leeway (the last row there),
   run `<cli> --server <server> plan write --help`, once, before your first write, the first step move and the
   `# Planning started` comment included.

   - Exit 0: go on.
   - A non-zero exit whose error holds `unknown command`: write nothing, stop, and say *"This Leeway server
     (`<server>`) cannot hold a story's plan. Update the server, then run this again. Nothing was created."*
   - Any other failure is a failed Leeway call, not an old server.
4. **Start where shaping ends.** Read `issue.step.id` and `issue.status` against the type's steps; the first row
   that fits decides:

   | The story is at | So |
   |---|---|
   | the plan step, the plan gate or `ready` with no step, and the person asks in this session to reopen a line of a `# Decided at the gate, of c<report>` comment | reopen it first, as step 8, "The QUESTIONs", "A person may reopen any line", says. Then read this table again for the story, without this row for that request |
   | the plan step, the plan gate or `ready` with no step, with a reopened line open, or answered with neither a `# Reopened answer applied` reply on its comment nor a newer `# QUESTIONs applied` reply to its report, or with that mark, no newer such reply and no raised QUESTION of its report left open (step 8, "The QUESTIONs", "A person may reopen any line") | carry on there, at "On resume", before anything else for the story, with the reply and the move where that paragraph gives them. Then read this table again for the story |
   | the plan step | carry on |
   | `shape`, in a round trip (`PROCESS.md`, "Before the plan: shaping") | hand over to `shape-feature` for that story as `HARNESS.md`, "Handing over to a skill", says, as step 1 does on *Hold*. On the hand-back, continue the earlier run, not a new run |
   | `shape`, with its latest gap comment's escalation open | wait on it at once ("Wait, then read"), then follow step 1's answer. Write nothing before the answer |
   | `shape`, or no step at `backlog`, on a type with `shape` but no shaped step | with a body and no open escalation: `<cli> --as <alias>/planner issue update <story> --step <the plan step's id>`, then carry on. Shaping ends at `shape` there, and the PO's yes to shape-feature's approval escalation was the approval. With no body, or an escalation still open: **say shaping is not finished, and stop.** Write nothing |
   | no step at `backlog`, on a type with no `shape` step | `<cli> --as <alias>/planner issue update <story> --step <the plan step's id>`, then carry on |
   | `shape`, or no step at `backlog`, on a type with a shaped step | **say shaping is not finished, and stop.** Write nothing: planning starts once `shape-feature` has set the shaped step |
   | the shaped step, with a shaping escalation open | **say shaping is not finished, and stop.** Write nothing: the PO's open escalation comes first |
   | the shaped step, with no shaping escalation open | `<cli> --as <alias>/planner issue update <story> --step <the plan step's id>`, say so in the session, and post a comment opening `# Planning started` saying running plan-implementation was the approval of the body, then carry on, and in a round trip it says the PO's answers to shaping were the approval of the body instead |
   | the plan gate, in a project with a seam review due or with a `# Seam findings of` comment not posted (step 8, "The seam review") | carry on at step 8, "The seam review": post what a session left out, delegate and post what is due, and let the stories it releases go on as that section says. This row writes no move of its own. Where the story is then at `ready`, say so and stop; otherwise read this table again, without this row |
   | the plan gate, with the latest report holding QUESTIONs, no `# QUESTION … of c<report>` comment for it, no `# Held on … for c<report>` comment and no `# QUESTIONs applied` reply (step 8, "The QUESTIONs") | carry on at step 8, "The QUESTIONs", "Decided at the gate". With a `# Decided at the gate, of c<report>` comment for that report: put each pick it lists into the plan where it is not there yet. With none: the session ended before its QUESTIONs were sorted, so sort them now as that paragraph says. Every QUESTION not on that comment is then raised and waited on as the section says, and the reply follows, with the move where that section gives one |
   | the plan gate, or `ready` with no step, with the latest report's QUESTIONs answered and not applied (step 8, "The QUESTIONs") | carry on at step 8, "The QUESTIONs": apply them, and where the latest report's verdict is PASS WITH DECISIONS and the story is still at the plan gate, move it to `ready` as that section says |
   | the plan gate, or `ready` with no step, with a QUESTION of the latest report open (step 8, "The QUESTIONs") | carry on at step 8, "The QUESTIONs": wait on every open one at once ("Wait, then read"), raise a held one as it says, and apply them once every one is answered. The story moves only after they are applied |
   | the plan gate | **say it waits on the gate, and stop**: it was returned, or its session ended before step 8 moved it. Write nothing, and move it only if the person asks (step 7) |
   | anywhere else (a step after the plan gate, `ready` or later) | **say which step or status it is at and that planning starts when a person moves it to the plan step, and stop.** Write nothing |

   A story at the plan step that already has tasks or technical criteria is a re-plan: read step 1's note on it.
   Where the story's design is written, read where its design review stands as well (step 3, "The design review"): a
   story with criteria and a design that has not passed gets no task yet. On a return from the plan gate, the fixes
   its report names in the design doc and the technical criteria come before the design review, and the fixes it
   names in tasks come after the pass.
   With more than one story to plan, or one story of a project whose Plan record has a `# Planning order` comment,
   read where the planning order stands as well ("Planning order", "On resume").
   Count its coverage reports (comments opening `# Plan coverage:`, step 8) posted since the latest of four marks:
   - its last move to `ready`: the latest `thread` entry of kind `status` whose `data.to` is `ready`;
   - its last move into the plan step from `shape` or the shaped step. The thread records no step move, so read it
     from the latest comment that sent the story back to `shape`, the one whose closing sentence begins *"Answer
     these with `shape-feature` on `<ref>`"*, or *"Answer these with `shape-project` on `<ref>`"* in a comment from before the rename (step 1's gaps, or step 8's "Three RETURNs"): the story came back to
     planning after it;
   - on a type with no `shape`, the latest "Three RETURNs" escalation answered *Re-plan once more* (step 8): count
     only the reports after the one it is tied to (`escalations[].comment`);
   - the latest comment opening `# Re-plan requested`, posted when a person asks to plan a stopped story again
     (step 8): count only the reports after it.

   With no mark, count all of them. A coverage report with a `# BLOCKERs fixed` reply is not counted. A report titled
   RETURN, without a `# BLOCKERs fixed` reply, is counted. A coverage report whose title line gives a verdict other
   than RETURN is not counted: the title line of a report posted on a story is that story's own verdict (step 8), and
   a report from before the reports were divided by story has only the one verdict, read the same way. Two reports in
   the window, neither with a `# BLOCKERs fixed` reply, one titled RETURN and one titled PASS WITH DECISIONS, count as
   one. On a type with no plan gate, a story at its plan step whose latest report in the window reads PASS or PASS WITH
   DECISIONS is not gated again, whatever is counted, and its design is not reviewed again: on a PASS it is moved to
   `ready`; on PASS WITH DECISIONS its QUESTIONs are sorted, waited on and applied (step 8, "The QUESTIONs"), and then it
   is moved. Where the window holds
   reports and none is counted, do not plan it afresh: read the latest report and the comments since it, and gate it
   again (step 8). The next case is a window with no report of any verdict. None in the window: plan it afresh; the
   latest report before the window, if there is one, says what the last plan missed. One or two: it was returned from
   the gate. Read the latest report and the comments since it, fix what its BLOCKERs name, and gate it again (step 8).
   Three or more: do not re-plan; step 8, "Three RETURNs".

   **A seam BLOCKER returns its story too.** Where the window holds a coverage report and an open seam BLOCKER
   names the story (step 8, "The seam review"), the story was returned from the gate, whatever the title line of
   its latest coverage report says. With none counted, or with one or two, handle it as the case "One or two": read
   the latest report, the comment on the story opening `# Seam findings of` and the comments since, fix what the
   seam BLOCKERs name together with the report's own, and gate it again (step 8). A seam BLOCKER that a
   `# BLOCKERs fixed` reply to the latest report already lists is not fixed twice. Where what a seam BLOCKER names
   was changed in the other story of the seam, a story of another project included, nothing is changed here: gating
   the story again gives it a newer report, and the seam review that report makes due reads the other story as it
   now stands. One whose fix needs a decision nobody was asked goes out first as the interview's next round ("Where
   it stands, from Leeway alone"). Step 3 reads such a story as one that came back from the plan gate ("The design
   review"). The count itself is not changed: a seam BLOCKER adds no report to it, and with three or more counted,
   "Three RETURNs" comes first.

5. **Where the human is asked.** This repo has a `.sdlc/leeway.md`, so a question for the human is never a
   terminal question: it is a Leeway escalation on the story, and then you wait for its answer; one that stories share goes on their Plan record. Post the context first
   (`comment add <ref> --stdin body`), then write the escalation's fields as JSON to a file outside the repo, by
   absolute path, and raise it with `<raise> --server <server> --as <alias>/planner <ref> <fields file> -- <cli>`,
   `<raise>` being the command `HARNESS.md`, "Running the plugin's scripts", names. No field goes on a command line
   (`PROCESS.md`, "Questions to the human are escalations"):

   ```json
   {"type":"<type>","question":"<at most 1,000 characters>","context":"<the context>","tradeoff":"The catch: <what your pick costs>","advice":"<the advice>","options":[{"label":"<at most 60>","argument":"<what happens if it is picked. The catch: <its cost>>","suggested":true},{"label":"<at most 60>","argument":"<what happens if it is picked. The catch: <its cost>>"}],"meanwhile":"<what continues, or nothing>","comment":"cN","reader":"<clear, unclear: <what> or not read: <why>>"}
   ```

   A comment holds one open escalation. **Each raise carries its fields** (`PROCESS.md`, "Questions to
   the human are escalations"), and goes through `PROCESS.md`, "Written for the person, then read by a fresh reader",
   before it is raised. The type is `clarification` for every question this skill asks (the product gaps,
   the interview, the floor and repository questions, the plan gate's QUESTIONs) and `blocker` for "Three RETURNs" and
   for a design out of rounds, where planning the story has stopped. The context of the product gaps holds
   each gap in a line of its own. The options a step below names are the choices, not their order (a QUESTION's pick is the report's: step 8).
   After a round is raised, and where this skill waits, stops or finishes, show the overview (`PROCESS.md`, "The
   overview in the session"), and handle a reply the person gives in the session as `PROCESS.md`, "An answer given in
   the session", says. **Every escalation this skill raises is waited on**, as "Wait,
   then read" (under "The developer interview") says, with its exits and the answer to a question asked of you. The
   interview's questions and step 5's floor and repository questions are waited on where they are raised, since the
   work after them depends on them, and so are step 8's QUESTIONs and its "Three RETURNs" escalation, and step 1's
   product gaps, each when it is raised. **On an answer, and on resume**, read the
   answers with `issue get` (`escalations[].answer`) and the story's step and comments, and carry on from the first
   thing not done, writing nothing twice: the step that raised it says where its answer leads. An open escalation
   with no answer means do not proceed. **No answer moves a story out of the shaped step or the plan gate**: this skill
   makes those moves itself, on the conditions step 0's table and step 8 give. With no `.sdlc/leeway.md` there is no binding and this skill cannot run. With the small reads, one answer is read with `<cli> --server <server> escalation get <ref> <eN> --json` (`PROCESS.md`, "How the plugin reaches Leeway").

   **Check the round before raising it** (`PROCESS.md`, "Questions to the human are escalations"): where one answer would settle or change another
   question, merge them into one, or hold the dependent one for the next round. Independent questions go out
   together, not rationed, and a later round drops what an answer settled.

## Does this need planning at all?

**Yes** if it spans more than one task, or touches a stated rule in the intent doc, the schema, auth, or an
ownership boundary. **No** for a one-file fix with an obvious test — create the sub-issue (step 5) and run
`run` on it. The trigger is the shape of the work, not its size in lines: a two-line change to an isolation
predicate needs a plan; a 200-line UI component usually does not. A story this section sends to `run` skips the
interview with the rest of this skill; one it sends here is never too small for it ("The developer interview").

## 1. Product check, every story, every time (only when the type has `shape`)

**Before planning a story, check that it says what the work is for and what counts as done.** Whether it was
shaped with `shape-feature`, written by hand, or shaped months ago and gone stale, the check is the same. A type
without `shape` skips this step: its issue is taken as written.

**This step writes nothing to the story body and answers no product question.** The PO's part is theirs, through
`shape-feature`. Yours is the *Technical criteria* at its end, written in step 3 once this check passes.

**On a story planned before**, it already has *Technical criteria* — in the body, or in the latest `# Technical
criteria` comment — or tasks. Check the PO's part as usual, then read the comments since the *planned by* date: an
`AC-n` the PO changed since makes every `TC-n` and task that serves it stale, and step 3 rechecks them.

**No body yet** (an empty description) → nothing to check. Stop and point the developer at `shape-feature` with the
PO. You do not write criteria.

### Read the story against its template

The story template: `STORY.md` in the directory *Ticket templates* names (`.sdlc/templates/`); without that row,
`skills/sdlc-install/scaffold/templates/STORY.md.tmpl` in this plugin. The gap checklist:
`skills/shape-feature/references/gap-checklist.md` in this plugin. **Read both now — this skill repeats neither.**
Read the description and every comment, the intent doc, and the surfaces the story touches in the code.

### List the gaps

The gap kinds, and which rows of the checklist count as **missing**, are in the checklist's `## The product check`, which
you read above. Check the story against them.

### No gaps → plan it

Carry on. **Do not re-ask anything the body answers**, and do not re-litigate a decision the body records.

### Gaps → back to the PO

Post the gap list as **one comment on the story**, addressed to the PO: each gap with the heading it belongs to
and the question the PO has to answer, in product terms; hidden scope with your rough size of each option. Where a
technical finding has a consequence the user will see, say what it is and **propose wording for the criterion**,
marked as a proposal. End with: *"Answer these with `shape-feature` on `<ref>`; moving it to planning hands it back
to plan-implementation."* On a type with no shaped step, where shaping ends at `shape`, end with *"Answer these with
`shape-feature` on `<ref>`, then re-run plan-implementation."* instead. Re-read the
latest such comment first: if the gaps are the same, do not post them again.

Then set the story back to the PO's step, `issue update <story> --step shape`, and raise one escalation, *"`<ref>`
has N product gaps: how do we proceed?"*, tied to the gap comment with `"comment"` set to the gap comment's `cN`, with the options, your pick first, *Hold; the PO answers with shape-feature*, *Split the story
as proposed* (only for **too big**) and *Accept the gaps as written* (the answer's note says why, and the gaps go
into the body as `OPEN:` lines by the PO's hand). Wait on it at once, beside the session's other waits ("Wait, then
read"), and let the rest of the plan go on. What makes it a round trip is defined in `PROCESS.md`, "Before the plan: shaping".

**On *Hold*,** post a comment opening `# Shaping started` as `<alias>/planner`, naming the gap comment's `cN` and the escalation's `eN`, and saying the PO's answers to the gaps go into the body through `shape-feature`. Say in the session that the story is handed over to shape-feature, then hand over to `shape-feature` for that story as `HARNESS.md`, "Handing over to a skill", says. `shape-feature` uses the session's alias. Meanwhile, keep planning the session's other stories while the held one is shaped, and act on another story's wait that exits at once, whichever skill the session is in. A held story gets no tasks meanwhile. On the hand-back, continue the earlier run, not a new run, and read step 0 again. Where nothing else is left to do, end the turn, since a background wait that exits wakes the session. **A held story's round trip still in flight keeps the session on it:** its waits stay running, its hand-over and hand-back carry on, and the session stops when none is still open.

*Split* starts no shaping. *Accept* starts no shaping. Both leave the story at `shape` for the PO, and the next `plan-implementation` takes it from step 0 once the body carries the answer. Only *Hold* hands over, and after the escalation is answered: no hand-over is made while it is open, and nothing is handed over on a question, a comment or an edit.

**Several stories:** the ones that pass go on; the held ones wait. Name the held ones to the divergence reviewer in
step 8.

## 2. Read before designing

The **intent doc** first, from the doc map. If the design cuts against a rule, the plan says **which rule and
why** — an intentional tension stated out loud is a decision, an unstated one is a defect nobody catches. A doc
marked `stub` or `absent` is skipped, never cited. **A product rule the story cuts against, undecided in the
story, is not yours to decide:** it is a step 1 gap.

Then the **architecture doc** for how the pieces fit and what its known limitations already rule out, and the
**recipes doc** if the work is one of the recurring types it covers.

Then **the surfaces the story touches in the code**: a type without `shape` has not read them yet, and the interview
asks only what they leave open.

## The developer interview

**After the product check and step 2, before step 3, on every story this skill plans**, with a design doc or without
one. The technical choices a story leaves open go to the developer now, as escalations (step 0, "Where the human is
asked"), never in the terminal. Several stories share one round.

**Each question lives on one issue, and each story closes only itself.** A question that binds one story goes on that
story. One that binds several goes on their project's Plan record, naming them, and no other story gets a mark. The
Plan record's ref ends the project's description (`project get`: `Plan record: <ref>`), or, if a crash left that out, it
is the issue titled `Plan record` in `issue list`. With neither and such a question to raise, run step 5.1 and step 5.2
now. In a project served by its plan it goes on the plan, in one call (`PROCESS.md`, "A project's plan, or its Plan
record"): its `"body"` opens as the comment would and its `"covers"` are the same stories, all of this project.

**A story step 1 held gets no interview until it passes.** Step 1 runs first, so a product gap and an interview
question are never in one round: the gap's escalation is for the PO, and this round is for the developer.

**A story that does not exist yet is created first, so a question can name it.** Only a type with a `plan` step and no
`shape` gets here, checked in `process get` before anything is created; with `shape` it is a step 1 gap. First look in
`project list` and that project's `issue list` for what a crash left. Before that, where the story's project is one
this skill creates or one with no Plan record, run the server check (`PROCESS.md`, "A project's plan, or its Plan
record"): on a server with no project plan nothing is created. Run step 0's server check for a story's plan there too,
as its one run of the invocation. Then step 5.1, since `issue update` has no project field, and step 5.3's command,
with its body and type and no tasks. Take it through step 0 and interview it like any other: step 5 adopts both. One
found only at step 4 or 5 is the same: nothing is written for it until a `# Interview closed` names it.

### Where it stands, from Leeway alone

Every invocation starts here, after step 2, and takes nothing from an earlier session. `issue get` on each story, on
its Plan record and on any `<ref>` a `Held on` names holds it all: `comments` and `escalations[]`, each issue's own (step 0).

A question is **its own top-level comment**, its body opening `# Interview question <n>, round <r>: <refs>`, the stories
it binds, with its escalation's `"comment"` set to that comment's `cN`. A comment's own escalation is
`comments[].escalation`, `{number, open}` or null. A question's comment holding `Held on <ref> eN`, with none on it, has
not been raised. **A story's question comments** are these and any `# Floor question: <refs>`, on it or on the Plan record
naming it. A comment on it opening `# Departure question <n>: <ref>` is one of them too ("The departures"). Its
interview ends at a comment on it opening `# Interview closed`, and "after" goes by `createdAt`. The first row that fits
decides:

| The story has | So |
|---|---|
| a question comment after its latest `# Interview closed`, if any, with no escalation and no `Held on` | a session ended between the two calls: raise it now, with no second comment, unless an answer settled it, which `# Interview closed` then names. Go on down this table |
| a question comment on the Plan record, with none on it, no open escalation on it and no `# Interview closed` | a shared question is not its first round: its own decisions go out now as "The first round", beside any shared one still open, and the next row does not hold them. Go on down this table |
| an open escalation: its own, on one of its question comments, or one a `Held on` names | do not proceed and raise nothing new: wait (below). This holds for any open escalation of the story, not only the interview's |
| a question comment after its latest `# Interview closed`, if any | read the answers: "The next round" |
| a `# Interview closed` | it is finished: carry on at step 3. The answers stand on a re-plan. Where a BLOCKER or a changed `AC-n` opens a decision nobody was asked, its question goes out as the next round, naming what opened it |
| none of these | it has not started: "The first round" |

### What is asked

**An open decision** is one the story, the code and the docs leave open, with more than one reasonable answer, that
would change the plan's shape or be costly to change later: a data model, a boundary, a dependency, a sequence, what a
`TC-n` would bind. A local choice nobody would want a say in is yours, and goes in the design doc. Each *Open question for dev*
is either settled from the code or asked.

**Do not ask what is already settled.** Read the code first (step 2). Then read the project's questions: its open
escalations (`escalation list <KEY> --projectId <id>`) and the answers on its other stories (`issue get` on each in
`issue list`). That is one call a story, sub-issues skipped, and from each you keep only its own `escalations[]` (step 0), none
of its comments. It has no cap: a story left unread is how one decision gets two answers. Nothing the code, the docs, the body, a comment or
an earlier answer settles is asked, and an earlier answer is any `escalations[].answer` on this story, the Plan record or a sibling story:
the PO's, a QUESTION's (step 8), or an earlier round's. A sibling's open question that binds this story is not asked again: this story's comment holds on it, with `Held on <ref> eN`.

The call, per story, with the filter that keeps only its own `escalations[]`, each entry whole (the filter reads the ref from the input's `issue.ref`, takes no argument, and has no `"` in its body):

```
<cli> --server <server> issue get <ref> --json | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(JSON.stringify(d.escalations.filter(e=>e.ref===d.issue.ref)))"
```

**With the small reads** (`PROCESS.md`, "How the plugin reaches Leeway"), one read of the project takes the place of those calls, and the command above
is for a CLI without them. Read on with `--after` until `next` is `null`:

```sh
<cli> --server <server> issue read --productKey <KEY> --projectId <id> --parts escalations --json | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8'));for(const i of d.items)if(i.ref.indexOf('.')<0)for(const e of i.escalations)if(e.ref===i.ref)console.log(e.ref,'e'+e.number,e.status,JSON.stringify({question:e.question,label:e.answer?.label,note:e.answer?.note}));console.log(JSON.stringify({next:d.next,rest:d.rest,notFound:d.notFound,unknownParts:d.unknownParts}))"
```

It prints each story's own escalations, one a line, sub-issues skipped, and last what the read left out ("An incomplete
read" there). Where your harness cuts a page's output short, use the `issue get` command above for each story.

**A product question is not asked here.** What the user gets, an `AC-n`, a scope call: it stays a product gap for the PO.
Go to step 1, "Gaps → back to the PO", even with a round open, raise nothing more for the interview, and wait as that
step says. Nothing can withdraw an
open escalation, so the gap comment names any still open: step 0 reads one as shaping unfinished on a type with no
shaped step, and they must be answered too. On a type without `shape` there
is no PO: decide it with the human by escalation, as step 3 says, in this round, and say in its comment that it is a
product decision.

**A departure is asked here, and is not a gap.** The story says something and the plan would do otherwise: that goes
to the person as "The departures" says, in this round, and the story does not go back to `shape` for it.

### The departures

**A departure is an acceptance clause the plan would not deliver as worded**: a reader of the clause would expect
something the plan you are about to write does not do. A plan that adds detail the clause does not mention is not
one. It is not a product gap: a gap is something the story does not say (step 1), a departure is something it says
and the plan would do otherwise. You do not design around it and you do not reword it: it is asked.
The one exception is a line a person already decided, below.

**List them before the first round goes out.** Walk every rule under every `AC-n` of the story, the lines of a
"What must not happen" criterion too, against what step 2 showed and what you mean to build. Post the list as one
comment on the story, as `<alias>/planner`, its body opening `# Departures`: one numbered line per departure, or
the one word `None`. `None` is a list and is posted too. A body with no `AC-n` has the list `None`. Each line
holds four things:

`<n>. <AC-n>: "<the clause, quoted byte for byte>". The plan would: <what instead>. Because: <why>. Proposed wording: "<the clause as it would read>".`

**The latest `# Departures` comment on the story is the list in force.** A later list is a new comment, never an
edit. It keeps the number and the text of every line it keeps, numbers a new one after the last, and writes a
dropped one as `<n>. (dropped: <why>)`. A new one is posted only when a line is added, dropped or changed. **A line
in force** is a numbered line of the list in force that is not a dropped one. A dropped line is not asked and holds
nothing back.

**A story with no list gets one before anything else is written for it**, whatever its `# Interview closed` says:
its interview closed before this rule, or a session ended before the list was posted. Post it now. `None` lets
step 3 go on. A list with a line goes out as the next round.

**On a re-plan, a changed `AC-n` is walked again.** Where the PO changed an `AC-n` after the list in force was
posted, walk its rules again before the design doc is changed, and post a new list where a line is added, dropped
or changed.

**A line's question** is the latest comment on the story opening `# Departure question <n>: <ref>` with the line's
number, and only while that comment holds the line as it now reads. An earlier comment of that number, and one that
holds other text, is superseded: its answer accepts nothing, and nothing is written on it.

**A line a person already decided is written, not asked.** Never ask a person to confirm the sentence that follows from
their own answer. A line in force with no question is **decided** when all four hold:

- An answered escalation asked the point the clause states. It is on the story, or it names the story where it stands
  (another issue, the Plan record or the project's plan).
- A person answered it: the answer's `by.actor` is null, or its note opens as `PROCESS.md`, "An answer given
  in the session", words it. An agent's own answer never decides a line.
- The option picked and its note settle the point one way, and nothing a person said later says otherwise.
- The proposed wording says what that option and its note say, and nothing more. The option is its label and its
  argument; the question and its context say what their words mean, and add nothing.

The line's `Because` names that answer as `<ref> eN`. Where one of the four is in doubt, the line is not decided, and it
is asked as below. A decided line needs no question, wherever it is seen: no rule on a line in force with no question
reaches it, it goes out in no round, and nothing waits on a person for it. Write its wording at once, as "Writing an
accepted wording" says, with another comment in place of the one described there: as `<alias>/agent`, opening
`# Departure decided`, holding the answer's `<ref> eN`, the option picked and its note, both quoted, the `AC-n`, and the
old clause and the new, both quoted. The line is settled once that comment stands. Name each one in the session, in one
line, with the old clause and the new.

**A person who objects to a decided line is asked.** Post a new list whose line quotes the clause as it now reads and
proposes what they want: what they said is later than the answer, so the line is not decided by it.

**Each other departure is a question, in the round its list is posted in.** For each line in force that has no question,
post one top-level comment on the story opening `# Departure question <n>: <ref>`, holding the line, then raise
that departure's escalation with `<raise>` as step 0 says, `"type": "clarification"`, on the story, with
`"comment"` that comment's `cN`, the clause and the proposed wording quoted in full in `"context"`, the round's
`"meanwhile"`, and exactly two options, your pick first:

- `Keep the story's wording`: the plan delivers the clause as it stands; its argument says what that costs.
- `Change it to the wording shown`: its argument repeats the proposed wording, word for word.

Where the clause and the proposed wording do not fit a field's 1,000 characters, that field holds the words that
change, with enough around them to find them, and says that the whole line is in the comment the escalation is tied
to. The comment always holds the whole line.

`Keep the story's wording` is one of the two every time a departure is asked, the first time and again. They go
out with "The first round" and are waited on with it. A story with a departure and no other open decision still
has a round: its `# Interview closed` comes after the answers. On a type without `shape` the question goes to the
human the same way.

**A line in force with no question is never left for a later plan.** Whatever the story's `# Interview closed`
says, and wherever it is seen (on resume, at step 3 or at step 8), it goes out as the next round: its question
comment, its escalation and the wait, then a new `# Interview closed` once the answer is acted on.

A departure question is never merged or shared: each line in force that is not decided has its own comment and
escalation on its own story.

**On the answers,** per departure, to its line's question and no other, the first row that fits:

| The answer | So |
|---|---|
| a note that gives other wording than the one shown, whichever option was picked | nothing is written. A new list keeps the line under its number with the note's wording as proposed. Where that makes it a decided line, it is written now; else the departure is asked again in the next round, on a new `# Departure question <n>: <ref>` comment naming the `eN` it follows |
| `Keep the story's wording` | nothing is written to the body, and the plan delivers the clause as worded |
| `Change it to the wording shown`, and a `# Departure written` comment names its `eN` | it is done |
| `Change it to the wording shown`, and none does | write it, below |

**A departure is settled** when its line in force has its question, that question's escalation is answered, the
note gives no other wording than the one shown, and either the label is `Keep the story's wording`, or it is
`Change it to the wording shown` and a `# Departure written` comment names its `eN`.

**Writing an accepted wording** is the one write this skill makes above *Technical criteria*, and it is made as
`<alias>/agent`, never as the planner: the yes to the wording shown is the hand that changes it. Read the
description again now, and take the first of these three that fits. **The approved wording stands in it, and the
old clause is gone, or every place it stands lies inside the approved wording:** the body is already written, by a session that
ended between the two writes. Write nothing to the body and post the comment only, the one described next. **The
quoted clause occurs in it once:** put the approved wording in its place and change nothing else, send it with
`<cli> --server <server> --as <alias>/agent issue update <story> --stdin description` from a file outside the repo
by absolute path, and read it back: the body you read, with that one clause changed. Then post a comment on the
story, as `<alias>/agent`, opening `# Departure written`: the `eN`, the question's `cN`, the `AC-n`, and the old
clause and the new, both quoted. **Neither fits**, because the clause is gone or occurs twice: the body changed
since the question, so write nothing. Post a new list instead: its line quotes the
clause as it now reads, with as much of its rule as makes it occur once, or is a dropped line where the clause is
gone. A line that changed has no question, so it is asked again in the next round. One that is still a decided line is
written instead.

**No word of an acceptance criterion changes any other way.** Not as the planner, not in step 3, not to make a
task fit, not on an answer that leaves one of a decided line's four conditions in doubt.

**A departure seen later**, while designing, writing a `TC-n`, cutting tasks or at step 8, halts that story's
writing: a new list is posted and the departure goes out as the next round, as a missed first-round decision does.
Where a wording is written for a story that already has a `TC-n` or a task, that is an `AC-n` the PO changed:
recheck every `TC-n` and task that serves it, as step 3 says for a re-plan.

### The first round

**The story's `# Departures` list is posted first**, unless one is in force, and each of its departures is a question
of this round ("The departures"). A decided line is not one of them: it is written now.

**Every open decision that depends on no other answer goes out together**, so one sitting answers them, and the ones
that shape the plan most are among them. Check the round first (step 0): where one answer would settle or change
another question, merge them, or hold the dependent one. For each, post its comment, the context and what the code
shows, then raise it with `<raise>` as step 0 says, `"type": "clarification"`, on `<ref>`, the issue it is on
(`escalation.escalation` in what it prints is the `eN`), with `"comment"` its comment's `cN`, the fields step 0 names,
2 to 5 options, your pick first, and `"meanwhile": "Nothing: no design doc, criteria or tasks until the interview
closes."`. A decision with more than 5 options is cut to the real ones.

Post the held ones' comments last, each holding `Held on <ref> eN`, the escalations it waits on, so a re-invoke finds them.

**Step 5's floor questions and its repository question go out with this round**, when `product get` and `git remote`
show the second will be asked. They are not interview questions, and are raised as step 5 says, each comment opening
`# Floor question: <refs>`.

**Nothing open is the only way past the interview, and size is not one.** A one-file fix with an obvious test never gets
here ("Does this need planning at all?"); a story that does get here has its trigger, however few its lines. With no
decision open, no floor question left to raise and no shared question naming it, post `# Interview closed` saying why, raise nothing, and carry on at
step 3.
A departure is an open decision: a story with one is not past the interview until it is settled ("The departures").

### Wait, then read

Say once what you wait on and until when, and show the overview (`PROCESS.md`, "The overview in the session"). A reply
the person gives in the session while you wait is handled as `PROCESS.md`, "An answer given in the session", says. Then
wait on the round as `run` does: start one background wait per open escalation of the round, all together (`run`, "Wait, then
carry on"), each started as `HARNESS.md`, "Waiting for an answer", says, polling nothing. `<ref>` is the entry's own
`ref`, the story, the Plan record or a sibling story:

```sh
node <plugin-files>/scripts/wait-answer.mjs --server <server> <ref> <eN> -- <cli>
```

| Exit | It means | So |
|---|---|---|
| 0 | answered | read every story this session plans again. Another still open: its wait keeps running, with its `ref` and 16 hours of its own, and this carries on only when every escalation of the round is answered. None: the table above, or, for a wait outside the interview, the step that raised it. A held story's step 1 gap escalation is waited on when it is raised, beside the others, and its answer is acted on as step 1 says |
| 2 | no answer by the deadline | stop the turn, naming the escalations and the story: they stay, and re-invoking `plan-implementation` resumes from step 0 and the table above |
| 4 | the CLI asked for `leeway login` | stop the turn and name the action, `leeway login --server <server>`; re-invoking resumes |
| 3 | Leeway did not answer | stop the turn and say so; re-invoking resumes |
| 1 | the call was wrong, or `<ref>` has no `eN` | a bug in this run: stop the turn and say so |
| 5 | a question is waiting | not an answer: answer it and wait again on the same escalation, as `PROCESS.md`, "Questions to the human are escalations", says. Nothing else moves |

Where `HARNESS.md` says `wait: stop`, skip the wait and act at once as for exit 2. A person can answer at once or days
later: the answer is read the same way, and a re-invoke with one still open waits on it again, with no second comment or
escalation. **A partly answered round is still open:** one answer of two starts nothing. Only the answer is an answer: a comment, a status change or an edited description is not.

**While a question is open, the stories it does not hold are worked on first.** Start every wait of the round before any of that work. That is so for a design review's questions too, in place of the later start "The design review" gives them. An open question holds a story in two cases: its escalation is on that story; or its escalation is on the Plan record or on a sibling and names that story, as a shared question does, or a `Held on` of that story names it. Nothing is written for a story an open question holds: no design doc, no technical criteria and no task. Three things are still done for it. A `TC-n` of it that a review of the shared contract returns is corrected, so the contract can pass. A report of a review already delegated that covers it is still posted when it comes back. And where a person reopened a line of it and has answered, that answer is written and replied to as step 8, "The QUESTIONs", says, unless the story is halted: the question they answered holds nothing any more, and nothing else is written for the story. "The shared contract" leaves a held story out of everything else it reads again and brings in line. Once no open question and no halt holds it, on resume too, its design doc, its technical criteria and its tasks are read against the file as it stands and brought in line, before anything more is written for it. Where step 8 runs for other stories, a held story with no finished task list is named to the reviewer there as held. What must be done before a story may start is done too: the planning order is posted, and the shared contract is written and reviewed. Every other story that may start ("Planning order", "Who may start") is worked on as far as it goes with no answer: to its next question, or to the end of its plan. **What an answer starts is read story by story.** The escalations that went out together are waited on together (`PROCESS.md`, "Escalations go out in rounds"), and each story reads only the ones that hold it: a shared question belongs to the round of each story it names. Once every one that holds a story is answered, that story carries on, whatever is still open for another story. The planning order takes each answer as it comes: the line it settles, or the halt it makes, is posted without waiting for any other answer. Say which stories go on while which question is open. A wait that exits during that work is acted on once the write in hand is done, before the next write for any story. When none of that work is left, do no other work of this plan until a wait exits. Where no wait starts (`wait: stop`), do that work first and then act as for exit 2. This holds in every round, the interview's first one too: a story with no question open, that may start, starts while another story's question is open, and an answer that later shows it to build on another story halts it ("Planning order", "Who may start").

**An answer is acted on under the skill whose role raised its escalation**: `planner` here, so this skill acts on it. An answer to an escalation of the `agent` role is not acted on under plan-implementation: it is shape-feature's. An answer is acted on for that story only: it neither holds nor moves another story of the session. Another story's wait that exits is acted on when it exits, whichever skill the session is in.

**An answer that settles a question still open** does not close it: nothing can withdraw an escalation, and you do not
answer one yourself. Say in the session that eN is settled by eM and only needs its answer, raise nothing about it, and
keep waiting. A reply the person gives to it in the session that clearly picks an option is recorded, and recording it is not answering it yourself (`PROCESS.md`, "An answer given in the session"). An answer that ends the work is followed: stop there and say so, and that any other stays open.

### The next round

With every escalation answered, read each `label` and `note`, then re-read what they touch. A round holds **only what an
answer opened**, its comment naming the `<ref> eN` that opened it, and each held question that is still undecided: its
comment's `Held on` escalations all answered, and raised on that comment. **Drop what an answer settled:** it is not
asked again, and it is not raised for confirmation. Raise it and wait as above, its round one higher.

A first-round decision a crash or a miss left out is not decided alone in the design doc: it goes out here, its
comment saying it was missed.

An answered departure is acted on before anything else of the round is read, as "The departures" says: its wording
written, or asked again. A line in force with no question goes out in this round.

### Close it

With nothing open for the story and nothing left to raise for it, post one comment on it opening `# Interview
closed`: one line per escalation (`<ref> eN`, and which question), and one per question an answer settled and which. It
restates no answer. Another story of the round gets its own when its own table reaches this. Then carry on at step 3. A
QUESTION from the divergence review (step 8) is not this interview: it comes after the design doc, on comments of its own, and it reopens nothing here.

## Planning order

**With more than one story to plan, the ones the others build on are planned and reviewed first, and everything else
together.** A new order is found among the stories this session plans. A `cancelled` issue is not counted, and the
Plan record is not a story. A story of the project that this session does not plan, planned already or not started,
is not counted and adds no wait. This section runs once every story of the session has passed step 1 or is held
there, and each story that passed has its `# Interview closed`, or has its `# Departures` list posted and every
question of its first round asked, but for the ones it holds for a later round ("The first round"). It does not wait
for the round's answers. In a session of more than one story, nothing of step 3 is written for a story before a
`# Planning order` comment names it.

**A wait the `# Planning order` comment in force names binds every session.** A session that plans the waiting
story, alone or with others, holds it as "Who may start" says, until the story it waits on has passed or has left
the project. **With one story to plan no planning order is found or posted**: it is planned as before, unless the
comment in force on its project's Plan record names it. Then that comment is read, and its lines for that story
are kept up ("On resume").

**The order is never asked.** No escalation and no question in the session asks whether to plan a story first, or
in which order. You find the order, post it and say it.

### Find what each story builds on

For each story, from its body, the answers its interview has so far and the code step 2 read, list what it
**defines**: something that does not exist yet and that it brings, such as a field, a table, an op, a file or a
section of one, a setting, a name another story would use. Then list what it **reads or changes**. Story B **waits
on** story A only when all four hold:

- A defines a thing, and B reads or changes that thing. Two stories that both change a thing that already exists
  do not wait on each other for it;
- the thing can be named in one line. A dependency that cannot be named holds nothing back;
- A does not build on B as well, directly or through other stories. Stories that define things for each other, two
  of them or a ring of any length (A for B, B for C, C for A), are planned together: no story of the ring waits on
  another of it, and the names they share go in the shared contract. A wait or a halt that a new comment repeats
  ("Post it, and say it") counts here too, as the held story building on the one it waits on or is halted for: no
  new wait or halt closes a ring with it;
- A has not passed ("Who may start"), and A is a story this session plans or the comment in force already has a line
  that names B and A. A story that has passed holds nothing back. Neither does a story this session does not plan,
  unless the comment in force has that line.

**Size holds no story back**, and neither does a guess that one story is harder than another. With no dependency
that can be named, every story is planned together: one story at a time is never the default.

**An order that hangs on an open answer.** Questions of the round may still be open when the order is found. Where
an option of an open question would have a story define a thing that another story reads or changes, and the
option and the thing can each be named in one line, the order between the two is not known yet: the second story
waits on that answer. An open question whose options would change no wait holds no other story back.

Once the plan's shared contract is written ("The shared contract"), its `## Names` table must say the same: for a
name, a story under *Read by* waits on the story under *Written by*, by the four conditions above. Where the table
and the order disagree, one of them is wrong: correct it before any design doc is written.

### Post it, and say it

Post one comment on the Plan record, as `<alias>/planner`, with a body opening `# Planning order`:

- a first line naming the stories that wait on nothing: each starts now, or as soon as its own interview is closed;
- one line per wait, `<B> waits on <A>: <the thing A defines that B reads or changes>`;
- one line per story whose order hangs on an open answer,
  `<B> waits on the answer to <ref> eN: <A> would define <the thing>`;
- one line per halted story, `<B> is halted for <A>: <the thing A defines that B reads or changes>`;
- one line naming the stories held at step 1, or saying there are none;
- where no story waits, the one line *"No story waits on another: all are planned together."*

Every line names each of its stories by its ref, `<A>` and `<B>` above.

The Plan record is found as "The developer interview" says; with none yet, run step 5.1 and step 5.2 now. Say
the same lines in the session. **The latest `# Planning order` comment is in force.** Post a new one, never an
edit, in three cases only: the set of stories changed (one was added, one was `cancelled` or left the project, or
one came back from shaping); the shared contract's `## Names` table now names a different writer or reader; or an
answer of the interview added a wait, removed one, or settled a line that waited on it. **A new comment repeats
every line of the one before it**, whichever session posted that one and whether or not this session plans its
stories, but for three kinds. A line goes when the story it waits on or is halted for has passed, or a story it
names has left the project. A line that waited on an answer goes, or becomes a wait, once that answer is in. A wait
or a halt goes when the answer or the `## Names` change this comment is posted for shows it no longer meets the
four conditions: where an answer makes two stories define things for each other, the line between them goes and
neither is halted. The last two are for a session that plans the story the line holds; any other session repeats
the line.

**The shared contract comes before any story.** Where the plan has one ("The shared contract"), it is written and
reviewed after this comment is posted, and no story starts step 3 before it has passed.

**It is not the build order.** It adds no blocking relation between stories or between tasks, and `run` reads
none of it. The order in which stories are built is step 5.6's, as before.

### Who may start

A story **may start** step 3 when all three hold:

- every story it waits on, by the latest `# Planning order` comment, has passed or has left the project. A story
  has passed when its design has passed, as step 3, "The design review", reads it from that story's comments
  opening `# Design review:` ("Where it stands, from Leeway alone", there), or when it is past the plan step: at
  its plan gate or later, or at `ready` or later on a type that has no plan gate. The second is how a story that is
  "none needed" passes, with technical criteria or without, and a story that reached its plan gate before
  design reviews were made. A story has left the project
  when it is `cancelled` or is no longer an issue of this project. A story that waits on nothing meets this at
  once;
- the latest comment gives it no line that waits on an answer. Such a line goes when its answer is in and a new
  comment is posted ("Post it, and say it");
- where the plan has a shared contract, that contract has passed its review, as "The shared contract" reads the
  review in force from the Plan record's comments opening `# Shared contract review:`.

These three are the order's own conditions. Step 3's guard still holds each story for itself: its interview closed
and its departures settled ("The departures"). A story a person moved to another project is read against that
project's Plan record: a line named here no longer holds it.

Then:

- **Every story that may start is worked on in the same pass.** Write the design doc and the technical criteria
  of each, one after another, and wait for no review of one before writing the next. Their interview questions
  went out in one round ("The developer interview"), and their design reviews are delegated together ("Reviews due
  together run together").
- **When a story passes its design review, the stories whose waits are now all released start together in the
  next pass.** The next pass begins once the reviews delegated in the current pass have all come back. Say which
  started, and on whose pass.
- A story whose latest design review reads RETURN keeps the stories that wait on it waiting, and only those:
  through its automatic rounds, while its design is out of rounds and the person is asked how to go on (step 3,
  "Out of rounds"), and after the answer *Stop planning it*, until a person asks to plan it again. After *Review
  the design once more* its new window decides, as for any story. Say which story waits on which each time you
  report where the plan is.
- **A story held at step 1 still holds the stories that wait on it.** What it defines is read from its body as it
  stands, and it has no design to pass until it is back from shaping. Say so.
- A story that has passed its design review goes on to its tasks and its plan gate, and so does one that is
  "none needed": each story that still waits is named to the reviewer there as held. It does not wait for
  the stories that wait on it.
- **A question open on one story holds that story, the stories that wait on it and the stories that wait on its
  answer, and no other.** The rest of the pass goes on first, and the session waits after ("Wait, then read").
- **The order holds a story only before it starts step 3, or by a halt (below).** A story that already has a
  design doc or technical criteria is not held again, whatever happens later to the story it waited on: a RETURN
  at its plan gate, a re-plan.

**A story halted on an answer.** A story may have started step 3 before an answer of the round was in. Where an
answer of the interview, in any round, shows that a story that has started reads or changes a thing another story
defines, by the four conditions of "Find what each story builds on", the started story is halted: post a new
`# Planning order` comment with its line, and say so in the session. A story at its plan gate or past it is not
halted: for it the new name is a change to the shared contract and nothing more ("The shared contract", "A change
is made in the contract first").

**Nothing more is written for a halted story, and nothing written for it is taken back.** Its design doc, its
technical criteria, its design reviews and its tasks stay as they are: none is deleted, and none is rewritten while it
is halted. No design review of it is delegated, no task of it is created or changed, and it is not taken to its plan
gate. Where step 8 runs for other stories, it is named to the reviewer there as held. It stays halted while the story
it is halted for has not passed: through that story's returned rounds, a design out of rounds and *Stop planning it*,
as a waiting story does. Say which story is halted for which each time you report where the plan is. A design review
of it that was already delegated is posted when it comes back, and nothing of it is sorted, asked, replied to or
applied until the story goes on. "The shared contract" leaves a halted story out of everything it reads again and
brings in line until then, on a change, on a PASS and after a correction alike: the row is written, and the story is
brought in line when it goes on. A line of it that a person reopens is asked and waited on, and its answer is put in
the plan only once the story goes on: until then step 0's table passes over a reopened line of it that has its answer.
One thing is still done for it: a `TC-n` of it that a review of the contract returns is corrected as that section
says, so the contract can pass.

**A halted story goes on when the story it is halted for has passed or has left the project**, or when its line is
gone from the latest `# Planning order` comment, read from that comment and that story's own comments, on resume too.
A pass of that story after the latest comment that holds the line ends the halt for good, whatever happens to that
story later: a new comment does not repeat the line, and only a halt posted after that pass holds the story again.
Read its design doc, its technical criteria and its tasks again against the shared contract as it stands, and bring
them in line: every shared name spelled as its row does, and the contract cited. Then it carries on from where step 3,
"The design review", finds it: with no design review yet, its design is reviewed; with one that passed, its tasks
follow. Where it is "none needed" there is none to review, and its tasks follow. One "not decided yet" is decided
first (step 3).

### Reviews due together run together

**When more than one delegation to the divergence reviewer is due at the same time, make them in one turn**,
each as its own fresh agent, whatever their modes: the design reviews of the stories of one pass, a plan gate
beside them. This holds where `HARNESS.md`, "Delegating to a named agent", says that delegations made together run
side by side. Gate each reply and post each report as its own section says, one story after another: you are still
the single writer to Leeway. Delegate only once all that can be written without a review is written. A review can be
out alone, or come back while another is still out: until every review that is out is back, write nothing but their
reports. A wait that exits meanwhile is acted on once those reports are posted, before anything else is written, in
place of the sooner time "Wait, then read" gives. Where `HARNESS.md` does not say so, or says
`governed-marker: required`, delegate one after another, in the planning order. Delegating together changes nothing
else of a delegation: each still passes what its own section lists and meets that section's preconditions. The
interview already works this way: several stories share one round, and every question that depends on no other answer
goes out together.

### On resume

From Leeway alone, after the interview's "Where it stands". Nothing is posted before this section runs, as its first
paragraph says. **With one story to plan**, read the latest `# Planning order` comment on its project's Plan record,
where there is one: a line that names the story as waiting or halted holds it as "Who may start" says, and with no
such line, or no comment, it is planned as before. **With more than one story** and no `# Planning order` comment on
the Plan record, a session ended before it was posted: find the order and post it now, before anything more of step 3.
With one, read the latest and each story's `# Design review:` comments, and the shared contract's review where the
plan has one, work out again who may start, and say it: nothing is carried from the earlier session. A story of the
session the latest comment does not name was added since: post a new one. Where an escalation of the interview was
answered after the latest comment was posted, find the order again with that answer, and post a new one where a wait
was added, removed or settled. **With one story or several**, whatever the dates of the comment and the answers:
where a line that holds a story of this session waits on an answer that is in, or an answer of the interview or a
`## Names` change shows that line no longer meets the four conditions, find that story's lines again and post a new
comment. It is the one comment a session of one story posts, and there it adds no wait for another story.

## The shared contract

**A plan of more than one story gets one shared contract, written and reviewed before any of its stories is
designed.** The plan's stories are the project's issues that this session plans or that are planned already: one
with a `# Interview closed` comment, or with tasks. A `cancelled` issue is not counted; a `done` story is. The Plan
record is not counted. A story of the project that nobody has started to plan is not counted yet: its names come into
the contract when it is planned ("A change is made in the contract first"). With one story there is none: this
section is skipped, and nothing else in this skill changes.

**When.** Once every story this session plans that step 1 does not hold has its `# Interview closed`, or has its
`# Departures` list posted and every question of its first round asked, but for the ones it holds for a later round.
In a session of more than one story the planning order is posted first ("Planning order"). A story this session does
not plan is not waited for and is not interviewed here. Until then no design doc is written for any story this
session plans. The file is written from what the stories' bodies, the answers so far and the code fix. A name only
an open answer would add or change is not waited for: it comes into the file as a change ("A change is made in the
contract first"). Where the project has a contract already, read each story this session plans against it first and make
the changes it needs ("A change is made in the contract first").

**Where it is.** `PROCESS.md`, "Where a design is kept", decides it. Where the contract is in Leeway it is the section
`## Shared contract` of the project's plan, and no file is made. Its table is under `### Names`, its changes under
`### Changes`, and any other part under a `###` heading. It runs from its heading to the next line that opens `# ` or
`## `, so none of its own lines opens that way, in a code block either. What this skill says of the contract's file, its
`## Names` and its `## Changes`, in the planning order too, holds there for the section, its `### Names` and its
`### Changes`, and the file's fingerprint is the section's. The section is first written with step 5.2, run now, after
step 5.1 where there is no project yet. Every write of the section goes the one way of "A write of a plan". An issue's
plan never holds a contract.

A project with a Plan record keeps the file, unless a person put that section in the project's plan: then planning
edits that section alone, by the one way of "A write of a plan", writes nothing else of that plan, and posts the review
on the Plan record as today.

**Its line in a prompt** is `contract: <path>` for a file, `contract: the plan of <address>` for the section, or
`contract: none` where there is no contract. `<address>` is the plan's (`PROCESS.md`, "A project's plan, or its Plan
record").

**What it is.** Where the contract is a file, it is a file in the repo, versioned with the code, beside the design docs: `<dir>/<first 8 hex of the
project id>-shared-contract.md`, `<dir>` being the *Plans directory*, whatever the plan step's `designDoc` says.
With no project yet, run step 5.1 and step 5.2 now: the path needs the project id, and the review is posted on the
Plan record. In a project that has no Plan record, run step 5.2 now. Its required section is `## Names`:

| Name | Kind | Written by | Read by |
|---|---|---|---|

- **One row per name two stories share**, spelled exactly as it will be written: a field, an option label, a step
  list, a file shape, an error code. `Kind` is one of those five, or `other: <what>`.
- **`Written by` holds one story ref:** the story whose tasks build the name or change it. **`Read by` holds the ref
  of every other story that uses it.**
- A name the code already has, that no story of the plan changes, is not a row: it is read from the code.
- **It holds no product decision.** A name the user sees (an option label, a step list, an error text) is in it
  only as an acceptance criterion already words it, quoted, with its story and `AC-n`. Where two stories word it
  differently, or none words it, the contract does not settle it: it is a departure ("The departures") or a
  product gap (step 1) on the story whose words would change.
- What else the stories must agree on (an order, a file two of them edit) may follow in sections of its own. It
  restates no story, and it holds no product decision either.

**Have it reviewed, alone.** Delegate to the **sdlc-divergence-reviewer**, fresh, with the marker and the way to
read Leeway as step 8, "Delegate to the divergence reviewer", says, and pass only: `mode: contract`; the project
id and the refs of the plan's stories, the held ones named as held; the contract's line, `contract: …`; whether it can
read Leeway. Where it cannot, paste the verbatim description of every story of the plan, each with its repository, and
the latest `# Technical criteria` comment of every story whose body points to one. Paste too, for a contract in a plan,
the contract's section, whole and word for word. No design doc, no sweeps, no
`# Departures` `cN`, no previous report and no task-size guidance: none belongs to this review, and step 8's
preconditions for a coverage review, its `## Compound rules` section among them, are not this mode's.

Gate the reply by the first three checks of step 8, "Gate the reply": the report is the agent's final message
with its proof of life and a read log, `git status --short` is what it was, and the read log holds every story of
the plan and the contract file. The third check asks for no other row here: a project, a task or a `# Technical
criteria` comment with no row is no fault. The checks **Every finding names a story** and **Every traced story has a
verdict** are the coverage report's and are not applied: this report has one verdict and names its stories in a
`Stories` column, and that is not a truncated report.

Post the report whole on the Plan record, `--as <alias>/reviewer` (`comment add <Plan record> --stdin body`). One
over the 20,000-character comment cap goes across the comment and a reply (`comment add <Plan record> --parent cN
--stdin body`), never cut. It opens `# Shared contract review: PASS — <project id>` or
`# Shared contract review: RETURN — <project id>`, and carries the file's fingerprint. For a contract in a plan it
carries in its place the line
`**Contract:** <address>, "## Shared contract" · **Fingerprint:** <12 hex>`.

**The verdict decides.** No story's design doc, technical criteria or task is written unless the latest comment
on the Plan record opening `# Shared contract review:` is a PASS whose fingerprint is the file's now. An earlier
PASS under a later RETURN does not count.

**Where it stands, from the Plan record and the file.** The fingerprint is the first 12 hex characters of the
SHA-256 of the file's bytes:

```sh
node -e 'console.log(require("crypto").createHash("sha256").update(require("fs").readFileSync(process.argv[1])).digest("hex").slice(0,12))' <path>
```

For a contract in a plan it is the first 12 hex characters of the SHA-256 of the section, line ends as `\n` and white
space at its end left out. This prints it, or `none` where the plan has no such section:

```bash
<cli> --server <server> plan get <address> --json | node -e 'const b=(JSON.parse(require("fs").readFileSync(0,"utf8")).plan||{body:""}).body.split(/\r?\n/),s=b.findIndex(l=>l.trimEnd()==="## Shared contract");if(s<0)console.log("none");else{let e=b.findIndex((l,i)=>i>s&&/^##? /.test(l));if(e<0)e=b.length;console.log(require("crypto").createHash("sha256").update(b.slice(s,e).join("\n").trimEnd()).digest("hex").slice(0,12))}'
```

A review holds only while its fingerprint is the section's where the contract is in Leeway, and the file's where it is
a file.

The latest comment on the Plan record opening `# Shared contract review:` is the review in force. The first row
that fits decides:

| The plan has | So |
|---|---|
| one story | no contract: carry on at step 3 |
| no contract file | write it |
| a file, and no review on the Plan record | have it reviewed |
| a review in force whose fingerprint is not the file's | the file changed since: have it reviewed again, by a fresh reviewer |
| a review in force that is a RETURN, with the file's fingerprint | fix in the file what its BLOCKERs name, then have it reviewed again. A `TC-n` that words a name otherwise than a row that is right is corrected in the story's body, not taken into the row: that correction is written before the pass. Where the story's `TC-n` are in a `# Technical criteria` comment, they are moved to the body with that correction, as "A story whose criteria are in a comment" says. The design doc and the tasks of a story whose `TC-n` is corrected this way are read again and brought in line too. A BLOCKER that needs a technical decision is not fixed alone: its question goes out as the interview's next round, on the Plan record, naming the stories it binds. One that needs a product decision is never settled in the file: it goes the way "It holds no product decision" gives, on the story whose words would change. After two reviews in a row that returned it, with no PASS and no answer on the Plan record between them, no BLOCKER of the next RETURN is fixed alone: each is asked one of those two ways |
| a review in force that is a PASS, with the file's fingerprint | carry on at step 3 |

A report that came back and was not posted is lost with its session. The table then reads as if the review never
ran, and it runs again.

**A person's line in the plan's section.** Where the review returns on a line a person wrote there, planning does not
change it: it asks that person by an escalation on the Plan record, with the line, the finding and the wording it
proposes. A change that would reword or drop such a line is asked the same way. That question is a shared question
("The developer interview") that names the stories that use the name, and holds them as one does. The planner's own
line is corrected as today. A line there is the planner's own where the first version that holds it was saved as a
planner (`plan list <address>`, read to its last page with `--before <next>`, then
`plan get <address> --number <n>`) and no person's answer worded or kept it, and a person's otherwise.

Only a person's answer settles such a line, as for a departure ("The departures"): any other decides nothing, and the
question is put again. Where the person takes the wording shown or gives another, it is written, by the one way of "A
write of a plan". Where the person keeps the line, it stays as it stands, and what the finding names is brought in line
with it: the planner's own lines of the contract, and the stories' `TC-n`, designs and tasks as "A change is made in
the contract first" says. An `AC-n` that differs from it goes out as a departure on that story ("The departures").
Either way `### Changes` gets a line that cites the answer as `<ref> eN`, and the contract is reviewed again.

The answer excuses no finding of the contract's review: each stays a BLOCKER until what it names is mended. A product
point on a kept line is mended once an `AC-n` of the story it concerns says the same. Where an `AC-n` says it otherwise,
that is the departure above. Where no `AC-n` says it, it goes the way "It holds no product decision" gives, as a product
gap (step 1) on that story. A type without `shape` has no PO to word it: nothing more is asked, and the session names the
missing criterion and the stories that wait until a person writes it. A gap answered *Accept the gaps as written* or
*Split the story as proposed* writes no `AC-n` and ends the same way: that gap is not asked again. Once the criterion says
it, the contract is reviewed again, though the section is unchanged.

Once a person answered, the same finding brings no second question about the line. Where only a change to that line would
mend it (two writers, a wrong ref, a reader the row does not hold, an `AC-n` whose wording the person keeps), the
contract, or at the plan gate the story, stays returned. The session names the line, the rule it breaks and the stories
that wait, and they wait until a person changes the line. No review runs again for it while the section and the stories'
bodies are unchanged.

**After the pass the contract is cited, never restated.** A design doc (step 3) and a task (step 6) that use a
shared name cite the shared contract, by its file name or, in Leeway, as
`the shared contract in the plan of <address>, "## Shared contract"`,
and spell the name exactly as its row does. Neither repeats what the row says.
A story of another repository cites it as `<owner/repo>: <path>`. That form is a file's: a contract in a plan is cited
by the same words in a design, in a task and from another repository. Before it carries on at step 3 on a PASS, a
session reads the design doc and the tasks that a story of the plan already has against the file and brings them in
line: each shared name spelled as its row does, and the contract cited. No name in a `done` task, or in the design doc
or the tasks of a `done` story, is respelled, here, after a correction or on a change: they record what was built. Where
a row spells a name otherwise than a `done` story or task built it, the row takes the built spelling, or a task still to
be built renames it and the row's `Written by` holds that task's story.

**A change is made in the contract first.** Change the row, and add a line under `## Changes`: the date, the name,
what changed, and the stories of its `Read by`. Then read the design doc, the technical criteria and the tasks of
each story named again and bring them in line. The design doc, the technical criteria and the tasks of the story in
the row's `Written by` are read again and brought in line too. The
fingerprint no longer matches, so the table above has it reviewed again. A name
found to be shared only later is a change too. A story planned into the project after the contract passed is a
change too: add its ref to the `Read by` of every row whose name it uses, and a row for each name it shares with
another story that is not one yet. Where it uses no shared name the file is not changed, and the review in force
stands.

## 3. Write the design doc, then the technical criteria

**Not while the interview is open.** Read each story and its Plan record again now: an open escalation (its own, on one of
its question comments, or one a `Held on` names), a question comment after its latest `# Interview closed`, or no `# Interview closed` at all goes back
to "The developer interview". Nothing from here on is written first: no design doc, no `TC-n`, no task, and no project or Plan record
beyond what the interview needed.
Nor before the story's departures are settled ("The departures"). A story with no `# Departures` comment gets its list
first. A line in force with no question goes out as the next round, whatever the story's `# Interview closed` says. A
line in force whose question is not answered goes back to "The developer interview". An answer whose note gives other
wording is acted on first, as "On the answers" says. An accepted wording with no `# Departure written` is written
first. So is a decided line with no `# Departure decided`. Nor, in a plan of more than one story, before the shared
contract passed its review ("The shared contract").

**Does the story need a design?** A story that has one keeps it: a plan, a person's included, or a file. Else,
where its design would be a file, it gets one exactly when its type asks for one (`designDoc: true`). Where it
would be in Leeway, first list what the design would say that the story, its criteria and the project's plan do
not say already: a choice between two ways to build it, a shape of data, an order, a trap. The type's `designDoc`
says which way to lean:

| `designDoc` | A design is |
|---|---|
| `true` | written, unless that list is empty |
| `false` or absent | not written, unless its tasks would share something of that list that no other place says |

In Leeway, where none is written, whatever the type, post one comment on the story, opening `# No written plan`,
that says why in a sentence and names where the approach is (the story, or the project's plan). It is posted
before the first task.

**A story is in one of three states**, read from Leeway alone, and the plan branch for a file:

| State | What shows it | What it lets through |
|---|---|---|
| written | a plan in Leeway, or a design doc file | its design review, in mode `design`, whatever its type. No task before the review passes |
| none needed | a `# No written plan` comment and no design. Where designs are files: its type asks for none, and no comment is needed | its tasks |
| not decided yet | neither, on a story at or before its plan step | nothing: no task, no review, and no story that waits on it starts. A resumed session decides it first |

A story past its plan step is not asked again. A design written later for a story that has the comment takes over:
the comment holds only while there is no design. It also stops holding when a later coverage report of the story
has the BLOCKER "needs a written design" (step 8): the story is then "not decided yet", at the plan gate too: a story
that has not started and waits on it does not start, although it is past its plan step. Once it is back at its plan
step, its design is written and reviewed before its tasks are touched.

**For a story that gets a design.** Where it is in Leeway it is the story's plan, written as "A write of a plan"
says, and no Markdown file is made. A design file is in the repo, versioned with the code, at *Plans directory* in
`.sdlc/CONFIG.md`: `<dir>/<story ref lower>-<slug>.md`. Everywhere in this skill "the design doc" means the
story's design, plan or file. Cover: data model, layer boundaries, sequencing, tradeoffs, and the interview's
decisions: **it links their escalations (`<ref> eN`) rather than restating them**, with a line on what each means
for the design. Nothing in it is left open. Where the plan has a shared contract, the doc cites the shared contract, by
its file name or, in Leeway, as `the shared contract in the plan of <address>, "## Shared contract"`,
for every shared name it uses, and restates none of it. A design file is linked from the project description
(step 5). **Write it, or record why you did not**: without it no task can see the constraints of its siblings.
Where none is written, the story and task descriptions are the source of truth, each carrying the interview's
answers that bind it and citing their `<ref> eN`. Where designs are files, say so in the project description. If
the repo has a house-voice rule, run it over the prose.

### A write of a plan

**Every write of a plan goes one way:** a story's plan with `plan write <story> --stdin body`, the first text
included, and the project's plan with `plan edit`. It is the same for a design review's BLOCKERs, an answer, the
hazard table, the compound rules and the sweeps after the pass, and a re-plan.

1. Read the newest version just before (`plan get`; for the project's plan, the read of step 5.2), and change
   that text, never a copy kept from before. A plan that a person already wrote for the story is that text.
2. Write the whole text from a file outside the repo. Leeway keeps the version before it.
3. The write answers a `version`. Where it is not the one read plus one (or 1, where there was no plan), someone
   saved in between: the session says so, the version in between is read with `plan get --number`, its change is
   brought in, and the text is written once more. An older server answers no `version`, for the project's plan where
   designs are files: there the read-back is the one check.
4. Read it back and compare, white space at both ends aside. A difference is a save after this one: say so
   and go back to 1, once. A write is sent again once at most, for either reason. A second difference is said and
   left to the next planning.

**A person's words in a story's plan** may be changed where a finding or an answer needs it. The session then names
each one: the old line, the new one and why. A line that nothing asks to change is kept.

A design is never posted as a comment, whole or in parts. A plan that Leeway refuses (`invalid_plan`: over
`PLAN_MAX` characters, or a command line that refuses a long input) is a failed write: planning stops, says the
code, and leaves the story at the plan step. It never goes to a file, to a comment or into two parts.

### The technical criteria

**The story's criteria are final when this is written:** the PO's `AC-n` say what the user gets, and your `TC-n`
say what the build must hold to that the user does not see. Both are what the tasks serve, what round 0 writes red
tests for, and what the divergence reviewer traces.

Write a `TC-n` for each constraint **a reviewer would fail the work for ignoring**: a bound (a page size, a
timeout, a pool ceiling), a contract or schema that must not change, a sibling to match, an answer to an *Open
question for dev* that constrains the build, hidden scope you are building. A design choice nobody would fail the
work over stays in the design doc. **A small change or a trivial implementation has none: leave the section out.**

- **The same writing rules as an AC:** a short name with its rules under it, no Gherkin, a rule a check could fail.
  "Performant" is not a criterion; "one query per page" is.
- **Short, and by reference.** A TC states the rule and points at where the detail lives; the rationale goes in
  the design doc.
- **A `TC-n` never changes what the user gets.** If a technical finding does, it is a departure where a
  clause says otherwise ("The departures"), and else a step 1 gap with your proposed wording, not a TC. On a type
  without `shape` there is no PO: decide it with the human by escalation.
- **Numbers are stable**, as for ACs: a new one at the end, a dropped one as `TC-n (removed: <why>)`.
- **On a re-plan**, for each `AC-n` the PO changed, recheck every `TC-n` that serves it and every task — change,
  drop or keep each, and say which.

**Write only your section.** The body is the PO's part **byte for byte as you read it**, your *Technical
criteria* after *Open questions for dev*, and the Status line's second half: `· planned by <developer> on
<today>`. Re-read the description immediately before writing and stop if it changed since you read it. An
accepted departure is not written here: it was written before the design doc, as `<alias>/agent` ("The departures").
The developer's yes is not asked here; the plan gate (step 8) is the human's look at the TCs, and a type without a gate
is watched by the developer in this session.

### A story whose criteria are in a comment

A story planned before may keep its *Technical criteria* in a story comment whose body opens with the heading
`# Technical criteria`, with the body's `## Technical criteria` heading holding one line: *"In the latest
`# Technical criteria` comment on this story."* The latest such comment is in force; never edit an earlier one.

Your `TC-n` go in the body, in full. On a re-plan of such a story, post a final `# Technical criteria` comment
first, whose body is the heading and one line, *"Moved to the story description; this comment list is closed."*,
then write the description with the section in full, so the older comment is never the latest. Never truncate.

Write the description with `issue update <story> --stdin description` from a file outside the repo by absolute
path or a quoted heredoc. Then read it back: it is the body you wrote, with every `TC-n` the plan has.

### The design review

**A written design is reviewed before any task, whatever its type.** A story that needs none gets no design review:
its tasks are written from the technical criteria.

**At the plan step, no task is created and no existing task is changed for a story whose design has not passed.** Where
another part of this skill has you recheck or change a task such a story already has, do that after its design has
passed. Once the design doc and the technical criteria are written, a fresh **sdlc-divergence-reviewer** reads them
against the story in mode `design`, delegated as `HARNESS.md` describes, with the governed-agent marker as in step 8.
The verdict decides, inside the plan step: the story stays at the plan step whatever the verdict, no step and no status
is set here, no person approves the design, and no escalation asks for the verdict. The one escalation of this
subsection ("Out of rounds") asks only how to go on once the automatic rounds are used up.

**No `# Departures` comment, no delegation.** A story whose interview closed before it had one gets it now,
written as "The departures" says: the list, or the one word `None`. A departure on it is asked as that section
says, and the design is reviewed after its answer.

**Link the floor answers first.** Before you delegate, the design doc links, as `<ref> eN`, each answered floor
question (step 5) that binds the story: where no `AC-n` states the point, a design review reads it as
decided only through that link.

Pass: `mode: design`; the story ref; the design's line, `design: <path>` for a file or
`design: the plan of <ref>, version <n>` for a plan, `<n>` the newest (the third form, `design: none`, is for the
plan gate, on a story with no written design); the `cN` of the story's `# Departures` comment; the contract's
line, `contract: …`; the doc map with each doc's state; how it reads Leeway, as step 8 says; and,
on a later round, the `cN` of the previous design review. **Never your summary**, as in step 8: not why the design
is right, not what you fixed. The task-size guidance, the sweeps' location and step 8's `## Compound rules`
precondition are not part of this delegation: those are written in step 4, after the design has passed.

**Where it cannot read Leeway**, step 8's list of what to paste is not used. Paste instead the story's title and
body, its latest `# Technical criteria` comment where the body points to one, its `# Departures` comment, each
escalation the design doc links (its question, options, answer and who answered) and, on a later round, the
previous design review. Paste too the design, whole and word for word. Paste too, for a contract in a plan, the
contract's section, whole and word for word. No task is pasted. Paste each of those
answers as read, with its `by.actor` and its note, never
a name alone.

Gate the reply by the first three checks of step 8, "Gate the reply", with this read log: the story, with its
title as Leeway holds it, the `# Technical criteria` comment where the body points to one, and the design doc's
path. For a plan, the read log takes its version in place of the path. The checks **Every finding names a story**
and **Every traced story has a verdict** are the coverage
report's and are not applied: a design review is about one story, and having no `Story` column and no
`## Verdict per story` is not a truncated report. A read log that lists a task is re-spawned: no task is read in
this mode. Post the whole report on the story `--as <alias>/reviewer` (`comment add <story> --stdin body`). It
opens `# Design review:`.

**Where it stands, from Leeway alone.** A story's design reviews are its comments opening `# Design review:`
posted since the latest of step 0's four marks and its latest coverage report (`# Plan coverage:`). That is the
design's window. The first row that fits decides:

| In the window, the story has | So |
|---|---|
| no design review | write the design doc and the technical criteria where they are not written. Where the story came back from the plan gate (step 0 counted one or two coverage reports), first make in the design doc and the technical criteria the changes that report's BLOCKERs name; the changes they name in tasks wait for the pass. Where a `# Re-plan requested` comment opened the window after a design out of rounds, first do what "Fixing a RETURN" says for the last design review before it, without its `# Design BLOCKERs fixed` reply. Then delegate |
| a latest design review that reads PASS | the design has passed: carry on at step 4 |
| a latest that reads PASS WITH DECISIONS | its QUESTIONs go out, are waited on and are applied as step 8, "The QUESTIONs", says, with the design review as the report (`# QUESTION <n> of c<report>`, then the reply `# QUESTIONs applied`). They move nothing. With every one answered and that reply posted, the design has passed |
| a latest that reads RETURN, with a reply opening `# Design BLOCKERs fixed` | a session ended between the reply and the next review: delegate again now, change nothing first and post no second reply |
| a latest that reads RETURN with no such reply, and fewer than 2 design reviews of the window with one | fix it (below), reply, and delegate again |
| a latest that reads RETURN with no such reply, and 2 design reviews of the window with one | the design is out of rounds: fix nothing and delegate nothing, and ask the person how to go on ("Out of rounds", below) |

**PASS WITH DECISIONS passes on two conditions, and one alone is not enough.** With every QUESTION answered and
no `# QUESTIONs applied` reply, the design has not passed: apply the answers and post the reply. With that reply
posted and a QUESTION of the review still open (one held for a later round), the design has not passed: wait on
it.

**Fixing a RETURN.** Its QUESTIONs first: where the returned review has any, they go out, are waited on and are
applied as step 8, "The QUESTIONs", says, with the design review as the report, before the fix is replied to and
before the next review is delegated. With one still open no round starts: wait on it. Answers that a
`# QUESTIONs applied` reply to the review already lists are not applied again. Then read the design doc and the
criteria again: a BLOCKER a session already fixed is listed in the reply, not fixed twice. Change the design
doc, or your *Technical criteria* as this step writes them, and nothing else. A BLOCKER whose fix needs a
decision nobody was asked is not decided here: a departure is asked as "The departures" says, any other product
one is a step 1 gap, a technical one goes out as the interview's next round, and the fix follows the answer.
Then reply to the review (`comment add <story> --parent cN --stdin body`) with a body opening `# Design BLOCKERs
fixed`: one line per BLOCKER, its number and the change. Then delegate again, to a fresh reviewer given that
review's `cN`.

**The plan gate's limit applies.** At most 2 automatic rounds follow the first design review of the window, and
a third never starts.

**Out of rounds.** The latest design review is the one the question is tied to. Where it has no escalation yet
(`comments[].escalation` is null), **raise one escalation on the story for the returned design**, typed `blocker`
(step 0), with `"comment"` set to that review's `cN`, asking the person how to go on: *"The design of `<ref>` is
still returned after its two automatic rounds: how do we go on?"* Wait on it (step 0, "Wait, then read"). Give it
two options, each naming what plan-implementation does on the answer:
- *Review the design once more*: post the `# Re-plan requested` comment step 8 describes, naming who asked, which
  starts a fresh window. Then fix what that review's BLOCKERs name, as "Fixing a RETURN" says without its
  `# Design BLOCKERs fixed` reply, and delegate: the window has its first review and 2 automatic rounds again.
- *Stop planning it*: say the story is stopped, and write nothing more. To plan it again the person asks in a
  session, and the same `# Re-plan requested` comment is posted then.

The order above is not a pick: put first and mark the one you pick, or mark none and say so in Advice, as step 0
says. The context gives one line per open BLOCKER of that review. **Where it stands, on a re-invoke:** with no
escalation on that review, a session ended before the question was asked, and it is asked now; with one open, wait
on it and write nothing; with one answered *Review the design once more* and no `# Re-plan requested` after it,
post that comment and carry on; with one answered *Stop planning it*, say so and write nothing, unless the person
asks in this session to plan the story again: then post that comment and carry on. The question is never asked
twice for the same review.

**It does not replace the plan gate.** Step 8 still runs on the finished task list. A design review is never
counted as a coverage report: it does not open with `# Plan coverage:`.

Each story has its own design review: one story's review neither holds nor moves another.
A story of the plan at the plan step, whose design is written and has not passed, or is not decided yet, has no
finished task list: this skill does not move it to the plan gate or to `ready`. The other stories do not wait for
it: step 8 runs for those that have their tasks and are still to be gated, with this one named to the reviewer as
held, and where there is none, step 8 does not run. Once its design has passed, its tasks are written and it goes
through step 8 as any story does.
Each question a design review leads to (a QUESTION, the decision a BLOCKER's fix needs, or how to go on once out of
rounds) is posted and asked as this skill says, and however soon that part says to wait, the wait starts only once
all that can be done for the plan's other stories is done, on a re-invoke too. Then each answer already in is acted
on, and every question still open is waited on together (step 0, "Wait, then read").

## 4. Two lists, and never one

A plan has a **work breakdown** and a **hazard register**. They are different objects, and the tasks come from the
first one.

**The breakdown is made of surfaces.** The files, layers and boundaries the change has to touch, sliced into
pieces someone can finish. Where the recipes doc already covers this change type, it *is* the breakdown. Start
from that, not from a blank page.

**Read `references/task-size.md` before cutting tasks**, with the repo's `## Task size` adjustments from
`.sdlc/CONFIG.md` applied. It says how big a task should be: guidance you weigh, not a rule.

**The hazard register is made of dangers.** The things that break silently, the traps a neighbour already fell
into, the invariant this change could violate. Each entry names:

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| the quoting helper doubles backslashes; the engine treats them literally | `<task>` | `test-display-ident` row `backslash: a\b` | R1 |
| schema mode falls through the isolation check reporting ok | `<task>` | two credentials, two verdicts, live | R4 |

**A hazard that no task owns is the planning bug.** Say so where the register is rather than folding it into
whichever task is nearest.

**A rule made of conditions gets one row per condition.** When a criterion depends on a rule built from N
conditions — an access gate, a status filter, an eligibility check — list the conditions from the code, not from
the story, and give each its own row, proven by a check in which **only that condition fails**. A fixture that
fails two conditions proves neither. The rows go in `## Compound rules`, below.

**Do not turn the hazard list into the task list.** Tasks cut from hazards come out wildly uneven in size, hazards
folded into one task lose criteria of their own, and the real tasks no hazard names get specified thinnest.

### Compound rules

The design doc has a section `## Compound rules`, after the hazard table and before `## Sweeps`. Where the
story has no written design, it is a section of the story comment opening `# Sweeps`. It holds this
table, with one row per condition, never one row per rule:

| Rule | Where in the code | Condition | The check in which only it fails | Task |
|---|---|---|---|---|
| who may open a report | `<file>:<line>` | the viewer is a member | `<test>`: a non-member, every other condition met | `<task>` |
| | | the report is published | `<test>`: a draft, every other condition met | `<task>` |

List the conditions from the code (the predicate, the gate method, the query), not from the story. A rule the
plan builds is listed from the design, with the task that builds it in place of a line. Each condition has a
test or fixture of its own, and no test or fixture serves two conditions. With no such rule, the section holds
the one word "none", followed by the criteria that were checked and the files read for them. The table lists
rules and their checks. It is not the criterion-to-task mapping of step 8, which is still written nowhere.

### The three sweeps

A plan has three sweeps beside its two lists. They find, while planning, the questions a run would otherwise stop on.
The sweeps are recorded under `## Sweeps` in the design doc, or, where the story has no written design, in a story
comment opening `# Sweeps`. With no written design, that comment also has a section `## Hazards` with the same
table. A plan without all three does not pass the plan gate.

- **Read paths.** List, for each rule the story adds or restricts, every op and surface that returns the affected data
  (REST, MCP, the CLI, a list, a count, an export); each names its `TC-n` or hazard row and its test. No read-path item
  is without a test.
- **Blast radius.** List every rule the touched code already enforces (caps, rate limits); every script, test helper and
  evidence tool that depends on a changed flow; and, for a migration, a migration's time on a copy of real data, where the
  repo says how to make one. Where it does not, say the migration was not timed. Each blast-radius item names its owning
  task or says "unaffected, because". No blast-radius item is without an owner or a reason.
- **Completeness.** Name each screen's phone frame, where the floor asks for one; the rollout order of each migration that
  drops something; and that `run` keeps the plan branch current (main merged into it before the run starts) and reads "blocked by" as merged
  into the plan branch, not a person's manual step.

## 5. Create the hierarchy

A **project** (the plan) holding **issues** (the stories), each holding **sub-issues** (the tasks), plus the
project's plan, or, for a project that has one, its **Plan record** issue (the nit collector). Bodies go in with `--stdin <field>` from a file by absolute path
outside the repo, or a quoted heredoc; one `--stdin` per call. Read each new id from the `--json` output:
`project.id` for a project, `issue.ref` for an issue. A title is at most 200 characters. Every issue gets a
`--summary` of at most 280 characters: what it is and why, in plain words.

1. **The project: adopt, or create.** A story that is already in a project (`issue get`: `project.id`) is
   planned in that project; adopt it, never duplicate it. Otherwise:

   ```sh
   <cli> --server <server> --as <alias>/planner --json project create <KEY> --name "<plan name>" --summary "<at most 280 characters>" --stdin description <plan.md
   ```

   The description links design docs only when they are files, names the plan branch if *Plan branch* in `CONFIG.md`
   asks for one (`feat/p_<first 8 hex of project id>-<slug of the name, at most 40>`; `none` means stories branch
   from the integration branch and there is nothing to name), and carries the first status line. For a project served
   by its plan the description carries no status line: the first one is the plan's first status update (step 5.2). A
   project has no settable status: its status updates are comments on the Plan record, or status updates on its plan.

2. **The project's plan, or its Plan record, now, once:**

   **Served by its plan** (every project this skill creates, and one adopted with no Plan record).

   **Write the plan's body, or bring it up to date, every time this step is reached, and once more at step 8
   before any story moves**, whoever wrote it last. Here the project may be minutes old: the body says what
   exists now, and step 8 says the rest. Read `project get` now: `plan.body`, or nothing while `plan` is `null`.

   **The planner owns five sections, by their headings:** four of lines, `## Stories`, `## Build order`,
   `## Design docs` and `## Plan branch`, and `## Shared contract`, where the contract is in Leeway. A section runs from
   its heading to the next line that opens `# ` or `## `, or to the end of the body. Where a heading stands twice, the
   first is the planner's and the others are a person's.

   **In the four sections of lines the planner's lines are the ones that open** `- <KEY>-<number>`,
   `- Shared contract:`, `- No story waits on another.` or `- Branch:`. Every other line of the body is a person's.
   Whose a line of the contract's section is, "The shared contract" says.
   - `## Stories`: `- <ref> <title>: <what it delivers, in one line>`, one per story of the project that is
     planned or being planned, a `cancelled` one left out.
   - `## Build order`: `- <B> waits on <A>`, one per pair of stories of the project where B, or a task of B,
     is blocked by A or by a task of A, as Leeway holds it, or the one line `- No story waits on another.`
   - `## Design docs`: one line per story, `- <ref>: in its Plan tab` where its design is its plan,
     `- <ref>: no written plan` where it needs none, `- <ref>: <path>` for a file, or `- <ref>: not written yet`.
     Then `- Shared contract: <path>` or `- Shared contract: none`. For the section below the line is
     `- Shared contract: in this plan`.
   - `## Shared contract`, where the contract is in Leeway: the planner's fifth section, after `## Design docs`, also
     when it is added to a body that has `## Plan branch` already. Every write carries the contract over as it stands,
     and never builds it again: it changes only as "The shared contract" says. A person's edit in it is kept, and is
     reviewed, since the fingerprint no longer matches.
   - `## Plan branch`: `- Branch: <name> in <owner/repo>`, one per repository, or `- Branch: none`.

   **Build the new body from the old one.** In each of the four sections, put today's lines in place of the
   planner's lines, and keep every other line of the section, in its order, after them. Keep everything
   outside the four sections as it is, character for character. A section the body lacks is added at its end,
   in the order above. A body that is empty or missing starts with `# Plan: <project name>` and one paragraph:
   what the plan delivers, and that its status lines, nits and shared questions are the updates below. That
   heading and paragraph are written once: after that they are a person's text like any other.

   **A person's text is never dropped or reworded.** A person's change inside one of the planner's lines is
   not kept: that line says what Leeway and the repo hold, and it is written again from them. Say in the
   session each of the planner's lines the write changed or removed, the old line and the new.

   **Write only a body that differs from the one read.** Leeway trims a body, so both comparisons of this
   paragraph leave out white space at the start and at the end. Write it with `plan edit <KEY> <projectId> --as
   <alias>/planner --stdin body`, with nothing done between the read and the write. Then read it back. The version
   it answers and the read-back are held by "A write of a plan" (step 3).
   A body over `PLAN_MAX` characters is refused by Leeway. Nothing of a person's is cut to make it fit: it is a
   failed write.

   Then post the first status line with `plan post --tag status`, unless the plan has a status update already.
   **No issue is created, the description gets no `Plan record:` line, and `.sdlc/leeway.md` is not edited.**
   `run` never writes the body.

   **Served by its Plan record:**

   Its description says what it is: one comment per nit and per status update, and any interview question that binds
   several stories, never an edit to its body. It stays
   `backlog` while the plan runs: it is not work anyone picks up.

   Adopting a project that already has a Plan record (a row there, or the interview made it): use that collector, and
   create nothing, adding a missing row and a missing `Plan record: <ref>` line; when its `issue.summary` is empty, fill one in the same way as an adopted
   story's (step 3).
   A row it adds to `.sdlc/leeway.md` holds an id and a ref and nothing else: stage it for the orchestrator's commit.

   `<type>`, for an issue that is not plannable work (a follow-up `run` files; a Plan record took it): `chore` when
   the process has it and it has no `shape`, `plan` or `gate` step; else the first type in `process get` with none of
   the three (a bug counts on the board as a defect, so `chore` is preferred); else the process's default type, so the
   record is not plannable work; the record's description says which type it took and why.

   **A project or record made before the design doc existed** gets the design doc link and the plan branch's name
   now, in one more resend of its description, re-read first.

3. **The stories**, in the project, one issue each. A story that exists is adopted; when its `issue.summary` is
   empty, fill one in with `issue update <story> --summary "<at most 280 characters>"`, naming only that field (an
   update replaces the fields it names). One the work needs and nobody wrote is created with this command before its interview, only for a
   type with a `plan` step and no `shape`; for a type with `shape` it is a step 1 gap (`shape-feature` creates it). Pass the type explicitly:

   ```sh
   <cli> --server <server> --as <alias>/planner --json issue create <KEY> --projectId <projectId> --type <type> --title "<story>" --summary "<at most 280 characters>" --status backlog --stdin description <story.md
   ```

   The body is the story template from the rule down (the "Notes for the writer" block above it is never
   written). The **repository** is the one connected to the product: `product get <KEY> --json` shows
   `repositoryCount`. With one, a `--branch` alone uses it; with more than one, or on a `repository_required` or
   `invalid_repository` refusal, take `owner/repo` from `git remote get-url origin`, and where there is none, ask
   once by escalation, in one round with step 4's floor questions, since neither depends on the other, unless the interview's first round already did. Then `issue update <story> --repository <owner/repo>`, once, on the story; its sub-issues
   inherit it.

4. **Floor questions, per story, before its tasks.** Read the repo's floor (`ENGINEERING.md`) and the intent doc
   for a rule that asks for a decision on each user-facing story before it is built (for example whether a
   feature belongs on every surface a person uses). **User-facing** means a story whose acceptance criteria name
   something a person does through a surface. A question already raised (a comment opening `# Floor question`, on the story or on the Plan record naming it, with an escalation on it) is not raised again: read its answer. For each other such story post the context as a comment, opening `# Floor question: <refs>` and quoting the
   rule's own sentence, and raise that rule's question as an escalation. Its options, your pick first, are the alternatives the
   rule states; where it states none, one option per surface the rule names (a "yes" for that surface) plus *Not
   on any surface*, so leaving it out is a decision. **All of it is one round:** stories one answer would settle
   together share one comment and one escalation, naming each, on the Plan record, and a story whose question another answer would
   change is held for the next round; the rest go out together. **Wait** on them (step 0), report the escalation ids,
   and create no tasks for a story whose question is open or held. A held question goes out once the answer it waits on is in, unless that answer settled it, and is waited on the same way. On an answer, or on resume, write each answer into every task of each
   story it names, under *What to build*. A story that builds nothing a user does, or a repo whose floor asks nothing,
   skips this step; say which.

5. **The tasks**, each under its story, with `--parent` **set explicitly on every one**, never relying on
   inheritance; a sub-issue has no children. In a plan of more than one story no task is created before the shared
   contract passed its review. Where the story's design is written, not before it has passed (step 3,
   "The design review"). A task that exists (a re-plan keeps it) is not created again; when its `issue.summary` is
   empty, fill one in with `issue update <ref> --summary "<at most 280 characters>"`, naming only that field:

   ```sh
   <cli> --server <server> --as <alias>/planner --json issue create <KEY> --parent <story> --title "<task>" --summary "<at most 280 characters>" --status backlog --stdin description <task.md
   ```

   At most 100 sub-issues per issue: a plan that wants more is two stories.

6. **Order is the blocking relation**, task by task, after all exist: `dependency add <ref> <blockedBy ref>`. Read
   it back on `issue get <ref>`: `issue.blockedBy`.

7. **Branch names: derive, write back, read back.** The server stores a branch and does not generate one. For the
   story and each task derive `<prefix>/<ref lower>-<slug>`, `<prefix>` being the `branchPrefix` of the story's type (`feat` for a
   feature: `feat/dry-4.1-schema-table` for `DRY-4.1` titled "Schema table"). The slug is the title lower-cased,
   every run of characters outside `[a-z0-9]` replaced by one `-`, leading and trailing `-` trimmed, cut at 40
   characters, trailing `-` trimmed again:

   ```sh
   printf '%s' "<title>" | node -e "process.stdout.write(require('fs').readFileSync(0,'utf8').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+\$/g,'').slice(0,40).replace(/-+\$/g,''))"
   ```

   Do the story before its tasks. Write it back, read it back, and **use it verbatim for the rest
   of the loop** — the embedded ref is what ties a branch to its item:

   ```sh
   <cli> --server <server> --as <alias>/planner issue update <ref> --branch <prefix>/<ref lower>-<slug>
   <cli> --server <server> --json issue get <ref>      # issue.branch
   ```

   A sub-issue gets `--branch` only: it takes its story's repository.

8. **The plan branch: cut it, and link it on the project when you cut it.** Only when *Plan branch* in `CONFIG.md`
   asks for one; with `none` the stories branch from the integration branch and there is nothing to cut. In each
   repository the plan changes (the `issue.repository.fullName` of its stories), cut the plan branch the project
   description names from that repository's integration branch, fetched fresh, unless it is there already, and push
   it. Then link it on the project, so the project shows it rather than only naming it:

   ```sh
   <cli> --server <server> --as <alias>/planner project link <KEY> <projectId> --branch <plan branch> --repository <owner/repo>
   <cli> --server <server> --json project get <KEY> <projectId>   # project.links: per repository, the branch, and pr null
   ```

   One link per repository per project. Linking a repository again replaces its branch and its pull request, and a
   link without `--number` has none, so a repository already in `project.links` with this branch is left as it is.
   A repository linked with another branch (a renamed plan, a link a person made) is left as it is too, because
   linking it again would drop its pull request: name it in the ending, for the person to relink or unlink it.
   Nothing changes on GitHub. A refusal of `repository_required` or `invalid_repository` is step 3's. A repository
   the plan changes that this session has no checkout of is cut and linked by `run` when its first story starts
   (`run`, "Worktrees: mandatory, and yours alone"): say which in the ending.

## 6. What a task description contains

**Title:** short imperative, around 60 characters, reads well on a card.

**Description:** the meaty part. A reader must be able to pick up the task from the description alone. The shape
is `TASK.md` in the ticket templates, with `skills/sdlc-install/scaffold/templates/TASK.md.tmpl` in this plugin as
the fallback. **Read it before writing the first task**, fill every heading, and write the description from the
`## What to build` line down: the "Notes for the writer" block above its rule is never written to Leeway. No HTML
comment. "Nothing unbounded here" is an answer; a missing *Bounds* is not.

Four of those headings each name something review otherwise has to supply from scratch: **Bounds**,
**Parity**, **Negative case** and **Out of scope**. *Serves* names the `AC-n` and `TC-n` the task delivers, by
number and story. A task cites the design as `<ref>'s plan, "<heading>"`, or the file where the design is a file.
A task that uses a shared name cites the shared contract, by its file name or, in Leeway, as
`the shared contract in the plan of <address>, "## Shared contract"`, under *What to build*, and spells the name
as the contract does. **A *Parity* source that does the same job gets an extract-or-copy decision**, made here,
not in review; an extraction widens the task's files, so the human decides it at the gate when it changes the
scope.

**A done-when made only of things that pass is half a specification.** Name the thing that must be refused,
denied, or absent. If a round-1 review shows the description itself instructed the defect, **fix the description
before round 2** and say so inline (send the whole corrected text, after re-reading it).

## 7. A status moves only by --step or --status

A status or a step is set by `issue update --step <id>` or `--status <status>` and by nothing else: no comment, no
escalation and no iteration moves a story. Setting a step sets the step's status in the same write. Step 0 may set
the plan step (a type with no `shape`, or no shaped step, or a story at the shaped step with no shaping escalation open); step 1 may set
`shape`; step 8 sets the plan gate, then `--status ready` for a story that passed, or `--status ready` on a type without a plan gate.
**The moves out of the shaped step and out of the plan gate are this skill's own**: this skill makes them on its own, on the conditions step 0's
table and step 8 give, as `<alias>/planner`. It makes each move per story: in a plan of several stories, one moves out of the shaped step or
the plan gate while another stays where it is. When the person asks in the session for any other move, or for one of these at another time, make it
as `<alias>/agent` and say which move you made (`PROCESS.md`, "The cast"). When that move put the story at the plan
step, read the story again and start again at step 0. After any other move, say where the story now is and stop:
make no further move of your own.

## 8. The plan gate

The last step, once the whole hierarchy exists. **No task starts before it.**

**No story moves with a departure not settled.** Before the move below, to the plan gate or to `ready`, read the plan
once more for a departure: a clause a task would not deliver as worded, on the list in force or not ("The
departures"). A story with no `# Departures` comment gets its list now. A line in force that is not settled goes out
at once as the next round, and the story moves after it is settled.

**The plan's body is brought up to date before any story moves.** For a project served by its plan, write the body
once more as step 5.2 says: by now the stories, their tasks and blocking relations, the design docs and the plan
branch exist. This holds on a re-plan too, which comes back to this step without passing step 5.

**A type without a plan gate** goes from plan to ready with no gate: `issue update <story> --status ready` (no
step), story by story. A round trip still in flight decides when the session stops (step 1).

**A type that asks for a design (`designDoc: true`) and has no plan gate** still gets one check: a story of it
with a `# No written plan` comment is reviewed in mode `full` before it moves to `ready`, and moves on a PASS.
Delegate, gate and post the report as below. On PASS WITH DECISIONS its QUESTIONs are handled as at the plan gate
("The QUESTIONs"), by a resumed session too, and the story moves once they are applied. On a RETURN it is still at
its plan step, and planning goes on: its BLOCKERs are fixed as for a story returned from the gate, and for "needs a
written design" the design is written and reviewed in this same planning: no person moves it first. It is then reviewed
again in mode `full`, though its comment no longer holds. A type that asks for no design gets no such review. The next
paragraph is for a type that has a plan gate.

**A type with one**: `issue update <story> --step <the plan gate's id>`. You wrote the plan, so you are the one
reader who cannot check it: an artifact cannot audit itself. So a fresh context does, and its verdict decides
whether the story moves on.

### Trace it yourself first

Before you delegate, trace the plan against its own criteria. Map every AC and TC clause to the task that delivers it
and the named test that fails without it. Map every field or capability one task uses to the task that builds it. Fix
every gap in the task descriptions and the hazard register (step 4's register, in the design doc or the `# Sweeps`
comment) before you delegate.
Check your own three sweeps the same way (step 4): each is recorded, and each read-path item has its test and each blast-radius item its owner or reason.
Then name, for every AC and TC clause, the rule in the code it depends on: a rule with more than one condition
has a row per condition in `## Compound rules` (step 4), and each row has a test of its own. In a plan with a shared
contract, every shared name a task reads has a task that writes it in the story its row's `Written by` names. The
mapping is written nowhere: not posted as a comment, not in the design doc, not in the reviewer's prompt.

### Delegate to the divergence reviewer with ids, not a story

**No `## Compound rules` section, no delegation**: write it first (step 4). A table with a condition that has
no check is not sent. A table with one check for two conditions is not sent. This holds for every delegation of
this section, a re-review included.
Nor is a story delegated with no `# Departures` comment on it: post its list first ("The departures"). Nor is one
delegated with a line in force that is not settled: the line goes out at once as the next round, and the story is
delegated after it is settled.

Delegate to the **sdlc-divergence-reviewer** agent, fresh, as `HARNESS.md` describes; where it says
`governed-marker: required`, run its `on` command first and its `off` command as soon as the agent returns,
however it returns. Pass:

- The **project id** and the story refs of the plan, or the story ref when the work has no project of its own.
- The refs of any stories **held at step 1**, named as held, so it lists them rather than tracing them.
- The **design's line**, per story: `design: …` in the forms of "The design review", with the newest version for a
  plan, or `design: none`.
- The **contract's line**, `contract: …` ("The shared contract"): `contract: none` for a plan of one story.
- For a project served by its plan, the line `plan: <KEY> <projectId> (<address>)`. It is passed in every delegation
  to the reviewer, in every mode (`contract`, `design`, `seams`, `full`, `re-review`), also where a section says to
  pass only what it lists. A delegation without it is of a project with a Plan record.
- Where the sweeps are: the design doc's `## Sweeps` section, or the story comment opening `# Sweeps`.
- Where the compound rules are: the design doc's `## Compound rules` section, or the story comment opening `# Sweeps`.
- Per story, the `cN` of its `# Departures` comment in force.
- The **doc map** from `.sdlc/CONFIG.md`, with each doc's `real` / `stub` / `absent` state.
- The **task-size guidance**: the text of `references/task-size.md`, with each `off` row's point removed and each
  `added` row's text appended, from the `## Task size` section of `.sdlc/CONFIG.md`. No section, or an empty table,
  is the file as written. A row naming a point the plugin does not have (an unknown point) is reported in the
  session and ignored.
- The mode is passed as `mode: <name>`. Per story, that story's previous report `cN` and the mode: `re-review` or
  `full`. A story with no earlier report gets `full` and no `cN`. Reports are one comment per story, so the `cN` is that
  story's own.
- Whether it can read Leeway, and how: the real `<cli>`, `--server <server>`, read verbs only. **If it cannot,
  paste the verbatim description of every project, story and task, and the latest `# Technical criteria` comment
  of every story whose body points to one.** Paste too, for a contract in a plan, the contract's section, whole and
  word for word. For a project served by its plan, paste too the project's plan, whole and word for word: a contract's
  section in it is pasted once, there. Paste too each story's design, whole and word for word, and, where it
  has none, its `# No written plan` and `# Sweeps` comments.
  Paste too each story's `# Departures` comment in force, its `# Departure written` comments, the question comment and
  the answer of each escalation those name, and the story's `thread` entries of kind `step`. Each such answer is pasted
  as read, with its `by.actor` and its note, never a name alone. Paste too its `# Departure decided` comments, each
  with the whole escalation it names: question, options and answer. In a plan with a shared
  contract, paste too the latest comment on the Plan record opening `# Shared contract review:`, and the description of
  every task of each story a row's `Written by` names. In a project served by its plan, the plan's updates opening
  `# Shared contract review:` are pasted as the Plan record's comments would be.

**Never your summary.** Not which task covers which criterion, not why the plan is right, not what you were
worried about: the critical input is the items as written, and your account of them is the thing being checked.
The previous report is not your account: it is the reviewer's own output, so it is passed by `cN`. Your replies to
it (`# QUESTIONs applied`, `# BLOCKERs fixed`) are your account, and the reviewer never reads them. Neither does it read
your `# Decided at the gate` comment.
The `# Departures` list is the one text of yours the reviewer is given, by its `cN`: it quotes clauses and what the
plan would do, and says nothing of which task covers what.

**Choose the mode, per story.** The mode is `full` when a thread `step` into `shape` follows the previous report (the
story went back through shaping). The mode is also `full` when the person asks in the session for a full review. It is
`full` when the previous report has no `Fingerprint` column (it was written before the column existed). Otherwise the
mode is `re-review`.

A TC change alone is a re-review.

An item missing from the previous read log counts as changed, and the reviewer reads it in full.

### Gate the reply

- The report arrived as the agent's **final message**, opening with the proof-of-life output and a read log.
- **Run `git status --short` yourself**; it must be what it was before the spawn. A read-only reviewer that changed
  the tree did something it was not allowed to.
- **The read log matches what you created.** Every project, story and task ref you made is in it, with the title
  as Leeway holds it, and the `# Technical criteria` comment is a row of its own when a body points to one.
- **Every finding names a story.** Each row of `## Findings` has, in its `Story` column, the ref of a story the
  reviewer traced.
- **Every traced story has a verdict.** `## Verdict per story` has one row for each story you passed that is
  not held.

| | Symptom | Response |
|---|---|---|
| **Hallucination** | read log missing, refs or titles that do not match Leeway, a tree that changed | re-spawn with the prefix *"You hallucinated tool calls in your previous run. Use real tool invocations only."* Second failure → **do not run the review yourself.** Tell the human the gate degraded and put the hierarchy in front of them to trace by hand |
| **Truncated report** | the read log matches, and the report is cut short, a finding names no story, or a traced story has no row in `## Verdict per story` | re-spawn: there is no staged work to lose |

### The seam review

**One more review, of the seams only, when more than one story of the project is at the plan gate.** A project with
one story gets none. Neither does a story with no project of its own. A `cancelled` issue is not counted, and the
Plan record is not a story. It runs after each story's own report is posted ("Post the full report", below) and
before any story is moved.

**Which review counts.** For a story, the seam review in force is the latest comment on the Plan record opening
`# Seam review:` whose read log lists the story with the kind `story`; an earlier one decides nothing for it. A
seam BLOCKER on a story is open until a later seam review lists that story so: a review that did not check a story
neither closes nor drops its BLOCKER.

**When one is due.** Read the Plan record's comments opening `# Seam review:` and each story's coverage reports. A
seam review is due when either holds:

- more than one story of the project is at the plan gate with a coverage report, and one of those stories has a
  coverage report newer than the seam review in force for it, or has none in force;
- an open seam BLOCKER names a story of the project still at the plan gate, and that story has a coverage report
  newer than the review the BLOCKER is of. This one holds for a story alone at the gate too.

A story held at step 1 has no coverage report and is not waited for. A story that reaches the gate alone, with no
open seam BLOCKER naming it, gets no seam review.

**Delegate** to a fresh **sdlc-divergence-reviewer**, with the marker as "Delegate to the divergence reviewer"
says, and pass: `mode: seams`; the project id; the refs of the project's stories at the plan gate that have a
coverage report; listed apart as stories to read beside them, each other story that an open seam BLOCKER on one of
those names in its row, unless `cancelled`, as a ref with nothing of what was found; the contract's line,
`contract: …`; the doc map; whether it can read Leeway, and how. If it cannot read Leeway, paste the title and the
verbatim description of each of those stories and of every task of each, the latest `# Technical criteria` comment
of each story whose body points to one, their blocking relations, and the same for each story they cite and for
each story listed beside them, and each story's step and status and each task's status. Paste too, for a contract in
a plan, the contract's section, whole and word for word. **Never your summary**, and
here that includes which value you think comes from where: what "Trace it yourself first" mapped stays written
nowhere. It gets no design doc path, no task-size guidance, no sweeps' location, no `# Departures` `cN` and no
earlier report. The `## Compound rules` precondition of a plan's delegation is not part of this one: no plan is
traced. Neither are the two departure preconditions of that section: each story named has passed them for its own
report.

**Gate the reply** with the first three checks of "Gate the reply" above: the report is the agent's final message
with the proof of life and a read log; `git status --short` is what it was; the read log holds every story at the
plan gate you named and every task of each, with the titles as Leeway holds them. The two checks that section has
for a plan's report, **Every finding names a story** and **Every traced story has a verdict**, are not applied: a
seam report has no `## Verdict per story`, and its absence is not a truncated report. The seam review has one check
of its own: every row of its `## Findings` names, in its `Story` column, a story that is in the read log. A reply
that fails one of the three is handled as that section's table says. One that fails the seam review's own check is
re-spawned, as a truncated report is, and is not posted. A second failure of that check is not re-spawned: as after
a second failure in that table's **Hallucination** row, do not run the review yourself, tell the human the gate
degraded and put the hierarchy in front of them to trace by hand.

**Post it twice, in this order.** First the whole report on the Plan record, `--as <alias>/reviewer`
(`comment add <record ref> --stdin body`). It opens `# Seam review:`, and its `cN` there is `c<N>` below. A report
over the 20,000-character comment cap goes across that comment and a reply to it, never cut. Then, on every story a
finding names in its `Story` column, the cited ones too, a reply to that story's latest coverage report
(`comment add <story> --parent cN --stdin body`, `--as <alias>/reviewer`) with a body opening
`# Seam findings of <record ref> c<N>`: the finding rows that name the story and the rows of the report's two
tables that name it, in the report's words. A named story with no coverage report gets it as a top-level comment. A
session that ended between the two is seen from Leeway: a finding of the latest seam review names in its `Story`
column a story that has no comment opening `# Seam findings of <record ref> c<N>`. Post what is missing, from the
report on the Plan record, before anything else. A report that came back and was not posted on the Plan record is
lost with its session: the review is still due, and it runs again.

**What it holds.** No story of the project is moved to `ready` while a seam review is due. A story of the project
that an open seam BLOCKER names is not moved to `ready`, whatever its own verdict: for the steps below it is a
RETURN, and its seam BLOCKERs are BLOCKERs of its latest coverage report. A story no open seam BLOCKER names moves
on its own verdict. One story's seam BLOCKER never holds a story it does not name. For what is held, the story a
BLOCKER names is the one in its row's `Story` column: the other story the row gives by ref is not held by that row.
A NOTE holds nothing. A BLOCKER that names a story past the gate is a comment on that story and holds nothing while
it is there. A story of another project is never held by it: it gets the finding as a comment, and the story of
this project that the same finding names stays held.

**After it is posted, the stories it releases go on.** A story of the project at the plan gate is released when no
seam review is due and no open seam BLOCKER names it. The stories this session gates go on below, each on its own
verdict. A released story that an earlier session gated has no session on it: read its latest coverage report.
Where it reads PASS, or PASS WITH DECISIONS with every QUESTION answered and the `# QUESTIONs applied` reply
posted, the story is moved to `ready` as "Post the full report" and "The QUESTIONs" say, with the same
`# Moved to ready` comment. Any other stays where it is, and step 0 reads it when a session is run on it. This adds
no move of its own: it is the move of those two sections, made after the review, and the head of this step holds
for it. A session that ended after the posts and before such a move is read by step 0's row for the plan gate, as
for any story whose session ended before it was moved.

**Fixing one** is the wording loop's (below), per story: the same test of what a wording fix is, the same reply
`# BLOCKERs fixed` on the story whose items you changed, one line per seam BLOCKER naming the seam review's `c<N>`
and its number, and the same limit of 2 automatic rounds. A missing order between two existing tasks is a wording
fix: a blocking relation between existing tasks. A value no task writes needs a new task or a decision, so its
story stays at the plan gate with its report, and the next plan asks it as the interview's next round. A fix that
belongs to a story of another project is not made here: this session changes no item of another project, and the
story of this project stays at the plan gate with its report. Nor is a description, a test or a hazard owner
changed in a story of this project that is past the plan gate, and the story held for that fix stays at the plan
gate with its report. A blocking relation between such a story and a held one only ever makes the held story's task
wait. Where the fix belongs to a story of another project, or to one of this project past the plan gate, say in the
session which story needs the change, and that the held story can be released once it is changed there, a person
has moved the held story back to the plan step and it is gated again. The seam review asks no QUESTION of its own.
In the wording loop, only a story whose items changed is reviewed again. Its new report makes a seam review due,
and that seam review is what closes the BLOCKER for every story it read as a `story`: no reply, no coverage report
and no review that did not read the story closes one. A story returned to the plan step is fixed as step 0 says ("A
seam BLOCKER returns its story too"), its seam BLOCKERs with its report's own.

### Post the full report, then stop at the gate

Post the **full report** as a comment on each story it covers, **`--as <alias>/reviewer`**, divided by story:
each story's comment holds that story's own part, and the parts together are the whole report. The reviewer
wrote which story each row counts against. You divide by what it wrote and attribute nothing yourself. The
comment on story S holds, in the report's order and the reviewer's words:

- the title line, with S's verdict from `## Verdict per story` and S's ref. These are the only words you set,
  copied from S's row;
- the proof of life;
- from the read log: the rows of S, of S's tasks, and of what is shared (the project, the Plan record);
- the rows that name S in `## Earlier findings`, `## Coverage`, `## Hazards`, `## Compound rules`,
  `## Verdict per story` and `## Findings`, and the rows of `## Tasks serving no criterion` whose task is S's;
- S's QUESTIONs under `## Questions for the human`;
- from `## Sweeps read`, `## Not examined` and `## Summary`: the lines and paragraphs that open with S's ref,
  and those that open with no ref.

S's comment also holds the rows that name S in `## Departures read`.

**No row, line or paragraph that names another story is in S's comment.**
A row names a story by its `Story` column or, in a table with none, by the item it is about. A line or paragraph names
one by the ref that opens it, and a QUESTION by its finding's story. A task's ref counts as its story's. A ref
elsewhere in the text does not count. A held story gets no comment and counts as none. Apart from the title line,
whatever names no story of the plan is shared and goes on every story's comment.
**Nothing is dropped: every row of
the report lands on the story it names**, and a finding keeps the number the report gave it. A report on one
story is posted whole. The line `**Shared contract:**` under the read log is shared: it is in every story's comment.
Post every story's comment before you move any story. Not a summary: the report reaches
you as the agent's final message and is written nowhere else. A report over the 20,000-character comment cap
goes across the comment and a reply (`comment add <ref> --parent cN --stdin body`), never cut.

**Planning ends here, with the story at the plan gate or at `ready`.** No escalation asks for the gate decision: the
verdict decides, and this skill makes the move. The gate is passed per story: one story of a plan moves to `ready`
while another stays at the plan gate. Say in the session, per story, the report's `cN`, its verdict and what
happens to it.

**Each story is moved on its own verdict.** A story's verdict is its row of `## Verdict per story`, the one in
the title line of its comment. The PASS, the RETURN and the PASS WITH DECISIONS below are that row, never the
worst verdict of the whole report.

**In a project with more than one story at the gate, the seam review comes before any move** ("The seam review",
above). The moves and the loop below read the story's own verdict and its open seam BLOCKERs together: a story a
seam BLOCKER names is a RETURN.

On a PASS, move the story to `ready` with `<cli> --as <alias>/planner issue update <story> --status ready` (no step), and
post a comment opening `# Moved to ready` naming the report's `cN` and its verdict. `run` sets the build step when it
starts, so a story is never `in_progress` with nobody on it. **No task starts before that move.**

A RETURN is not moved to `ready`: the story stays at the plan gate with its report, and a person moves it back to the
plan step to return it to planning. The RETURN is the story's own: a BLOCKER that names another story returns
that story and leaves this one to its own row. The next `plan-implementation` fixes the items the BLOCKERs name (step 0) and spawns a
**fresh** reviewer — never the same one with a note about what changed. It is still a fresh agent, given the
previous report's `cN` and the mode. The next round posts its own report comment.

**A RETURN stops at the gate unless the loop below applies.** The loop is the wording loop: on a RETURN whose BLOCKERs are
all small fixes, you fix them and have the plan reviewed again, without a person moving the story back first. At most 2 automatic rounds follow the gate's first report. A third automatic round never starts. After the 2 automatic rounds, the story stops at the plan gate with the latest report. Each automatic round returns through "Post the full report": its report is posted `--as <alias>/reviewer` before any item is fixed. You judge each BLOCKER, and a round starts only when every BLOCKER is a fix to existing items that opens no decision. A wording fix edits existing items only: a description, a test, a blocking relation between existing tasks or a hazard owner. A BLOCKER that needs a new task or a decision is never listed in a `# BLOCKERs fixed` reply, and the story stops at the plan gate. A QUESTION still open stops the loop, and the story stays at the plan gate.

For each round, edit the items, then reply to the report (`comment add <story> --parent cN --stdin body`) with a body opening `# BLOCKERs fixed`, one line per BLOCKER: number, item, change. Each automatic round applies the answered QUESTIONs before the re-review. Each automatic round delegates a re-review to a fresh sdlc-divergence-reviewer, passed the previous report's `cN` and the mode `re-review`. A PASS from any automatic round moves the story to `ready` like a first-report PASS, with the same `# Moved to ready` comment naming that report's `cN`. The loop runs per story: one story's loop never holds or moves another story.

**A RETURN on "needs a written design" is never a wording fix.** The story stays at the plan gate with its report
and is "not decided yet" (step 3). The next planning, once a person has moved it back to the plan step, writes the
design, asks what nobody was asked, has the design reviewed, brings the tasks in line and gates the story again.

**A departure is never a wording fix.** A BLOCKER for a clause the plan would not deliver as worded, for a story with
no list in force, or for a `# Departure written` no accepted answer backs opens a decision, so it is never listed in a
`# BLOCKERs fixed` reply: the story stays at the plan gate with its report, and the next plan asks it ("The
departures"). A BLOCKER for a `# Departure decided` its answer does not back is not one either: that line is asked.
It is the BLOCKER of the story it names and returns no other story.

Raise the QUESTIONs, when the report has any (below), wait on them and apply their answers. A QUESTION decided at the
gate (below) is not raised, unless a person reopens its line. Then, with QUESTIONs
or none, say where each story is, at `ready` or at the plan gate. A round trip still in flight decides when the session stops (step 1).

### The QUESTIONs

**Decided at the gate.** Under each QUESTION the report has the line `**Changes what the user gets:** yes | no`. A
QUESTION is decided at the gate, with no comment of its own and no escalation, only when all four hold. Where any one
fails, it goes out as below:

- its line reads `**Changes what the user gets:** no`. A missing line, `yes` or any other text counts as `yes`;
- the report marks one of its options `(suggested)`: the reviewer has a pick;
- its row in the report's findings table names no `AC-n` under Location;
- the round check (below) would neither merge it with another QUESTION nor hold either of the two on the other, and no
  `# QUESTION` comment, on this story or another, has asked it already.

The pick taken is the reviewer's, never one of your own. This is for a report's QUESTIONs only: the product gaps, the
interview with its departure questions, the floor and repository questions, "Three RETURNs" and a design out of rounds
are your own questions, and each is always an escalation. A report with no such line under a QUESTION is not a truncated
report: "Gate the reply" checks nothing about the line, and that QUESTION goes out.

Do the decided ones first, in this order. Post **one comment on the story**, as `<alias>/planner`, with a body opening
`# Decided at the gate, of c<report>`, `c<report>` being the first comment of that story's own report: one line per
decided QUESTION, with its number, the question, the reviewer's pick and the reviewer's reason, each as the report words
it. Its last line reads: *To reopen a line, ask plan-implementation in a session: reopen `<n>` of `c<report>` on
`<ref>`.*, with the report's `cN` and the story's ref written out. With several stories, each story that has a decided
QUESTION gets its own comment, and a comment lists that story's QUESTIONs and no other story's. Then change what each
pick changes, as an answer would: in a description or a task, or, for a design review, in the design doc or the
technical criteria. There is one such comment per report on a story: it is posted before any `# QUESTION` or `# Held on`
comment of that report, and no line is added to it later. Say in the session, with the report's `cN` and verdict, this
comment's `cN` and how many QUESTIONs it decides.

The report is a coverage report or a design review (step 3, "The design review"), whatever its verdict: the rule is the
same for all. On a RETURN the decided QUESTIONs are listed and put in the plan before the reply that lists the fixed
BLOCKERs and before the next review, and every other QUESTION goes out and is waited on as before. A design review that
is out of rounds (step 3, "Out of rounds") is not sorted yet: nothing of it is decided, listed or changed while the
person is asked how to go on. On *Review the design once more* its QUESTIONs are sorted first, as "Fixing a RETURN"
says. On *Stop planning it* nothing of it is sorted. Wherever this skill says every QUESTION of a report is answered,
one decided here counts as answered, by its line in that comment, until a person reopens that line. On resume, a report
with QUESTIONs, no such comment, no `# QUESTION` comment and no `# Held on … for c<report>` comment has not been sorted:
do it now, unless it is a design review out of rounds. With the comment posted, put each pick it lists, but for a line a
person has reopened, into the plan where it is not there yet.

A verdict of PASS WITH DECISIONS has QUESTIONs. Some are decided at the gate (above); only the others are posted, raised
and waited on, unless a person reopens a line. The verdict is the story's own row of
`## Verdict per story`, and a QUESTION is posted on the story it names and on no other. Post each QUESTION as **its own top-level
comment** on the story, as `<alias>/planner` (`comment add <story> --stdin body`), with a body opening
`# QUESTION <n> of c<report>`, where `c<report>` is the report's first comment. The comment is posted once the wording is settled, and where the wording raised differs from the report's, it ends with `## As first written`: the report's question, options, pick and advice (`PROCESS.md`, "Written for the person, then read by a fresh reader").
Then raise its escalation with
`"comment"` set to that QUESTION comment's `cN` (the report's QUESTION goes with its decision, options, order and pick as given, its words made readable (`PROCESS.md`, "Written for the person, then read by a fresh reader"): an independent
reviewer asks this about your plan, so you do not choose for it). You may add your own view at the end of
the context, named as the planner's. A report that gives no options for a QUESTION: write 2 to 5 yourself, mark none, and say in Advice that the
reviewer gave none. A comment holds one open
escalation, and a reply has no `cN`, so each QUESTION needs a top-level comment of its own. They are questions about
the plan, not the gate decision.

**Check the round before raising it.** QUESTIONs where one answer would settle or change another are merged into
one, under the lowest number, its comment naming the numbers it stands for. Where the merge would need more than 5 options, hold the dependent
QUESTION for the next round instead, and withhold the `# QUESTIONs applied` reply until it is answered or an answer
settled it: `run` counts only the escalations on these comments, so a QUESTION not yet raised holds the story through
that reply alone. Every other QUESTION goes out now, together.

**A report's QUESTIONs are the escalations on the comments opening
`# QUESTION … of c<report>`**; an escalation on no comment, or on the report itself, is not one. A comment opening
`# QUESTION` with no escalation on it is a session that ended between the two calls. It is a QUESTION open, never an
answered one: its escalation is raised now, with no second comment, and waited on with the others. A reopened line is a
comment opening `# QUESTION <n> of c<report>` whose number is a line of the story's
`# Decided at the gate, of c<report>` comment. For the move to `ready` and for `run`, the latest coverage report's
QUESTIONs include every reopened line of another report of the story, whenever it was posted. A report's QUESTIONs are
applied when it has a `# QUESTIONs applied` reply newer than its newest `# QUESTION` comment. Say in the session, in
this order: answer every QUESTION; this session applies the answers as they come, then moves the story to `ready` (if it
has ended, run plan-implementation to apply them and move it). `run` refuses the story until they are applied.

**A QUESTION that two stories share is asked once.** One that stands for numbers of more than one story is posted and
raised on the story of its lowest number, `c<report>` there being that story's own report, and its comment names the
other stories and their numbers. It is not posted or raised on those. Each of them gets instead a comment, as
`<alias>/planner`, opening `# Held on <ref> eN for c<report>`, its own report, and naming its numbers. For that story
`<ref> eN` counts as one of its report's QUESTIONs, though it sits on another issue, and its answer is that story's
too: open until it is answered, then answered and not applied until that story's own `# QUESTIONs applied` reply says
what the answer settled. Until that reply the story is not moved.
A QUESTION a `# Held on` comment names is not held. Before a held one is raised, the QUESTION comments on the plan's
other stories are read: where one stands for it, its story gets the missing `# Held on` comment instead.

Wait on every QUESTION's escalation at once (step 0, "Wait, then read"). A QUESTION on a line of the report's
`# Decided at the gate, of c<report>` comment is decided, not held. On an answer, or on resume, raise a held QUESTION
(one the report has with no comment yet), unless an answer settled it, and wait on it the same way. When every one is
answered, change what an answer changes in a description or a task, then **reply to the report** (`comment add
<story> --parent cN --stdin body`) with a body opening `# QUESTIONs applied`: one line per escalation, its answer
and what it changed, or that it changed nothing, one line per QUESTION decided at the gate, its pick and what it
changed, and one line per held QUESTION an answer settled. That reply is
what makes them applied. Say so. A report whose QUESTIONs were all decided at the gate, with no line reopened, has
nothing to wait on: the reply is posted as soon as the picks are in the plan. A round trip still in flight decides when
the session stops (step 1).

**The move follows `# QUESTIONs applied`, not the answer.** An answer changes a description or a task, and nothing
more, whatever it says, even one that reads as a pass. On PASS WITH DECISIONS, once every QUESTION is answered and the
`# QUESTIONs applied` reply is posted, move the story to `ready` with `<cli> --as <alias>/planner issue update <story> --status ready` (no step) and
the same `# Moved to ready` comment as a PASS, naming the report's `cN` and its verdict. On PASS WITH DECISIONS with a QUESTION
still open, the story is not moved: it stays at the plan gate while it waits. On PASS WITH DECISIONS with every QUESTION
answered and no `# QUESTIONs applied` reply, the story is not moved: it stays at the plan gate until the reply is posted.
A story already at `ready` is not moved again.
A story that an open seam BLOCKER names is not moved by this either ("The seam review").

**A design review's QUESTIONs** (step 3, "The design review"), of a PASS WITH DECISIONS or of a RETURN, are
posted, waited on and applied by this section, with the design review as the report. They move no story: the
story stays at the plan step, and its tasks are written once its design has passed. Say that in the session in
place of this section's sentence on `ready`. Its verdict is its title line's, and every QUESTION in it
is the story's. Applying an answer also writes it into the design doc with its `<ref> eN`, whether or not it changes
what the doc says: where no `AC-n` states the point, a later design review reads it as decided only through that
link.

**A person may reopen any line.** When the person asks in the session to reopen a line of a
`# Decided at the gate, of c<report>` comment, and the story is at the plan step, at the plan gate or at `ready`
with no step, post that QUESTION as a top-level comment on the story, as `<alias>/planner`, with a body opening
`# QUESTION <n> of c<report>`, the number and the report of its line: the question, that it was decided at the
gate with which pick, and who asked to reopen it. That comment too is posted once the wording is settled, and where the wording raised differs from the report's, it ends with `## As first written`: the report's question, options, pick and advice (`PROCESS.md`, "Written for the person, then read by a fresh reader"). Raise its escalation with `"comment"` set to that comment's `cN`.
The report's QUESTION goes with its decision, options, order and pick as given, its words made readable (`PROCESS.md`, "Written for the person, then read by a fresh reader"). Then wait on it at once (step 0, "Wait, then read"). Where the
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
held, post no such reply: reply to the reopened QUESTION's own comment
(`comment add <story> --parent cN --stdin body`) with a body opening `# Reopened answer applied`, saying what the
answer changed, or that it changed nothing, and wait on the rest as this section says. The one reply that follows
them lists the reopened QUESTION too.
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

**A person may pass the gate over a BLOCKER, and you may not.** You never downgrade a finding to get the plan
moving.

**Three RETURNs mean the story is wrong, not the plan.** Step 0 counts them, before any re-planning: three or more
coverage reports in its window. Then stop re-planning.
Here and below, only the reports step 0 counts are meant. When the type has `shape`, take step 1's gap path: what
the rounds could not trace as its gap comment to the PO, the story set back to `shape`, and step 1's escalation tied to that comment. When it has no `shape`, **raise one
escalation on the story**, tied to the latest report with `"comment"` its `cN`, asking the person how to go on:
*"`<ref>` has three or more coverage reports and none passed: how do we go on?"* The reviewer is tracing a story that
does not say what anyone means by it. Wait on it (step 0). Give two options, each naming what plan-implementation does next:
- *Re-plan once more*: plan-implementation re-plans it, this session on the answer or the next one. The answer starts a
  fresh window (step 0), so the count starts again.
- *Stop planning it*: plan-implementation says the story is stopped and stops, this session on the answer or the next one,
  writing and raising nothing. To plan it again, the person rewrites the story if they want to, then asks
  plan-implementation to plan it again. To drop it, they close it.

The order above is not a pick: put first and mark the one you pick, or mark none and say so in Advice, as step 0
says. The context gives what the rounds could not trace, one line per unresolved BLOCKER of the latest reports.

The same escalation is not raised twice. After a *Re-plan once more* answer, three more reports raise a new one on
the latest report. When the latest is answered *Stop planning it*, say so and stop, unless the person asks in this
session to plan the story again. Then post a comment on the story opening `# Re-plan requested`, saying it was
posted because the person asked and naming who asked, and carry on from step 0: the reports after that comment
start a fresh window.

**What is lost.** The gate checks that the plan traces to the story, not that the story is right or the design is
good. A criterion nobody wrote down cannot be found missing.

## Done when

There is a project (adopted or created) with each design file linked from it, its shared
contract in the project's plan or the *Plans directory* with the latest `# Shared contract review:` on the Plan record a
PASS whose fingerprint is the contract's, where the plan has more than one story and its plan branch named where
`CONFIG.md` asks for one, and cut and linked on the project in each repository the plan changes (read back under
`project.links`) or named in the ending as left to `run`, a hierarchy in dependency order under it, the Plan record with
its ref in the project description and a row in `.sdlc/leeway.md`, or, for a project served by its plan, the plan's
body written and its first status update posted, with no issue titled `Plan record` in the project and no row for
it, branch names read back, and a first task someone could pick up from its description alone.
Every planned story with a written design has a design review that passed, posted before its first task.

Plus: Every plan has its three sweeps recorded: read paths, blast radius and completeness, under `## Sweeps` or in a story comment opening `# Sweeps`. Every plan has its `## Compound rules` section, the table or "none" with what was read, in the design doc or in the story comment opening `# Sweeps`. **Every hazard names an owning task**, or the doc says which one does not and why. Every task's done-when
names at least one thing that must be proven false. Every story passed the product check, or its gaps went back
to the PO as one comment tied to a "how do we proceed?" escalation, and on *Hold* it was handed to shape-feature with a `# Shaping started` comment and planned again on the hand-back (nothing is handed over on *Split* or *Accept*). Every planned story, a new one too, has a `# Interview closed`, posted before its
design doc, and no escalation of its interview open. Every planned
story has a `# Departures` comment, posted before its design doc, and every line in force of it settled ("The
departures"). Where more than one story was planned together, the Plan record has a `# Planning order` comment,
posted before the first design doc, and nothing was written for a story while the comment in force named it as
waiting or halted and that wait was not released, but for a wait named after the story had started step 3 and for
the two things a halted story still gets: a design review of it already delegated is posted, and a `TC-n` of it that
a review of the shared contract returns is corrected.
Every planned story has its *Technical criteria* in the body (or, on a story planned before and not re-planned, pointed to from it, in the latest `# Technical criteria` comment), and a
*planned by* half on its Status line. Every story and task, and the Plan record, has a summary.
And, for a type with a plan gate, the report is posted, every QUESTION in it is a comment of its own with an
escalation on it, or held for the next round as "The QUESTIONs" says, and the story waits at
the plan gate where its report did not pass (a RETURN, or a QUESTION open or unapplied), and is at `ready` where it did (a PASS, or PASS WITH
DECISIONS with every QUESTION applied); for a type without one, the story is `--status ready`, after its review where it got one. A story whose
QUESTION is asked on another story has its
`# Held on` comment in place of that QUESTION's own. A QUESTION decided at the gate, and not reopened, is the one
exception: it is a line of the story's `# Decided at the gate, of c<report>` comment, with no comment of its own and no
escalation.

In a project with more than one story at the gate, the seam review is posted on the Plan record, each named story
has its findings under its coverage report or in a comment of their own, no story it holds was moved to `ready`,
and each story it released whose own report lets it move is at `ready`.
