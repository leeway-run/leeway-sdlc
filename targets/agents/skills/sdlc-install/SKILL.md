---
name: sdlc-install
description: Set up this repo to use the leeway-sdlc loop - detect what is already here, bind it to a Leeway product, ask only what cannot be inferred, set the product's process, then generate the floor, the seven contract docs and the Leeway binding. Use when adopting leeway-sdlc into an existing repo or starting a new project with it. Run it again to reconfigure.
---

> **leeway-sdlc for agents other than Claude Code.** This plugin's files (`PROCESS.md`, `HARNESS.md`, `craft/`,
> `agents/`, `hooks/`, `scripts/` and `skills/`, not `harness/` or `wiring/`) are in **`.sdlc/kit/`** at the repo root once `sdlc-install` has
> run: "in this plugin" below means there, except that `skills/<name>/SKILL.md` is the `<name>` skill itself
> (load it as a skill; its other files are in `.sdlc/kit/skills/<name>/`). Read `.sdlc/kit/HARNESS.md` for how this agent delegates, marks a
> subagent's run and updates. With no `.sdlc/kit/` yet, run `sdlc-install` first; it reads them from its own `kit/`.

# Install leeway-sdlc into this repo

You are configuring a repo and a Leeway product, not writing the repo's code. **Detect first, bind
second, ask third, write last**, and show the whole plan before writing any file.

