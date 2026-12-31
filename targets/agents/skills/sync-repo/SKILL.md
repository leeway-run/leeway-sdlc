---
name: sync-repo
description: Bring this repo's leeway-sdlc copies up to the plugin version this session runs - the ticket templates, the craft floor, the managed contract block in the agent's instructions file, the gitignore lines (the skills directory too), and for agents other than Claude Code the kit in .sdlc/kit and the agent and hook files - one diff and one question per copy, the new shaping and planning flow offered to a product process still on the old one, and a run budget left in .sdlc/CONFIG.md offered a move into the process, then one branch and one pull request, with the decisions recorded in .sdlc/CONFIG.md. Run once per release per repo, by one person, after the update skill. Use when the session notice or update reports the repo's copies are behind, or the user asks to sync the repo with a new leeway-sdlc release.
---

> **leeway-sdlc for agents other than Claude Code.** This plugin's files (`PROCESS.md`, `HARNESS.md`, `craft/`,
> `agents/`, `hooks/`, `scripts/` and `skills/`, not `harness/` or `wiring/`) are in **`.sdlc/kit/`** at the repo root once `sdlc-install` has
> run: "in this plugin" below means there, except that `skills/<name>/SKILL.md` is the `<name>` skill itself
> (load it as a skill; its other files are in `.sdlc/kit/skills/<name>/`). Read `.sdlc/kit/HARNESS.md` for how this agent delegates, marks a
> subagent's run and updates. With no `.sdlc/kit/` yet, run `sdlc-install` first; it reads them from its own `kit/`.

# Sync the repo with this release

The installer copied some plugin files into the repo, and the update skill never touches them:
it runs once per developer, and a repo change offered to everyone gets made twice. This skill is the
repo's half, **run once per release, by one person**. It changes the repo only through one pull
request, and only with an answer per copy.

**Where a question goes.** Each "ask" below is one question per copy. The test is whether the repo has
`.sdlc/leeway.md` (the binding the installer writes):

- **Without it**, ask in the terminal, copy by copy.
- **With it**, a question is a Leeway escalation, raised on the issue the user named when invoking this
  skill. None named: stop and say there is nowhere to put it. Read the CLI command from `cli:` in
  `.sdlc/leeway.md`. Every write carries `--as <alias>/agent`: the alias is an adjective and a bird
  (`quiet-wren`), chosen once for this session and kept, as `PROCESS.md`, "The cast", says. The project to read for
  it is the named issue's (`issue get <issue>`: `project.id`); this mode always has one. The CLI's roles are `implementer`,
  `reviewer`, `planner` and `agent`; a skill acting for the orchestrator writes as `agent`. How it reads Leeway: `PROCESS.md`, "How the plugin reaches Leeway".

Raising, all together, once steps 0 to 2 have found which copies need an answer (`PROCESS.md`, "Questions to the human are escalations"):
the only question held for a later round is the contract block's, while `filing-work:` is open (step 1), and a later
round drops what an answer settled.

