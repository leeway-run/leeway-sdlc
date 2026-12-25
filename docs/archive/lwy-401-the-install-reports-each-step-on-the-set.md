# LWY-401: the install reports each step on the setup issue

The design doc for LWY-401 of the project "leeway-sdlc 0.4.0" (plan branch `feat/p_3053d7c3-leeway-sdlc-0-4-0`).
It makes an install from a setup (LWY-171) drive the steps that Save filed under the setup issue (the app's
LWY-395), so a person follows setup on the "Leeway setup" project page (the app's LWY-397). It adds no screen and no
script: it is text in `plugin/skills/sdlc-install/references/`, read by the install, and pins on it.

## Decisions it rests on

- **LWY-395 e1, e2, e3** and its design: version 1 files "Set up the repo with Leeway" with five sub-issues, all
  `backlog`, and a standing issue "Process changes and questions". The five, in order: install the CLI and sign in;
  install leeway-sdlc for the picked agents; read the setup and the repo; write the floor and the docs; read the
  process back and report. The app's doc says "LWY-401 reports against these".
- **LWY-405 e1**: a later version files one issue with no steps; the agent adds them. That is LWY-405's; this story
  reports on a first setup, and its rules for an added step are the ones LWY-405 uses.
- **LWY-393 e6**: the gate the install finds is reported on the setup issue.
- **LWY-404 e1**: the pre-push guard goes on a teammate's clone without asking, so no follow-up issue for it is
  filed (LWY-404 AC-3).
- **LWY-408 e2**: the version is marked `applied` on the server at the end.
- **LWY-184**: the resume. Its marks are comments on the install's issue; this story says where they go when the
  question has a step of its own.
- The story's two open questions for dev, settled by reading:
  - *Can the install mark a step with what the CLI has?* Yes. `leeway issue update <ref> --status
    <backlog|ready|in_progress|in_review|blocked|done|cancelled>`, `leeway issue create --parent`, `leeway
    dependency add <ref> <blockedBy>` and `leeway comment add` are in the installed CLI. Nothing new is needed.
  - *The first two steps happen before sign-in.* Marking them done afterwards is enough. Each gets one comment
    saying it was done before the install could reach Leeway; no time is invented for it.

## Which step is which

The install finds the filed steps by their place, not their title: the setup issue's sub-issues in ref order,
`<ref>.1` to `<ref>.5`. Titles are the app's to word and may change; the order is the contract.

| Step | Filed as | What the install does in it | Skill steps |
|---|---|---|---|
| 1 | install the CLI and sign in | nothing: marked done on arrival | before the skill |
| 2 | install leeway-sdlc for the picked agents | nothing: marked done on arrival | before the skill |
| 3 | read the setup and the repo | `setup-mode`, the `applying` write, detection, the binding read, and a comment with the findings: the gate, the lanes CI lacks with their times, the docs mapped | 1 to 3 |
| 4 | write the floor and the docs | the process from the setup, then the plan (posted here) and every file | 5 and 6 |
| 5 | read the process back and report | the checks, the commit, the process read-back, the closing list as a comment | 7 |

- **Fewer than five sub-issues**, or a setup issue with none (a server that has not shipped LWY-395): the install
  reports in comments on the setup issue alone, says so once, and moves no step.
- **A step it did not file and did not add** is never touched.

## How a step moves

- **Start**: `issue update <step> --status in_progress --as <alias>/agent`. The setup issue itself goes to
  `in_progress` with step 3.
- **Finish**: one comment saying what was done, then `--status done`. Never before the step's last write is read
  back.
- **Failed**: a comment opening `# Failed: <what>` with the command and its error, `--status blocked`, and the
  install stops. The step is not done.
- **Waiting**: a comment opening `# Waiting on <ref> <eN>: <the question in one line>` (or `# Waiting: <what>` for
  anything that is not a question), `--status blocked`. On a resume that finds the wait over, the step goes back to
  `in_progress` and carries on.
- **A resume** reads each step's status first: a `done` step is not run again (LWY-184's progress marks say the same
  from the other side; where they disagree the mark wins and the status is corrected).
