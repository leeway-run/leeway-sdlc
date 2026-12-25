# LWY-184: sdlc-install resumes from its issue

The design doc for LWY-184 (debt) of the project "leeway-sdlc 0.4.0" (plan branch
`feat/p_3053d7c3-leeway-sdlc-0-4-0`). It changes `plugin/skills/sdlc-install/SKILL.md`, and two lines each in
`plugin/skills/plan-implementation/SKILL.md` and `plugin/skills/sdlc-tune/SKILL.md`. LWY-171 (the install reads a
setup) and LWY-401 (the install reports on the setup issue) are built on the resume this adds.

## What is wrong today

- `sdlc-install` says so itself: "**A re-invoke does not resume yet**: this skill has no resume path"
  (`SKILL.md:48`). Re-invoked while an escalation of its interview is open it names them and stops; once none is
  open it "starts the interview over from step 1, and the answers already on the issue are not read back"
  (`SKILL.md:50-51`). `plugin/test/skills-wait.test.mjs:213-219` pins that wording and forbids the word "resumes".
- Nothing on the issue says which question an escalation answered. The questions are numbered 1 to 16 in the skill
  (`SKILL.md:133-212`), but an escalation carries only its text.
- Nothing on the issue says how far the writes got: the process (step 5), the files (step 6), the commit (step 7).
- Two nits filed with it:
  - `plan-implementation` offers *Accept the gaps as written*, after which "the gaps go into the body as `OPEN:`
    lines by the PO's hand" (`plan-implementation/SKILL.md:166-167`). The product check counts "any `OPEN:` line"
    as a gap (`shape-feature/references/gap-checklist.md:74`), so on a type with no shaped step the next run lists
    the accepted gaps again.
  - `sdlc-tune` says to "**note the id it returns**" (`sdlc-tune/SKILL.md:35`) and on resume to find "the noted
    id" (`:39-40`). A new session has no note.

## Decisions it rests on

- The issue's own text: "A resume that reads `escalations[].answer` on the install's issue and carries on from the
  first unanswered question would close it."
- **LWY-408 e2**: for an install from a setup, the repo's `setup-version:` line and the version's state on the
  server say how far a setup got. That is LWY-171's; this story's marks are what an install with a named issue
  reads, with a setup or without one.
- No escalation was raised on LWY-184. The choices below are local to the skill's text.

## The marks

Everything a resume reads is on the install's issue, as comments the install writes. No file in the repo and no
state on the machine: a resume in another clone or another agent reads the same thing.

| Mark, the comment's first line | Written | Means on resume |
|---|---|---|
| `# Install question <id>` | as the comment every interview escalation is tied to (`"comment": cN`) | this escalation is the answer to question `<id>` |
| `# Install progress: process written, version <N>` | after step 5's read-back | step 5 is done: make no `process update`, read the process back and compare the version |
| `# Install progress: plan approved` | when step 6's one yes is in, with the plan's paths under it | the plan was shown and agreed: do not ask again unless the paths differ |
| `# Install progress: files written` | after step 6's last write | step 6 is done: step 7's checks run again, which read every path back |
| `# Install progress: committed <branch> <sha>` | after step 7's commit | the install finished |

- `<id>` is the question's number, `1` to `16`, or one of three names for the questions with no number: `agent`
  ("This repo will be worked in `<agent>`. Right?", `SKILL.md:16-17`), `cli` (the command, step 3.1) and `plan`
  (step 6's one yes). Question 9 raised per mapping is `9: <file>`.
- A question asked in the terminal gets no mark: a terminal install has no issue, and so no resume. The skill says
  so in one sentence where it says what a re-invoke does.

## Where it stands, from Leeway alone

A new section of the skill, before step 1, read on every invoke that names an issue. The first row that fits
decides:

| The issue has | So |
|---|---|
| no `# Install question` and no `# Install progress` comment | a first run: step 1 |
| a `# Install progress: committed` mark | the install on this issue finished. Say so, name the branch and the commit, and stop. A reconfigure is a new run on another issue |
| an open escalation on one of its `# Install question` comments | raise nothing: wait on every open one, as a first run would |
| a `# Install question` comment with no escalation on it | a session ended between the comment and the raise: raise it on that comment, no second comment |
| answered `# Install question` comments | take each `answer.label` and `answer.note` as that question's answer, ask none of them again, and carry on from the first question in the interview's order that has no answer, raising the next round |

Then the progress marks, in order: with `process written`, skip step 5's writes and read the process back; with
`files written`, skip step 6's writes; step 7 always runs in full.

- **Detection always runs again.** It is read-only, and the files written next are filled from it.
- **An answer is never re-derived.** If detection now disagrees with an answer already given, the answer stands and
  the closing list says so in one line.
- **The read is of this issue's own escalations**, the entries whose `ref` is the issue's.

## The two nits

- **An accepted gap is not a gap again.** In `plan-implementation`, step 1: an `OPEN:` line is not listed when the
  story's latest gap escalation was answered *Accept the gaps as written* and the line was in the body before the
  next `# Planning started`. Planning names the accepted lines in the session and carries each into the design
  doc's "Decisions it rests on" as undecided by choice. An `OPEN:` line written after that answer is a gap as
  before.
- **`sdlc-tune` finds its escalation by its comment.** The comment it already posts before raising
  (`sdlc-tune/SKILL.md:27-28`) opens `# Process change: <one line>`. On resume it reads the latest such comment's
  escalation (`comments[].escalation`), not a noted id. "note the id it returns" and "the noted id" go.

## Boundaries

- No script and no hook: the resume is skill text, as `plan-implementation`'s is.
- The interview's questions, their order and what waits on what (`SKILL.md:69-74`) do not change.
- An install from a setup, its modes and its steps on the setup issue are LWY-171 and LWY-401. They use these
  marks on the setup issue unchanged.
- `run`, `shape-feature` and `sync-repo` are not touched.

## Tradeoffs

- **Marks as comments, not a file.** A file in the repo would be read faster and would be wrong in a second clone.
  Comments cost one `issue get` per resume, which the skill makes anyway.
- **A finished install's issue is closed to a re-run.** "Run it again to reconfigure" (the skill's description)
  still holds, on another issue. Reading old answers into a reconfigure would answer today's questions with last
  month's.
