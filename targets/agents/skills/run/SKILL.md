---
name: run
description: Run a Leeway ref through the implement-review loop, driven by the build step of its type. A sub-issue - red tests first when the process asks, then rounds of implementer and reviewer until PASS or the round cap, each round committed, pushed and recorded as an iteration, a brief, anchored findings and a verdict, then squash-merged into its parent issue's worktree. An issue - unattended, every sub-issue in the order of its blocking relations, ending at the issue's merge gate; a human is involved only when one of ten hard stops fires, through one status comment and its escalations. A project - its issues as issue runs in that order, stopping at the first that stops. Refuses a type with no build step, the Plan record, a done or cancelled ref and another product's ref. Use when a sub-issue is ready to build, an issue's plan gate has passed, or a project's issues are. A question for the human becomes a Leeway escalation, never a terminal question. Invoking this opts the session into the delegated-work contract.
---

> **leeway-sdlc for agents other than Claude Code.** This plugin's files (`PROCESS.md`, `HARNESS.md`, `craft/`,
> `agents/`, `hooks/`, `scripts/` and `skills/`, not `harness/` or `wiring/`) are in **`.sdlc/kit/`** at the repo root once `sdlc-install` has
> run: "in this plugin" below means there, except that `skills/<name>/SKILL.md` is the `<name>` skill itself
> (load it as a skill; its other files are in `.sdlc/kit/skills/<name>/`). Read `.sdlc/kit/HARNESS.md` for how this agent delegates, marks a
> subagent's run and updates. With no `.sdlc/kit/` yet, run `sdlc-install` first; it reads them from its own `kit/`.

# Run

**Read `PROCESS.md` and `HARNESS.md` in this plugin first.** `HARNESS.md` says how this agent delegates, whether
you write the governed-agent marker, and where the plugin's files are. Of `PROCESS.md`: "The cast", "How the plugin reaches Leeway", "The process, read at
runtime", "The loop", "Questions to the human are escalations", "Records" and "Where a finding goes". It is the
contract this skill executes, and invoking this skill is what opts the session into it. Read the
craft doc (`craft/HOW-WE-CHANGE-CODE.md`) too: it binds you as it binds everyone.

Then the repo's own wiring:

- **The version.** If the `Synced to` row under `## Repo copies` in `.sdlc/CONFIG.md` is older than `HARNESS.md`'s
  `version:`, say once that the repo's copies are behind and the sync-repo skill brings them up (Claude Code says
  this at session start; other agents may not). Carry on: it is a notice, not a stop.

- **A fresh session.** If this session has already installed, shaped, planned or run something else, say once that `run`
  costs less in a fresh session, and give the command to start it there: every call rereads the whole conversation, and a
  wait longer than the prompt cache lasts writes all of it again. Carry on: it is a notice, not a stop. A run this session is
  resuming is not something else, so say nothing then.

- **`.sdlc/leeway.md`**: `server:`, `product:` (the key, `<KEY>` below), `cli:` and the *Nit collectors* table
  (project id to collector ref) and `friction-project:` (or, in a legacy binding, `friction-collector:`: see
  "Land the task").