1. Per differing copy, `comment add <issue> --stdin body` with the diff and your guess at who changed it,
   then raise an escalation on `<issue>`, `"type": "clarification"` and `"comment"` that comment's `cN`, with a
   question that **begins with the copy's name** (for example `Sync .sdlc/templates/TASK.md to 0.1.0:`), the options
   (take, keep, merge), and `"meanwhile"`
   saying nothing is written. Its fields are those of `PROCESS.md`, "Questions to the human are escalations", written
   as JSON to a file outside the repo, by absolute path, and raised with
   `<raise> --server <server> --as <alias>/agent <issue> <fields file> -- <cli>` (`<raise>` as `HARNESS.md`, "Running
   the plugin's scripts", names it), never on a command line, once it is through `PROCESS.md`, "Written for the person,
   then read by a fresh reader". The context says what differs, each
   change with the lines it touches, and your guess at who made it. The other questions this skill asks are raised the same way.
2. Raise every one of them in the same turn (`escalation.escalation` in what `<raise>` prints is the `eN`), then wait on
   them as `run` does: start one background wait per open escalation of the round, all together (`run`, "Wait, then carry on", with this skill in place of `run`;
   `PROCESS.md`, "Questions to the human are escalations"), answering a question asked of you and waiting again
   (exit 5). On every answer, carry on as "On resume" says, writing nothing twice. On any exit but 0 and 5, or where
   `HARNESS.md` says `wait: stop`, stop the turn as run's table says, naming the issue and the escalations:
   re-invoking `sync-repo` resumes. After a round is raised, and where you wait, stop or finish, show the overview
   (`PROCESS.md`, "The overview in the session"), and handle a reply the person gives in the session as `PROCESS.md`,
   "An answer given in the session", says.

**On resume**, run steps 0 to 2 again, then `issue get <issue> --json` and match each escalation's
`question` to its copy by the full prefix `Sync <copy> to <this version>:`, version included. An escalation whose prefix names another version is from an earlier release: ignore it, even if answered. An answered one is acted on in step 3, once no question remains open. The latest answered one for a copy is its answer. An open one with no
answer is not: do not write that copy. A copy with no escalation yet gets one now. **While any question is open, the `filing-work:` question included, write nothing, in the repo or to the process, wait on it (above), and do not go on to step 3's writes or to step 4.** So the tree stays clean for step 0 at every resume, and every `--meanwhile` stays true. Never write a copy on an unanswered question. The `filing-work:` question is the exception only in how it is found:
step 1 reads its escalation itself, before step 2, and never raises it twice. The legacy friction migration
(step 1) is matched like a copy, by the prefix `Sync friction-project: to <this version>:`, and so is the new
flow (step 1), by `Sync process: to <this version>:`, and so is the budget move (step 1), by
`Sync budget: to <this version>:`.

## 0. Before anything

- **Not in the middle of a run.** If a `run` is in progress in this session,
  stop: a new template or floor between rounds reviews a task under rules it was not built under.
- **This repo has `.sdlc/CONFIG.md`.** Without it there is nothing to sync; point at
  the sdlc-install skill and stop.
- **The version is this plugin's own**: the `version:` line of `HARNESS.md` in this plugin. If the
  **installed** command in `HARNESS.md` shows a newer `leeway-sdlc` installed, this session has not
  restarted since the update: say so and stop, or you would sync to the old release. (Where
  `HARNESS.md` says the plugin files are `.sdlc/kit/`, "this plugin" is the freshly installed
  `sdlc-install` skill's `kit/` directory, and `.sdlc/kit/` is a copy being synced, minus the
  `harness/` and `wiring/` directories and `HARNESS.md`, which the kit row below compares apart.)
- **Nobody is doing it already.** The Leeway CLI cannot list pull requests, so look in git:
  `git ls-remote --heads origin` for a branch named exactly as in step 4, and, where `gh` is
  installed (it is optional), `gh pr list --search "chore: sync leeway-sdlc"`. A branch whose
  `## Repo copies` already reads `Synced to <version>` and has an open PR is someone else's finished
  sync: link it and stop. The same branch with open escalations of this version on the named issue is
  this repo's own sync in progress: check it out and resume. No `gh` and no matching branch is not proof; say that you could not check the PR list.
- **The working tree is clean** (`git status --short`), so the branch carries only the sync.
- **Then be on the sync branch** (step 4 names it): create it, or on a resume check out the one that
  exists. Nothing below is written anywhere else.

## 1. Read the record

`## Repo copies` in `.sdlc/CONFIG.md`: the `Synced to` row, and one `Kept` row per copy the team
decided to keep. No such section: treat every copy as never synced, and add the section in step 4.

Then the `filing-work:` line of `.sdlc/leeway.md`, which step 2 needs to fill the contract block:

- **The line is there** → it is settled; never ask it again. **Legacy value:** `filing-work: plan-project` or `filing-work: plan-work`, written
  before the skill was renamed, is the same answer as `plan-implementation`; fill the block with it and leave the line as it is.
- **No `.sdlc/leeway.md` at all** → use `manual` and ask nothing: a repo with no binding files no work
  in Leeway, and the `manual` fill is the block as it was before 0.3.0. Nothing is written.
- **The file lacks the line** (a repo installed before 0.3.0) → the answer to sdlc-install's question 11,
  `plan-implementation` (pre-filled) or `manual`. In the terminal, ask it. In escalation mode, first look on the
  named issue (`issue get <issue> --json`) for an escalation whose question begins `Sync filing-work: to
  <this version>:`. Answered → use its answer. Open → leave it open and go on. None → raise it, with the others.

Only the contract block waits on this answer, because the block cannot be compared without it: while the question is
open, step 2 skips the block and its question is held for the next round, once the answer has filled the block (a
block that then matches is not asked). Every other copy and step 1's other offers depend on no answer here, so they
are compared and go out in the same round as this question. An open `filing-work:` question is waited on like any other open question ("On resume"), even with every copy answered: step 4 never runs on it, so nothing stamps `Synced to` over a block never compared. The answer fills the
block in step 2 and is written in step 4.

Then the friction line of `.sdlc/leeway.md`:

- **`friction-project:` is there, or there is no `.sdlc/leeway.md`** → nothing to ask.
- **A legacy binding with `friction-collector: n/a` and no `friction-project:`** → nothing to ask: the team
  already chose to file no friction. Step 4 replaces the legacy line with `friction-project: n/a` and the same
  reason.
- **A legacy binding with `friction-collector: <ref>` and no `friction-project:`** (installed before 0.3.0) →
  offer the migration once, as one question asked with the copies in step 3 (its escalation's question begins
  `Sync friction-project: to <this version>:`): the project friction is filed into from now on, as
  sdlc-install's question 12 proposes it (an existing project whose name says developer experience or
  friction, or create "Developer experience", or `n/a` and why). Before creating, read `project list <KEY>`
  again: a "Developer experience" project already there (a sync interrupted after the create) is used, not
  made twice. A project is created only on that answer, as sdlc-install's `{{FRICTION_PROJECT}}` says, and
  its id is read back from Leeway; never invent one. The answer replaces the legacy line in step 4. The old
  issue is left as it is: nothing is written to it, and it is not closed.