- Every write is to the setup issue or one of its sub-issues, or a follow-up created with the product's
  `setupProjectId`. Nothing is written in another project.

## A decision gets a step of its own

Each question the install must ask (LWY-171, "What may still be asked", and the process questions) is raised on a
step added for it, not on the setup issue.

- **Added** at the end of step 3, when detection has shown what is open: `issue create <KEY> --parent <setup ref>
  --title "Decide: <what>" --type <the steps' type> --status blocked`, one per question. The six settings of an
  in-between setup are one decision, the process, and share one step, "Decide: the process mix", with six
  escalations. A question that arises later (a process in use) gets its step when it arises.
- **The question is raised there.** LWY-184's `# Install question <id>` comment and its escalation go on the
  decision step. The resume therefore reads the setup issue and its sub-issues (`issue get <ref> --json`,
  `subIssues[]`, then each `Decide:` step): a sentence added to LWY-184's section for an install from a setup.
- **What waits says so.** `dependency add <step 4> <decision step>` for every decision, and `<step 5> <decision
  step>` too, since step 5 cannot start before step 4. The page then shows which steps wait on which.
- **Answered**: one comment with the answer taken, then `--status done`.
- **With `questions: "terminal"`** the step is still added, the question is asked in the terminal, and the answer is
  posted on the step before it is marked done. The record is the same either way.
- **Nothing open, no step added.**
- **`issue_limit`** on a create: the question is raised on the setup issue instead, and the closing list says the
  product is at its cap.

## The branch

The install's commit goes to `chore/<setup ref lower>-leeway-setup`, as boards C08 and C09 draw it
(`chore/bc-1-leeway-setup`), not `chore/leeway-sdlc-setup`, so the project page lists the branch under the setup
issue. An install with no setup keeps today's name.

## The end

In this order, after step 5's commit. The `applied` write is last, so a failure anywhere before it leaves the
paste a first setup (`setup-mode`, row 10) and pasting again carries on:

1. Step 5 `done`.
2. Two follow-up issues in the "Leeway setup" project (`--projectId <setupProjectId>`), owned by the person signed
   in (`whoami`), `backlog`: "Write the first recipe" and "Write the first gotcha", each naming the doc the install
   mapped or created for it and saying what a first entry is. Board C09 counts them: two issues become four. Each is
   looked for by title in the project before it is created, and is not filed when the repo's own doc already holds
   an entry.