- **`.sdlc/CONFIG.md`**: the doc map (with each doc's `real` / `stub` / `absent` state), *Required reading*, the
  lanes and the **gate command**, *Known-red*, and the topology (integration branch, plan branch, per-worktree
  setup, evidence directory).

In every command below, `leeway` means `<cli> --server <server>` from `.sdlc/leeway.md`, `<ref>` is the
sub-issue in hand (`DRY-2.1`), `<story>` its parent issue (`DRY-2`) and `<project>` the project's id. No token and
no credential is written to a file, a prompt or a brief: `leeway login` keeps the sign-in on the machine.

**Every call is printed verb first**, with `--as` and `--json` after the verb:
`leeway spend record <ref> 3 --as <alias>/agent --json`. The CLI takes those flags on either side, but a harness that
asks about a call matches it as written, so this is the order the rest of this skill relies on. Write each call as it is
printed here, `--server` included.

## What the ref is

`run` takes one ref and runs it by what it is. Find out first, and write nothing until you have:

1. **A ref of another product is refused.** An issue ref is `<KEY>-<n>` or `<KEY>-<n>.<m>`; one whose key is not
   `product:` in `.sdlc/leeway.md` belongs to another product. Say which product the binding names, and stop.
2. **Read it.** An issue ref: `leeway issue get <ref> --json`. Anything else is taken as a project id: `leeway project get <KEY> <project> --json`. `not_found` from either means it is not an issue or a project of this
   product: say so, and stop.
3. **Refuse what is not work**, saying why and writing nothing:
   - **the Plan record**: the issue is the nit collector the *Nit collectors* table in `.sdlc/leeway.md` names for
     its `project.id`. It is a container for comments, not work, and nothing runs it;
   - **an issue or sub-issue whose `issue.status` is `done` or `cancelled`**: there is nothing left to run.
   - **a project with no Plan record issue, on a server with no project plan**: decide which way the ref's project
     is served and, for one served by its plan, run the server check (`PROCESS.md`, "A project's plan, or its Plan
     record"). Where it fails as an old server, say the sentence given there and stop.
4. **Then run it as what it is:**

   | The read says | It is | Run |
   |---|---|---|
   | `issue get`, `issue.parentRef` set | a sub-issue, one task | "Run a sub-issue" |
   | `issue get`, `issue.parentRef` null | an issue, a story (its sub-issues are `subIssues`) | "Run an issue" |
   | `project get` answers | a project | "Run a project" |

   An issue run is a sub-issue run per sub-issue with what a whole story needs on top, and a project run is an
   issue run per issue: the loop, the verification gate and the round records are "Run a sub-issue"'s, written once.

**The project's plan, or its Plan record.** From here on, wherever this skill names the Plan record or the nit
collector, a project served by its plan does what the table in that section of `PROCESS.md` gives in its place, and
wherever it reads an escalation with `issue get <ref>` and the ref is a plan's address ("Wait, then carry on", the
wait's exit 5, "On resume"), it reads as that table says.

## Who writes, and as whom

You are the orchestrator. **You are the single writer to git and to Leeway.** The implementer stages and the
reviewer reads; neither commits, and neither writes to Leeway.

**The alias.** Every write carries `--as <alias>/<role>`. You choose the alias when the session starts and keep it:
an adjective and a bird, lowercase and hyphenated (`quiet-wren`; it must match `^[a-z][a-z0-9-]{1,23}$`), picked as
`PROCESS.md`, "The cast", says: at random from its lists, and not in the project's `activeAgents` (`leeway project get <KEY> <project.id> --json`) or the issue's `agents`, adding `-2`, `-3` when the pair is taken. Roles are `implementer`, `reviewer`, `planner` and `agent`. Your own words (a status, a stalled
round, a cap, a merge) are `<alias>/agent`. Your subagents never write, so their entries are yours under their role:
the iteration and the brief `<alias>/implementer`, the findings and the verdict `<alias>/reviewer`. In a text correction
("A text correction") the iteration and the comment in the brief's place are your own, `<alias>/agent`. A task resumed in
a later session carries that session's alias, and the thread shows the handover. Reads carry no `--as`.

**Git is enforced by a hook, Leeway by a hook and by prose.** `git-guard` blocks a governed agent's git writes and
`leeway-guard` blocks its `leeway` call whose verb is outside `get|list|read|whoami|help|version`. Which calls count as a
governed agent's depends on the harness: `HARNESS.md`, "Governed-agent marker". Where it says `governed-marker:
required`, run its `on` command immediately before every delegation in this skill and its `off` command as soon as
the agent returns, **including when it fails or returns BLOCKED**: while the marker is live the guards treat every
shell call as the subagent's, yours included, so never commit, push or write to Leeway with it on. The hook is the mechanism and the prose is the rule: it does not see a raw HTTP
call, a script the agent wrote and then runs, or another plugin's agent. So every subagent prompt carries the
read-only paragraph in "Delegate to the implementer", you give a subagent no `--as`, no token and no server
override, and you never paste a credential into a prompt. Hold the line yourself and know that you are.

**Where `run`'s own files go.** A brief, a finding, a verdict, a status comment, a commit message or a pull request body goes
in `.worktrees/.run/` of the primary checkout, named after the ref and passed by absolute path. `.worktrees/` is ignored by
git, and it is inside the working directory, so a redirect from it (`--stdin body <file`) does not prompt, where one from the
system's temp directory does. Create the directory by writing the first file there with the `Write` tool: `Write` makes the
directories it needs, so there is no `mkdir`. No branch can be called `.run`, so it never meets a worktree. A quoted heredoc also works
while the whole command stays short (Claude Code prompts for any command over 10,000 characters, which a brief can be).
Nothing cleans the directory but the removal of a round-0 copy ("Round 0"), and it is safe to delete between runs.

**A question for the human is never a terminal question.** It is a Leeway escalation on the sub-issue in hand, and
then you wait for its answer ("Wait, then carry on"), a continued block's escalation excepted ("Stop, or decide and continue"). Nowhere in this skill do you ask the user. The one exception is to ask what an unclear reply meant (`PROCESS.md`, "An answer given in the session").

**Every escalation this skill raises carries its fields, from a file** (`PROCESS.md`, "Questions to the human are
escalations"). Write them as JSON where run's other bodies go, then raise it with the raise script, by the command
`HARNESS.md`, "Running the plugin's scripts", names (`<raise>` below), as the role the path names:

```sh
<raise> --server <server> --as <alias>/<role> <ref> <fields file> -- <cli>
```

No field goes on a command line: a field drawn from a brief, a verdict or the code holds backticks, `$` and
apostrophes, and the file carries them as written. The fields are `"type"`, `"question"`, `"context"`,
`"tradeoff"`, `"advice"`, `"options"`, `"meanwhile"`, `"reader"`, and
`"comment"` where the path ties it to one. How they are worded, read by a fresh reader and marked in `"reader"` is in
`PROCESS.md`, "Written for the person, then read by a fresh reader". The options a path below names are the choices, not their order.
The context holds each outstanding finding, blocker or line in one plain line. The type
of each raise:

| Raise | `"type"` |
|---|---|
| a stalled round; a round cap or a round-0 cap; a frozen test that needs a spec amendment; a merge conflict at the story gate; an issue run's stop on the story | `blocker` |
| a `BLOCKED` brief's `## Question` or a reviewer's `Escalates:` block that is a stop, after the triage ("Before raising a block: do the criteria decide it?") | the block's own `Type:` line, as given |
| a continued block ("Stop, or decide and continue") | `clarification` |
| the ask for the plan's pull request ("The plan's end"); a person asked to act first ("Wait, then carry on", step 5) | `clarification` |
| a debt proposal ("What a deferred finding becomes") | `debt` |
| a friction proposal ("Land the task", step 6; "The friction harvest") | `nit` |

After the triage, an implementer's `## Question` and a reviewer's `Escalates:` block already carry their fields: raise one the
criteria do not decide with its decision, options, order and pick as given, its words made readable (`PROCESS.md`, "Written for the person, then read by a fresh reader"), each line in its own field,
except a reviewer's *Test* line, which is not copied into the fields file.

**Statuses and steps are set, never inferred.** The only calls that move a sub-issue or a story are `issue update
<ref> --step <id>` and `--status <status>`. No iteration, comment, verdict or escalation moves anything; a stalled
round leaves the status exactly where it was.

**How the CLI clears a step: it cannot send null.** `leeway issue update <ref> --step null` sends the four-letter
string `null`, and the server answers `invalid_step` (`--owner null` the same: `invalid_owner`); `--branch` is typed the
same way. This was run against `leeway` 0.2.0, whose help says "or null to clear it" regardless; a later CLI may
accept a literal `null`, and `--status` then still works. The CLI types a field that may be null as a plain
string and has no flag for a JSON null. The one way a step is cleared is a `--status` that is not the step's own
status, which clears the step in the same write. This is why `--status in_review` takes a task out of
`implementing`, and why a step is never cleared on purpose: set the next one. A CLI change is a nit on the Leeway
repo, not on this plugin.

**One task at a time.** Do not batch several into one implementer run and do not defer review to the end. Two
tasks may run concurrently only when they share no file, checked before starting; say so in both briefs. An issue
run never does ("The task order").

**The tracker is not optional.** If a Leeway call fails, stop and say so (an expired sign-in is the usual cause:
`leeway login`). Do not proceed on a branch name alone: work with no record is indistinguishable afterwards from
work nobody reviewed.

## Wait, then carry on

**Every escalation this skill raises is followed by a wait, not by the end of the turn**, in a sub-issue, issue or
project run. The exceptions are a continued block's escalation ("Stop, or decide and continue") and a debt proposal ("What a deferred finding becomes"): each is raised and never waited on, and neither is an escalation of the round in
the steps below. Where a path below says to raise an escalation and wait, do this:

1. **Post what the path posts**, unchanged: the context comment, the escalation and, on an issue run's stop, the
   `# Run status` comment. `<raise>` prints the escalation as JSON: `escalation.escalation` in it (`e1`) is the `eN` you
   wait on.
2. **Say once in the session** what you wait on and until when: "Waiting for the answer to e2 on DRY-2.1, until
   <the time 16 hours from now>." Once, not per check. Show the overview before you wait (`PROCESS.md`, "The overview
   in the session"). A reply the person gives in the session while you wait is handled as `PROCESS.md`, "An answer
   given in the session", says.
3. **Wait on `wait-answer.mjs`**, by the command `HARNESS.md`, "Running the plugin's scripts", names (`<wait-answer>`
   below): start one background wait per open escalation of the round, all together, each started as `HARNESS.md`,
   "Waiting for an answer", says:

   ```sh
   <wait-answer> --server <server> <ref> <eN> -- <cli>
   ```

   `<ref>` is the issue the escalation is on, and `<server>` and `<cli>` are those of `.sdlc/leeway.md`. Each only
   reads: where the CLI has `escalation get --wait`, it starts that at once and ends within seconds of an answer or of a
   question asked back; without it, it checks about a minute after it starts, then less and less often, never more than
   15 minutes apart. It gives up after 16 hours. Do not poll the issue yourself, and do no other work of this run while it waits.
4. **Act on how it exits, as the table says.**
   With several waits running, each exit is handled for its own escalation, not for the round. Exit 0 carries on only
   when every escalation of the round is answered: read the issue, and where another is still open, its wait keeps
   running, except that an answer that ends the work (step 5) is followed at once. Exit 5 answers the question and restarts that escalation's wait only. A stop exit (2, 3, 4, 1 or any other)
   acts as it does today for that exit and leaves the other waits running: a re-invoke of `run` reads what they found.

   | Exit | It means | So |
   |---|---|---|
   | 0 | answered; `{"label","note","by"}` on stdout | read the issue, and carry on (step 5) when every escalation of the round is answered, or at once on an answer that ends the work |
   | 2 | no answer by the deadline | stop the turn: the escalation and any `# Run status` comment stay, and re-invoking `run` resumes (for a wait in "The plan's end", `run` on the project) |
   | 4 | the CLI asked for `leeway login` | a blocker outside Leeway: stop the turn, and name the action, `leeway login --server <server>`, after which re-invoking `run` resumes |
   | 3 | Leeway did not answer | stop the turn and say so, as stop 10 ("Hard stop conditions") does |
   | 1 | the call was wrong, or `<ref>` has no `eN` | a bug in this run: stop the turn and say so |
   | 5 | a question is waiting; `{"clarification","question","askedAt"}` on stdout | not an answer and not an end: answer it and wait again on the same escalation, as `PROCESS.md`, "Questions to the human are escalations", says. Carry on only on exit 0 |
   | any other | the wait never ran (126 or 127: the script is not executable, or not on the `PATH` because the plugin is disabled or the agent too old for it) | stop the turn and say so, naming the exit code |

5. **On an answer, carry on exactly as a re-invoke of `run` would.** Read the issue again (`leeway issue get <ref> --json`): `escalations[].answer` is the answer a re-invoke reads, and its `label` and `note` reach the work as that
   path's own resume says (the next prompt, the decision in the thread). Carry on from the first thing not done, as
   "Resuming a task" in step 0.7 does; in an issue run, from where "On a stop" left it. With the small reads, one answer is read with `<cli> --server <server> escalation get <ref> <eN> --json` (`PROCESS.md`, "How the plugin reaches Leeway").
   - **Nothing is written twice.** The stop's escalations, their context comments, its `# Run status` comment, the
     round's iteration and brief are already in Leeway: no second escalation, comment or iteration for the stop you
     waited on.
   - **An answer that ends the work** (for example "Cancel it") is followed: stop there and say so. Say too that any
     other escalation of the round stays open, because nothing can withdraw it, and must be answered before a re-invoke.
   - **An answer that needs a person to act first** is put to them as a new escalation, `"type": "clarification"`, saying what
     to do and to answer it once done, and waited on the same way. Stop and name the action only when it is outside Leeway, such
     as a login on the machine.
6. **Only the answer is an answer.** A comment, a status change, an edited description or another escalation's
   answer is not, and a run never proceeds on an unanswered escalation.

A later escalation in the same run waits the same way, with a deadline of its own: each wait starts its 16 hours
fresh.

Once a round is raised, a continued block's and a debt proposal's escalation included, and wherever the run stops or
finishes, show the overview (`PROCESS.md`, "The overview in the session").

**Check the round before raising more than one** (`PROCESS.md`, "Questions to the human are escalations"): where one answer would settle or change
another question, merge them into one, or hold the dependent one for the next round. Independent ones are raised
together, not rationed behind a wait, and waited on all together ("Wait, then carry on"); a continued block's escalation is raised without a wait and counts as none of "the round's escalations" below. **Work held on a round carries on only when every escalation of the round is
answered, with all the answers reaching it**: one answer of two is not yet step 5's answer, except one that ends the
work, which is followed at once. A later round drops what an answer settled.

## Why it is shaped this way

Separate implementer and reviewer contexts, because an author reviewing their own diff rationalises it. Tests
before code review, because reviewing a diff whose tests are red wastes the expensive pass. Per task, not per
story, because a whole story in one run produces a diff nobody reviews properly. The verification gate, because
delegation is only as trustworthy as your ability to check it. The round cap, because rounds that have not
converged mean the task is mis-specified, and that is a human decision.

## Run a sub-issue

`run` on a sub-issue runs that one task. An issue run ("Run an issue") runs this once per sub-issue, from
"0. Locate, read the process, set up" through "Land the task", and every section here is its procedure too.

### 0. Locate, read the process, set up

1. **Read the task and its story.**

   ```sh
   leeway issue get <ref> --json
   leeway issue get <story> --json
   leeway process get <KEY> --json
   ```

   From the task: `issue.description`, `issue.status`, `issue.branch`, `issue.base`, `issue.parentRef`,
   `issue.blockedBy`, `iterations`, `comments`, `escalations`, `thread`. From the story: `issue.type`,
   `issue.step`, `issue.base`, `issue.description` (and, when its *Technical criteria* points to one, the latest
   comment opening `# Technical criteria`), `project.id`.

2. **Find the type's `build` step.** The sub-issue has no type; its story's `issue.type` names one in the process.
   Take that type's step whose `kind` is `build`.
   - **None → say so and stop.** `run` does not run that type. Change nothing and create nothing.
   - Otherwise read its `params` and keep them: `redTests`, `round0Cap`, `roundCap`, `review` (`light`,
     `standard` or `adversarial`), `blockingRungs`, `unattended`. A value the process does not carry is not
     yours to invent: stop and say which one.
   - Say what this task will do before doing it: "type `feature`: red tests first (cap 2 attempts), up to 5 code
     rounds, adversarial review, blocking rungs R4 and R5".

3. **Check whether it is blocked.** `issue.blockedBy` lists `{ref, title, status}`. A blocker is cleared when its `status` is `done` or `cancelled`; a blocker that is a story is also cleared at a step after its `build` step (never at `planned`, `ready` or `build` itself), and a blocker that is a sub-issue is cleared only when `done` or `cancelled`, never at a step short of that, `in_review` included. A blocked task does
   not start: name the blockers and stop.

   **Nor does a task start while a line reopened on its story is open or not applied.** Read the story's `comments`
   and `escalations`. A reopened line is a comment opening `# QUESTION <n> of c<report>` whose `<n>` is a line of the
   story's comment opening `# Decided at the gate, of c<report>`. Where one has no escalation on it, or its escalation
   has no answer (`escalations[].answer`), or that report has no reply opening `# QUESTIONs applied` newer than it,
   the task does not start: name the line and stop, writing nothing. One open waits on that answer; answered and not
   applied waits on `plan-implementation`. A story with no such comment has nothing to check here.

4. **Round 0, or straight to implementing.** Read the task's rung from its `## Evidence` section, against the evidence
   doc in the doc map.

   | `redTests` | The task's rung | So |
   |---|---|---|
   | true | R1 or above | **round 0**, below, before any production code: `--step red-tests` |
   | true | R0 (docs, comments, renames, test-only edits) | no round 0: `--step implementing` |
   | true | none named | **not R0.** Round 0, and add the rung to the description (`issue update <ref> --stdin description`, the old text with the rung added) so the next reader is not guessing |
   | false | any | no round 0: `--step implementing` |

5. **The branch.** If `issue.branch` is set, use it verbatim. Otherwise derive `<branchPrefix>/<ref lower>-<slug>`
   from the type's `branchPrefix` (the slug of the title, at most 40 characters), write it back and **read it back**:

   ```sh
   leeway issue update <ref> --as <alias>/agent --branch <branch>
   leeway issue get <ref> --json   # use issue.branch verbatim from here on
   ```

   A refusal of `repository_required` or `invalid_repository` means the story has no repository, or one that is not
   connected: stop and say so.

6. **Worktrees: mandatory, and yours alone.** Never work in the primary checkout. A human works there, and a
   subagent's staged files would mix with theirs.

   | Worktree | Path | Cut from | Created | Removed |
   |---|---|---|---|---|
   | story | `.worktrees/<story branch>` | the branch the story's `issue.base` names (the plan branch or the integration branch in `.sdlc/CONFIG.md`) | once, when the story's first task starts | at the story gate |
   | task | `.worktrees/<task branch>` | the story branch | when the task starts | when the task is done |

   **A plan branch that does not exist yet** (a plan planned before `plan-implementation` cut it, or in a repository it had
   no checkout of) is yours to cut, from the integration branch, fetched fresh, and push. Link it on the project when
   you cut it, as `plan-implementation` does (its step 5.8, "The plan branch: cut it, and link it on the project when you
   cut it"), leaving a repository linked with another branch as it is (name it in the ending), and read it back
   under `project.links`:

   ```sh
   git -C <primary> fetch origin <integration branch>
   git -C <primary> worktree add -b <plan branch> <primary>/.worktrees/<plan branch> origin/<integration branch>
   git -C <primary>/.worktrees/<plan branch> push -u origin <plan branch>
   git -C <primary> worktree remove <primary>/.worktrees/<plan branch>
   leeway project link <KEY> <project> --as <alias>/agent --branch <plan branch> --repository <owner/repo>
   leeway project get <KEY> <project> --json   # project.links: per repository, the branch, and pr null
   ```

   The story and task worktrees are made the same way, `<primary>` being the primary checkout's absolute path:

   ```sh
   git -C <primary> fetch origin <base>
   git -C <primary> worktree add -b <story branch> <story worktree> origin/<base>
   git -C <primary> worktree add -b <task branch> <task worktree> <story branch>
   ```

   A branch that already exists, on a resume, is added without `-b`.

   `.worktrees/` must be ignored by git; check once per repo, by reading `.gitignore`. Run every git command of your own as `git -C
   <absolute path>`, and **pass the absolute task-worktree path in every subagent prompt**: a subagent starts in
   the primary checkout, so a relative path lands where every concurrent session reads and writes the same
   files. If `.sdlc/CONFIG.md` names a per-worktree setup command, run it in each new worktree, as `cd <worktree> && <setup command>`: a worktree isolates
   files, not databases or ports. The merge and plan-cut worktrees take no setup, and a repo whose hooks need one there must say so
   under *Per-worktree setup* in `.sdlc/CONFIG.md`. **Two concurrent stories must agree a migration number, or any other monotonic
   counter, before either generates one.**

7. **Start.** Read the state first and write only what is not there yet (in an issue run most of it is).

   ```sh
   leeway issue update <story> --as <alias>/agent --step build     # skip when issue.step.id is already build
   leeway issue update <ref> --as <alias>/agent --step red-tests   # or --step implementing, per step 4
   ```

   A step brings its status with it (`in_progress`), so no `--status` goes with either. The story stays at `build`
   for as long as its tasks run; it is not moved per round. **Resuming a task:** the thread says where it stopped.
   The stage is the `to` of the last `step` entry that is not null (a task `in_review` or `blocked` has had its
   step cleared); the iterations and comments say which of the round's records are already written. Carry on from
   the first thing not done, and write nothing twice. A round whose commit's subject starts `Text correction:`
   resumes as "A text correction" says.

#### Counting rounds

**The round count is the number of iterations on the sub-issue, read from Leeway, never from text and never from
the story.** The round-0 attempts are the iterations recorded **before** the `step` entry in the thread whose `to` is
`implementing`; every later iteration is a code round.

```sh
leeway issue get <ref> --json | node -e 'const j=JSON.parse(require("fs").readFileSync(0));const e=j.thread.find(t=>t.kind==="step"&&t.data.to==="implementing");const r0=j.iterations.filter(i=>!e||i.createdAt<e.at).length;console.log("iterations",j.iterations.length,"round 0 attempts",r0,"code rounds",j.iterations.length-r0)'
```

The caps: `round0Cap` bounds the round-0 attempts and `roundCap` the code rounds, so a round-0 attempt never spends
the code rounds. Separately, the server refuses a 51st iteration on one issue (`iteration_limit`): a task that
reaches it is mis-specified whatever its caps say, and is escalated like any cap.

#### Recording spend

**Every round records what it cost on its iteration, and the run's own time goes on the story.** Leeway sums them:
`totals` in `leeway issue get <ref> --json`, a story's over its own records and its sub-issues'. Nothing reads a total
back from prose.

- **Time is measured, never estimated.** Take `node -e 'console.log(Date.now())'` when a span starts and again when
  it ends; its minutes are the difference in whole minutes, rounded to the nearest
  (`$(( (end - start + 30000) / 60000 ))`). **Never stamp both ends in one tool call**: a span of your own takes
  its start in a call before the one that begins the work, its end in a call after the one whose result ends it. A window inside one call
  holds no model call, so it would count 0 tokens, though you spent some composing the work and reading it. **A wait ends a span**: record what came before it, and start a new span
  once the answer arrives. Time waiting on a person is never in a
  record; Leeway counts it from the escalations. A round whose start this session did not see (resumed from an
  earlier session) has no minutes: its iteration leaves `--minutes` and `--testMinutes` out, and Leeway marks the
  total incomplete (`minutesIncomplete`).
- **A token is a new token: `input_tokens + cache_creation_input_tokens + output_tokens`, summed over every model
  call of the agent in the span; `cache_read_input_tokens` is never counted.** It is the same unit for a subagent and
  for you. A harness's own count for a subagent is not it: Claude Code's `subagent_tokens` is the agent's final context
  size, not a sum, and no record carries it.
- **`session-tokens.mjs` counts them**, by the command `HARNESS.md`, "Running the plugin's scripts", names
  (`<session-tokens>` below), one call per span, as `HARNESS.md`, "Counting tokens", says. It only reads, and prints one whole number:

  ```sh
  <session-tokens> --subagent <its transcript>
  <session-tokens> --session <your transcript> --from <start> --to <end>
  ```

  `<start>` and `<end>` are the span's two stamps, in milliseconds. Count a subagent once it has returned, and a span
  of yours in a tool call after the one that stamped its end, never in that call: the running call is not yet in the
  transcript. A call belongs to the span holding its first line, so two spans that only share a stamp count it once.
- **What cannot be counted is left out: never `--tokens 0` in its place, never an estimate.** That is every record in
  a harness whose "Counting tokens" says it cannot, a span whose start or subagent this session did not see, and any
  exit of the script but 0: then it prints no number. Leeway marks the total incomplete (`tokensIncomplete`), and
  every readout of it says so: the token total is a floor, and the run carries on (stop 9). A 0 the script prints
  means it found no model call, and it says so on stderr. Pass it only if that is true, as for a subagent that ended
  before its first call; a span in which you made calls has the wrong window or file, so leave `--tokens` out.
- **Spans of yours that overlap leave `--tokens` out, on both.** When two concurrent tasks make a span of yours (a
  round's orchestration, landing a task) overlap another that is counted from your transcript, every call in the
  overlap would be on both, so neither carries a count: never split, never estimated, and `tokensIncomplete` is then
  true, because those calls were not attributed. A subagent's count is unaffected, because its transcript is counted
  whole and belongs to one agent, and an issue run never hits this, because it never runs tasks concurrently.
- **The round**, on its iteration ("Gate, commit, push, record", step 4): `--minutes` from delegating to the
  implementer to the iteration record; `--tokens` the implementer's, from its transcript; `--testMinutes` the brief's *Test minutes*, left
  out when it says `unknown` and never more than `--minutes` (pass the smaller); `--note` what the round did, in a
  few words ("round 0: 4 red tests", "addresses c6, c7").
- **Its review**, on the same sub-issue once the verdict is posted, because a recorded iteration is never edited:
  `leeway spend record <ref> <minutes> --as <alias>/reviewer --json [--tokens <N>] --note "review of it.N"`, the
  minutes from delegating to the reviewer to the verdict posted, `--tokens` the reviewer's, from its transcript.
- **A round's orchestration**, the tokens you spent on it, on the same sub-issue after that record: `leeway spend record <ref> 0 --as <alias>/agent --json [--tokens <N>] --note "orchestrating it.N"`, `--tokens` from your
  transcript, from delegating to the implementer to the verdict posted. Its minutes are 0 because that time is
  already in the round's and the review's.
- **A round that records no iteration** (a stalled round, a BLOCKED brief with nothing staged) still cost what it
  cost: `leeway spend record <ref> <minutes> --as <alias>/agent --json [--tokens <N>] --note "<stalled round |
  BLOCKED, nothing staged>"`, before its escalation, `--tokens` the implementer's, from its transcript. Its
  orchestration follows it as above, its span ending at that record.
- **The run's own time**, on the story: `leeway spend record <story> <minutes> --as <alias>/agent --json [--tokens
  <N>] --note "<what>"`, `--tokens` from your transcript over the span, one record per span, each stamped as "Time is measured" says: the baseline ("Story start", step 3), landing each task (from "Land the
  task", step 1, through the lanes run after it lands), and the story gate (from its step 1 to the story read back at
  its step 5, adding the count from the transcript of a reviewer pass at its step 3, and leaving `--tokens` out if
  either cannot be counted). The moments between spans, posting records and
  reading Leeway, are not recorded.

### Round 0: red tests first

Only when step 0.4 said so. Before any code, the implementer writes the tests that state the story's criteria, the
`AC-n` and `TC-n` alike, and a reviewer checks them against those criteria. They are then frozen and the code has to
meet them.

**Where the criteria are.** The `AC-n` are in the story body. The `TC-n` are in its *Technical criteria* section or,
when that section says so, in the latest story comment opening `# Technical criteria`. Paste both from wherever
they are. A pointer with no such comment is a stop: tell the developer, and run no round 0 against half the
criteria.

Round 0 runs "Delegate to the implementer" to "Gate again, record, act" below, with these differences.

- **The prompt says this is round 0.** The implementer's definition forbids skipping a test and makes its one
  exception on that word. It writes only the failing tests the task's `## Serves` criteria call for and the
  `## Negative case`, each **skipped with a reason that names its criterion** (`it.skip("AC-2: …")`, a
  `red-test-AC-2` reason, or the repo's own idiom with the same reason), so the suite stays green. It stages the
  tests alone, plus, where a test needs a type that does not exist yet, the smallest stub that compiles (a signature
  that throws), every stub listed in the brief. Its brief's *Red tests* table carries, per test, the verbatim failure
  from running it un-skipped and a passing run per test against a temporary stand-in it writes, or why none can be
  written; it deletes the stand-in and re-skips before staging.
- **The depth and the copy.** Every round-0 prompt carries `review: <depth>`, exactly as the process sets it. With
  `adversarial` it also gives the copy's path, `<ref>-r<N>-wrong` in the run's own folder ("Where `run`'s own files go"),
  `<N>` being this round's iteration number: the builder's "Checked for gaps" makes the copy there, and its stand-in
  stays in it. After a rejected round 0 the prompt gives the last copy's path too, to read, and beside it the
  `## Checked for gaps` of that round's brief, whole, where the brief has one.
- **The gate on the list.** In round 0 only, and only with `review: adversarial`, check the brief's `## Checked for gaps`
  before the commit: the section is there, each row has a failing test or a reason why no wrong version could be made,
  the six answers are there, and, after a rejection, the lines on it are there. What is missing sends the brief back once.
  Still missing after that, the round goes on, and the reviewer's prompt says that there is no list, or which part is
  missing. A code round is never sent back for the section, whatever its depth.
- **Removing the copy.** Keep a rejected round's copy, and remove it only once the next round's brief has passed the gate.
  When round 0 passes, and when the run stops on this task for good, remove every copy you gave a path for on this task.
  A wait on an escalation is no stop for good. Remove a copy only by the path you gave, never one read from a report; a
  resumed session builds it again from the ref and the round number.

  ```sh
  node -e 'require("fs").rmSync(process.argv[1],{recursive:true,force:true})' '<copy>'
  ```
- **The gate also checks** that the staged set is tests plus listed stubs and nothing else (the staged set check
  already refuses a stand-in left staged at any path but a listed stub's, and one written over a stub fails the
  reviewer's check that every stub is a signature and nothing more, so there is no second check for it), that every
  new test carries a skip marker naming an `AC-n` or `TC-n`, that each row of the Red tests table carries a passing
  run against the stand-in or a reason why none, and that each pasted failure is the **right** one: the behaviour
  is absent, not the harness broken. A compile error elsewhere, a missing fixture or a refused connection proves
  nothing about the criterion. **Run the typecheck lane yourself**, in the task worktree, before the commit: a test
  runner can pass a file that does not type-check, and after the PASS the test is frozen. A type error sends the brief back
  to the implementer, unless *Known-red* in `.sdlc/CONFIG.md` already names that failure. A repo with
  no typecheck lane has nothing to run, and the brief says so.
- **The reviewer reviews tests against criteria, not code.** Its prompt says this is round 0 and carries the
  story's *Acceptance criteria* and *Technical criteria* verbatim and `redTests` as "red tests are running".
- **The headings** of the brief and the verdict still carry the iteration number as `round <N>`, with `(round 0)`
  after it, for example `# Handoff brief — DRY-2.1 · round 1 (round 0)`.
- **Round 0 follows the same statuses as a code round.** After the gate the task goes `--status in_review` (the
  step clears), so the board shows the reviewer has it. The thread's `step` entry with `to: implementing` still
  comes once, at the round-0 PASS, so it remains the one mark that closes round 0 and the counting one-liner is
  unaffected by the `in_review` writes.
- **PASS** → the round is already committed and pushed: that sha is the **round-0 commit**. Set `--step
  implementing` (the entry that closes round 0), and the freeze below begins. **FAIL** → set `--step red-tests`
  again (the status goes back to `in_progress`), the full verdict goes back to the implementer in the same
  worktree, and the next attempt is a new commit on top.
- **The cap.** After a FAIL, if the round-0 attempts have reached `round0Cap`: stop. Two failed attempts mean the
  criteria are ambiguous, which is a question about the story for its owner, not another round. Leave the task at
  `red-tests` (set again after the FAIL) and raise one escalation on the sub-issue as `<alias>/agent`, `"type": "blocker"`, whose context
  gives each outstanding finding in a line of its own, what it says and its `cN`, and names the owner (the product owner for an `AC-n`, the developer for a `TC-n`), with options such as
  "Clarify the criterion", "Split the story" and "Allow one more attempt", each with its argument. Then wait on it
  ("Wait, then carry on").

#### The freeze

From the round-0 commit on those tests are **frozen**: later rounds turn them green by changing production code and
removing the skip marker, nothing else.

- **Every later implementer prompt carries the frozen list**: paths, test names and the round-0 commit sha, and the
  rule.
- **The gate checks it.** `git -C <task worktree> diff --cached <round-0 commit> -- <frozen paths>` shows removed
  skip markers and nothing else. Against the round-0 commit, not `HEAD`, so a change an earlier round committed is
  still caught. Every frozen file whose diff goes beyond removed skip markers must be named in the brief's
  `## Frozen test fix` section; one not named stops the round before the record. The gate does not judge the
  conditions: that is the reviewer's.
- **The section is cumulative.** The gate diffs against the round-0 commit, so a fix from an earlier round shows in
  every later diff, and every later brief re-lists each fix since round 0, an unchanged one marked `unchanged since
  round <N>`, with the round whose reviewer judged it. Every later implementer prompt says the section is
  cumulative. A round whose brief does not re-list an earlier fix stops at the gate. The reviewer judges an entry new
  or changed since the last judged round: an entry whose diff changed is judged again, and one marked unchanged is
  left as judged only once the reviewer has verified the marker: `git -C <worktree> diff <sha of round N> -- <file>`
  is empty, or only the un-skip, where the sha is that round's iteration commit (`iterations[]` in the JSON of
  `leeway issue get <ref> --json`, or the Head sha of that round's brief). A false marker is an unmet condition, a
  `freeze` BLOCKER. The gate stays mechanical: it checks names, not markers.
- **The iteration's `--note` names the fix**: `frozen test fix: <paths>`.
- **Every later reviewer prompt says** that red tests ran, lists the frozen tests and the round-0 commit, and that
  any diff to one beyond un-skipping is a BLOCKER unless the prompt carries a human's approval for it. When the
  gate found a frozen test changed beyond its skip marker and named, the prompt also says a frozen test was
  changed, lists the files, and that the reviewer judges each against the three conditions. A task that
  ran no round 0 says "no red tests ran", and the reviewer raises no freeze finding.
- **A `freeze` BLOCKER is hard stop 8**, the spec amendment raised as the next point says, with `"type": "blocker"`:
  to the product owner for an `AC-n`, the developer for a `TC-n`.
- **A frozen test that is wrong is a spec amendment.** Stop. Show the criterion's owner the test, the criterion,
  and why one of them is wrong: **the product owner for an `AC-n`, the developer for a `TC-n`**. That is an
  escalation on the sub-issue, and you wait on it ("Wait, then carry on"); their decision goes into the thread before
  the implementer may touch the test, and the reviewer prompt then carries it. A changed `AC-n` is the product
  owner's through `shape-feature`, a changed `TC-n` the developer's through `plan-implementation`. **The implementer never
  weakens or deletes an assertion to reach green.**
- **At the PASS that closes the task no `red-test-` skip marker remains** in the frozen files. A test still skipped
  is a criterion nobody delivered.

### 1. Delegate to the implementer

**At every round boundary, read the answers behind** ("Reading the answers behind"), before the next implementer round and before the next task.

Delegate to the **sdlc-implementer** agent, fresh, as `HARNESS.md` ("Delegating to a named agent") describes, with
the marker on if it is required. Pass, in the prompt:

- The **full user instruction**, the task ref, and the **absolute task-worktree path**.
- The **verbatim descriptions of the task and the story**, and the *Technical criteria* comment if there is one.
- The **doc map** from `.sdlc/CONFIG.md`, with each doc's state.
- **The `design:` and `contract:` lines**, one of each, in both prompts, the implementer's and the reviewer's, in every
  round. Each names a place, never what it says. Find the place by `PROCESS.md`, "Where a design is kept":
  `design: <path>`, `design: the plan of <ref>, version <n>` or `design: none`, and `contract: <path>`,
  `contract: the plan of <address>` or `contract: none`. For a design in Leeway, `<ref>` is the story and `<n>` is
  `plan.version` of `leeway plan get <story> --json`. `<address>` is the address of the project's plan, `<KEY>-<project key>`.
  A story with no plan and no design file gets `design: none`, whatever the table says of where a new design goes: there
  `plan get` answers `"plan":null`. A project with no `## Shared contract` section in its plan and no contract file gets
  `contract: none`.
- **An agent that cannot reach Leeway** gets the text pasted whole and word for word, as the descriptions are: the
  design, and the shared contract's section. It is the text itself and never an account of it.
- The **brief template**: `templates/BRIEF.md` in this skill's directory, from its `# Handoff brief` heading down
  to the `---` rule above `## Worked example`, and not one line more. The worked example is your reference, not
  part of the template.
- The **lane commands** to run, and the failures already known to be red here (CONFIG's *Known-red*).
- The **full run** the implementer logs, in every round, round 0 included: the **gate command**, named as such, then every
  lane of CONFIG's *Lanes* table whose *Owns which changes* row the task's whole diff (earlier rounds' commits and this
  round's staged work together) touches and the gate does not cover, in the table's order. Paste the table's rows and the
  base sha, `git -C <task worktree> merge-base <story branch> HEAD`; after staging, the builder lists that diff's files with
  `git -C <worktree> diff --cached --name-only --no-renames <base sha>`. With no such table, it is every lane the prompt
  lists, in that order. A lane that cannot run on this machine still has its block in the log, marked
  `# exit not run: <why>`; the log stays good unless that lane is the gate command, or the project names no gate command.
- The **log's absolute path**: `<ref>-r<N>-full-run.log`, `<N>` being this round's iteration number, in the folder of
  "Where `run`'s own files go". That folder exists before the builder starts: where it does not, write the log there, empty,
  with the `Write` tool.
- The **Required reading** rows from `.sdlc/CONFIG.md` whose paths the task touches, verbatim, with: "open each
  listed file before you change anything under its paths, and name each under *Rules read* in your brief". Paste
  them even where a hook injects them too: not every harness has that hook.
- **Round 0 / the freeze**: "this is round 0", with its depth line, any copy paths and, after a rejected round 0, the
  last list ("Round 0"), or the frozen list (above).
- On a round after a FAIL: the **full verdict**, and the `cN` of every **live finding** it must answer, so its
  `Addresses:` line can name them. A finding is live while its `fate` is `open` or `addressed`; a `disputed` or
  `settled` one is terminal (`--addresses` on it is refused, `fate_conflict`), so it is not listed. Pick them with
  the filter in "Delegate to the reviewer".
- **How it reaches Leeway**, in these words or the equivalent:

  > You may **read** Leeway through the CLI, with no actor and no `--as`: `<cli> --server <server> issue
  > get <ref> --json`, `... review get <ref> --json`, `... escalation list <KEY> --json`, verb first and with the server as
  > printed here. Run git as `git -C <the worktree's absolute path>`, with at least one argument after the verb (the init of a round-0 copy has none), never `cd <path> && git`, which prompts. Run a lane as `cd <worktree> && <lane>`. Read the story, the siblings and earlier rounds
  > when the code points at them. You **never write** to Leeway: no `issue create` or `update`, no `comment add`,
  > `iteration record`, `escalation raise` or `answer`, `dependency`, `pr link`, `project` or `process` write, no
  > `login`. A hook (`leeway-guard`) denies the write verbs for you, but the rule is yours to keep without it. You
  > hold no token of your own: do not look for one, print it, copy it or pass it on. The orchestrator is the only
  > writer. You do not commit or push; you `git -C <worktree> add`. Your brief's `Head sha` stays `pending`: the orchestrator
  > commits your staged work and writes the sha.
  >
  > **You never ask the user a question in the terminal.** If a decision is on the stop list, stop implementing the part
  > that depends on it and return `Status: BLOCKED` with a `## Question` section: the question (one sentence), its
  > Type, Context, Trade-off and Advice, 2 to 5 options each with its argument saying what happens if it is picked,
  > your pick first and marked suggested (or none marked, and Advice saying why), and the meanwhile.
  >
  > **A gap the criteria already decide is not a question.** When one option follows from the story's `AC-n` and `TC-n` and
  > every other leaves one unmet or contradicts one, report it under *Uncertainties* with the deciding criterion, build it
  > that way, and do not return `BLOCKED`. Adding a field to an existing op's response that a criterion needs is such a gap.
  >
  > **Decide it yourself:** a question off the stop list is built with your pick and reported in the brief's `## Decided and continued` section. `Status: BLOCKED` with a `## Question` section is for a question on the stop list only. A decision is on the stop list when going on would touch production, a merge into `main` or real data; involve a secret; take the wider of two access options; or when it marks no option `(suggested)` (no sensible pick), or reports an action the permission check refused. When you cannot tell, it is on the stop list.

> **Embed critical inputs; do not reference them.** A prompt carrying its own content survives a failed tool call;
> an agent whose first call fails silently fabricates everything downstream. Reading Leeway is how a subagent
> follows a reference it *finds*, not how it receives its instructions.

> **Verify every specific factual claim before putting it in the prompt.** A helper, a schema detail, a path. Open
> it and confirm. The implementer trusts the brief over the codebase, so a wrong claim gets written into a permanent
> code comment. If you cannot verify it, write "verify this yourself".

### 2. Gate, commit, push, record

**Run the verification gate before anything reaches Leeway.** The brief must have arrived as the agent's final
message and carry a `## Verification` section with verbatim `git -C <task worktree> status --short` and `git -C <task worktree> diff --cached --stat`.
**Then run both yourself, in the task worktree (`git -C <task worktree> status --short`, `git -C <task worktree> diff --cached --stat`), and compare.** That comparison is what catches a round that never
happened. Where `.sdlc/CONFIG.md` has *Required reading* rows owed by the staged paths, also check that the brief's
*Rules read* section names each owed file; a missing one sends the brief back.

Each `## Decided and continued` block of the brief is raised through "Stop, or decide and continue"; one on the stop list is a gate failure (the implementer should have returned `BLOCKED`) and is not raised as continued.

If the brief is `Status: BLOCKED`, go to "A BLOCKED brief" instead of the rest of this section (for a design or a
contract read in part, see "The verification gate"). Otherwise, in order;
a step that fails stops the round.

1. **Commit the round on the task branch**, one commit per round, squashed away on PASS. The message follows the
   repo's floor ("Branches and commits"): a subject that says what changed and why, a body explaining the cause when
   it is a fix, and the `Co-Authored-By:` trailer your session's attribution names.

   ```sh
   git -C <task worktree> commit -F <message file>
   git -C <task worktree> rev-parse HEAD     # the round's sha
   ```

   Then check the builder's log of its full run ("The builder's log", below).

2. **Stalled-round check.** Read `iterations[].sha` (`leeway issue get <ref> --json`). The round is **stalled** if
   there was nothing staged to commit, or if `rev-parse HEAD` equals the `sha` of any recorded iteration (the server
   refuses every repeat: `sha_repeated`). A stalled round **records no iteration** (its spend still goes on the
   sub-issue, "Recording spend"), leaves the sub-issue where it is, raises an escalation on it and waits. It is
   never counted and never retried silently, and you do not force a commit to get past it:

   ```json
   {"type":"blocker","question":"The last attempt changed nothing on <branch>: how should the work go on?","context":"<what the round did, in plain lines>","tradeoff":"The catch: <what the suggested option costs>","advice":"<which option this round's evidence picks and why, or that it picks none and why>","options":[{"label":"Re-run the implementer","argument":"The instructions were at fault; the next attempt gets clearer ones, and may produce the change. The catch: you wait and pay for another attempt, which may change nothing again.","suggested":true},{"label":"Take it inline","argument":"The task is too small to hand to another agent; the agent running the work makes the change itself and says it left the usual steps. The catch: no separate agent writes it."},{"label":"Re-scope or cancel","argument":"The task is already done or wrongly described; no more attempts are made, and it is re-scoped or cancelled. The catch: if that is wrong, work you asked for is dropped or changed."}],"meanwhile":"The sub-issue keeps its status and nothing is merged.","reader":"<clear, unclear: <what> or not read: <why>>"}
   ```

   ```sh
   <raise> --server <server> --as <alias>/agent <ref> <fields file> -- <cli>
   ```

   The context says what the round did: what the implementer's brief reported, what was staged (or that nothing
   was), and the sha it repeats. This order is not a pick: put first the option this round's evidence picks and mark
   it, as above, or mark none where the evidence does not choose.

   Then report the escalation id and the issue, and wait on it ("Wait, then carry on").

3. **Push the task branch**, then confirm the remote has the sha you will record:

   ```sh
   git -C <task worktree> push -u origin <branch>
   git -C <task worktree> ls-remote origin refs/heads/<branch>     # the first column equals the sha
   ```

4. **Record the iteration**, as the implementer. `--tests` is the brief's lane line (at most 200 characters);
   `--passed` is present only when the brief says `Passed: yes` (for `no` or `n/a` omit it; a failed lane is already
   in the text as `FAILED: …`); `--addresses` is the brief's `Addresses:` as a JSON list, omitted when `none`; the
   round's spend is as "Recording spend" says, `--tokens` left out when it cannot be counted, never `0`:

   ```sh
   leeway iteration record <ref> <sha> --as <alias>/implementer --json --tests "<lane line>" [--passed] [--addresses '["c1","c3"]'] [--tokens <N>] [--minutes <N>] [--testMinutes <N>] --note "<note>"
   ```

   `iteration.number` is `N`, this round's `it.N`. **No push, no iteration.**

5. **Post the brief**, as the implementer, whole: replace its `Head sha: pending` with the sha, and post it from a file
   ("Where `run`'s own files go"):

   ```sh
   leeway comment add <ref> --as <alias>/implementer --json --stdin body <brief.md
   ```

   `comment.number` is the brief's `cN`. A comment body is at most 20,000 characters: a longer brief goes in whole
   across the comment and a reply (the rest as `comment add <ref> --parent cN --stdin body`), never cut.

6. **Hand over to review.** In a code round: `leeway issue update <ref> --as <alias>/agent --status in_review`
   (the step clears with it, see "How the CLI clears a step"). Round 0 is the same: `--status in_review`, then
   the reviewer.

**One iteration and one brief per round; the verdict answers that same round, joined by `--iteration N`; the next
round opens a new one. Rounds never interleave.** The brief opens `# Handoff brief — <ref> · round <N>` with `N`
the iteration number, and the verdict is not a reply to the brief (the server refuses review flags on a reply,
`invalid_parent`). In a text correction the `# Text correction` comment takes the brief's place.

#### The builder's log

Check it after the commit, with the command below, at the path the implementer's prompt gave. Work out the set of lanes from the task's whole diff
at this sha (`git -C <task worktree> diff --name-only --no-renames <story branch>...<sha>`), not from this round's commit or the brief:
the full run of "Delegate to the implementer", in its order.

```sh
node -e 'const fs=require("fs"),[log,wt,sha,gate,...set]=process.argv.slice(1),check=()=>{const no=w=>["not checked: "+w];if(!fs.existsSync(log))return no("there is no log");const tree=require("child_process").execFileSync("git",["-C",wt,"rev-parse",sha+"^{tree}"],{encoding:"utf8"}).trim(),edge=k=>"# "+k+" · tree "+tree+" · unstaged 0",lines=fs.readFileSync(log,"utf8").replace(/\n+$/,"").split("\n");if(lines[0]!==edge("full run"))return no("the first line does not name this commit with nothing unstaged");if(lines.at(-1)!==edge("end"))return no("the last line does not name this commit with nothing unstaged");if(gate&&!set.includes(gate))return no("the gate command is not among the lanes given");const body=lines.slice(1,-1),out=["checked"];let i=0;for(const lane of set){if(body[i]!=="# lane: "+lane)return no("no block in its place for "+lane);let exit;while(!exit&&++i<body.length&&!body[i].startsWith("# lane: "))exit=/^# exit (\d+|not run: .*)$/.exec(body[i])?.[1];if(!exit)return no("no exit for "+lane);i++;if(exit.startsWith("not run")){const unrun="not run: "+lane+", "+exit.slice(9);if(!gate||lane===gate)return no(unrun);out.push(unrun)}else if(exit!=="0")out.push("exit "+exit+": "+lane)}return i===body.length?out:no("the log holds more than the lanes given")};console.log(check().join("\n"))' '<log>' '<task worktree>' '<sha>' '<gate command>' '<lane>'
```

In place of `'<lane>'` write every lane of the set, in order, the gate command among them, each in single quotes of its own.
`'<gate command>'` is the gate command as it stands in the set, or `''` where the project names none. Write a `'` within one
as `'\''`. It prints `checked` or `not checked: <why>`, and after `checked` a line for each lane whose exit is not 0 or that
was not run. A lane not run that is not the gate command goes into the reviewer's line: `; not run here: <lane>, <why>`.

Then read the log itself for two things, both only over the lanes that ran:

1. Each exit is 0, or the lane's only failures are ones *Known-red* names.
2. The log's totals are the ones in the brief's lane line, and no lane that has tests ran none.

When either does not hold, the result is `not checked: <why>`, whatever the command printed. Not checked is no stop and no stalled
round: the round goes on, and the reviewer runs all the tests. Nothing in the log is posted or pasted into a prompt.

#### Before raising a block: do the criteria decide it?

"A BLOCKED brief" (step 3) and "Gate again, record, act" (step 3) run this before they raise anything. The story's own
criteria are not the human's to answer twice, and a real choice still reaches them.

- **Decided** when one option follows from the story's `AC-n` and `TC-n` and every other leaves one unmet or contradicts
  one. Adding a field to an existing op's response that a criterion needs counts as decided.
- **A block is always raised**, with its decision, options, order and pick as given, its words made readable (`PROCESS.md`, "Written for the person, then read by a fresh reader"), however the criteria read, where one of these holds:
  the criteria allow more than one answer; a product or scope choice;
  a new op or whether something is an op; removing or renaming a response field; the schema; auth; an ownership boundary;
  a rule in the intent doc. When you cannot tell, raise it.
- **A spec amendment never reaches this check.** A frozen test that needs one, a `freeze` BLOCKER included, goes to hard
  stop 8 ("The freeze") and never comes here.
- **On decided**, the block raises no escalation. Post one comment as `<alias>/agent` opening
  `# Decided from the criteria — <ref> · round <N>`, holding the block as written, the criterion that decides it and the
  option taken. Then:
  - a `## Question`: run the next round with the decision in the prompt, the step set back as "A BLOCKED brief" says on
    resume, and the sub-issue not set `blocked`.
  - an `Escalates:` block: the decision is a live finding for the next round. An `F<n>` block's finding comment exists already
    and is live. For a block about the round as a whole the decision comment is that finding: add the decision comment's `cN` to
    the live findings by hand, since its author is `agent`, not `reviewer`. If the server refuses the verdict post because of
    that `cN` (`fate_conflict` or `invalid_review`), post the verdict without it and record the decision's outcome in a comment
    from `<alias>/agent`. The next reviewer's prompt then says to report the decision's outcome in its verdict body, not under *Settles*. A PASS verdict with a decided block runs one more round for it ("Then"), counted against
    `roundCap` like any round. A round that would pass the cap is not run: hard stop 1 fires ("The caps").

Each block of a round is judged on its own. A raised stop waits as before, and the decisions go into the next round's prompt
with its answers.

#### Stop, or decide and continue

"A BLOCKED brief" (step 3) and "Gate again, record, act" (step 3) send every block through this order: the triage, then the
stop list, then decide and continue. The gate (step 2) sends each `## Decided and continued` block of a brief through the same
order: its pick is already built, so "Carry on" adds nothing for it.

**The triage.** "Before raising a block: do the criteria decide it?" runs first, unchanged: a decided block takes its path
there and comes no further. A spec amendment, a `freeze` BLOCKER included, never reaches it or this subsection: it is hard stop 8
("The freeze").

**The stop list.** A block is a stop when going on would touch production, a merge into `main` or real data; involve a
secret; take the wider of two access options; or when it marks no option `(suggested)` (no sensible pick), or reports an action
the permission check refused. When the orchestrator cannot tell, it is a stop. A stop is raised, with its decision, options, order and pick as given, its words made readable (`PROCESS.md`, "Written for the person, then read by a fresh reader") and under its own type, and is waited on; it is hard stop 11.
A block on the stop list is never continued, and where a block meets both paths the stricter is taken.

**Decide and continue**, every other block. In this order, and the escalation is never raised without its comment and follow-up
first:

1. **File the follow-up** in the story's project, in `backlog`, its type chosen as the Plan record's is (`plan-implementation` step
   5.2). Title `Follow-up: <question, shortened>`; description: the task, the round, the options, the pick taken and what
   building another answer would change.
2. **Post `# Decided and continued — <ref> · round <N>`** on the sub-issue as `<alias>/agent`: the block as written, the pick
   taken and why (the stricter option where access is involved), and the follow-up's ref.
3. **Raise the escalation**, tied to that comment, as the role of the block (implementer or reviewer). The block goes with its decision, options, order and pick as given, its words made readable (`PROCESS.md`, "Written for the person, then read by a fresh reader"). Two fields are not the block's:
   `"type": "clarification"` (never `blocker`), and `"meanwhile"`, saying the run carried on with the pick, naming the
   follow-up's ref and that an answer matching the pick closes it.
4. **Name the escalation on the follow-up.** Its title becomes `Follow-up: <ref> eN — <question, shortened>` and
   `Escalation: <ref> eN` is added to its description. The title carries it because `issue list` returns titles and no
   descriptions. The pick's label in the description is written as it was raised, not as the block has it: an answer is
   compared with the raised one.
5. **Carry on** as the decided path does: a `## Question`'s pick goes into the next round's prompt, the step set back as "A BLOCKED
   brief" says on resume. An `Escalates:` block's pick is a live finding for the next round, carrying its *Test*. The *Test* line is not copied into the fields file, it goes to the live finding with the pick, and a PASS with one runs one more round
   within `roundCap` ("Then"). The sub-issue is not set `blocked`, and no wait starts.

#### A BLOCKED brief

An implementer that returns `Status: BLOCKED` has stopped on a decision for the human. After the gate:

1. If it staged work, commit, push and record the iteration as above; if it staged nothing, do not (no iteration):
   record its spend on the sub-issue instead, now, before the escalation at step 3 ("Recording spend").
2. Post the brief as a comment (step 5), so there is a `cN` to point at. With nothing committed write its `Head sha`
   line as `none (BLOCKED, nothing committed)`.
3. Run the triage ("Before raising a block: do the criteria decide it?") on each `## Question` block. One the criteria decide
   raises nothing: run the next round with the decision in the prompt, the step set back as on resume (below), and the sub-issue
   not set `blocked`. Then the stop list ("Stop, or decide and continue"): a stop raises its `## Question` block as the implementer, tied to the brief, with its decision, options, order and pick as given, its words made readable (`PROCESS.md`, "Written for the person, then read by a fresh reader"). Each line goes to its field (*Type*,
   *Question*, *Context*, *Trade-off*, *Advice* and *Meanwhile*), `"suggested": true` goes on the option the block marks, and `"comment"` is the brief's `cN`; then
   `<raise> --server <server> --as <alias>/implementer <ref> <fields file> -- <cli>`. Any other block is continued, with the
   follow-up, comment and escalation steps of that subsection.
   A brief with a second block raises it in the same round: a comment holds one open escalation, so post that block
   as a comment of its own and tie its escalation to that.
4. For a stop, set the sub-issue blocked: `leeway issue update <ref> --as <alias>/agent --status blocked` (the step clears). A decided or continued one leaves the status as it is.
5. **Wait.** On a stop only: a continued block's escalation is reported and not waited on. Report each escalation id and the issue, and start one background wait per open stop of the round, all together ("Wait, then carry on"). Do not delegate to the
   reviewer.

On resume, whether the wait answered or `run` was invoked again, read each stop the brief raised (`escalations[].answer`); a continued block's
escalation is not read here and holds nothing. A stop still
open and no answer ended the work: wait on it, and start no round. All answered, and none ended the work: set the
step back to the stage the thread shows (`--step red-tests` or `--step implementing`), and run the next round with
all the answers pasted into the prompt.

### 3. Delegate to the reviewer

Immediately. Delegate to the **sdlc-reviewer** agent, fresh, as `HARNESS.md` describes (marker on if required),
with the same doc map, the same `design:` and `contract:` lines, the Required reading rows, the **verdict
template** (`templates/VERDICT.md`,
from its `# Review verdict` heading down to the `---` rule above `## Worked example`), the implementer's full brief,
the lane commands and the known-red list, and:

- **The depth and the rungs**: the line `review: <depth>` exactly as the process sets it, and the rungs in
  `blockingRungs` (an unproven claim at one of them is a BLOCKER; at any other it is a finding, never a BLOCKER).
- **The freeze, or its absence**: the frozen list and round-0 commit, or "no red tests ran" (see "The freeze"); when a frozen test
  was changed beyond its skip marker and named, that a frozen test was changed, that the prompt lists the files, and that the reviewer
  judges each against the three conditions; and "this is round 0" when it is.
- **The list**, in round 0 with `review: adversarial`: the line `Checked for gaps: yes` where the brief passed the gate
  on the list, the first time or once sent back, or `Checked for gaps: no, <why>` where something is still missing after
  that, `<why>` being that there is no list, or which part is missing. With it, give the copy's path too, the one you
  gave this round's implementer. A round 0 at another depth, and a code round, send neither the line nor a path.
- **The full run**, in every review, the first, a repeat and round 0: one line from the check in "The builder's log",
  `Full run: checked, <log path>` (with `; not run here: <lane>, <why>` where that holds) or
  `Full run: not checked, <why>`, and nothing else about the full run.
- **The round's commit.** Nothing is staged: the reviewer's definition speaks of the working state, and this prompt
  names the sha. The round's diff is `git -C <task worktree> diff <base>..<sha>`, where `<base>` is the previous iteration's sha or,
  for the first, `git -C <task worktree> merge-base <story branch> <sha>`.
- **The anchor rule.** A finding anchors to **new-side lines of the file as it is at `<sha>`** (lines of the file,
  not diff positions), at most 40 lines (`end - start < 40`), written `it.N · path:start-end`. A finding with no line
  to point at gets `—` and is still posted.
- **The earlier findings still live**, as `cN` with their text: from `leeway issue get <ref> --json`, the entries of
  `comments` (top level) with `kind` `comment`, `by.actor.role` `reviewer` and `fate` `open` or `addressed`. The
  `kind` and `role` filters matter: every top-level comment starts `open`, so the briefs and the verdicts would
  otherwise match (`review get <ref>` shows verdicts as `open` for ever). Do not filter on `anchor`. It decides, for
  each, `Settles` or `Disputes`, and names only these. When a decision comment was left out of the verdict because the server
  refused it, the prompt says to report that decision's outcome in the verdict body, not under *Settles*.
- **How it reaches Leeway**: the implementer's read-only paragraph minus its git and brief sentences, and that it
  never asks the user: a decision for the human goes in the verdict's `Escalates:` block. A gap the criteria decide is a
  finding, with its fix, not an `Escalates:` block. **Decide it yourself:** an `Escalates:` block carries a *Test*: the test that would pin its suggested answer, for the next round to write.

### 4. Gate again, record, act

Gate the reviewer the same way: the verdict arrived as its final message, its test output is verbatim, and the tree
still matches what you saw (`git -C <task worktree> status --short` empty and `git -C <task worktree> rev-parse HEAD` still the recorded sha: the reviewer may
break a test to watch it fail and restores it; you check that it did). Check its *Rules read* against CONFIG's
*Required reading* as for the brief. Check that every `Disputes` entry has a finding citing it.

Then record the **full findings**, in this order, all as the reviewer. "Four MINORs, no majors" is not
sufficient: the verdict exists nowhere else.

1. **Each finding, one comment each**, from its body block in the verdict. Anchored:

   ```sh
   leeway comment add <ref> --as <alias>/reviewer --json --anchor '{"iteration":N,"path":"src/x.ts","start":12,"end":20}' --stdin body <finding.md
   ```

   A finding whose anchor is `—` omits `--anchor`. Each `comment.number` is that finding's `cN`; keep the map `F1 →
   c6`, … **A dispute is a finding too**: a disputed `cN` is terminal, so the verdict that disputes it carries a
   new finding citing it, and the next round answers that one.
2. **The verdict**, a review comment on this round's iteration: the verdict with its finding-body blocks removed and
   each `F<n>` rewritten as its `cN`. This is how a verdict over 20,000 characters shrinks: each finding is its own
   comment and the verdict names them; a verdict that is still over goes in whole across the comment and a reply, the
   flags on the first. `Settles` and `Disputes` name only live findings; `--raises` is the `cN` of the findings just
   posted. Leave out a list that is empty (each is at most 50 entries):

   ```sh
   leeway comment add <ref> --as <alias>/reviewer --json --kind review --iteration N --settles '["c1"]' --disputes '["c2"]' --raises '["c6","c7"]' --stdin body <verdict.md
   ```

   One review cannot settle and dispute the same finding, and a finding raised by one review cannot be raised by
   another (`fate_conflict`, `invalid_review`). The verdict opens `# Review verdict: PASS — <ref> · round <N>` or
   `# Review verdict: FAIL — <ref> · round <N>`.
3. **A dispute or a finding that needs a human** (`Escalates:` is not `none`): run the triage first ("Before raising a block: do the
   criteria decide it?"). A decided block is a live finding for the next round and is not raised. Each one the criteria do not decide goes through
   "Stop, or decide and continue": a stop becomes an escalation on the sub-issue, as the reviewer, and you wait on it ("Wait, then carry on"); any other is continued, its escalation raised without a wait and its pick a live finding for the next round. A stop's escalation:

   ```json
   {"type":"<Type>","question":"<Question>","context":"<Context>","tradeoff":"<Trade-off>","advice":"<Advice>","options":[{"label":"…","argument":"…","suggested":true},{"label":"…","argument":"…"}],"meanwhile":"<Meanwhile>","comment":"cN","reader":"<clear, unclear: <what> or not read: <why>>"}
   ```

   ```sh
   <raise> --server <server> --as <alias>/reviewer <ref> <fields file> -- <cli>
   ```

   Each line of the block goes to its field. The block goes with its decision, options, order and pick as given, its words made readable (`PROCESS.md`, "Written for the person, then read by a fresh reader"): `"suggested": true` is on the option it
   marks, or on none where its Advice says there is no pick. The *Test* line is not copied into the fields file.

   A stop's `"comment": "cN"` ties it to the **finding it concerns** (the `Escalates:` block says which `F<n>`). It is never the
   verdict's `cN`: the server accepts only a top-level `kind=comment` there and answers `unknown_comment` for a
   review. A stop about the round as a whole omits it where it is raised in the block's own words. Where the wording raised differs from the block's, post a comment first, holding the block's wording under `## As first written`, and tie the escalation to it (`PROCESS.md`, "Written for the person, then read by a fresh reader").
   For a stop tied to a finding's comment, where the wording raised differs from the block's, the block's wording goes under `## As first written` in a reply to that comment (`PROCESS.md`, "Written for the person, then read by a fresh reader").
   A verdict with more than one `Escalates:` block raises
   them all in this round; a second block on one finding gets a comment of its own, naming the finding, and its
   escalation is tied to that, since a comment holds one open escalation. A continued block's `"comment"` is the `cN` of its
   `# Decided and continued` comment, never the finding's, which a stop on that finding may hold. Report each escalation id and the issue, wait
   on every stop at once ("Wait, then carry on"), and do not go to
   PASS or FAIL handling until every stop is answered. A continued block's escalation is not waited on and does not hold PASS or FAIL handling. Leave the sub-issue `in_review`, in round 0 too.

#### What a deferred finding becomes

A finding accepted at PASS but left unaddressed is **already recorded**, in full, in the round you just posted.
Filing decides whether a human has to look at it. Sort the verdict's *Proposed follow-ups* (they have no comment of
their own) by `PROCESS.md`, "Where a finding goes":

| The follow-up is | What you do |
|---|---|
| Security, isolation or data exposure, any severity; or a correctness bug reachable in production | **File its own issue now**, no approval: `leeway issue create <KEY> --as <alias>/agent --projectId <project.id> --title "…" --summary "<at most 280 characters>" --status backlog --stdin description <desc.md`, in the task's project |
| Technical debt: the fix is a design decision | **Ask, and file only on a yes**: an escalation on the sub-issue, `"type": "debt"`, its context the finding and what leaving it costs, with options "File it" and "Keep it a nit", each with its argument, raised as `<alias>/agent`, `--meanwhile` saying, standalone, that the loop carries on because nothing in hand waits on it. The run carries on and never waits on the proposal, in a sub-issue run or an issue run: it reads the answer at its next reading point ("Reading the answers behind"), and on "File it" files the issue there, as above, quoting the answer's `label` and `note`; on "Keep it a nit" it stays a nit |
| Anything else | **One line, as a comment on the project's nit collector**, no issue: the collector is the ref in `.sdlc/leeway.md`'s *Nit collectors* table for `project.id`: `leeway comment add <collector> --as <alias>/agent --stdin body <nit.md` |

In a project served by its plan the line is a nit update on the plan, `leeway plan post <KEY> <project.id> --as
<alias>/agent --tag nit --stdin body <nit.md`, and nothing is written to an issue.

**Debt proposals from one verdict are one round**: raised together, with those one answer would settle merged into
one. They come after every `Escalates:` block of the verdict is answered, because that answer can change which findings stay
deferred.

**If you cannot name the consequence of leaving it, it is a nit.** A nit is a comment on the collector, never an
edit to its body.

#### Then

- **PASS** → "Land the task", unless the triage decided a block of this verdict, or one was continued ("Stop, or decide and continue"): then one more round
  for it, as for a FAIL, counted against `roundCap`. You may override a PASS: if a finding is under-rated and you can say why, send it
  back and record the reason as a comment from `<alias>/agent`. The override spends a round. A PASS that carries a
  missing proof at a rung in `blockingRungs` contradicts itself: send it back.
- **FAIL** → first see whether it takes the quick way, a text correction (below). Where it does not, the full way: set
  the step back: `leeway issue update <ref> --as <alias>/agent --step implementing` (it sets `in_progress`; after a
  round-0 FAIL it is `--step red-tests` instead, which sets `in_progress` too). Hand the **full verdict** and the `cN` of each live finding (including the new one a dispute brought) to the implementer, and
  repeat from "Delegate to the implementer". **Nothing is merged on a FAIL.** The next round's commit sits on the
  same task branch, on top of this one.

**Whether a FAIL takes the quick way.** A review that failed only on plain sentences in documents can be settled by
"A text correction", below, with no new implementer.

The quick way is taken only when all of these hold:

1. It is a code round, not round 0.
2. The verdict says `Only the docs: yes`. A verdict with no such line counts as `no`.
3. Each BLOCKER and MAJOR in the verdict is itself marked `docs: plain`, whatever that line says. A finding with no
   mark is never counted as plain.
4. No earlier finding that is still live is a BLOCKER or MAJOR without the mark `docs: plain`. Live is a `fate` of
   `open` or `addressed`, read after this verdict is posted.
5. The verdict has no `Escalates:` block, and no decided or continued block waits for a round.
6. No text check has failed on this task before. A verdict on the task whose *Review depth* reads `text check` and says
   FAIL is one. It can itself say `Only the docs: yes`, and that line opens nothing.
7. Another code round fits in `roundCap`, counted as under "Counting rounds".

When 7 fails, raise the cap's stop as today ("The caps"). You may refuse the quick way for any reason: say which, in
your report. You never change a mark to `docs: plain`: you are only ever stricter. In every other case the full way
runs.

**The caps.** Count with the one-liner under "Counting rounds". A verdict of FAIL with the code rounds at `roundCap`
(or round-0 attempts at `round0Cap`, see Round 0) is a stop: leave the sub-issue as it is and raise an escalation
on it as `<alias>/agent`, `"type": "blocker"`, whose context gives each outstanding finding in a line of its own, what it
says and its `cN`, and whose options are the human's real choices (for example "Re-scope the task", "Allow one more round", "Cancel it"), each with its argument, and wait on
it ("Wait, then carry on"). A decided or continued block's extra round that would pass `roundCap` is not run, whether the block was a PASS verdict's `Escalates:` or a `BLOCKED` brief's `## Question`: the stop is hard stop 1, and its escalation's context names the decided or continued block
 and its `# Decided from the criteria` or `# Decided and continued` comment. A text correction whose full way would pass
`roundCap` is hard stop 1 too. **You may not override the cap.** Overriding a PASS and the cap together is the
pattern the cap exists to prevent.

**Spend rounds on the risk, not on the artifact.** A round that only polishes a fix that was already correct buys
nothing. Notice when you are spending one on it.

#### A text correction

Where "Then" takes the quick way, you correct the documents yourself and never approve your own text: a fresh reviewer
checks it. A correction is a round: it is an iteration, so it counts under "Counting rounds" and spends one of
`roundCap`. A failed review gets one correction.

1. Set the step back as on any FAIL, `--step implementing`, with the round's start stamped in a call before it
   ("Recording spend").
2. **What the failed review listed comes first.** Before the correction, its *Proposed follow-ups* go through "What a
   deferred finding becomes", as with a PASS. A security one is filed at once and is the hard stop it is today. Debt is
   asked and a nit is filed. The text check does not look at code, so nothing would raise them again.
3. **Correct the documents** the findings name, and any other document that repeats the same wrong statement. This is
   a correction of documents only: never code, a comment in the code or a test. The reviewer's definition, "Findings,
   anchors and the round ledger", says which files are documents. Run each corrected statement about what the code does
   first. You may correct a MINOR about a document too, never one about access or data safety. The other MINORs are kept
   as with a PASS.
4. **The gate, before the commit.** Stage with `git -C <task worktree> add <paths>`. `git -C <task worktree> status
   --short` then shows that every staged path is a document and nothing is unstaged or untracked. Anything else is taken
   out, or the full way runs, your own edits taken back out first.
5. Commit and push as a round does ("Gate, commit, push, record", steps 1 to 3, the builder's log being checked in the
   next step), with a subject that starts `Text correction:`.
6. **The full run and the text check, at the same time.** Where `HARNESS.md` says `governed-marker: required`, they go
   one after the other instead: the full run and its records first (step 7), then the text check, because with the marker
   on your own runs and writes count as the reviewer's.
   - **The full run** is yours to make, in the task worktree: the set of lanes of "Delegate to the implementer", its log
     at `<ref>-r<N>-full-run.log` as named there, written with the commands of the implementer's definition
     (`agents/sdlc-implementer.md`), "The full run, and its log", and checked as "The builder's log" says. The lane line
     is written from this log. A result of `not checked` does not hand the tests to the reviewer here: the table below
     says what follows.
   - **The text check:** delegate to a fresh **sdlc-reviewer**, as "Delegate to the reviewer" does.
     Its prompt holds the line `review: text check` in place of the depth, the findings you corrected and those still
     live, each with its `cN`, the sha and the round's diff (`git -C <task worktree> diff <previous iteration's sha>..<sha>`),
     the doc map with its Required reading rows, the verdict template, the anchor rule and the *How it reaches Leeway*
     paragraph, and that the session wrote the text and there is no brief.
     Never give it your own view of why the text is right.
7. **Record, when the full run has ended.** The iteration is yours: `leeway iteration record <ref> <sha> --as
   <alias>/agent --json --tests "<lane line>" [--passed] --addresses '["c6"]' [--minutes <N>] [--testMinutes <N>] --note
   "text correction: <paths>"`, `--addresses` naming the corrected findings and `--passed` only on a `checked` full run.
   With no implementer, `--minutes` runs from the round's start stamp to this record, `--testMinutes` is the full run's,
   and there is no `--tokens`: yours are on the round's orchestration record, whose span runs from that stamp to the
   verdict posted. Then post a comment
   in place of the brief, `leeway comment add <ref> --as <alias>/agent --json --stdin body <correction.md`: it takes the
   brief's place. It opens `# Text correction — <ref> · round <N>` and says that the quick way was taken, per finding its
   `cN`, the old sentence, the new one and how it was settled, the full run's result, and which small remarks are kept.
   Then `--status in_review`.
8. **The text check's verdict** is gated and posted as "Gate again, record, act" says, once the iteration is recorded,
   with its `spend record` calls. What follows it is this table, not "Then"'s FAIL:

| The text check | The full run | So |
|---|---|---|
| PASS | `checked`, no failure outside *Known-red* | as after a PASS: small remarks filed, "Land the task" |
| PASS | `not checked`, for another reason than the last row's | the full run is made again, once, on the same commit; still not checked: the full way |
| FAIL | either | the full way at once: a new implementer, then a full review. This task takes no quick way again |
| PASS | a failure outside *Known-red* | the full way, with the failing test in the implementer's prompt |

A second full run's result goes in a reply to the `# Text correction` comment. The full way here is "Then"'s: the text
check's verdict and the `cN` of each finding still live go to a new implementer, and the reviewer of that round reviews
in full. Count the cap before any full way from here ("The caps"): the correction spent a round, and with no code round
left the cap's stop is raised first. You never land your own text without the check's PASS.

**Cut off on the way.** The commit's subject, `Text correction:`, is how a later session finds the round. With that
commit and no `# Text correction` comment, make the full run again and record from step 7, writing nothing twice. With
the comment and no verdict, go on at the text check.

### Reading the answers behind

A run reads the answers to what it left open at three reading points. Each is a read with one `issue list` of the project, one `issue get` per open follow-up and one per story read for debt proposals: no pagination, no polling and no wait.

- **Every round boundary**: before the next implementer round and before the next task, with the story in hand.
- **The story gate**: before step 1's merge, with the story in hand. It reads and never waits on an open escalation or an open follow-up: the story is merged into the plan branch with escalations and follow-ups still open.
- **The plan's end**: before its status update, with every story of the project.
- **The index is the project's `issue list`**: one `issue list <KEY> <project> --json` per reading, one reply. It returns titles and no descriptions, so a follow-up is found by its title: each issue neither `done` nor `cancelled` whose title starts `Follow-up: <ref> eN` ("Stop, or decide and continue", step 4, gives it that title) is a follow-up, and one `issue get <ref>` each reads that escalation's answer. `escalation list` is not used for the index: its `--open` cannot be false from the CLI (LWY-164), so it cannot list the answered ones.
- **With the small reads**, the issues the open follow-ups name are read together, at most 50 refs a call, in place of one
  `issue get <ref>` each (`PROCESS.md`, "How the plugin reaches Leeway"). A plan's address is not one of the refs: it is read as "The
  project's plan, or its Plan record" above says.

  ```sh
  <cli> --server <server> issue read <refs> --parts escalations --json | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8'));for(const i of d.items)for(const e of i.escalations)if(e.ref===i.ref&&e.answer)console.log(e.ref,'e'+e.number,e.status,JSON.stringify({label:e.answer.label,note:e.answer.note}));console.log(JSON.stringify({rest:d.rest,notFound:d.notFound,unknownParts:d.unknownParts}))"
  ```

  It prints each of their answers with its ref and number, and last the refs it did not read, which are not taken for
  unanswered ("An incomplete read" there).
- **What an answer does to its follow-up.** Read the answer of `eN` in the `escalations[]` of `issue get <ref>`:
  - **Unanswered:** the follow-up is never closed and nothing is written. It stays `backlog`.
  - **A matching answer**, its `label` equal to the pick the follow-up names: post `# Pick stood — <ref> eN` on the follow-up and set it `done`.
  - **A differing answer**, its `label` not the pick's: post `# Answer differs — <ref> eN` on the follow-up, quoting the answer's `label` and `note`. It stays `backlog`, never `done`, to be built when a later run takes that issue.
- **Debt proposals** are read from `issue get <story>`, whose `escalations[]` carries its sub-issues' too, so one `issue get` on a story reads every `debt` escalation of its tasks. The story in hand is read at a round boundary and at the story gate; every story of the project is read at the plan's end. A debt proposal never stops the run and is never waited on: the run carries on and reads its answer here. On "File it", file the debt issue as "What a deferred finding becomes" says, its title ending `(<ref> eN)` and its description carrying `Escalation: <ref> eN`, quoting the answer's `label` and `note`. On "Keep it a nit" it stays a nit and nothing is filed. An unanswered proposal is left as it is and read again at the next reading point.
- **Each action checks its marker first.** Before it writes, a reading skips a follow-up that is already `done` or already carries `# Answer differs — <ref> eN`, and files no debt issue whose title in the same `issue list` already ends `(<ref> eN)`. It posts unless the latest comment is already one naming the same `<ref> eN`. A second reading writes nothing: no second comment, nothing closed twice and no second debt issue.
- **The plan's end** lists what is left open, for the person who decides the merge into `main`: every follow-up whose escalation is unanswered and every one whose answer differs and is not `done`, as "The plan's end" says.

### Land the task

On a PASS of a code round.

1. **Check the freeze closed**: no `red-test-` skip marker remains in the frozen files.
2. **Squash-merge task → story**, in the story worktree, as one commit that follows the repo's commit convention
   (the round commits on the task branch are squashed away):

   ```sh
   git -C <story worktree> merge --squash <task branch>
   git -C <story worktree> commit -F <message file>
   ```

3. **Set the task done**, and read it back: `leeway issue update <ref> --as <alias>/agent --status done`, then
   `issue get <ref>` shows `done`.
4. **Remove the task worktree** and delete the local task branch: `git -C <primary> worktree remove <task worktree>`, then
   `git -C <primary> branch -d <task branch>`, which accepts a squashed branch because its pushed upstream holds it.
5. **A debt proposal is not waited on here.** Its escalation was raised in "What a deferred finding becomes" and the run
   carries on: "Reading the answers behind" reads its answer at the next reading point and files the issue on a "File it".
6. **Friction, only when `run` was invoked on the sub-issue itself** (an issue run harvests the whole story once,
   at the end). Collect every *Friction* line from this task's briefs and verdicts, round 0 included; drop `none`; dedupe
   against each other and against the open issues of the friction project (`friction-project:` in
   `.sdlc/leeway.md`; `leeway issue list <KEY> <friction project> --json` is one page, and the dedupe reads its
   open issues only, not the `done` or `cancelled` ones). Propose what is left as **one escalation** on the
   sub-issue, as `<alias>/agent`, `"type": "nit"` (options "File them" and "File none", the lines in the question's context
   comment and in `"context"`, as many as fit), `"meanwhile"` saying nothing waits. Only on a yes, file each accepted line as its own issue, the line
   with its task and round as the description: `leeway issue create <KEY> --as <alias>/agent --projectId <friction
   project> --type chore --title "…" --summary "<at most 280 characters>" --status backlog --stdin description
   <desc.md`. `n/a` there: the proposal is still made, nothing is filed.
   **Legacy binding**, `friction-collector:` (a ref, or `n/a`) and no `friction-project:` (installed before
   0.3.0): dedupe against the comments on that issue and file each accepted line as a comment on it, as before;
   with `n/a` the proposal is still made and nothing is filed. Say once, in the escalation's context comment, that
   sync-repo migrates the line to a friction project.
7. **Was it the story's last task?** Every sub-issue of the story `done` or `cancelled` → "The story gate".
   Otherwise the story stays at `build`; nothing is written. The nit collector is an issue of the project, not a
   task: it never counts.

### The story gate

When the story's last task has landed, in the **story worktree**. The order is fixed: the story branch is merged into
its base (step 5) before the story's next step is written, so a `manual` next step never skips the merge.

**Before step 1, read the answers behind** ("Reading the answers behind"). The gate never waits on an open escalation or an open follow-up: the story is merged with them still open.

1. **Merge the story's base into the story branch** (fetched fresh: `git -C <story worktree> fetch origin <base>`, then
   `git -C <story worktree> merge --no-edit origin/<base>`), and resolve conflicts **yourself**. A conflict
   in a file a human wrote that is not mechanical (a lockfile the package manager regenerates is) is a stop: abort the
   merge (`git -C <story worktree> merge --abort`) so the worktree is at the commit before it, escalate and wait ("Wait, then carry on"). Migrations or other
   ordered generated files are not merged textually: use the recipe the recipes doc in the doc map names, or escalate
   and wait if it names none.
2. Run the **gate command** from `.sdlc/CONFIG.md` (`cd <story worktree> && <gate command>`), plus any lane the story's changes touched that the gate does not
   cover.
3. Only if the tasks interact in a way no single task's tests cover (a shared migration, a changed contract) delegate
   one reviewer pass over the combined diff. Skip it when they are independent; this is a gate against integration
   risk, not a re-review.
4. **Durable evidence.** At or above the rung the repo's evidence doc names for committed proof (and, where it names
   none, the lowest rung in `blockingRungs`), commit the record under the evidence directory in `.sdlc/CONFIG.md`.
   The round records keep the working copy; the repo keeps the one that survives.
5. **Push the story branch and merge it, then close the story by the process.** Merge the story branch into its
   base before any next step is written, so a `manual` stop cannot skip the merge. When the base is a plan or story
   branch, push the base as the orchestrator:

   ```sh
   git -C <story worktree> push -u origin <story branch>
   git -C <primary> fetch origin <base>
   git -C <primary> worktree add --detach <primary>/.worktrees/merge-<story> origin/<base>
   git -C <primary>/.worktrees/merge-<story> merge-base --is-ancestor HEAD <story branch>
   git -C <primary>/.worktrees/merge-<story> merge --no-ff -F <message file> <story branch>
   git -C <primary>/.worktrees/merge-<story> push origin HEAD:<base>
   git -C <primary> worktree remove <primary>/.worktrees/merge-<story>
   git -C <primary> worktree remove <story worktree>
   ```

   The worktree is detached because the base may already be checked out, in the primary checkout where a person works or
   in another worktree, and `worktree add` refuses a branch that is ("is already used by worktree"). A detached one never
   meets that, and it leaves that checkout as it was: its local `<base>` stays behind `origin/<base>` until its owner pulls,
   and nothing here reads the local one.

   **The base may have moved since step 1, and what step 2 gated is the story with the base as it was then.** A non-zero
   exit from `merge-base --is-ancestor` means the base moved: remove this worktree and go back to step 1, before any merge,
   even one that would be clean, so nothing reaches the base ungated. The check reads the merge worktree's detached `HEAD`,
   which only this worktree changes, because worktrees share `origin/<base>` and a parallel session's fetch moves it. With
   that exit 0 the story already holds `HEAD`, so the merge cannot conflict. If the merge fails all the same, a hook refused it:
   `git -C <primary> worktree remove --force <primary>/.worktrees/merge-<story>`, stop and say what git printed.

   **If the merge push of `HEAD:<base>` fails,** whatever git printed, run `git -C <primary> fetch origin <base>` and
   `git -C <primary> merge-base --is-ancestor origin/<base> <story branch>`. Non-zero: the base moved, so remove this
   worktree and go back to step 1. Exit 0: it did not, so remove this worktree, stop and say what git printed.

   **If the push of the story branch fails,** stop and say what git printed: nothing has merged, and step 1 merges only the
   base, so going back to it would not help.

   If `worktree add` finds the path left by a stopped run, `git -C <primary> worktree remove --force
   <primary>/.worktrees/merge-<story>` and add it again.

   The integration branch is reached only as the repo's convention says (the pre-push guard in "Unattended prerequisites"
   enforces it): only the first and last of those lines run, and in between comes that convention, such as
   `gh pr create --base <integration branch> --head <story branch> --title "<story title>" --body-file <body.md>`.

   Then read the type's steps: the step after `build`.
   - **A next step** → `leeway issue update <story> --as <alias>/agent --step <next>`. If its kind is `manual`
     ("verify on dev"), say what it is waiting for and **stop**: the plugin never does a manual step and moves
     the story past it only when the person asks (`PROCESS.md`, "The cast").
   - **No next step** → `leeway issue update <story> --as <alias>/agent --status done`.

   Read the story back (`issue get <story>`) and check the step or status reads as written. Nothing else moves it.
6. **Afterwards: the plan's last story.** If the story went `done` and was the
   project's last open story (`leeway issue list <KEY> <project.id> --json`: everything else `done` or `cancelled`,
   the collector aside), the plan is **not done**: a plan is done once it has merged into `main` (the integration
   branch in `.sdlc/CONFIG.md`), and that waits for the person's word. Go on with "The plan's end", in the same
   session.

**A red gate is not a task FAIL.** The tasks passed; the assembled state did not. Open work for what broke and run
it through the loop. **A story with open findings is not a story with no findings:** check the deferred ones exist
where you filed them, and say in the status update which are still open.

### The plan's end

Reached from the story gate's step 6, and from a project run that finds nothing left while the Plan record is not
`done` ("Run a project", step 2, "Nothing left"). That second way in is how a plan's end is picked up again when a
wait below ended without an answer, the session ended before it, or the last story reached `done` outside the gate
(a person moved it past a `manual` step): `run` refuses a `done` story and the Plan record, so re-invoking `run` **on
the project** is the way back. Each step reads before it writes, so running it again writes only what is missing.

**In a project served by its plan** there is no issue to set, so step 1 of the first list is left out and no status
is written. The status update is a status update on the plan whose body opens `# Plan status: in review`, posted
unless the plan's latest status update already opens so and names the same pull requests and follow-ups. The ask for
the pull request is read first in `plan.questions`, and asked with the plan form of the raise, covering no story,
then waited on with the plan form of the wait. With no plan branch and every story merged, the final status update
opens `# Plan status: merged into main`. Where this section or "Run a project" reads a status off the collector, read
the opening of the plan's latest status update of these two instead, and none of them as not started.

**Before the status update**, read the answers behind ("Reading the answers behind"), every story of the project. By you, as `<alias>/agent`:

- **With a plan branch**, in each repository the plan changes (its stories' `issue.repository.fullName`):
  1. **Set the collector `--status in_review`, never `done`**, unless it reads `in_review` already. It is an issue of
     the project, so it counts in the project's progress: in `backlog` it holds the project short, and `done` would
     read the plan as finished while its pull request is open. It goes first, so a wait below that ends without an
     answer leaves the Plan record reading `in_review`.
  2. **Open the draft pull request to `main`**, unless one from the plan branch is open or merged, and link it on the
     project when you open it (one not yet in `project.links` is linked the same way; a merged one goes on to "When
     the plan merges into `main`", step 2). Open it with
     `gh pr create --draft --base <integration branch> --head <plan branch> --title "<project name>" --body-file <body.md>`
     where `gh` is installed, with a body naming the project and its stories; without `--title` and a body, `gh`
     exits 1 in a shell with no terminal. Where `gh` is not installed, or `gh pr create` fails, the person opens it.
     Read the collector's escalations first (`leeway issue get <collector> --json`, `escalations[]`): wait on an open
     one that asks for it, and take the number from an answered one's note. Only with neither, raise an escalation on
     the nit collector (`"type": "clarification"`) asking them to open it as a draft (naming the `gh` error, if any) and to answer with its number
     in the note, and wait ("Wait, then carry on"). A wait that ends without an answer stops the turn, and re-invoking
     `run` on the project resumes here.

     ```sh
     leeway project link <KEY> <project> --as <alias>/agent --branch <plan branch> --repository <owner/repo> --number <PR>
     leeway project get <KEY> <project> --json   # project.links: the branch, and pr.number with pr.state open
     ```

     `github_unavailable` means try again; any other refusal (`pr_not_found`, `github_access_lost`,
     `github_not_configured`) leaves the pull request unlinked: name it in the ending.
  3. **Post the plan's status update** as a comment on the nit collector (`comment add <collector> --stdin body`),
     naming each pull request that waits for the person's test and each follow-up whose escalation is unanswered or whose answer differs (the last paragraph of this section), unless the collector's latest comment is already one
     naming the same pull requests and follow-ups.
  4. **End by saying** that the project reads "in review" and naming each pull request (its number and URL) that
     waits on the person's test, where it is linked and open (a pull request that had already merged ends as "When
     the plan merges into `main`" does). Otherwise name the pull request that is not linked (a refused link), or
     say none is open yet, and say the project reads "in review" only once one is linked and open. Where they test it is theirs to
     choose: locally, on a dev server, anywhere.
     Nothing merges it into `main` until they say so ("When the plan merges into `main`"). The ending lists the follow-ups too: each whose escalation is unanswered and each whose answer differs.
- **With no plan branch** (*Plan branch* `none`), each story was merged into the integration branch at step 5 as the
  repo's convention says, which may be a pull request that waits for the person. So **read back that every `done`
  story of the project is in `main`** before anything closes (a cancelled one has nothing to merge): its pull
  request reads `MERGED` (`gh pr view <story branch> --json number,state,url`), or, with no pull request or no `gh`,
  its branch head is in the fetched integration branch (`git -C <story worktree> merge-base --is-ancestor <story head> origin/<integration
  branch>` exits 0).
  - **Every story reads merged:** post the plan's final status update on the nit collector and set the collector
    `--status done`. End by saying that the plan has merged into `main` and the Plan record reads `done`.
  - **Any story does not:** set the collector `--status in_review` unless it reads `in_review` already, post the
    status update naming each story's pull request (or branch) not yet in `main` unless the collector's latest
    comment is already one naming the same stories and follow-ups, and end by saying that the Plan record reads `in_review` and naming
    each of them (number and URL, or branch) as waiting on the person. "When the plan merges into `main`" goes on
    from there.

**Both ways, the status update and the ending list the follow-ups left open**: every follow-up whose escalation is unanswered and every one whose answer differs and is not `done`, each with its ref and `eN`, for the person who decides the merge into `main`.

### The verification gate

There is a known failure where a subagent emits text that *looks* like a tool call without invoking anything,
producing a confident brief about work that never happened. Both agent definitions require a proof-of-life call whose
verbatim output opens their response. **You verify independently.**

| | Symptom | Response |
|---|---|---|
| **Hallucination** | the staged set is empty or contradicts the reported work | re-spawn with an explicit prefix: *"You hallucinated tool calls in your previous run. Use real tool invocations only."* A second failure: do the work inline and **say in your final message that the workflow degraded**. Never silently do it yourself |
| **Truncated handoff** | the staged diff is real and matches, but the final message is cut short | the tools *did* run. Do not re-spawn or discard the work: ask for the missing sections, or reconstruct them from the staged diff and say in the posted brief that you did |

**Nothing reaches Leeway before the gate passes**: a hallucinated round is permanent, wrongly attributed and
indistinguishable from a real one. The final message *is* the brief; it is never handed over through a file.

**A design or a contract read in part.** A reviewer that could not read one to its end gives no verdict, and an
implementer returns `BLOCKED`. Handle either as a truncated handoff: ask that agent to read the rest, finish its work
and send what is missing. The `BLOCKED` is no question for the human. Write no verdict or brief for the agent. Where it
still cannot read the text to its end, record what that agent cost, as "Recording spend" says, leave the status as it
is, stop and say so.

### The writes of one round, in order

`X` is the iteration number. Every status in this table is set by an explicit `--step` or `--status`; no other row
moves an issue. A text correction has no implementer and no brief: its writes are in "A text correction".

| # | Step | Write |
|---|---|---|
| 1 | start (once) | `issue update <story> --step build`; `issue update <ref> --step red-tests` or `--step implementing` (branch written back first) |
| 2 | implementer | none |
| 3 | gate, commit, stalled check, push | none (a stalled round: an escalation by `<raise>`, wait) |
| 4 | iteration | `iteration record <ref> <sha> --as <alias>/implementer --tests "…" [--passed] [--addresses '[…]'] [--tokens N] [--minutes N] [--testMinutes N] --note "…"` |
| 5 | brief | `comment add <ref> --as <alias>/implementer --stdin body` |
| 6 | hand over | `issue update <ref> --status in_review`, in round 0 too |
| 7 | reviewer | none |
| 8 | findings | `comment add <ref> --as <alias>/reviewer [--anchor '{…}'] --stdin body`, one each |
| 9 | verdict | `comment add <ref> --as <alias>/reviewer --kind review --iteration X --settles … --disputes … --raises … --stdin body`, then `spend record <ref> <minutes> --as <alias>/reviewer [--tokens N] --note "review of it.X"` and `spend record <ref> 0 --as <alias>/agent [--tokens N] --note "orchestrating it.X"` |
| 10 | a human is needed | `<raise> --server <server> --as <alias>/reviewer <ref> <fields file> -- <cli>`, the block's fields in the file and `"comment"` the finding's `cN` (never the verdict's), then wait |
| 11 | nits, follow-ups | comment on the nit collector; `issue create` for a security follow-up; an escalation for a debt proposal |
| 12 | outcome | round-0 PASS: `issue update <ref> --step implementing`. Code-round PASS: merge, `issue update <ref> --status done`. FAIL: `issue update <ref> --step implementing` (round-0 FAIL: `--step red-tests`) |

## Run an issue

`run` on an issue runs every task of that story. **It runs "Run a sub-issue" once per sub-issue** and adds only what a
whole story needs on top: the preconditions, the order, the stop conditions, the budget and the status comment. **It
does not restate "Run a sub-issue".** Where a step below names a section of it, that section is the procedure, word
for word, and nothing here relaxes it.

You are the orchestrator for the whole story. **One issue run, one story.** It ends in one of two places:

- **the end**: every task has landed, the story gate has run and the story has moved to the step after `build`, or
  to done;
- **a stop**: a hard stop condition fired, one `# Run status` comment on the story names each of the stop's escalations, and a
  wait on one ended without an answer, or an answer ended the work ("Wait, then carry on"); nothing more happens
  until a human acts. A stop whose every answer arrives while the run waits is not an ending: the run carries on.

There is no third ending. A run that drifts off without either has left the next human to work out what happened
from the branches.

| The sub-issue run owns | The issue run owns |
|---|---|
| the worktrees, the rung, round 0 and the freeze, every round, the verification gate, the round records, landing a task, the story gate | the preconditions, the story's build step, the task order, the stop conditions, the budget, the status comment, the friction harvest |

### Preconditions: all of them, or do not start

A refusal here writes nothing: say in the session which precondition failed and stop.

1. **The type is unattended.** `leeway issue get <story> --json` gives `issue.type`; `leeway process get <KEY> --json` gives that type's `build` step. **No `build` step, or `params.unattended` not true → say so and stop.**
   Such a story is run one sub-issue at a time, `run` on each, where a person is in the session. The process is what
   decides this, not a flag you pass.
2. **The plan gate is passed**, when the type has one: its first step of kind `gate` after its `plan` step, found
   in `process get` by kind and position, never by id (a `gate` before `plan` is the shaped step, not this one).
   It is passed when all of these hold, and each one that fails is a stop: say which and stop.
   - **The story has tasks** (`subIssues`).
   - **The gate is recorded**: a coverage report comment on the story by `<div>/reviewer` (`<div>` is the divergence
     reviewer's alias), opening `# Plan coverage:`. A gate that only existed in a conversation did not happen: with
     no report, the story was not gated.
   - **It has left the plan gate for `ready` or later**: `issue.status` is `ready`, `in_progress` or `in_review`,
     and `issue.step` is not the plan gate or a step before it. The move to `ready` is `plan-implementation`'s on a PASS, or a person's. **A story
     still at the plan gate waits on the gate.** One at a step before it is not planned.
   - **The latest report's QUESTIONs are answered and applied**: every escalation on a comment opening
     `# QUESTION … of c<report>`, where `c<report>` is that report's first comment, has an answer
     (`escalations[].answer`), and the report has a reply opening `# QUESTIONs applied`. The reply counts only when it
     is newer than the newest of those comments: a line reopened after it is a QUESTION open again. A comment opening
     `# QUESTION` with no escalation on it is a QUESTION open. A comment opening `# QUESTION <n> of c<other>` that names
     another report of the story (an earlier coverage report, or a design review), where `<n>` is a line of the story's
     comment opening `# Decided at the gate, of c<other>`, is a reopened line of that report, whenever it was posted,
     and is held to the same two conditions against it. Any other `# QUESTION` comment of another report belongs to a
     review the latest report replaced, and holds nothing. Each QUESTION is answered by a person, or decided by the
     planner with the reviewer's pick and listed in a comment opening `# Decided at the gate, of c<report>`, before any
     task starts. One open waits on that answer; answered and not applied waits on `plan-implementation`, which
     applies them. A report with no QUESTION needs no reply.

   A type without a plan gate needs only that the story has tasks (`subIssues`) and is planned, and that no line
   reopened on it is open or not applied ("Run a sub-issue", step 0, item 3, says how that is read).

   With no plan gate, where its type asks for a design (`params.designDoc: true` on the `plan` step), two more hold.
   A story with a `# No written plan` comment and no design needs such a coverage report. A story that has such a
   report, with a design or without, needs the latest one not reading RETURN for the story, with its QUESTIONs answered
   and applied as above.
3. **The story is not blocked** (`issue.blockedBy`). A blocker is cleared when its `status` is `done` or `cancelled`; a blocker that is a story is also cleared at a step after its `build` step (never at `planned`, `ready` or `build` itself), and a blocker that is a sub-issue is cleared only when `done` or `cancelled`, never at a step short of that, `in_review` included.
4. **Leeway answers.** Read the story and its children; a failed call, or an empty result where something must
   exist, is stop 10 below, not an empty story.
5. **A previous run is answered.** If the story carries a comment opening `# Run status`, read the latest. Every escalation it
   names must be answered, or the change it asked for recorded. One open and that change not recorded → the condition still holds; say so
   and do not start.
6. **The unattended prerequisites are in place** (below), or a human is watching and says so. A run that will stop at
   a permission prompt is attended whether anyone planned it that way or not.

### Story start

1. **Set the story to its build step**, after reading its state: `leeway issue update <story> --as <alias>/agent --step
   build`. Write nothing if `issue.step.id` is already `build`; a continuation run finds it there, and a second write
   is a second mover in the history.

   **When the story's base is a plan branch, bring it current before the baseline:** merge the integration branch into it through the detached merge worktree of "The story gate", step 5, and push the base. Run the commands and failure paths of "The story gate", step 5, with the integration branch as what is merged and the plan branch as the base: fetch both fresh, the `merge-base --is-ancestor` check, the push of `HEAD:<base>`. A continuation run whose base already holds the integration branch's head (`git -C <primary> merge-base --is-ancestor origin/<integration branch> origin/<base>` exits 0) writes nothing: no worktree, no merge, no push. A conflict in a file a person wrote that is not mechanical is never resolved by hand here: abort the merge (`git -C <primary>/.worktrees/merge-<story> merge --abort`), remove the worktree, and stop (hard stop 7). One merge per story start, made before the baseline: a story worktree cut in step 2 is cut from the base as it then stands, and one reused from an earlier run is left as it is, because "The story gate", step 1, brings the base into the story branch. **Three things differ from step 5's text, which tests the other direction.** The ancestor check here asks whether the merge worktree's detached `HEAD` equals `origin/<base>` as just fetched (`git -C <primary>/.worktrees/merge-<story> rev-parse HEAD` against `git -C <primary> rev-parse origin/<base>`); when it does not, the base moved: remove the worktree and begin this paragraph again, which is what "go back to step 1" means here. If the push of the base fails, fetch `<base>` again: when `origin/<base>` is not an ancestor of the merge worktree's `HEAD` (`git -C <primary>/.worktrees/merge-<story> merge-base --is-ancestor origin/<base> HEAD`), the base moved, so remove the worktree and begin this paragraph again; otherwise remove the worktree, stop and say what git printed. The merge's message file carries its own subject, `Merge <integration branch> into <base>`.

2. **Create or reuse the story worktree** per "0. Locate, read the process, set up": cut from the branch
   the story's `issue.base` names the first time, reused as it stands on a continuation run. Run the per-worktree
   setup command in a new one.
3. **Take the baseline.** Run the gate command and every lane in `.sdlc/CONFIG.md` in the story worktree, and note
   which are green. A lane red here that is not in *Known-red* is stop 6 before the first task: building on a red
   branch hides whatever the tasks break.
4. **Start the budget** from the process: `params.budget` on the story's build step (precondition 1), never from
   `.sdlc/CONFIG.md`. It has up to three dimensions, each checked on its own: `tokens`, `rounds` and `hours`, the
   wall-clock in whole hours, checked against `totals.minutes`. A dimension it leaves out is not limited, and a build step with no `budget` has no notice and no stop; say so in the session when the run starts. A *Per-story
   budget* row still in `.sdlc/CONFIG.md` is not read: say that `sync-repo` moves it into the process. Read the
   budget again with the totals at each round boundary, so one a person changed while the run waited is the one checked. At a round boundary where a dimension has reached its budget, that is a notice, not a stop: post `# Budget reached — <story> · <dimension>` as a comment on the story, `<dimension>` being `tokens`, `rounds` or `hours`, and carry on. Post it unless the story already has a comment that opens `# Budget reached — <story> · <dimension>` for that dimension, read from `leeway issue get <story> --json` before posting: at most three notices a story, one per dimension. The run stops only at twice the budget in any dimension (stop 9). The notice and the stop read the same `totals` the same way: `tokensIncomplete` included. It is per story, across runs, and every dimension is summed by Leeway: `totals` in
   `leeway issue get <story> --json`, over the story's own records and its sub-issues' ("Recording spend").
   **Rounds** are `totals.rounds`, round-0 attempts included; **tokens** are `totals.tokens`, and **wall-clock** is
   `totals.minutes`. A continuation run reads them there, never from the `Spend` line of a `# Run status` comment.
   Time spent in a wait ("Wait, then carry on") does not count toward wall-clock.

### The task order

Read the story's children (`subIssues`, then `issue get` on each) and order them:

1. **Skip every task `done` or `cancelled`.** That is how a continuation run picks up where the last stopped.
2. **Never run the nit collector.** It is an issue of the project, a container for comments, not work.
3. **Order by the blocking relation** (`blockedBy`): every blocker before what it blocks.
4. **Break ties by plan order**: the order of the breakdown in the story's design, else the sub-issues' `position`.
   A run never writes a plan: planning does.
5. **Refuse a task whose blockers are not cleared**, including a blocker outside this story. A blocker is cleared when its `status` is `done` or `cancelled`; a blocker that is a story is also cleared at a step after its `build` step (never at `planned`, `ready` or `build` itself), and a blocker that is a sub-issue is cleared only when `done` or `cancelled`, never at a step short of that, `in_review` included. Skip it and take the next
   runnable one. If tasks remain and none is runnable, stop: the remaining work is blocked, and that is the human's
   to unblock. Post a `# Run status` comment and raise one escalation on the story naming the blockers ("On a stop"). A cycle
   in the relation is a planning bug: stop the same way.

With the small reads (`PROCESS.md`, "How the plugin reaches Leeway"), the children are read in place of one `issue get` each, a few refs at a time so
that each answer is shown whole: `<cli> --server <server> issue read <refs> --parts fields,description,escalations --json`.

**Re-read the children before each task.** A human may have closed, added or re-linked one while the last task ran,
and Leeway, not this session's memory, says what is left. **One task at a time:** a sub-issue run allows two concurrent
tasks that share no file; that trade is a person's to take when they run sub-issues themselves, never an issue run's.

### Each task: the sub-issue run, end to end

For the next task, run "Run a sub-issue" from "0. Locate, read the process, set up" through "Land the task": the task
worktree, round 0 where the rung calls for it, every round, the verification gate, the records, landing. Then check
the stop conditions, read the answers behind ("Reading the answers behind"), then take the next task. **Skip the per-task friction step of "Land the task"**: the issue run
harvests the whole story once, at the end.

**Fresh subagents per task.** Never carry an implementer or reviewer from one task into the next, and keep nothing
of theirs but the round records: once a task lands, the next task's prompts are built from Leeway, the records and
the code, not from what this session remembers a subagent saying.

What you keep, for the status comment and nothing else, is a **ledger**: per task its ref, its round count, its
round-0 attempts, its gate failures and where it landed (the story-branch commit sha); plus the baseline and the
spend. Every line can be rebuilt from Leeway, which is what makes it safe to lose.

**After each task lands**, in the story worktree, run the gate command and every baseline-green lane whose *Owns which
changes* row the task's diff touched. The lanes ran on the task branch; the squash on the story branch
is normally the same tree, and this run is what makes "normally" a fact.

Where the sub-issue run asks a person for something (a spec amendment, a cap), there is no one in the
session. That is what the stop conditions are.

### Hard stop conditions

**Only a human overrides these. The agent never does**, not with a reason, not once. A human overrides one by
answering the escalation; the run waiting on it reads it there ("Wait, then carry on"), or a later run does
(precondition 5). Each stop ends in **one escalation**, or in one per independent question where the sub-issue run raised a round of
them (a brief's second `## Question`, a verdict's second `Escalates:` block): where
the sub-issue run already raises it or them, those are the stop's, and the issue run adds none (one more would be a
further question for one stop); otherwise the issue run raises it on the story.

| # | Condition | Detected | The stop's escalation |
|---|---|---|---|
| 1 | **The round cap is hit** on any task: the verdict is FAIL, or a PASS with a decided or continued block, or a `BLOCKED` brief whose `## Question` is decided or continued, that needs one more round, and the code rounds (iterations on the sub-issue minus the round-0 attempts) are at `roundCap` | "The caps" | the sub-issue run's, on the sub-issue |
| 2 | **The round-0 cap is hit**: the attempts are at `round0Cap` and the last is a FAIL | "Round 0" | the sub-issue run's, on the sub-issue |
| 3 | **A verdict carries a `security` follow-up** | "What a deferred finding becomes" | the issue run's, on the story |
| 4 (removed: a debt proposal no longer stops the run, LWY-266) | removed: a debt proposal is raised and read later ("Reading the answers behind"), never waited on | none | none |
| 5 | **A second verification-gate hallucination on the same task** | "The verification gate" | the issue run's, on the story |
| 6 | **A lane green at baseline is red on the story branch**, after a task lands or at the story gate | after each task | the issue run's, on the story |
| 7 | **A merge conflict with the base that is not mechanical**: any conflict in a file a person wrote | "The story gate", "Story start" | the issue run's, on the story |
| 8 | **A frozen test needs a spec amendment**; the owner is the product owner for an `AC-n`, the developer for a `TC-n` | "The freeze" | the sub-issue run's, on the sub-issue |
| 9 | **The per-story budget is reached twice over**: tokens, rounds or wall-clock reaches twice its budget, whichever first | at every round boundary | the issue run's, on the story |
| 10 | **Leeway is unreachable**: a call fails, or an empty result where something must exist (an expired sign-in is the usual cause) | any call | none can be raised: see the note |
| 11 | **A block on the stop list**: a `## Question` or `Escalates:` block that is a stop | "Stop, or decide and continue" | the sub-issue run's, on the sub-issue |

**And every place the sub-issue run itself says stop or wait**: a stalled round, a pointer to technical criteria with no such comment, a migration recipe the doc map does not
name. They are stops here too, and each already raises its own escalation. A block on the stop list is a stop too (row 11); one the criteria decide
raises nothing and one off the stop list is continued, and the round carries on. Its wait is step 7 of "On a stop", after
the status comment, not a second one before it.

Notes on the ones that need them:

- **3: finish landing the task first.** A follow-up is by definition not this task's diff, and the task lands on
  the story branch, which reaches nobody until the story gate. So a PASS is landed through "Land the task",
  and then the run stops. A `security` follow-up is filed first, as "What a deferred finding becomes" says, with no delay; the stop is so a
  person decides whether the story should go on being built on top of it (options "Continue the story" and "Hold the
  story"). A `debt` follow-up is raised as a proposal the run does not stop for: on a yes the run files the issue as "What a deferred
  finding becomes" says when it reads the answer ("Reading the answers behind"), and on a no the finding stays a nit.
- **5 replaces the sub-issue run's fallback.** A sub-issue run does a twice-hallucinated round inline and tells the user the
  workflow degraded. Unattended there is nobody to tell while it matters, and a degraded round nobody noticed is
  indistinguishable afterwards from a normal one. Stop instead.
- **6: a red gate is still not a task FAIL**, and it is not this run's to diagnose either: the story branch now
  differs from what every reviewer saw.
- **7: mechanical means regenerated, never hand-merged.** A lockfile the package manager rebuilds. A conflict in
  anything a person wrote stops the run: abort the merge, so the story worktree is left at the commit before it, and
  put the conflicting paths in the status comment.
- **9: check at round boundaries, never mid-subagent.** Killing a subagent loses a round that may have been real.
  Read the story's `totals` at each boundary ("Start the budget"). Tokens are new tokens, counted from the transcripts
  where the harness can ("Recording spend"). Stop when a dimension reaches twice its budget: `totals.tokens` twice `tokens`, `totals.rounds` twice `rounds`, `totals.minutes` twice `hours` × 60; while `tokensIncomplete` is true and that floor is under twice the budget, carry on, and every readout of it (the status comment, the report to the user) says `at least <totals.tokens>, incomplete`. A dimension that has only reached its budget is the notice of "Start the budget", not this stop. Rounds include round-0 attempts.
- **10: no comment and no escalation can be written.** Put the status comment, word for word, in the session output,
  and post it once Leeway answers again, with the stop's escalation. Never retry in a loop.

### On a stop

Do these, in this order, and nothing else:

1. **Leave the write in flight complete and the next one unstarted.** A round with a brief has its verdict recorded;
   a task being landed is landed or, if landing is what failed, stays as it is. Never start the next task, the next
   round or the story gate.
2. **Leave every worktree and branch intact.** The story worktree, the task worktree and the task branch. The human
   resumes from them; a cleaned-up stop is a stop with its evidence removed.
3. **Move no story or task status.** The stop is recorded by the comment and the escalation, not by a `--step` or
   `--status`. (A BLOCKED brief or the sub-issue run's own stops have set what the sub-issue run sets; that is its own.)
4. **Post one `# Run status` comment on the story**, one per stop, however many conditions fired; each goes in it.
   Write the body to a file ("Where `run`'s own files go"):
   `leeway comment add <story> --as <alias>/agent --json --stdin body <status.md`.

   ```markdown
   # Run status — <story ref> · stopped: <condition, by its name in "Hard stop conditions">

   - **Landed:** <task ref> <title>, commit <sha>; one per line, or "nothing yet".
   - **Stopped on:** <task ref> <title>: what fired and why, in one or two sentences, and the `cN` or each escalation id that shows it.
   - **Not started:** <task refs, in the order they would have run>.
   - **Next human action:** <one action, imperative, saying where each answer goes>. Then invoke <`run`, as `HARNESS.md`'s **commands** spells it> on <story ref> again.
   - **Left in place:** <story worktree path>, <task worktree path>, <branch names>.
   - **Spend:** <rounds> of <budget> rounds · <tokens> of <budget> tokens · <elapsed> of <budget> wall-clock.
   - **Friction so far:** <one line each, with task and round, harvested per "The friction harvest">; or "none".
   ```

   The *Spend* line is a readout of the story's `totals`: `<tokens>` reads `at least <totals.tokens>, incomplete`
   when `tokensIncomplete` is true, and `<elapsed>` likewise when `minutesIncomplete` is. Each `<budget>` is that
   dimension of the build step's `budget`, the wall-clock in hours (`4 h`); a dimension it leaves out drops its
   `of <budget>` (`7 rounds`).

5. **Raise the stop's escalation** (the last column of "Hard stop conditions"). One the issue run raises is on the story, as
   `<alias>/agent`, `"type": "blocker"`, tied to the status comment (`"comment"`, its `comment.number` as `cN`), its
   context the status comment's *Stopped on* in plain lines (what fired, on which task, and why), with the human's
   real choices as its options.
   Where the sub-issue run raised it or them, add each id to the status comment, and raise no other.
6. **Tell the user the same thing** in the session, with the comment's `cN` and each escalation id. Then show the
   overview (`PROCESS.md`, "The overview in the session").
7. **Wait on each of the stop's escalations** ("Wait, then carry on"), all together; a continued block's escalation is not one of them. Once every one is answered the run carries on from where step 1
   left it, the condition overridden by those answers, and writes none of steps 4 and 5 again. Only when a wait ends
   without an answer, or an answer ends the work, stop the turn. Stop 10 has no escalation to wait on: stop the
   turn.

**The next human action is one action, and it is exact.** "Answer the escalation e2 on DRY-2.1, then invoke
`/leeway-sdlc:run` on DRY-2 again", not "review the findings". Two escalations are still one action: "Answer e2 and e3 on DRY-2.1, then invoke…". A stop whose next step the human has to work out costs
them the investigation the run already did. The skill is named as `HARNESS.md`'s **commands** spells it
(`/leeway-sdlc:run` in Claude Code), or as leeway-sdlc's `run` skill where it names skills in words: a bare `run`
can reach another skill of that name.

### The end

When the last task lands, the sub-issue run hands on to "The story gate", and the issue run runs it unchanged, except that its
failures are stops here: a red gate is condition 6, a conflict condition 7, a missing migration recipe one of
the sub-issue run's own. The gate ends with the story set to the step after `build` or to `done`; a `manual` next step is
where the run ends ("verify on dev"), with the story waiting for a person.

The end posts one `# Run status — <story ref> · finished` comment on the story, with *Landed* (every task), the
story's new step or status, the *Spend* line and the friction proposal, so the next reader has the spend. A
continuation run reads it from Leeway ("Start the budget"), never from that line. No escalation, except the
friction proposal below and, where `gh` is not installed or fails, the ask for the plan's pull request ("The plan's end"). When the story was the plan's last, the comment and the session's last words say what "The plan's end" left the
Plan record reading, as its ending does: "in review" and the pull request that waits on the person's test, or the
plan merged into `main` once it reads `done`. After the friction proposal, show the overview (`PROCESS.md`, "The
overview in the session").

#### The friction harvest

Every task paid some cost the next one will pay again unless someone builds the tool. The round records are where
that was written down; this is where it leaves them.

1. **Collect** every *Friction* line from the story's briefs and verdicts, every task, round 0 included. Read them
   from Leeway, not from memory: the ledger does not carry them, and the records do.
2. **Drop** `none`.
3. **Dedupe** the lines against each other (two tasks missing the same seed is one line naming both) and against the
   open issues of the friction project (`friction-project:` in `.sdlc/leeway.md`; `leeway issue list <KEY> <friction project> --json` is one page, and the dedupe reads its open issues only, not the `done` or `cancelled` ones).
4. **Propose** what is left as one escalation on the story, as `<alias>/agent`, `"type": "nit"`, options "File them" and
   "File none", the lines (each with its task and round) in the question's context comment and in `"context"`, as
   many as fit. The proposal never waits: the story
   has ended.
5. **File only on a human yes**, each accepted line as its own issue, the line with its task and round as the
   description: `leeway issue create <KEY> --as <alias>/agent --projectId <friction project> --type chore --title "…"
   --summary "<at most 280 characters>" --status backlog --stdin description <desc.md`. Nothing is filed on silence.
   With `n/a` in `.sdlc/leeway.md` the proposal is still made and nothing is filed.
6. **Legacy binding**, `friction-collector:` (a ref, or `n/a`) and no `friction-project:` (installed before
   0.3.0): dedupe against the comments on that issue and file each accepted line as a comment on it, as before;
   with `n/a` the proposal is still made and nothing is filed. Say once, in the finished status comment, that
   sync-repo migrates the line to a friction project.

### Unattended prerequisites

A run is only unattended if nothing in it waits for a keypress. That needs four things, set up before the first run.

- **The agent's unattended mode**, where `HARNESS.md` ("Permissions for an unattended run") names it for this agent and
  says who starts it. Without it a person approves each prompt, and the run is attended. The plugin writes no allow rule
  and no permission setting, and the mode is no boundary: `node -e` and the lane commands can run anything, including
  `leeway escalation answer`, and `leeway-guard` does not govern the orchestrator. **You never answer your own escalation:**
  an answer is the person's ("Only the answer is an answer"). What holds you to that is this rule, not a list. Recording the reply a person gave in the session is not answering your own escalation (`PROCESS.md`, "An answer given in the session").
  `gh pr merge` runs only on the person's word ("When the plan merges into `main`"): it merges into `main` through
  GitHub, not by a push, so the pre-push guard does not cover it.
- **A pre-push guard that refuses the integration branch and a force push.** It lives in the target repo, not in this
  plugin, and this skill only states the requirement; `sdlc-install` offers to write it (question 16). It refuses an update to the integration branch named in
  `.sdlc/CONFIG.md` and a force push to any ref, deciding from the refs git passes on its stdin, so it refuses
  `HEAD:<integration branch>` from a detached HEAD, which is how the story gate pushes. It does so on a push from any
  process that does not skip it: `--no-verify` and
  `-c core.hooksPath` skip it, so it stops the push an agent ordinarily writes, not a determined one. Never pass either.
  A push is one wrong argument away from the integration branch, and the plugin's git guard governs subagents, never the
  orchestrator. **Until the guard exists, the run is attended**, and should say so.
- **A per-worktree setup command** in `.sdlc/CONFIG.md` that runs without a prompt and gives each worktree its own
  scratch database and ports. A setup that asks a question stops the run at the first new worktree.
- **A session allowed to run long.** A story is hours, not minutes: no idle timeout on the session or the machine,
  and a Leeway sign-in that outlives the run (a lapsed one is condition 10). The
  orchestrator's own context grows with every task; fresh subagents and the ledger keep it bounded, and the ledger
  can be rebuilt from Leeway if the session compacts.

### Parallel stories

**Allowed only in separate story worktrees with separate scratch databases, one orchestrator session per story.**
Never two sessions on one story, and never two stories at once in one session (a project run takes them one after
another). **One writer to git means one writer per
worktree:** two orchestrators in one worktree are two writers to one index, and the verification gate then passes or
fails on someone else's work. The two stories still agree any migration number or other monotonic counter before
either generates one.

### What is lost

The human sees the story at the end, not per task. The round records are all there, but nobody reads them as they
happen, so a task that passed review on a misread criterion is found at the story gate, after later tasks were built
on top of it; the plan gate and the round-0 freeze make that rare, not impossible. A `debt` follow-up is read at the next reading point, so a yes can sit unfiled for a round or a task; the alternative
is filing tickets nobody approved. The budget is checked at round boundaries, so one long round can overshoot it, and a token count that
cannot be made leaves the token total a floor, not a count. A span the session ends inside, before its
record is written, is not recorded at all. And dropping each task's subagent context means a pattern noticed in
task 2 reaches task 5 only if a round record wrote it down.

## Run a project

`run` on a project runs its issues one after another, **each as an issue run** ("Run an issue"), in the order
their blocking relations allow, skips an issue its issue run refuses, and stops at the first issue that stops. It
adds only the order, the skip and that stop; each issue's run is "Run an issue", word for word, and nothing here
relaxes it.

1. **Read the project and its issues.**

   ```sh
   leeway project get <KEY> <project> --json
   leeway issue list <KEY> <project> --json
   ```

   `issue list` gives every issue in display order, each followed by its sub-issues; the project's issues are the
   entries whose `parentRef` is null. A failed call, or an empty result where something must exist, is stop 10 of
   "Hard stop conditions": say so in the session, and stop.
2. **Order them** as "The task order" orders sub-issues:
   - **Skip every issue `done` or `cancelled`.** That is how a run invoked on the project again picks up where the
     last stopped. An issue whose `issue.step` is a step after `build` (a `manual` one, "verify on dev") has been run
     and waits for a person: skip it too.
   - **Never run the Plan record**, the project's nit collector (*Nit collectors* in `.sdlc/leeway.md`).
   - **Order by the blocking relation** (`blockedBy`), every blocker before what it blocks, and break ties by the
     order of the breakdown in the story's design, else `position`.
   - **Refuse an issue whose blockers are not cleared**, including a blocker outside the project. A blocker is cleared when its `status` is `done` or `cancelled`; a blocker that is a story is also cleared at a step after its `build` step (never at `planned`, `ready` or `build` itself), and a blocker that is a sub-issue is cleared only when `done` or `cancelled`, never at a step short of that, `in_review` included. An issue with a blocker not cleared: skip it and take the
     next runnable one.
   - **Skip an issue its issue run refuses**: one that a precondition of "Run an issue" refuses, which writes nothing
     (its type is not unattended, it is not planned, an earlier `# Run status` is unanswered, or any other). Say in
     the session which issue and which precondition, and take the next runnable issue. It is skipped as an issue
     whose blockers are not cleared is: the issues it blocks stay unrunnable, and are skipped as blocked. It stays
     skipped for the rest of this run (step 3). A failed Leeway call is not a refusal: it is stop 10.
   - **Nothing runnable left** (issues remain and none is runnable: each is blocked, in a blocking cycle, waiting at a
     step after `build`, or already skipped in this run; the Plan record aside): the run ends there, and step 5
     reports what it ran, what it skipped and why, naming the blockers.
   - **Nothing left** (every issue `done` or `cancelled`, the Plan record aside): say so. If the Plan record is not
     `done`, run "The plan's end", which writes only what is missing: it picks up a plan's end that a wait, a lost
     session or a last story moved to `done` outside the gate left half done, and moves nothing to `done` that has
     not merged into `main`. Then stop, and end as "The plan's end" ends: "in review" and its pull request
     (`project.links`) while the Plan record reads `in_review`, or the plan merged into `main` once it reads `done`;
     once the person says merge, "When the plan merges into `main`" goes on from there.
3. **Run the next issue**, as "Run an issue" from its preconditions to its end or its stop, with fresh subagents.
   **Re-read the list before each issue**: Leeway, not this session's memory, says what is left, except the issues
   this run has already skipped because their issue run refused them. Those stay skipped for the rest of this run:
   they are the one thing the session keeps besides Leeway.
4. **Stop at the first issue that stops**: a hard stop or a stop of the sub-issue run (each with its own `# Run
   status` comment and its escalations, as the issue run raises them), once a wait has ended without an answer or
   an answer ended the work. Start no further issue. An issue whose stop is wholly answered while its run waits has not
   stopped: its run carries on, and so does the project run. A precondition it
   refuses is not a stop: step 2 skips that issue and the run goes on. An issue whose story gate ends at a `manual`
   next step has ended, not stopped: go on with the next runnable issue, and the issues it blocks wait until a
   person moves it. In a project run, the stop's `# Run status` comment names the project in its *Next human
   action*: "Then invoke <`run`, as `HARNESS.md`'s **commands** spells it> on project <project id> again", in place
   of the story ref, so the human who answers it goes on with the project, not only that issue.
5. **Say so in the session**: per issue, where it ended (its new step or status) or why it stopped (its `# Run
   status` comment's `cN` and each escalation id), every issue it skipped and why (the precondition that refused it,
   or the blockers not cleared), and the issues not started, in the order they would have run. When an issue's story
   gate, or "Nothing left", ran "The plan's end", say last what it left the Plan record reading, as its ending does.
   With it, show the overview (`PROCESS.md`, "The overview in the session").

**Bounds.** The per-story budget (the `budget` of each issue's build step, "Start the budget") applies to each issue
as it does to an issue run on its own. **There is no project-level budget**, and the project run writes nothing of its own to Leeway
except what "The plan's end" writes when "Nothing left" runs it: the records, the status comments and the escalations
of each issue are its issue run's. **Re-invoking it is the human's**: once a
stopped issue's every escalation is answered after its wait ended, `run` on the project again goes on from there. A project run has no
unattended mode of its own: an issue whose type does not say unattended is refused by its precondition 1, and the
project run skips it and goes on. A skipped issue costs nothing: it runs no round and spends none of any budget.

## When the plan merges into `main`

**The plan merges into `main` on the person's word; no run merges it by itself.** A green gate, a passing CI or an
approved review is not that word, and neither is the end of a run. Once the person says merge, in the session:

1. **Merge the pull request** as the repo's convention says: `gh pr merge <PR>` where `gh` is installed, or the person
   merges it. With no plan branch, that is each story's pull request "The plan's end" named as not yet in `main`.
   Never push the integration branch yourself (the pre-push guard in "Unattended prerequisites").
2. **Read it back:** `leeway project get <KEY> <project> --json`, which refreshes a stale open pull request's state.
   Every link's `pr.state` must read `merged`. A link with no pull request, or one that reads `open` or `closed`,
   has not merged into `main`: say so, and leave the Plan record as it is. With no plan branch, the read-back is "The
   plan's end"'s, for every `done` story, and the same holds for a story that does not read merged.
3. **Only then close the Plan record:** post the plan's final status update on the nit collector and move it to
   `done`. End by saying that the plan has merged into `main` and the Plan record reads `done`.

   ```sh
   leeway comment add <collector> --as <alias>/agent --stdin body <status.md
   leeway issue update <collector> --as <alias>/agent --status done
   ```

   In a project served by its plan the final status update is `leeway plan post <KEY> <project> --as <alias>/agent
   --tag status --stdin body <status.md`, its body opening `# Plan status: merged into main`, and no issue is moved.

The person may close the Plan record themselves; if it already reads `done`, leave it.

## Done when

**On an issue:** either every task of the story has landed, the story gate has run and the story has moved to the step after `build`
(or to `done`) with a `# Run status — … · finished` comment, or the run stopped and the story carries one `# Run
status` comment naming the condition, what landed and the exact next human action, with the stop's escalations, and every
worktree and branch where the run left it.

**On a project:** every issue other than the Plan record is `done`, `cancelled`, waiting at a `manual` step or on a
blocker, or skipped because its issue run refused it, or the run stopped at the first issue that stopped, and the
session says which, where each issue ended, what it skipped and why, and what was not started.

**At the plan's end:** after its last story, the Plan record is `in_review` with the pull request to `main` linked on
the project, and the ending says the project reads "in review" and names it; it is `done` only once that pull request
has merged into `main` on the person's word, or, with no plan branch, once every `done` story reads merged into `main`,
and the ending then says the plan has merged into `main`. With no plan branch, while a story does not, the ending says
the Plan record reads `in_review` and names each story's pull request not yet in `main`.
In a project served by its plan the same two points are the plan's status updates opening `# Plan status: in review`
and `# Plan status: merged into main`, and no issue titled `Plan record` exists in the project.