Then the product's process, which lives in Leeway, not in the repo:

- **No `.sdlc/leeway.md`** → nothing to offer: there is no product.
- **Otherwise** read it, `<cli> process get <KEY> --json`, `<KEY>` the `product:` of `.sdlc/leeway.md`. **No
  type on the old flow** (sdlc-tune, Step 1, "The old flow") → nothing to offer. A type whose result would break
  a rule (sdlc-tune, Step 2, "The new flow") is shown, naming the rule it breaks, and not offered. **One or more
  left** → offer the new flow once, as one question asked with the copies in step 3 (its escalation's question
  begins `Sync process: to <this version>:`), showing each such type before → after and the open issues it
  touches, as sdlc-tune's Steps 2 and 3 do. Two options, each with its argument: "Move to the new flow" first
  (shaping ends at the shaped step, which the product owner moves on, as on a new product), then "Leave it" (the
  process stays as it is). The question says that a no is asked again at the next release. On "Move to the new
  flow", write it as sdlc-tune's Step 4 does, `--as <alias>/agent`, and read it back as its Step 6 does;
  `process_in_use` → name the refs, leave the process as it was, and point at sdlc-tune. On any other answer
  nothing is written. It is a Leeway write, not a repo copy: nothing on the branch records it, and a no gets no
  `Kept` row, so the next release asks again.

Then the per-story budget, which `run` reads from the process and no longer from `.sdlc/CONFIG.md`:

- **No `Per-story budget` row in `.sdlc/CONFIG.md`** → nothing to offer.
- **A row, and no `.sdlc/leeway.md`** → nothing to offer: there is no product to move it into. The row stays, and
  no skill reads it; say so in the summary.
- **A row that does not convert** (below) → show it, naming what does not fit, and do not offer it. The row stays.
- **Otherwise** offer the move once, as one question asked with the copies in step 3 (its escalation's question
  begins `Sync budget: to <this version>:`), showing the row, the budget it becomes, and every type with a `build`
  step, that step's `params.budget` before → after. Two options, each with its argument: "Move it" first (the
  budget goes on every type's `build` step, where `run` reads it, and the row leaves `.sdlc/CONFIG.md`), then
  "Leave it" (nothing is written; the row stays, and no skill reads it). The question says that a no is asked again
  at the next release.