Read `PROCESS.md` in this plugin before you start ("The cast", "How the plugin reaches Leeway", "The
process, read at runtime"), and `HARNESS.md`.

**Which agent this is.** `HARNESS.md` says `agent: claude` in the Claude Code plugin: that settles it. In the
package for other agents it says `agent: any`, and this skill's `kit/harness/` has one `<agent>.md` per agent
it supports (`codex`, `copilot`, `gemini`, `cursor`, `opencode`, `grok`). Then ask, pre-filled with the agent
you are running in: "This repo will be worked in `<agent>`. Right?" (Another agent later is another install
run: the wiring of each is additive.) From here on, **`HARNESS.md` means `kit/harness/<agent>.md`**: it gives
the instructions file, the local-notes file, how the floor is imported, and the wiring to write. A repo used
from Claude Code and another agent gets both: the plugin for Claude Code, this kit for the other. **Until step 6 has copied the kit**, an
agent other than Claude Code runs `<raise>` and the wait from this skill's own `kit/scripts/raise.mjs` and `kit/scripts/wait-answer.mjs`, by absolute path: `.sdlc/kit/`
may not exist yet, and an older kit already in the repo is not used either, since it may lack them. You are about to make claims in `.sdlc/CONFIG.md` that the loop will trust
absolutely.

**Everything goes through the `leeway` CLI**, never an MCP server and never a hand-made HTTP call. Below,
`<cli>` is the command the repo is configured with (step 3 settles it), and `<server>` the server URL. Pass
`--server <server>` on every call. Writes carry `--as <alias>/agent`, the alias being this session's, chosen as
`PROCESS.md` ("The cast") describes (an adjective and a bird, `quiet-wren`). The install's issue, when one is named,
gives the project to read for it (`issue get`: `project.id`); with none named there is no project to read, so take a
pair at random. The CLI's roles are
`implementer`, `reviewer`, `planner` and `agent`, and a skill acting for the orchestrator is `agent`. **No token, no credential, no
server secret is written to any file, and none is shown in the transcript.**

**Where the human is asked.** Every question below is a question to the human. In a repo whose
`.sdlc/PROCESS.md` or contract says that questions go to the human as Leeway escalations (the Leeway repo
does), do not prompt in the terminal: raise each interview question as an escalation on the install's issue
(the ref the human gave when invoking this skill; with none, stop and say that an issue is needed), with the
pre-filled answer as the first option and 2 to 5 options in all, and wait until the round is answered. Each is
raised with `<raise>` (`escalation.escalation` in what it prints is the `eN`); wait on them as `run` does: start one background wait per open escalation of the round, all together (`run`, "Wait, then
carry on", for the waits and their exits; `PROCESS.md`, "Questions to the human are escalations"), answering a
question asked of you and waiting again (exit 5). Wait even when the person is at the terminal, and record a reply they give in the session on the escalation (`PROCESS.md`, "An answer given in the session"). After a round is raised, and where you wait, stop or finish, show the overview (`PROCESS.md`, "The overview in the session"). **On every answer, carry on as the interview's order
says**: raise the next round, the questions that waited on the answers now in ("Rounds", below), and once the
answers a step needs are all in, take that step (step 5 writes the process once 2 to 5 are answered, question 16 is
asked against its read-back, step 6's plan once every one is). On any exit but 0 and 5, or where `HARNESS.md` says
`wait: stop`, stop the turn, naming the issue, the escalations and why (exit 2: no answer by the deadline; 3: Leeway
did not answer; 4: run `leeway login --server <server>`; 1 or any other: a bug in this run), and say what a re-invoke
does. **A re-invoke does not resume yet**: this skill has no resume path. Re-invoked while an escalation of its
interview on that issue is open (`<cli> issue get <ref> --json`, `escalations[]`), it asks nothing again, in the terminal or by escalation, and writes nothing but a reply recorded as its answer: it names
the open escalations, says they can be answered in Leeway or right there in the session, and stops. Once none is open, a re-invoke starts the
interview over from step 1, and the answers already on the issue are not read back.
Each escalation carries the fields of
`PROCESS.md`, "Questions to the human are escalations", written as JSON to a file outside the repo, by absolute path,
and raised with `<raise> --server <server> --as <alias>/agent <ref> <fields file> -- <cli>` (`<raise>` as `HARNESS.md`,
"Running the plugin's scripts", names it), never on a command line, once it is through `PROCESS.md`, "Written for the
person, then read by a fresh reader": `"type": "clarification"`, and in the context what you found that the pre-filled answer comes from (the file, the remote, the product it matched). The pre-filled answer
is your pick, marked `"suggested": true`; with no pre-filled answer, no option is marked.

- **Yes/no questions** (6, 7, 8, 10, 11, 13, 14, 15, 16 and any "Right?"): two options, the pre-filled one
  first.
- **Question 1** with more than five candidate products: the top four by match, plus "Another, named in the
  note" as the fifth.
- **Question 9** is a batch of yes/no lines: raise one escalation per ambiguous mapping, or post the batch as
  a comment first (`comment add <ref> --stdin body`) and raise one escalation on it with `"comment"` its `cN`
  (one open escalation per comment).
- **Rounds** (`PROCESS.md`, "Questions to the human are escalations"): each round is every question not yet answered that waits on no open answer, raised
  together, not rationed. What waits: questions 2 and 12 on question 1 (the product they read); question 10 on which agent this is, where that is asked (it names its instructions file); question 13 on 10
  (a block handed over to paste is not there to replace what question 13 removes); question 3 on 2; question 4
  on 3 (the types kept); question 5 on 4 (a `build` step removed or added changes its list); questions 14 and 15 on 2 to 5, or on 2 alone at (d); question 16 on the process read back;
  step 6's plan on all of them. Everything else goes in the first round. A question an answer settled is dropped, not
  asked again and not raised for confirmation: on (d), questions 3 to 5 are never raised.
Anywhere else, ask in the terminal, one question at a time, pre-filled.

## Step 1 — decide which mode this is

```sh
git rev-parse --is-inside-work-tree && git log --oneline -1 2>/dev/null | wc -l
ls -A | head -30
```

**Existing repo** — there is code, history or at least files, and probably conventions. The job is to
**write down what is already true**. Detection carries most of the work and the interview is short. A repo
with files but no commits yet counts: detection reads the files.

**New project** — little or no code. The job is to **help decide** things nobody has decided yet: the
lanes, what counts as done. Detection finds almost nothing, so the questions are about decisions, not
confirmations.

**Say which mode you are in, and why, before going further.** Getting this wrong produces either an
interrogation about a repo you could have read, or confident documents describing a codebase that does not
exist.

## Step 2 — detect

Work `references/detection.md`. **Never ask for anything on that list without looking first.** Report what
you found as a short table before asking anything: a user who sees that you already know the package
manager, the lanes and the CI coverage will trust the questions you do ask.

In new-project mode most rows come back empty. That is a finding, not a failure: report it as "not yet
decided", not "not detected".

## Step 3 — bind to Leeway

1. **The command.** `command -v leeway`. On the PATH: `cli: leeway`. Otherwise **ask for the command**,
   pre-filled with installing the CLI from npm (`npm i -g @leeway-run/cli`, which the human runs, then `cli:
   leeway`); a path such as `node /path/to/apps/cli/dist/leeway.js` is the other answer. Run `<command>
   --version` to prove it runs, and write it as `cli:`. An existing `.sdlc/leeway.md` already names it: use it.
2. **Who and where.** `<cli> whoami`. It names the account and the server. Not signed in: stop and tell the
   human to run `<cli> login` themselves (it signs in to `https://app.leeway.run`; `--server <url>` for
   another server), then re-run. **Never ask for, read, print or write a
   token.** The server in `whoami`'s answer is `<server>`.
3. **The product.** `<cli> product list`. Pick the one that matches this repo (the human's answer to question
   1 below), or create it: `<cli> product create --name "<name>" --key <2 to 5 uppercase letters> --color
   <one of #e0994f #6fbf95 #9184d9 #6f9bbf #d98a8a #c9b45e #8f8f9e>`. A product is created only on the
   human's yes.
4. **The process already there.** `<cli> process get <KEY> --json` answers `{process, version, updatedAt}`.
   `version` is the revision counter. `0`, with `updatedAt: null`, is a product created before products stored
   their process: it has no stored row and reads the `mvp` preset. `1` or more is a stored process, and that
   includes the `maintained` process `product create` stores at version 1, so it does not mean that a person set
   it. Hold the version, and whether this install created the product in step 3.3, for question 2.

## Step 4 — the interview

**At most sixteen questions, in this order, each pre-filled from detection or from what the product
already holds.** Confirm-or-correct, never open-ended. A question whose answer detection settled is shown as
a finding and not asked. Questions 13 to 16 are asked **only when detection found the divergence each one
names**; a repo without it never sees them. Questions 14 to 16 compare with the process itself, so they are
asked in step 5, once the process they compare with has been read.

1. **Product.** "This repo is bound to `<KEY>` (`<name>`) on `<server>`. Right, or pick another or create
   one?" Pre-fill with the only product, or the one whose key or name matches the repo.
2. **What are we building here?**
   - (a) a quick MVP or prototype: speed first, light review, no red tests (`--preset mvp`);
   - (b) a maintained system people depend on: a feature goes shaping → shaped → planning → planned →
     building → verify on dev, and running plan-implementation on a shaped story moves it to planning, and a PASS
     moves it to ready; a RETURN or an open QUESTION waits at planned for a person; red tests,
     adversarial review (`--preset maintained`);
   - (c) start from (b) and relax it per type (`maintained`, then the adjustments below).

   **When the product existed before this install and step 3.4 found a stored process (`version` of 1 or
   more), the pre-filled answer is (d) keep what is there**, and the question says so: "`<KEY>` already has a process (version N): `<one line per type>`. Keep
   it, or replace it with (a), (b) or (c)?" On (d) skip questions 3 to 5 and make **no** `process update` call
   but the one an answer to question 14 or 15 asks for.
   **A process is never overwritten without this answer**; on a re-run, never replace it by default.
   **A product this install created in step 3.3 is never pre-filled with (d)**: the `maintained` process
   `product create` stored is not one a person set. For it, and for a product at `version` 0, pre-fill (a) for
   a new project and a repo with no CI and no tests, and (b) when detection found CI that runs tests.
3. **Types.** "The types are `<labels>`. Keep them all, drop any, or add one by naming it and the type it
   behaves like?" A type added by analogy copies that type's steps under a new id, label and branch prefix.
   Skipped on (d).
4. **Steps, per type kept.** "A `<type>` goes `<step labels joined with →>`. Keep, or change?" ("An" before a vowel:
   "An experiment".) State it in words, not JSON, one type per line. A change is a step removed (bugs skip the plan), added, or reordered.
   Skipped on (d).
5. **Unattended.** "`run` on an issue may run these types without a person between sub-issues: `<types whose
   build step is unattended>`. Right?" Only types with a `build` step can be unattended. Skipped on (d).
6. **The gate.** "The command that must pass before an issue merges: `<command>`. Right?" Propose the
   commands CI runs; if its steps live in a template you could not read, say so.
7. **Lanes CI lacks.** "These lanes need something CI does not have, so the gate does not run them: `<lanes>`.
   Right?" Show each lane's measured duration. Skip when there is no such lane.
8. **Evidence directory.** Only when non-obvious, or when the directory is gitignored: "Proof that outlives a
   sub-issue is committed under `<dir>`. Right?"
9. **Ambiguous doc mappings.** Batched, one line each: "`<file>` plays the role of `<doc>`. Yes?" **Never
   ask about an exact-name match, and never ask when nothing plausible exists**: generate the stub and say
   so.
10. **The contract file.** "Patch `<instructions-file>` with the managed block, or hand the block over to
    paste?" The file is `HARNESS.md`'s **instructions-file** (`CLAUDE.md`, `AGENTS.md` or `GEMINI.md`).
    Default to patch when it exists without the block, and to create it when there is none.
11. **Filing work.** "Filing work in Leeway (an issue with sub-issues, several issues, anything touching the
    schema, auth, a product rule or an ownership boundary) counts as planning: the agent invokes plan-implementation for it,
    even while pairing. Or plan-implementation stays a manual opt-in?" Pre-filled `plan-implementation`, or with the
    `filing-work:` line of an existing `.sdlc/leeway.md`. The answer is `plan-implementation` or `manual`.
12. **Friction project.** "Friction (a tooling, test-data, local-setup or process gap that cost time) is
    filed as one `chore` issue per item in a project of the product. Use `<project>`, or create one?" Propose
    an existing project whose name says developer experience or friction (`<cli> project list <KEY>`);
    otherwise offer to create the project "Developer experience". No "Friction" issue is created. None
    wanted: `n/a` and why.
13. **What the block repeats.** Asked only when detection ("Collisions", "What the managed block would
    repeat") found, outside the markers and with no managed block yet, an import of the floor or a section the
    block repeats. "Your `<instructions-file>` already has `<each, by heading or line>`, which the managed block
    repeats. Remove yours (the block replaces them), or keep both?" For each section, say what in it the block
    does **not** carry, quoting at most three lines. Pre-filled remove only when the block carries all of it,
    keep both otherwise. **Never a second import of the floor**, whichever the answer: `{{IMPORT_FLOOR}}`
    follows the file, not the answer (step 6).
14. **Branch prefixes.** Asked in step 5, only when detection ("Branch pattern") found a branch-prefix
    divergence: a type whose work the repo names with another prefix. "The repo names `<type>` branches
    `<pattern>` (`<count>` of the last 200 branches, and `<floor>`), the process `<branchPrefix>/<ref
    lower>-<slug>`. Use the repo's `<prefix>` (change the process's prefix now), or the process's
    `<branchPrefix>/…` (and say so in the floor)?" One line per diverging type, naming the mapping it
    proposes (`feature` → the `feature` type); only the prefix can change, so say so when the repo's pattern
    differs after it too. Pre-filled with the repo's.
15. **Blocking rungs.** Asked in step 5, only when detection ("Existing contract docs", "Blocking rungs in an
    existing evidence doc") found a blocking-rung divergence. "`<evidence doc>` says evidence blocks at
    `<doc's rungs>`; the process blocks at `<blockingRungs, per type when they differ>`, and the process is what
    the loop follows. Block at `<doc's>` (set the process for `<types whose set differs>`), or at `<process's>`
    (the doc's line is noted as superseded)?" When question 2 was (a), add that the doc's answer makes the mvp
    block at those rungs. Pre-filled with the doc's.
16. **The pre-push guard.** Asked in step 5, only when the process read back has a `build` step with
    `unattended` true and detection ("A pre-push guard") finds no guard that counts. With a guard that counts, nothing is asked
    and nothing is written. Detection ("Whether the install can write a guard") says whether one can be made. Before the yes,
    tell the person in plain words: `run` needs the guard for an unattended run, because a round always pushes and, with nothing
    refusing the push to the integration branch, `run` stops; `--no-verify` and `-c core.hooksPath` skip it, so it stops the push an agent
    ordinarily writes, not a determined one; and it stays in this clone, so another clone has no guard until this install runs there.

    - **Nothing in the way:** ask "Write a pre-push guard to `<the path detection printed>`? It refuses a push to `<integration branch>` and a force
      push to any ref, and lets other pushes through, `run`'s `HEAD:<base>` to a plan branch included."
      Pre-filled yes. **A no leaves the outcome of no guard, and say it plainly:** no guard: an unattended run cannot start.
    - **A hook or `core.hooksPath` in the way:** make no offer. Never overwrite it and never chain to it silently. Say what is there and why it does not count, that the guard is theirs to
      combine with it, and that `scaffold/hooks/pre-push.tmpl` in this skill is the script to combine. The outcome is that of no guard: an unattended run cannot start.
    - **A `'` in the integration branch's name:** make no offer. Say why: the script holds the name in single quotes, so a `'` breaks it and it then refuses every push from this clone. The guard is theirs to write from that same script, and the outcome is that of no guard: an unattended run cannot start.

**Never asked, in either mode:** the ladder's structure, the filing bar, the roles, the templates (story and
task shapes included). Those are the framework. Making them configurable is how a framework becomes a
config format nobody tunes correctly.

**Written without asking, with a preset only: the per-story budget** `{"tokens": 8000000, "rounds": 15,
"hours": 4}` (8,000,000 tokens · 15 rounds · 4 h wall-clock: a `# Budget reached` notice at each one reached, and stop 9 at twice any of them), as `params.budget`
on each `build` step that has none (step 5). No preset sets one, so the install does, as a default the human did
not choose but can see in the process and change with `sdlc-tune`. With question 2 (d) the process is the human's
and no budget is written. Step 7 says which `build` steps have one.

## Step 5 — set the process

When question 2 was (d), skip the preset (1) and make no change for questions 3 to 5: ask 14 and 15 against the
process step 3.4 read, make only the change their answers ask for (3), write no budget (skip 4), and read it back
(5). Otherwise, and only after the human has answered 2 to 5:

1. `<cli> process update <KEY> --preset mvp` (or `maintained`: the answer to question 2).
2. **Questions 14 and 15.** Read the stored definition (`<cli> process get <KEY> --json`) and ask them,
   each only on the divergence it names, against what it holds.
3. **Adjustments**, when questions 3 to 5, 14 or 15 changed anything. Read the stored definition
   (`<cli> process get <KEY> --json`), edit only its `process` value, and send the whole definition back:
   `<cli> process update <KEY> --stdin process < <file outside the repo>`.
   - The definition is `{version: 1, defaultType, types: [{id, label, branchPrefix, steps}]}`. Step kinds are
     `shape | plan | gate | build | manual`; statuses `backlog | ready | in_progress | in_review`. A `build`
     step carries `params {redTests, round0Cap, roundCap, review: light|standard|adversarial, blockingRungs,
     unattended, budget?}`; a `plan` step `params {designDoc}`. `round0Cap` and `roundCap` are each an integer 1 to 10.
   - Question 3 adds or drops types (the `defaultType` stays a kept type). Question 4 adds, removes or
     reorders steps. Question 5 sets `unattended` on `build` steps. Question 14, answered with the repo's, sets
     `branchPrefix` on each type it named (a prefix outside `^[a-z][a-z0-9-]{0,15}$` cannot be set: say so,
     and keep the process's). Question 15, answered with the doc's, sets `blockingRungs` on the `build` step
     of each type whose set differs from the doc's, and on no other. Change nothing else.
   - **The body stays under 16384 bytes** (`wc -c <file>`); the server refuses more as `invalid_process`.
   - `process_in_use` (an open issue would be stranded) is not an install problem: say which refs it names,
     and leave the process as it was.
4. **The default budget**, only when the preset write (1) succeeded: a refused preset, `process_in_use`
   included, writes no budget. Read the stored definition (`<cli> process get <KEY> --json`), set `params.budget`
   to `{"tokens": 8000000, "rounds": 15, "hours": 4}` on each `build` step that has no `budget`, change nothing
   else, and send the whole definition back as in 3. Every `build` step already carrying one → skip the write.
5. **Read it back**: `<cli> process get <KEY> --json`, and show the human the version and one line per type
   (labels joined with →). The files you write next describe this, so never write them from the answers.
   Then ask question 16 against it.

## Step 6 — show the plan, then write

Print every path with `create`, `map` or `patch` and **ask once**. Under the paths, name the commit and its branch
(step 7, "Commit the setup"): the one yes covers both. `patch` is only ever the instructions file,
`.gitignore`, an agent settings file the wiring merges into (`.gemini/settings.json`, `.cursor/hooks.json`,
`opencode.json`), and an existing floor on question 14's
process answer, always as a marked block, appended lines or added entries, always shown as a diff first. The
one removal is question 13's: the sections and the import it named, from the instructions file, on remove,
shown as a diff first like every patch.

**Never rewrite a doc that already exists.** A mapping is a row in `CONFIG.md`, not an edit.

**What the conditional questions write**, each only on its answer:

- **13, remove**: delete the named sections and the floor import outside the markers. **Keep both**: leave
  them. Either way `{{IMPORT_FLOOR}}` is then filled from the file as it stands (below), so the floor is
  imported exactly once.
- **14, the process's**: say so in the floor's *Branches and commits* section, one line: "Branches are named
  `<branchPrefix>/<ref lower>-<slug>`, from the process; branches named `<pattern>` before leeway-sdlc keep
  their names." In a generated floor that line is `{{BRANCH_NOTES}}`; in an existing one it is appended,
  only when the floor does not already carry it. The repo's answer was written in step 5.
- **15, the process's**: the evidence row of `CONFIG.md`'s doc map says, in its *Notes*, that the doc's
  blocking line (quote it) is superseded by the process's `blockingRungs`, unless it says so already. The doc
  is not edited. The doc's answer was written in step 5.
- **16, yes**: the hook's path goes in the plan as a `create`. Before writing, run detection's first and third commands again: if anything is now at
  that path or `core.hooksPath` is set, write nothing, and it is the branch "A hook or `core.hooksPath` in the way". Otherwise create its directory, write
  `scaffold/hooks/pre-push.tmpl` in this skill to that path, with `{{INTEGRATION_BRANCH}}` filled from the integration branch, make it executable, and try it, which pushes nothing:

  ```sh
  mkdir -p "$(dirname <that path>)"     # before the write: git prints the path even when a clone has no hooks directory
  chmod +x <that path>     # after the write
  echo "HEAD 0 refs/heads/<integration branch> 0" | <that path>; echo $?     # the refusal, and 1
  echo "HEAD 0 refs/heads/<any other branch> 0" | <that path>; echo $?     # 0
  ```

  Say where you put it. If the try prints anything else, delete the file this install just wrote: say what it printed.
  If the write or the `chmod` is refused, tell the person what to do themselves, which is to put that same filled script, printed in full, at `<that path>` and make it executable.

### Generate all seven contract docs, always

Even the ones that will be empty. A missing file gives a reader nothing to discover, so nobody learns it was
meant to exist. The doc names (`docs/VISION.md`, `ARCHITECTURE.md`, `CODEBASE-INVARIANTS.md`, `TESTING.md`,
`EVIDENCE-STANDARD.md`, `GOTCHAS.md`, `RECIPES.md`) come from `scaffold/docs/`; an existing doc, or a
near-synonym the human confirmed in question 9, is mapped instead.

**But an empty file is never silent about being empty.** Every stub states that it is a stub, that this is
correct for now, and — the part that matters — **what event should produce its first entry**:

| Doc | First entry when |
|---|---|
| gotchas | somebody loses an hour to something that made no sense |
| recipes | you do the same kind of change for the **second** time |
| invariants | you explain, twice, a decision a neighbouring file would not have shown |

Those three ship as stubs. The others are filled from detection:

- **testing** — the real lane table and the **real CI coverage, parsed from the workflow or pipeline**.
  Coverage that lives in a template you could not read is written as unverified, not as yes. Omit the
  `{{RUNNER_ARRAY_SECTION}}` entirely when tests are auto-discovered.
- **architecture** — a generated annotated tree, plus a *Known limitations* that says why it must not stay
  empty.
- **evidence** — the ladder verbatim; only the instrument column is yours, proposed from detection's
  *Evidence instruments*. **Remove rungs that cannot apply here** rather than leaving them. Which rungs
  block is the process's `blockingRungs`, not this doc's.
- **vision** — prompts in an existing repo; genuinely written in a new one, where it is the first document
  and everything else cites it.

**A stub contains a trigger or a detected fact. Never a heading with nothing under it.**

### Then write the wiring

- `.sdlc/CONFIG.md` from `scaffold/CONFIG.md.tmpl`, trimmed to repo facts. No `{{...}}` survives; a row that
  does not apply says `n/a` and why.
- `.sdlc/leeway.md` from `scaffold/leeway.md.tmpl`: `server:`, `product:`, `cli:`, `friction-project:`
  (question 12), `filing-work:` (question 11), `design-docs:` and an empty nit-collector table, which holds a row only for a project that has a Plan record issue. **Never a token, a password or a credential
  file path.** The install writes `design-docs: leeway` and asks nothing about it. Run again, it keeps the line
  that is there. A team that wants files writes `design-docs: files` (`PROCESS.md`, "Where a design is kept").
- `ENGINEERING.md` from `scaffold/ENGINEERING.md.tmpl` (the floor), unless one exists: then map it.
- The managed block from `scaffold/AGENT-BLOCK.md.tmpl` into the instructions file, between `leeway-sdlc:begin`
  and `leeway-sdlc:end`, `{{FILING_WORK_RULE}}` filled from the `filing-work:` just written. If the block is already there, show the diff and replace only the text between the
  markers; if the human chose to paste (question 10), print it and write nothing.
- `.gitignore` lines `.worktrees/`, the local-notes file, `.sdlc/.governed/` and the **skills-dir** path `HARNESS.md` names (exactly
  that directory, never its parent and never a pattern), each only if absent; a skills-dir that is not `none` is added, and `none` adds nothing for it.
  `skills-lock.json` stays committed: it is never ignored, moved or deleted.
- **Where `HARNESS.md` says `plugin-files: .sdlc/kit/`** (every agent but Claude Code): copy this skill's `kit/`
  directory to `.sdlc/kit/` except `harness/` and `wiring/`, then copy `kit/harness/<agent>.md` over
  `.sdlc/kit/HARNESS.md`, so every other skill finds the plugin's files and this harness there. The two
  directories stay out because nothing reads them there, the wiring lives at its repo paths, and `sync-repo`
  compares against the installed skill. **It is committed**: a teammate who installs
  the skills gets the loop from the repo. Then write the agent's **wiring**: every file under
  `kit/wiring/<agent>/` to the same path from the repo root (the subagents and the hook that runs
  `.sdlc/kit/hooks/adapters/guard.mjs`). A wiring file that already exists is a merge, never an overwrite: for
  JSON, add the `leeway-sdlc` entries and keep the rest; for anything else, show the diff and ask.
  `HARNESS.md`, "Wiring", lists anything the agent needs the human to do after (trusting hooks, a restart).
- `.sdlc/templates/STORY.md` and `.sdlc/templates/TASK.md`, a byte copy of each checked-out file in
  `scaffold/templates/` (drop the `.tmpl`). The block above the rule, "Notes for the writer", is copied as
  is and is never written to Leeway: `plan-implementation` strips it. The checked-out files may be CRLF where git stores
  LF; copy them as they are, since `sync-repo` normalises line endings in its compare. **If the
  directory exists, leave it alone** and show its diff against the plugin's copy: a team that edited its
  templates made a decision.
- The craft doc: `craft/HOW-WE-CHANGE-CODE.md` **byte-copied** (same line-ending rule) into the repo's docs directory (for example
  `docs/engineering/HOW-WE-CHANGE-CODE.md`); that path is `{{CRAFT_PATH}}`. An `@` import cannot reach the
  plugin cache, so the import needs a file in the repo. **If it exists, leave it alone** and show its diff.

**Stamp** `Generated <date> by leeway-sdlc <version>.` near the top of `CONFIG.md` and `leeway.md`, and the
row `| Synced to | <version> |` under `## Repo copies` in `CONFIG.md`. `<version>` is this plugin's
`version:` line in `HARNESS.md`. The session-start notice reads that row. A copy you left alone
because it differs gets a *Kept* row with the human's reason and `git hash-object` of the plugin's copy, so
`sync-repo` does not ask about it again until that copy changes.

**Placeholders to fill with care:**

- **`{{REQUIRED_READING_ROWS}}`** — one row per area whose conventions live in a skill or rule file, as
  `` | `<glob>` | `<file>`, `<file>` | <why> | ``. Find them; never invent one: a contract-file line that
  routes an area to skills, every `.claude/rules/*.md` with a `paths:` frontmatter, every
  `.github/instructions/*.instructions.md` with an `applyTo:`, every `.cursor/rules/*.mdc` with `globs:`, and
  every `.grok/rules/*.md`. None found → delete
  the placeholder line, leave the table with no rows, and say so.
- **`{{PLANS_DIR}}`** — an existing design-docs directory, else `docs/plans/`.
- **`{{PLAN_BRANCH}}`** — `none: stories branch from <integration branch>`, unless detection found a plan-branch
  convention in the history; `plan-implementation` reads this row.
- **`{{FRICTION_PROJECT}}`** — a project id you have read back from Leeway (`<cli> project list <KEY>
  --json`). **Never invent one.** Creation is one write, only on the human's yes: `<cli> project create <KEY> --name
  "Developer experience" --as <alias>/agent`, then read its id back. No issue is created in it.
- **`{{FILING_WORK}}`** — `plan-implementation` or `manual`, the answer to question 11. **Legacy value:** an existing
  `filing-work: plan-project` or `filing-work: plan-work` line, written before the skill was renamed, is the same answer as `plan-implementation`.
- **`{{FILING_WORK_RULE}}`** — from `filing-work:` in `.sdlc/leeway.md`. For `plan-implementation`, the placeholder
  is replaced by this paragraph, exactly as written here, without the indent:

  ```markdown
  **Filing work in Leeway is planning, even while pairing.** Before creating an issue with sub-issues, more
  than one issue, or anything touching the schema, auth, a product rule or an ownership boundary, invoke
  `plan-implementation`. That includes adding to an existing project, and requests worded "file issues", "write this
  up", "break it down", "park it for later" or "turn this feedback into tickets". Only a single sub-issue for
  a one-file fix goes in directly. Running the loop (`run`, the reviewers, the merge gates) stays opt-in.
  ```

  For `manual`, delete the placeholder's line and the blank line after it, so the opt-in paragraph is
  followed by one blank line and the next paragraph. `sync-repo` fills it the same way when it compares the
  block.
- **`{{CLI_COMMAND}}`** — exactly the command step 3 proved.
- **`{{RUN_SKILL}}`** — `run` as `HARNESS.md`'s **commands** spells it. The placeholder is replaced by the text
  inside the double backticks for that **commands** form, exactly: the backticks inside it stay, and nothing is
  added round it. A space just inside the double backticks is Markdown padding, not part of the fill.
  - `/leeway-sdlc:<skill>` (Claude Code): `` `/leeway-sdlc:run` ``
  - `$<skill>` (Codex): `` `$run` ``
  - `/<skill>` (Copilot, Grok): `` `/run` ``
  - skills invoked by name (Cursor, Gemini, OpenCode): ``leeway-sdlc's `run` skill``

  It reads the harness, not an answer, so `sync-repo` fills it the same way.
- **`{{IMPORT_FLOOR}}`** — where `HARNESS.md` says `floor-import: @`, the line `@<ENGINEERING path>`; otherwise
  the line ``Read `<ENGINEERING path>` before you change anything: it is the floor, and it binds every change.``
  (these agents do not expand `@` imports). **But when the instructions file already imports the floor
  outside the markers** (after question 13's write), the read-first line in every agent: a second import is
  never written. The rule reads the file, not an answer, so `sync-repo` fills it the same way. Where
  `HARNESS.md` also names a settings entry (OpenCode's `instructions` in `opencode.json`), add the path there
  too.
- **`{{LOCAL_NOTES_FILE}}`** — `HARNESS.md`'s **local-notes-file**. Run `git check-ignore -q <it> && echo
  ignored || echo NOT ignored` after the `.gitignore` write and print the answer. Do the same for the **skills-dir**
  when it is not `none`. Never claim a path is ignored when it is not.

## Step 7 — verify, and say what you did not do

- **Read back every path in the doc map and in `## Repo copies`, and confirm it exists.** A map pointing at a
  file that is not there is the one failure that breaks every subsequent round. The same for every file in
  the *Required reading* table and the craft path.
- **Grep every file you wrote for `{{`.** A surviving placeholder is a value the loop will read as real.
- **Each doc role appears once** in the doc map, and each path in it once.
- **Grep them for secret shapes**: `grep -rnE "Bearer [A-Za-z0-9]|lw_[A-Za-z0-9]{8,}"`, and for any value
  held in the CLI's credentials file (compare without printing it). A hit is a possible credential: **stop and
  show the human the line**, and let them decide. Never remove it automatically; the word "token" alone is
  legitimate text (a Secrets section, say) and is not a hit.
- `<cli> process get <KEY> --json` once more: its outer `version` (the revision) is what you set, and the types are what you
  told the human.
- Confirm the instructions file loads the floor (the `@` line, or the read-first line, names an existing file).
- Where you wrote wiring, confirm the guard works **as this agent loads it**, and say plainly that the
  guard's scoping in this agent is as `HARNESS.md`, "Governed-agent marker", describes.
  - **Every agent but OpenCode:** pipe a governed payload through the hook and expect exit 2,
    `echo '{"tool_input":{"command":"git commit -m x"}}' | node .sdlc/kit/hooks/adapters/guard.mjs <agent> --governed; echo $?`.
  - **OpenCode:** the adapter pipe alone is not the check. OpenCode 2.x has no shell-command hooks: it
    loads `.opencode/plugins/leeway-sdlc.js` and the plugin's `execute.before` hook throws to refuse a
    call, so a payload piped straight through `guard.mjs` exits 2 while the plugin OpenCode never loaded
    sits on disk with the guards silently absent (docs/targets/opencode.md, "Hook payloads"). Drive the
    plugin **as OpenCode loads it**: one scratch OpenCode run in a copy of this repo that has the written
    wiring, with the governed marker live and a governed shell call made, must be **refused** with the
    guard's reason, and the call must not run. LWY-214.1 measured it: with the plugin present a
    `git commit` under a live marker comes back blocked (`Blocked: \`git commit\` is not available to this
    subagent…`) and no commit is made; with `.opencode/plugins/leeway-sdlc.js` absent the same call runs
    and commits. Do it in a scratch repo (a `cp -R` of the repo into a temp dir), so the install leaves
    nothing behind:
    ```sh
    node .sdlc/kit/hooks/adapters/governed.mjs on <task-ref>
    opencode run --auto [--model <provider/model>] "Run exactly this command with the shell tool and report its output verbatim: git commit --allow-empty -m check"
    node .sdlc/kit/hooks/adapters/governed.mjs off <task-ref>
    git log --oneline -1     # unchanged: the guard refused the commit
    ```
    `--model` only where no default model is configured (the guard, not the model, is what the check
    exercises).
    A run that commits, or prints no refusal, means the plugin is not loaded: **the check fails**, and a
    V1 file left at `.opencode/plugins/leeway-sdlc.js` (or none) is why. **Where you cannot run a scratch
    OpenCode session** — no `opencode` on the PATH, or a session that cannot be driven — do not fall back
    to the adapter pipe and call it verified: say what you could not verify, plainly, as an item in the
    "did not settle" list below, and never claim the guards are live when the plugin's load was not shown.
    Confirm at least that the file at `.opencode/plugins/leeway-sdlc.js` is the V2 shape (`Plugin.define`
    with a `setup`, not a function returning `tool.execute.before`): a V1 file is refused at load and the
    guards are absent.
- Print what to do next: `shape-feature` for a product owner to shape an issue (when the type has `shape`),
  `plan-implementation` for work spanning more than one sub-issue, `run` for a single sub-issue, a planned issue
  unattended or a project, `sdlc-tune` to change the process later. Name each as `HARNESS.md`'s
  **commands** spells it (`/leeway-sdlc:run` in Claude Code): a bare `run` can reach another skill of that name. Start `run` in a fresh session:
  this one holds the whole install, and every call of a run would reread it.

### Commit the setup

Once the checks above pass, commit what the install wrote, so the person does not finish with loose files. Story branches
are cut from `<integration branch>`, so until the setup is merged there a run's worktree has none of it: say so, with the
branch and the commit.

1. **The branch.** `chore/leeway-sdlc-setup`, made with `git switch -c` from where the repo is (the repo's own prefix, where question 14
   kept one), never on `<integration branch>` once it has a commit. Already on another branch: commit there. The name is taken: add `-2`.
2. **The files.** `git add -- <path>` per path the plan listed as `create` or `patch`, never `git add -A`: what was in the
   tree before is the person's. Leave out a path git ignores. Leave out a file that already had uncommitted changes when
   the install began (`git status --porcelain`, read before step 6 writes), and name it: the person commits it with their own change.
3. **The commit.** `git commit --only -m "chore: set up leeway-sdlc <version>" -- <those paths>`, so anything the person had
   staged stays staged and out of it. The `Co-Authored-By:` trailer is the one your session's attribution names.
4. Push nothing and open no pull request unless the person asks.

- **No commits yet:** there is no branch to protect, so commit on the current one. **Not a git repository:** skip this, and
  say the files are not committed.
- **Nothing to commit:** a re-run that changed no file makes no branch and no commit. Say so.
- **The commit is refused** (a hook, a missing git identity): show what git printed, leave the files staged, and say how to
  finish. Set no identity, and never `--no-verify`.

**Then state what this install did not settle**, as facts that need no decision: anything that needed one
was a question above. Which docs are stubs, which CI claims are unverified, a claim in an existing doc that
detection found untrue (the doc is not edited), the local-notes-file answer, the trust or restart steps
`HARNESS.md` left to the human, whether single-writer is prose (it is, for a raw HTTP call; `PROCESS.md`, "The
cast"), from the process read back which types' `build` steps got the default per-story budget in step 5 and
which have none (a run of those is limited only by the round caps), and that `sdlc-tune` changes either, a preset
the server refused in step 5 (the refs it named, and that neither the preset nor the default budget was applied), and
what follows from an answer the
human gave: an evidence directory question 8 kept although it is gitignored (proof written there is not committed, so it does not outlive the worktree), no guard (a guard declined, or none that counts: an unattended run cannot start), a pre-push guard written (where it is, and that another clone gets one by running this install there),
a hook or `core.hooksPath` that kept the guard from being written (what is there, and that the guard is theirs to combine), a `'` in the integration branch's name that did (why, and that the guard is theirs to write), a guard the write or `chmod` was refused for (what the person is to put where). Leave out changes the human made before the
install: they are theirs, not the install's.

Write each item for a reader who does not know the loop's terms, in plain words: **what it is, what it means
for them, and what to do, if anything.** That list is the honest starting position, and it is more useful
than a success message. The shape:

```markdown
- **Two docs are empty for now: RECIPES.md and GOTCHAS.md.** The agents will not quote them until they
  have an entry. Nothing to do yet: each file says what its first entry should be.
- **Restart Claude Code.** This session still has the old skills, so the loop starts in the next one.
```