- **The accepted-gap rule trusts the escalation's answer.** It adds one condition to the product check. Without it
  *Accept* cannot be used on a type with no shaped step at all.

## Sequence

1. LWY-184.1: the marks.
2. LWY-184.2: the resume. Blocked by 1.
3. LWY-184.3: the two nits. Independent.

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| A resumed install asks an answered question again | LWY-184.2 | `plugin/test/install-resume.test.mjs`: the table's "answered" row says ask none of them again; `skills-wait.test.mjs` no longer forbids "resumes" for the install | R1 |
| A resume raises a second escalation for an open question | LWY-184.2 | the pin on the "open escalation" row: raise nothing | R1 |
| A resume overwrites a process a person changed since | LWY-184.2 | the pin: with `process written`, no `process update` is made | R1 |
| An escalation is matched to the wrong question | LWY-184.1 | the pin: every interview escalation is tied to a comment opening `# Install question <id>`, with the id list | R1 |
| A mark is written before its work is done | LWY-184.1 | the pin on each mark's "after" clause, one assertion per mark | R1 |
| A finished install is run again over its own answers | LWY-184.2 | the pin on the `committed` row: say so and stop | R1 |
| A terminal install claims to resume | LWY-184.2 | the pin: with no issue named there is no resume, and the skill says so | R1 |
| An `OPEN:` line written after the *Accept* answer is skipped | LWY-184.3 | the pin on "written after that answer is a gap as before" | R1 |
| `sdlc-tune` reads another escalation's yes | LWY-184.3 | the pin: the latest `# Process change` comment's own escalation, and "noted id" is gone | R1 |
| The generated package still carries the old text | LWY-184.1, LWY-184.2, LWY-184.3 | `node scripts/build-targets.mjs --check` | R1 |

## Sweeps

### Read paths

- The resume reads `<cli> issue get <ref> --json`: `comments[]` with each comment's `escalation`, and
  `escalations[]` filtered to the issue's own. No other read is added. Pinned in `install-resume.test.mjs`.
- `sdlc-tune` reads the same call (`sdlc-tune/SKILL.md:39`): the pin in LWY-184.3.

### Blast radius

- `plugin/test/skills-wait.test.mjs:213-219` pins "does not resume yet" and forbids `\bresumes\b` in the install:
  LWY-184.2 rewrites that test. Line 207 (the "On every answer" sentence) stays true and stays.
- `plugin/test/escalation-rounds.test.mjs:101-119` pins the rounds: unaffected, because the rounds do not change;
  LWY-184.2 runs it.
- `plugin/test/install-questions.test.mjs:22` counts the numbered questions: unaffected, the marks add no question.
- `plugin/test/shaping-product-check.test.mjs`, `product-check.test.mjs` and `round-trip.test.mjs` pin the product
  check's wording: LWY-184.3 runs them and changes only what its sentence touches.
- `plugin/test/carried-wording.test.mjs:23` pins a `sdlc-tune` sentence: LWY-184.3 keeps it.
- `targets/agents/` is generated from `plugin/`: every task ends with `node scripts/build-targets.mjs` and commits
  the result; `--check` is in each task's evidence.
- `HARNESS.md` for agents that stop instead of waiting says a re-invoke of other skills resumes
  (`scripts/targets.mjs:285-296`). It does not name the install: unaffected.
- `RELEASE_NOTES.md`: the 0.4.0 release chore writes the entry; each task's brief gives its line.

### Completeness

- No screen, no migration, no script.
- `run` keeps the plan branch current, merging `main` into it before the run starts, and reads "blocked by" as
  merged into the plan branch, not as a person's step.