**Converting the row.** Each dimension of `<n> subagent tokens · <n> rounds · <n> h wall-clock` becomes `tokens`,
`rounds` and `hours`, with the thousands separators dropped (`2,000,000 subagent tokens · 15 rounds · 4 h
wall-clock` is `{"tokens": 2000000, "rounds": 15, "hours": 4}`), and a trailing `, whichever comes first` is
dropped too. A dimension written `none` is left out, and a row with every dimension `none` becomes no `budget` at
all. A wall-clock not in whole hours is rounded up to the next one, and the question says so. A row that does not
read this way, or a value outside the process's bounds (`tokens` 1 to 1,000,000,000, `rounds` 1 to 500, `hours` 1
to 720), does not convert.

**On "Move it"**, after the new flow of this sync is settled (not offered, answered no, refused, or written and
read back; while its `Sync process:` question is open, the move waits), because each write sends the whole
definition and one built from an earlier read would drop the other's change. Then, in this order, each only once
the one before it holds:

1. **Write.** Read the definition (`<cli> process get <KEY> --json`), set `params.budget` on every `build` step to
   the budget (or remove it, when the row became no `budget`), change nothing else, and send the whole definition
   back as sdlc-tune's Step 4 does, `--as <alias>/agent`. When every `build` step already carries it, skip the
   write. `process_in_use` → name the refs, leave the process as it was, and point at sdlc-tune.
2. **Read back** as sdlc-tune's Step 6 does: `<cli> process get <KEY> --json`, every `build` step's
   `params.budget` equals the budget (is absent, when the row became no `budget`), and everything else is
   byte-identical to the definition this move's own Write (1, just above) read, not the one "1. Read the record"
   read before the new flow. It is the last process read before the row is removed, and no process write of this
   sync comes after it.
3. **Only then remove the row** from `.sdlc/CONFIG.md`, on the sync branch, with the `<!-- Per-story budget: … -->`
   comment that describes it, where there is one, and nothing else.

A write the server refuses, or a read-back that does not carry the budget, removes nothing: the row stays, say
which and why in the summary, and the next release asks again. Like the new flow, a no gets no `Kept` row.

## 2. Compare each copy

**At most the copies in this table. There is no scan of the repo for others.**

