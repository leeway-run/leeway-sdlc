# LWY-402: run a trial on a branch of its own (path B)

The design doc for LWY-402 of the project "leeway-sdlc 0.4.0" (plan branch `feat/p_3053d7c3-leeway-sdlc-0-4-0`, in
`leeway-run/leeway-sdlc`). It is the plugin's half of path B; the web half is LWY-398. Board: the onboarding canvas,
B00, "Rules for leeway-sdlc on a trial". No screen.

It builds on LWY-171 (the install reads the setup), LWY-401 (the install reports on the setup issue) and LWY-184 (a
re-invoked install carries on). The record it reads and writes is the app's (`setup.get`, `setup.update`; the leeway
repo's `docs/archive/lwy-393-a-product-s-setup-is-saved-in-leeway-and.md`).

## Decisions it rests on

- **LWY-402 e1**: when the trial's story is done the agent asks Keep or Drop as one question on the setup issue. An
  agent that waits acts at once; one that stopped acts on the next paste of the same prompt.
- **LWY-402 e2**: Drop removes local things only. Pushed branches and an open pull request are listed with the
  commands that remove them. The plugin stays installed, and Leeway keeps the trial's issues.
- **LWY-402 e3**: the agent records Keep, with the pull request's link. Whether it merged is read from the pull
  request, not written by the plugin.
- **LWY-393 e7**: Save stores the install branch's name only (`answers.trial.branch`). The agent reports the story
  branch once it exists (`settled.trial.storyBranch`).
- **LWY-393 e8**: a `setup.update` call moves the state or settles values, never both. Settled values are accepted
  on a version that is `applying` or `applied`.
- **LWY-398 e1**: Keep opens a pull request and a person merges it.
- **LWY-398 e11**: a trial can also be started on a product whose setup is finished. The agent runs it in a repo that is already
  set up, and Drop brings back the setup the product had. "A trial over a setup in use", below.
- **LWY-408 e2**: the binding's `setup-version:` line and the server's state say which run a paste is.

## What a trial is, to the plugin

A setup whose `answers.start` is `trial`. It carries `answers.trial.branch` (default `leeway/sdlc-trial`) and
`answers.trial.story` (`here` or `agent`). Everything else is an ordinary setup: the process is the one the answers
give (AC-1), and questions go where the setup says.

**The trial branch plays the part a plan branch plays.** Stories are cut from it and merge back into it, and it
reaches the integration branch once, by a pull request a person merges. `run` already does all of that for a plan
branch (`plugin/skills/run/SKILL.md`, "Worktrees", "The story gate" step 5, "Story start"). So a trial adds one
line to the binding and one rule to `run`, and no second way of branching.

## The install on a trial

In `plugin/skills/sdlc-install/SKILL.md`, read from a new file `plugin/skills/sdlc-install/references/trial.md`
that the skill points to when the setup's start is `trial`:

- **The branch.** "Commit the setup" uses `answers.trial.branch` in place of `chore/leeway-sdlc-setup`, made with
  `git switch -c` from the integration branch's head. A branch of that name that already exists is this
  install's only when its `.sdlc/leeway.md` names this product and this version. One left by an earlier trial whose head is in
  the integration branch is deleted (`git branch -d`) and cut anew. Any other stops the install with a question on the setup
  issue; nothing is overwritten.
- **Never the integration branch.** No commit, no `git switch` back and no push to it. The install pushes nothing,
  as today (`SKILL.md:480`).
- **The binding** gains `trial-branch: <branch>` in `.sdlc/leeway.md`, and `.sdlc/CONFIG.md`'s *Integration branch*
  row stays the repo's own (`main`). That row is what the pre-push guard refuses, so the guard, where the setup has
  one written, holds "never pushes to main" (`scaffold/hooks/pre-push.tmpl:8`).
- **The story.** `answers.trial.story`:
  - `agent`: after the process is read back, the install asks for the story in one question where the setup says
    questions go, files it as an issue of the process's default type, in `backlog`, in a project it creates named
    "Trial", and links the trial branch on that project (`project link`), so the project page shows the branch.
  - `here`: the person filed it on the web. The install lists the product's open issues outside the "Leeway setup"
    project. Exactly one: that is the trial's story. None or several: one question on the setup issue asking which,
    the candidates as options.
  Either way the install names the story's ref in a comment on the setup issue opening `# Trial story`.
- **The closing summary** says the trial is on `<branch>`, that `main` is untouched, and which command starts the
  story (`shape-feature` when its type has a `shape` step, else `plan-implementation`), spelled as `HARNESS.md`'s
  **commands** does.

## The loop on a trial

In `plugin/skills/run/SKILL.md`, one rule under "Worktrees" and one at the story gate, both reading
`references/trial.md`:

- **A trial is live** when `.sdlc/leeway.md` in the primary checkout has a `trial-branch:` line and that branch's
  head is not in the integration branch (`git merge-base --is-ancestor origin/<trial> origin/<integration>` exits
  non-zero, or the trial branch has no upstream yet). After the Keep pull request merges the check exits 0 and the
  line means nothing: nobody has to remove it.
- **While it is live, the trial branch is the story's base**, in place of what `issue.base` names, for every rule
  that names the base or a plan branch: the story worktree is cut from it, the story gate merges into it and pushes
  `HEAD:<trial>`, and "Story start" brings it current. A trial branch with no upstream is pushed first
  (`git push -u origin <trial>`), as a plan branch that does not exist yet is.
- **No pull request to the integration branch at the story gate, and no "plan's end".** On a live trial the only
  pull request into the integration branch is Keep's.
- **The story branch is reported** when the story's worktree is made: `setup update` with
  `settled.trial.storyBranch`, once. A refusal (`not_found`: the caller is not a product admin) is said in the
  session and does not stop the run.
- **Keep or Drop is asked once.** When a story whose base was the trial branch reaches `done` at the story gate,
  and the setup issue has no comment opening `# Trial: keep or drop`, `run` posts that comment and raises one
  escalation on the setup issue (`"type": "clarification"`, options *Keep* and *Drop*, no pick), then waits on it
  as "Wait, then carry on" says. The setup issue's ref is `setup.issue` from `setup get`.

## A trial over a setup in use

The product's latest version `N` is a trial, and the integration branch's `.sdlc/leeway.md` has `setup-version: M`, a lower
number: `setup-mode` says `changed` with `start` `trial` (LWY-171). `SKILL.md` then reads `trial.md`, not
`changed-setup.md` alone. A first trial, with no `setup-version:` on the integration branch, is as above and none of this
applies to it.

**The install** is the run of `references/changed-setup.md` (LWY-405) from `M` to `N`, with these differences:
- It commits on the trial's branch, as "The install on a trial" says, not on `chore/leeway-sdlc-setup-v<N>`, and adds the
  `trial-branch:` line. The floor and the docs are not written again: the repo has them.
- `start` and `trial` are not listed as not applied: the trial is what this run does.
- **Before the process is written**, the stored definition (`process get`) goes whole into a comment on the setup issue opening
  `# Process before the trial`, naming `M`. Where a version between `M` and `N` is a trial that was not kept and its issue has
  that comment, this trial's comment repeats that one's definition, so it is always the process of the setup in use.
- The five first steps of the setup issue are moved as on any trial; no step is added, and the setup issue is not marked `done`
  while `.6` and `.7` are open. The story, its branch and the question are
  a first trial's.

**While it runs** the product has one process, the trial's, for everybody: Leeway holds one per product. The closing summary
says so. A teammate on the integration branch gets `teammate` from `setup-mode`, not `changed`.

**Keep** is a first trial's. The pull request brings `setup-version: N` and the changed files into the integration branch.

**Drop** brings back the setup in use, after the local branches are gone:
1. The hook `.git/hooks/pre-push` stays when version `M`'s `unattended` is true: it is that setup's, not the trial's.
2. The process: when the stored definition differs from the one under `# Process before the trial`, the stored one is first put
   in a comment opening `# Process of the trial`, so a change a person made meanwhile is not lost, and then the earlier one is
   written and read back. On `process_in_use` nothing more is written in Leeway: one question on the setup issue names the refs,
   with the options *I have moved them: try again* and *Keep the trial's process*.
3. `settled.trial.kept: false`, the comment, step `.7` and the setup issue `done`, as for a first trial.
4. `setup save` with version `M`'s answers, `start` written as `existing-repo` when it is `trial` or `new-project`, and without
   `trial` and `vision`. This is the next version, `N+1`. Then `setup update` to `applying`, `settled.mix` copied from `M` when it
   has one, and `applied`; a comment on its issue says version `M` is back and that the repo needs no change; and that issue
   `done`. Nothing is committed: the integration branch still says `M`, and `setup-mode` reads the two as the same setup.
   When the latest version is no longer the trial, somebody saved a setup meanwhile: step 4 is left out, and the comment says so.

Each step reads before it writes, so a paste after a stop goes on with what is missing: a comment that is there is not posted
twice, and a latest version above `N` means the save is done.

## Acting on the answer

One section in `references/trial.md`, "Keep or Drop", read by `run` (the agent that waited) and by `sdlc-install`
(the paste after a stop). The install reaches it when the setup's start is `trial`, the binding's `setup-version:`
is the applied version, and the escalation on the `# Trial: keep or drop` comment is answered while
`settled.trial.kept` is still null. It reads the binding from the trial's local branch when the checkout is on another branch,
and does so before it acts on `setup-mode`'s `teammate`. A Drop that stopped after storing `kept` goes on the same way while
the latest version is still the trial and a setup was in use. Each step reads before it writes, so a second pass writes only what is missing.