3. No follow-up for the pre-push guard (LWY-404).
4. The setup issue `done`.
5. `setup update <KEY> --version <N> --state applied` (the call is LWY-171's; this fixes its place).

## Boundaries

- No change to the app. The titles and summaries of the five steps stay in the app's
  `apps/app/src/shared/setup-steps.ts`.
- What the project page shows is the app's LWY-397.
- A changed setup's steps are LWY-405; a teammate's paste moves no step (LWY-404); a trial's Keep or Drop question
  is LWY-402.
- An install with no setup reports as today.

## Tradeoffs

- **By place, not by title.** A title match would break on a copy edit in the app. Place breaks only if the app
  files them in another order, which the app's own test should hold (see "Completeness").
- **Decisions as steps cost issues.** A careful repo can add up to eight. They are what the board draws, and each
  keeps its question, options and answer apart from the others.
- **The mix is one step with six escalations.** Six steps for one decision would bury the five real ones.
- **`blocked` for both failed and waiting.** The CLI has no closer status; the comment's first line tells them
  apart, and the page shows the comment.

## Sequence

1. LWY-401.1: the five steps move. Blocked by LWY-171.2.
2. LWY-401.2: decisions as added steps. Blocked by 1 and LWY-171.3.
3. LWY-401.3: the end, the follow-ups and the branch. Blocked by 1.

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| A step is marked done before its work | LWY-401.1 | `plugin/test/setup-steps.test.mjs`: the Finish rule says after the last write is read back; steps 1 and 2 are the only ones done on arrival | R1 |
| A failed step reads as done | LWY-401.1 | the pin on Failed: `blocked`, a `# Failed:` comment, and stop | R1 |
| The install moves an issue it did not file | LWY-401.1 | the pin: only `<ref>.1` to `<ref>.5` and steps it added; with fewer than five it moves none | R1 |
| A write lands outside the "Leeway setup" project | LWY-401.1, LWY-401.3 | the pin: every create carries `--parent <setup ref>` or `--projectId <setupProjectId>` | R1 |
| A stopped install leaves no trace of what it waits on | LWY-401.1 | the pin on Waiting, and that every stop of `from-setup.md` names it | R1 |
| A resume repeats a done step | LWY-401.1 | the pin: status read first; a `done` step is not run | R1 |
| A decision step is added when nothing is open | LWY-401.2 | the pin: "Nothing open, no step added" | R1 |
| The resume misses an answer given on a decision step | LWY-401.2 | `install-resume.test.mjs`: with a setup, the resume reads the sub-issues' question comments | R1 |
| Steps do not say what they wait on | LWY-401.2 | the pin on both `dependency add` lines | R1 |
| A terminal answer is lost | LWY-401.2 | the pin: posted on the step before `done` | R1 |
| The setup reads applied with its issue open or a follow-up missing | LWY-401.3 | the pin on the order of the end: the `applied` write is the last line | R1 |
| A follow-up is filed twice | LWY-401.3 | the pin: found by title in the project before creating | R1 |
| A guard follow-up is still filed | LWY-401.3 | the pin: no such issue (LWY-404 AC-3) | R1 |
| The install commits to a branch the page does not show | LWY-401.3 | `install-commits-setup.test.mjs`: with a setup the branch is `chore/<ref lower>-leeway-setup`; without, unchanged | R1 |
| The generated package differs | every task | `node scripts/build-targets.mjs --check` | R1 |

## Sweeps

### Read paths

- `issue get <setup ref> --json`: `subIssues[]` with each one's ref and status, read at the start and on every
  resume. Pinned in `setup-steps.test.mjs`.
- `product get <KEY> --json`: `setupProjectId`, read once for the follow-ups. Absent on an older server: the
  follow-ups are not filed and the closing list says so.
- `issue list <KEY> <setupProjectId> --json`: read before filing a follow-up, to find one already there by title.

### Blast radius

- `plugin/test/install-commits-setup.test.mjs:22-49` pins `chore/leeway-sdlc-setup`: LWY-401.3 keeps it for an
  install with no setup and adds the setup form.
- `plugin/test/install-resume.test.mjs` (LWY-184): LWY-401.2 adds the sub-issue read.
- `plugin/test/install-from-setup.test.mjs` (LWY-171): its sentence "escalations on the setup issue" becomes "on a
  step of the setup issue"; LWY-401.2 changes the pin with the text.
- `plugin/hooks/leeway-guard.mjs` refuses Leeway writes by a governed subagent only: the install is the
  orchestrator, so `issue update`, `issue create` and `dependency add` pass. No change.
- The app's `apps/app/src/shared/setup-steps.ts` and LWY-397's page read the same five steps: no change there, but
  see "Completeness".
- `RELEASE_NOTES.md`: the 0.4.0 release chore.

### Completeness

- No screen, no migration, no script.
- The order of the five steps is a contract between two repos that no test in either holds today. The app's
  LWY-395.2 should pin that Save files them as `.1` to `.5` in the listed order; that is a line for that task, not
  for this repo.
- An end-to-end try needs the app's LWY-393 and LWY-395 on a server. The tasks here are proven with text pins and
  none waits on the app.
- `run` keeps the plan branch current, merging `main` into it before the run starts, and reads "blocked by" as
  merged into the plan branch, not as a person's step.