| Copy | Repo path from | Plugin copy, in this plugin |
|---|---|---|
| `STORY.md`, `TASK.md` | the *Ticket templates* row of `.sdlc/CONFIG.md` | `skills/sdlc-install/scaffold/templates/STORY.md.tmpl`, `TASK.md.tmpl` |
| the craft floor | the `@` import of `HOW-WE-CHANGE-CODE.md` in `ENGINEERING.md` | `craft/HOW-WE-CHANGE-CODE.md` |
| the contract block | in the **instructions-file** `HARNESS.md` names (`CLAUDE.md`, `AGENTS.md` or `GEMINI.md`), from the line carrying `leeway-sdlc:begin` through the line carrying `leeway-sdlc:end`, **both marker lines included** | `skills/sdlc-install/scaffold/AGENT-BLOCK.md.tmpl`, the whole file, marker lines and their text included, filled in as sdlc-install fills it for this harness (`HARNESS.md`, "Instructions and local notes", and `{{RUN_SKILL}}` from its **commands**), `{{FILING_WORK_RULE}}` from the `filing-work:` line of `.sdlc/leeway.md`, and `{{IMPORT_FLOOR}}` as the read-first line when the instructions file already imports the floor outside the markers (sdlc-install, "Placeholders to fill with care") |
| the `.gitignore` lines | `git check-ignore -q` on `.worktrees/`, on the **local-notes-file** `HARNESS.md` names, on `.sdlc/.governed/`, and on the **skills-dir** path `HARNESS.md` names, when it is not `none`, one at a time | one line each in `.gitignore` |
| run's 0.3.0 allow-list | `permissions.allow` of `.claude/settings.json` and of `.claude/settings.local.json`, where 0.3.0's `HARNESS.md` put it for Claude Code: the entries that are exactly one of the forms listed below, filled with the repo's `cli:` and `server:` from `.sdlc/leeway.md` | none: the forms are written in this skill, since the current `HARNESS.md` no longer lists them |
| the kit | `.sdlc/kit/`, only where `HARNESS.md` says `plugin-files: .sdlc/kit/` | the `kit/` directory of the `sdlc-install` skill **minus `harness/`, `wiring/` and `HARNESS.md`**; compare with `diff -ru --strip-trailing-cr -x harness -x wiring -x HARNESS.md .sdlc/kit <the kit/ directory>`, whose three `-x` make the compare itself leave those out (each matches a file or directory by its basename, at any depth, and the built kit has no other path with one of those names), and compare `.sdlc/kit/HARNESS.md` with `kit/harness/<agent>.md` (the file for this agent, never the kit's generic `HARNESS.md`), still as **one** copy (one question). A repo installed before this release still has the `harness/` and `wiring/` directories inside `.sdlc/kit/`, which the compare leaves out and so does not report: on Take, remove the `harness/` and `wiring/` directories inside `.sdlc/kit/` when present, and say so in the question. Never offer them back |
| the agent and hook files | each file under the kit's `wiring/<agent>/`, at the same path from the repo root, only where `HARNESS.md` names that wiring | the kit's `wiring/<agent>/` file; a JSON settings file (`.gemini/settings.json`, `.cursor/hooks.json`) is compared on the `leeway-sdlc` entries only |

**OpenCode's guard plugin is a copy like any other, and a repo installed before this release has the V1
file.** `.opencode/plugins/leeway-sdlc.js` in the repo is the V1 shape — a function returning a
`tool.execute.before` key — which OpenCode 2.x **refuses at load** (`Plugin must export a default
definition with an id and an effect or setup function`), so its guards are silently absent while the file
sits there. The kit's `wiring/opencode/` copy is the V2 one (`Plugin.define({ id, setup })`, the guard on
`ctx.tool.hook('execute.before', …)`). Compare the repo file against the kit's with the same
`diff -u --strip-trailing-cr`, and refresh it by the ordinary rule: **Take replaces the V1 file with the
V2 one**; a file the team modified is **different otherwise** and gets the diff and the question, never a
silent overwrite. The agent files (`.opencode/agents/<agent>.md`) refresh the same way, and the trailing
`permission:\n  edit: deny` on the two reviewers is the declaration 2.2.6 reads
(docs/targets/opencode.md, "Surprises"). Finish as step 4 does: after the sync, the check that the plugin
loads is `sdlc-install`'s step 7, not anything in this skill.

Compare with `diff -u --strip-trailing-cr <repo copy> <plugin copy>`, so a CRLF checkout does not show every
line changed; for the contract block, the repo's span (`sed -n '/leeway-sdlc:begin/,/leeway-sdlc:end/p' <instructions-file>`)
against the filled-in template. Each copy is one of:

- **the same** → nothing to do;
- **different, and a `Kept` row matches**: its recorded hash equals the **Kept hash** of the plugin
  copy now (below) → the team already decided, and the plugin's copy has not
  changed since. Report it as kept, with the reason, and do not ask;
- **different otherwise** → ask in step 3. A `Kept` row whose hash no longer matches means the plugin
  changed that file again: show the new diff, and say what the team kept last time and why.

**The Kept hash** is the first 12 characters of `tr -d '\r' < <file> | git hash-object --stdin`: the
file with CRs stripped, so a CRLF and an LF checkout of one release give the same hash. `<file>` is the
plugin copy; for the contract block it is the template file (`AGENT-BLOCK.md.tmpl`, unfilled); for the kit,
`git hash-object` of the sorted list of its files' hashes; a
`.gitignore` line has no plugin file, so its `Kept` row carries `-`, and is kept until the line is added.
The 0.3.0 allow-list has no plugin file either, so its `Kept` row carries `-`, as a `.gitignore` line does.

The diff alone does not tell you whether the release changed the plugin's copy or the team edited
its own. Say which you think it is, from `RELEASE_NOTES.md`, but let the answer decide.

**The forms of run's 0.3.0 allow-list.** This copy is compared by reading the two files' `permissions.allow`, not
with `diff`. It reads only `.claude/settings.json` and `.claude/settings.local.json`, and no other settings file. An
entry is run's only when it equals one of these 38 forms, written with the repo's `cli:` as `<cli>` and `server:` as
`<server>` from `.sdlc/leeway.md`; nothing else in either file is read as run's. The forms are 0.3.0's table, written here
because the current `HARNESS.md` no longer has it:

- **The 14 Leeway verbs:** `Bash(<cli> --server <server> issue get *)`, `Bash(<cli> --server <server> issue list *)`,
  `Bash(<cli> --server <server> issue update *)`, `Bash(<cli> --server <server> issue create *)`,
  `Bash(<cli> --server <server> comment add *)`, `Bash(<cli> --server <server> iteration record *)`,
  `Bash(<cli> --server <server> spend record *)`, `Bash(<cli> --server <server> escalation list *)`,
  `Bash(<cli> --server <server> clarification answer *)`, `Bash(<cli> --server <server> clarification list *)`,
  `Bash(<cli> --server <server> review get *)`, `Bash(<cli> --server <server> project get *)`,
  `Bash(<cli> --server <server> project link *)`, `Bash(<cli> --server <server> process get *)`.
- **The 15 git verbs:** `Bash(git -C * add *)`, `Bash(git -C * commit *)`, `Bash(git -C * push *)`,
  `Bash(git -C * fetch *)`, `Bash(git -C * merge *)`, `Bash(git -C * merge-base *)`, `Bash(git -C * worktree *)`,
  `Bash(git -C * branch -d *)`, `Bash(git -C * ls-remote *)`, `Bash(git -C * rev-parse *)`, `Bash(git -C * diff *)`,
  `Bash(git -C * status *)`, `Bash(git -C * show *)`, `Bash(git -C * log *)`, `Bash(git -C * blame *)`.
- **The lane form:** `Bash(<command> *)`, with `<command>` a lane or setup command, or a part of a compound lane, named in
  `.sdlc/CONFIG.md`. These are listed in the diff but are the person's call: a lane rule may be the repo's own, so the
  question says so.
- **The rest:** `Bash(node -e *)`, `Bash(gh pr create *)`, `Bash(gh pr view *)`, `Bash(leeway-sdlc-wait-answer *)`,
  `Bash(leeway-sdlc-session-tokens *)`, `Bash(leeway-sdlc-raise *)`, `Edit(/.worktrees/**)` and
  `Read(~/.claude/plugins/cache/*/leeway-sdlc/**)`.

A rule the person wrote that is not one of these, such as `Bash(npm run lint *)` with no such lane in `.sdlc/CONFIG.md`,
or `Bash(git status)`, is never offered or removed. A `Read(//<dir>/plugins/cache/*/leeway-sdlc/**)` that 0.3.0 wrote when
`CLAUDE_CONFIG_DIR` was set is not matched either, since it is not one of the forms: it is left to the person to delete.

**Never synced, never compared, never opened for writing:**

- `.sdlc/leeway.md`. It is the binding (server, product key, `cli:`, `friction-project:`, `filing-work:`,
  the project to nit-collector table), not a copy, and a template change never reaches it. **One narrow
  exception:** a binding key the file lacks (`filing-work:` or `friction-project:`, step 1) is asked for once
  (a legacy friction `n/a` is carried over without asking), and its answer written as one `<key>: <answer>`
  line in the key block at the top of the file. `filing-work:` is added directly after the friction line,
  whichever of the two keys it carries. `friction-project:`
  replaces the legacy `friction-collector:` line in place: that one key is renamed and given the new value.
  Nothing else in the file is touched.
- `.sdlc/CONFIG.md`, except its `## Repo copies` section (step 4) and a `Per-story budget` row, with its comment,
  that the budget move removes (step 1).
- The contract docs under the doc map (`VISION.md`, `TESTING.md` and the rest): they belong to the
  repo from the moment they are generated. If a release needs a change there, its notes say so.

## 3. Ask, copy by copy

Show each diff and ask: **take the release's copy, keep the repo's, or merge by hand.**