**Keep**
1. Push the trial branch if its head is not on the remote.
2. Open the pull request unless one from the trial branch is open or merged:
   `gh pr create --base <integration branch> --head <trial branch> --title "Set up leeway-sdlc" --body-file <file>`.
   Without `gh`, or when it fails, ask the person on the setup issue to open it and give its address in the note.
3. `setup update` with `settled.trial.pullRequest` (the `https://` address) and `settled.trial.kept: true`, and a
   comment on the setup issue naming the pull request.
4. Stop. **Never `gh pr merge`, never a push to the integration branch.**

**Drop**
1. Refuse to start with uncommitted changes in the primary checkout: say which files, and stop. Nothing is
   discarded.
2. `git switch <integration branch>` in the primary checkout, remove the story's worktrees
   (`git worktree remove`), then `git branch -D` the trial branch and each story branch cut from it.
3. Remove `.git/hooks/pre-push` only when it is byte for byte the template filled with this repo's integration
   branch, and no setup in use wrote it ("A trial over a setup in use", Drop 1). A hook that differs is left, and named.
4. List what is left for the person, each with its command: every branch of the trial that is on the remote
   (`git push origin --delete <branch>`) and an open pull request (`gh pr close <n>`). Run none of them.
5. `setup update` with `settled.trial.kept: false`, and a comment on the setup issue.
6. Touch nothing in Leeway beyond that: the story, the "Trial" project and, after a first trial, the product's process stay.
   After a trial over a setup in use, that section's Drop runs in place of step 5.

**Nothing in either list runs before the escalation is answered**, and nothing in Drop's list runs on any answer
but Drop.

## Boundaries

- The record's shape, `setup.update` and who may call it are the app's (LWY-393). The plugin calls the CLI and
  reads the answer; `setup update --help` gives the flag names once the op exists.
- The done card's Keep and Drop buttons (LWY-398) answer the escalation this story raises. This story draws nothing.
- Reading the setup, writing the process and reporting steps are LWY-171's and LWY-401's. A trial changes none of
  them.
- After the pull request merges the repo is a normal setup. Nothing in the plugin runs at the merge.

## Tradeoffs

- **A binding line and an ancestry check, not a server read on every run.** `run` learns it is on a trial from a
  file it already reads, and the check turns itself off at the merge. The cost is a line that stays in the binding
  after the trial, meaning nothing.
- **The trial branch is pushed by the loop.** `run` pushes a story's base, so the trial branch reaches the remote
  when the first story lands. "Main is untouched" holds; "nothing leaves this machine" was never promised, and Drop
  lists what is on the remote.
- **Drop deletes with `-D`.** The branches are unmerged by definition. It runs only on the answer Drop, after the
  uncommitted-changes check.
- **The Leeway side of a dropped first trial stays.** The process the install wrote remains the product's (e2). The
  closing comment says so.
- **The setup in use comes back as a new version.** Every screen and every paste reads the latest version, so saving the old
  answers again brings them all back with no second rule in the app for "latest, unless it was dropped". The cost is one more
  version and one more closed issue, and a binding that says `M` while Leeway says `N+1`.

## Sequence

1. LWY-402.1: `references/trial.md` and the install on a trial.
2. LWY-402.2: `run` on a live trial: the base, the reported story branch, the one question.
3. LWY-402.3: Keep and Drop, from `run` and from a re-pasted install. Blocked by 1 and 2.

LWY-402.1 is blocked by LWY-171's task that makes the install read the setup and by LWY-405.3, whose run a trial over a setup in
use is, and LWY-402.3 by LWY-184's resume.

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| The install commits on the integration branch | LWY-402.1 | `plugin/test/trial-install.test.mjs`: the trial section names `answers.trial.branch` as the commit's branch and forbids the integration branch; and a real run in a scratch repo, `git log main` unchanged | R1, R3 |
| An existing branch of the trial's name is taken over | LWY-402.1 | text pin: a branch that is there and not this install's stops with a question | R1 |
| A trial forces a preset | LWY-402.1 | text pin: the trial section sets nothing about the process | R1 |
| The guard is filled with the trial branch, so pushes to main pass | LWY-402.1 | `pre-push-guard.test.mjs` fixture filled as the trial section says: a push to `main` is refused, one to the trial branch passes | R1 |
| A story is cut from main while a trial is live | LWY-402.2 | `plugin/test/trial-run.test.mjs`: the base rule; and the scratch-repo run, the story branch's merge-base is the trial branch's head | R1, R3 |
| The trial rule stays on after the merge | LWY-402.2 | a scratch repo where the trial branch is merged into main: the ancestry check exits 0 and the base is main | R3 |
| A pull request into main is opened at the story gate | LWY-402.2 | text pin: on a live trial the gate's integration-branch convention and "The plan's end" do not run | R1 |
| Keep or Drop is asked twice, or never | LWY-402.2 | text pin: raised only when no `# Trial: keep or drop` comment exists; raised at the story gate on `done` | R1 |
| Something is deleted before the answer is Drop | LWY-402.3 | text pin: every delete sits under "Drop", which opens with the answered escalation; scratch-repo run answered Keep leaves every branch | R1, R3 |
| Keep merges, or pushes to main | LWY-402.3 | text pin: no `gh pr merge` and no push to the integration branch in `trial.md`; `no-markers`-style scan of the file | R1 |
| Drop discards a person's uncommitted work | LWY-402.3 | scratch repo with a dirty file: Drop stops, the file is unchanged | R3 |
| Drop removes a hook the install did not write | LWY-402.3 | scratch repo with a different `pre-push`: it is still there after Drop | R3 |
| Drop deletes on the remote | LWY-402.3 | text pin: the remote commands are printed, never run; scratch repo with a bare remote, its refs unchanged | R1, R3 |
| A trial over a setup in use is never run | LWY-402.1 | text pin: `SKILL.md` sends `changed` with `start` `trial` to `trial.md`; a real run in a scratch repo set up at version 1: one commit on the trial branch, `main` unchanged, the version `applied` | R1, R3 |
| The process of the setup in use is lost | LWY-402.1 | text pin: the `# Process before the trial` comment stands before the process write; a second trial after an unkept one repeats the first one's definition | R1 |
| A branch left by a kept trial is taken for this one's | LWY-402.1 | text pin: this install's only with this version's number; a merged one is cut anew | R1 |
| Drop leaves the product on the trial's setup | LWY-402.3 | scratch run over a version 1: after Drop `process get` equals the definition before the trial, and the latest version is `applied` with version 1's answers | R1, R3 |
| Drop removes the guard of the setup in use | LWY-402.3 | version 1 with `unattended` true: the hook is still there | R1, R3 |
| Drop overwrites a newer setup | LWY-402.3 | text pin: no save when the latest version is not the trial | R1 |
| A stopped agent never acts | LWY-402.3 | text pin: the install's "which run this is" has the row for an answered Keep or Drop with `kept` null | R1 |

## Sweeps

### Read paths

- `setup get` (the setup issue's ref, `answers.trial`, `settled.trial`): read by the install (LWY-402.1), by `run`
  at the story gate (LWY-402.2) and before acting (LWY-402.3). Each named in the text pins above.
- `.sdlc/leeway.md`, `trial-branch:`: read by `run` only. `sync-repo` never touches the binding
  (`scaffold/leeway.md.tmpl:3-4`), so it needs no change; a pin in `trial-install.test.mjs` asserts `sync-repo`'s
  skill does not name the line.
- The setup issue's comments and escalations (`issue get`): read for the `# Trial story` and
  `# Trial: keep or drop` comments.

### Blast radius

- `plugin/test/install-commits-setup.test.mjs` pins the branch `chore/leeway-sdlc-setup` and "never on the
  integration branch": unaffected for a setup that is not a trial; LWY-402.1 adds the trial case beside it.
- `plugin/test/plan-branch-current.test.mjs` and `plan-branch-current-more.test.mjs` pin "Story start" and the plan
  branch rules: LWY-402.2 changes that section's wording and reruns both.
- `plugin/test/skills-wait.test.mjs` lists every raise site in a skill that waits: LWY-402.1 (the story question,
  the branch question), LWY-402.2 (Keep or Drop) and LWY-402.3 (the pull request's address) each add theirs.
- `plugin/test/run-waits.test.mjs` pins `run`'s raise sites: LWY-402.2.
- `plugin/test/install-questions.test.mjs` pins the numbered interview: unaffected, because the trial's questions
  are not numbered interview questions; LWY-402.1 runs it.
- `scripts/build-targets.mjs --check`: `targets/agents` is generated from `plugin/`, so every task regenerates it
  (`node scripts/build-targets.mjs`) and the check passes.
- `plugin/test/description-length.test.mjs` and `skill-descriptions.test.mjs`: unaffected, no description changes.
- No rate limit or cap in the touched text. `gh` is optional everywhere it is named.

### Completeness

- No screen, so no phone frame.
- No migration.
- `run` keeps the plan branch current, merging the integration branch into it before the run starts, and reads
  "blocked by" as merged into the plan branch, not as a person's step.