- **Take** → write the plugin's copy over the repo's. For the contract block, replace the span from the
  begin marker line through the end marker line, inclusive, with the filled-in template, whole; text
  outside the span is untouched. For the kit, write the compared set, not the whole `kit/`: the `kit/`
  directory minus `harness/`, `wiring/` and `HARNESS.md`, plus `kit/harness/<agent>.md` written as
  `.sdlc/kit/HARNESS.md`. Also remove each file or directory the diff reports as only in `.sdlc/kit/`,
  since a release can rename or drop a kit path (the `harness/` and `wiring/` directories are the kit
  row's own step); nothing outside `.sdlc/kit/` is removed. A second compare then says "the same".
- **Keep** → ask for the reason in one line (in escalation mode the reason is the answer's note; an empty note is recorded as "kept, no reason given"). It goes in a `Kept` row with today's Kept hash, so the next sync does not ask again until the plugin's copy changes.
- **Merge** → the user edits; you write their result (in escalation mode the answer's note carries the merged text, or names a comment on the issue that does, `cN`; with neither, treat Merge as unanswered, say so, and raise one follow-up escalation for that copy, before anything is written, since that question is open). Record a `Kept` row too, since the repo copy
  now differs on purpose.
- **Entries of run's 0.3.0 allow-list present** → one diff, the removal of those entries from each file they are in, and one
  question, as for every other copy, pre-filled yes. Its question begins `Sync run's 0.3.0 allow-list to <this version>:`.
  A yes removes only those entries, and leaves each file's other keys and entries as they were: `hooks`,
  `enabledPlugins` and `permissions.deny` are untouched, and so is every other entry of `permissions.allow`. A no is
  recorded as a `Kept` row with its reason. With none of the entries in either file, nothing is asked and nothing is written.
- **A `.gitignore` line missing** → offer the line. This is not a style choice: without
  the local-notes file, account ids and local paths the contract block sends there get committed; without
  `.worktrees/`, a worktree is staged by accident; without `.sdlc/.governed/`, a live marker is committed and
  governs every clone; without the skills-dir line, the installed skill files are committed as if the repo
  wrote them. Declined → record it as `Kept` with the reason, and
  say so in the summary.
- **The skills-dir line taken, and files tracked** → where `git ls-files <skills-dir>` lists files, the sync's
  commit untracks them with `git rm -r --cached <skills-dir>`. `--cached` keeps the files on disk, so the install
  that wrote them still finds them; without it the files would be deleted from disk. `skills-lock.json` stays tracked and is
  never ignored or untracked.

One question per differing copy and per missing line, per run's 0.3.0 allow-list when entries of it are there, step 1's `filing-work:` question when the
binding lacks the line, step 1's friction migration for a legacy binding with a ref, step 1's budget move when a row is offered it,
and step 1's new flow when a type is offered it (one or more left), no more. A copy
that is the same, or kept with a matching hash, is not asked.

## 4. One branch, one pull request

Everything goes on **one branch**, named `chore/sync-leeway-sdlc-<version>` (the repo's convention is `<type>/<slug>`; a repo may prefix it per its own convention, but the slug `sync-leeway-sdlc-<version>` stays), and **one pull request** titled
`chore: sync leeway-sdlc <version>` (opened with `gh` where it is installed, otherwise committed for
the human to push). In the same change, update `## Repo copies`:

```markdown
## Repo copies

| | |
|---|---|
| Synced to | <version> |

| Kept | Plugin copy hash | Why | Decided |
|---|---|---|---|
| <copy> | <Kept hash, or - for a .gitignore line or the 0.3.0 allow-list> | <the reason given> | <who>, <date> |
```

The `Synced to` row is the stamp the session notice reads. Drop a `Kept` row whose copy was taken
this time. A `filing-work:` or `friction-project:` answer from step 1 goes into `.sdlc/leeway.md` on this
branch, as the exception in step 2 describes. Write nothing to the repo without the answer for that copy, and nothing
outside the branch.

## Done when

Every copy in step 2, the 0.3.0 allow-list's entries included, is the same, taken, or kept with a reason and a hash; `Synced to` names this
version; `.sdlc/leeway.md` is byte-identical to before, but for a `filing-work:` line added when it had
none and a legacy friction line replaced by `friction-project:`; the process is changed only on a yes to the
new flow, and the budget only on a yes to its move; a `Per-story budget` row is removed only after the process
read back carries it; and the pull request is open, or the user said why not. End with one line: the version
synced to, each copy as taken, kept or unchanged, the process as moved to the new flow, left, or not offered, and
the budget as moved, left, or not offered.
