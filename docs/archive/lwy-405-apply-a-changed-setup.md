# LWY-405: apply a changed setup

The design doc for LWY-405 of the project "leeway-sdlc 0.4.0" (plan branch `feat/p_3053d7c3-leeway-sdlc-0-4-0`, in
`leeway-run/leeway-sdlc`). The web half is the second save of LWY-395, which files the issue this run reports on.
Board: the onboarding canvas, the setup-record contract ("a later version"). No screen.

It builds on LWY-171: `plugin/scripts/setup-mode.mjs` prints `mode: "changed"` when the repo's binding has
`setup-version:` below the product's latest version, and until this story the skill names LWY-405 there and stops.
It reuses LWY-171's mapping from answers to the process, LWY-401's step reporting and LWY-184's resume.

## Decisions it rests on

- **LWY-408 e2**: the binding's `setup-version:` against the latest version says this is a changed setup, and the
  install writes the new number when it has applied it.
- **LWY-405 e1**: each version after the first has its own issue, "Apply setup version N", filed by Save with no
  sub-issues. It is `setup.issue` of that version.
- **LWY-405 e2**: applying a version adds wiring for agents newly picked and removes none. The closing summary
  names the files of agents no longer picked.
- **LWY-393 e8**: `setup.update` moves the state or settles values, never both; only the latest version moves.
- **LWY-171 e4, e5**: the budget is the setup's or none; questions go where the setup says.

## What is compared

`M` is the binding's `setup-version:`, `N` the latest version. The run reads both rows
(`setup get <KEY> --version=<M>` and `--version=<N>`) and compares their `answers`. Versions between them are
never applied. They are read for one thing: a trial that was not kept, which left its own process ("After a trial that was not
kept", below). A bare `--version` is the CLI's own flag and sends nothing, so the number is always written `--version=<N>`.

The comparison is a script, `plugin/scripts/setup-diff.mjs`, with a wrapper `plugin/bin/leeway-sdlc-setup-diff`
and a copy in the kit, as `raise.mjs` has. `<setup-diff> <answers-M.json> <answers-N.json>` prints one JSON line
`{changed: [<answer>…], owes: [<effect>…], agentsAdded: […], agentsDropped: […], notApplied: [<answer>…]}`. It
makes no call and no write. Exit 0 with the line; 1 on a wrong call or a file that is not an answers object.

| Answer that differs | `owes` | What the run does |
|---|---|---|
| `building` | `process` | the preset write, or the in-between round, exactly as LWY-171's "The process from the setup" |
| `unattended` | `process`, `guard` | `unattended` on every `build` step; the guard, below |
| `budget` | `process` | `params.budget` on every `build` step, removed when the new answer is `null` |
| `questions` | `binding` | what LWY-171 writes for this answer, by the same lines |
| `filingWork` | `binding`, `block` | the binding's `filing-work:` line and the managed block's filing rule |
| `friction` | `binding` | the project is created when the product has none; the binding's `friction-project:` line |
| `agents` | `wiring` | below |
| `start`, `trial`, `vision`, `shapedBy`, `workSource`, `instructionsFile` | none | listed under `notApplied`; the closing comment names each as changed on the web and not applied by this run |

An answer that is equal in both versions owes nothing, whatever the repo or the process holds today: a process a
person tuned with `sdlc-tune` since is kept wherever the answers did not change.

## The run

In a new file `plugin/skills/sdlc-install/references/changed-setup.md`, read on `mode: "changed"`:

1. **The admin check, which is also the start.** `<cli> setup update <KEY> --version=<N> --state applying`.
   `not_found` after a `setup get` that worked means this person may read the setup and not save it: say that
   version N waits for an admin of the product to apply it, write nothing, and carry on as a teammate's run
   against what the repo holds (LWY-404), which writes nothing either (AC-3).
2. **The issue** is version N's `setup.issue`. LWY-184's marks go on it. For each entry of `owes` the run adds one
   step under it and moves it as LWY-401 says: "Change the process", "Update the repo's Leeway files", "Add the
   pre-push guard", "Add wiring for <agent>".
3. **Nothing differs** (`owes` is empty): a comment on the issue says no answer that changes the repo or the
   process differs, with `notApplied` listed; then steps 6 and 7. No step is added.
4. **The process first.** It is the only write that can be refused. On `process_in_use` the run writes nothing
   else, in Leeway or in the repo, and raises one question on the issue naming the refs the server named: *I have
   moved them: try again*, or *Leave version N unapplied*. The state stays `applying`, and the next paste carries
   on from here (LWY-184).
5. **The repo's files**, only those `owes` names: the binding's lines, the text between the managed block's
   markers, the guard, new wiring. **Never** the floor, `.sdlc/CONFIG.md`'s lanes and doc map, a contract doc or
   the templates: none of them is opened for writing.
6. **The binding's number.** `setup-version: <N>` replaces the old line. This is written on every changed setup,
   an empty difference included, so the next person's paste is a teammate's.
7. **The commit and the end.** The changed paths are committed on `chore/leeway-sdlc-setup-v<N>`, by the lines of
   "Commit the setup" (`SKILL.md:467-486`): staged by path, nothing pushed. Then
   `<cli> setup update <KEY> --version=<N> --state applied`, the closing comment on the issue, and the issue done.

**After a trial that was not kept.** A setup saved while a trial over a setup in use still waited (LWY-398 e11, LWY-395 e13) finds
the trial's process on the product, and the answers of `M` and `N` may be equal. So when a version between `M` and `N` is a trial
whose `kept` is not true and its issue has a comment opening `# Process before the trial` (LWY-402), the process is owed: that
definition is written back first, in step 4, and what `N` changes is applied on top, as one write.

**A new version that is a trial** is run by LWY-402, which uses this run on the trial's branch.

**Questions.** Only the ones a changed answer reopens: the in-between round when `building` became `between`, and
a wiring merge that needs a person. Each goes where version N's `questions` answer says.

## The guard and the wiring

- **`unattended` became true:** the guard is written as the first setup writes it under LWY-171 (no question;
  with something in the way, no write and the closing comment says an unattended run cannot start).
- **`unattended` became false:** the hook is left where it is. The closing comment says it is still there and
  gives the line that removes it.
- **`agentsAdded`:** for each, what "Then write the wiring" (`SKILL.md:339-347`) writes for an agent, by reference.
- **`agentsDropped`:** nothing is deleted. The closing comment lists, per agent, the files of its
  `kit/wiring/<agent>/` that are in the repo, as paths a person may remove (e2).

## Boundaries

- Filing "Apply setup version N", and what the page shows: LWY-395, LWY-397.
- `setup-mode.mjs`, the mapping from answers to the process, the in-between round, the questions marker: LWY-171.
- Step reporting and marking applied: LWY-401. Resume: LWY-184.
- A changed `start` (a trial becoming a full setup, say) is not a changed setup's job; it is named and left. A start that
  becomes `trial` is LWY-402's (LWY-398 e11).

## Tradeoffs

- **A script for the difference.** A model comparing two JSON objects by eye is the likeliest place to miss a
  change. The script is small, has no network call, and each row of the table is one test.
- **Compared against version M's answers, not against the repo.** It keeps a person's later tuning, and it means
  a repo that drifted from version M is not repaired here. `sync-repo` and `sdlc-tune` are the tools for that.
- **The process is written before the files, and the state is `applying` meanwhile.** A refusal leaves the repo
  untouched, at the cost of a version that reads "applying" on the web until the person answers.
- **Changed answers that owe nothing are only named.** The person sees on the issue that, for example, the vision
  text changed on the web and the repo's `docs/VISION.md` was not rewritten.
- **A commit even when nothing differs.** One line changes. Without it every later paste would be a changed setup.

## Sequence

1. LWY-405.1: `setup-diff.mjs` and its wrapper.
2. LWY-405.2: `references/changed-setup.md`: the admin check, the issue's steps, the process, the binding and
   block, the number, the commit. Blocked by 1.
3. LWY-405.3: the guard and the wiring on a changed setup. Blocked by 2.

LWY-405.2 is blocked by LWY-171's `setup-mode.mjs`, first-setup and process tasks, LWY-401's step task and
LWY-184's resume task; LWY-405.1 by none.

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| A changed answer is missed | LWY-405.1 | `plugin/scripts/setup-diff.test.mjs`: one test per row of the table, the two fixtures differing in that answer only | R1 |
| An unchanged answer is applied again | LWY-405.1 | the same file: equal fixtures give empty `changed` and `owes`; a fixture differing only in key order or in an array's order of `agents` gives empty too | R1 |
| A dropped agent is treated as added | LWY-405.1 | a fixture that drops one agent and adds another: each in its own list | R1 |
| The floor or a doc is rewritten | LWY-405.2 | `plugin/test/changed-setup.test.mjs`: the file names no write to the floor, a contract doc, the templates or `.sdlc/CONFIG.md`'s lanes; and a real run, `git diff --stat` of the commit lists only owed paths | R1, R3 |
| A person who may not save applies it | LWY-405.2 | text pin: the first write is the `applying` call and `not_found` there ends every write | R1 |
| A trial's process stays after a newer setup replaced the trial | LWY-405.2 | text pin: an unkept trial between the two versions makes the process owed, its `# Process before the trial` written back first, also when `owes` is empty | R1 |
| A refused process leaves the repo half changed | LWY-405.2 | text pin: the process write precedes every file write, and `process_in_use` writes nothing else; real run against a product with a stranded issue, `git status --porcelain` empty | R1, R3 |
| An empty difference leaves the binding behind | LWY-405.2 | text pin: the number is written when `owes` is empty | R1 |
| The state and a settled value go in one call | LWY-405.2 | text pin: no `setup update` line carries both `--state` and `--settled` | R1 |
| Wiring is deleted | LWY-405.3 | text pin: no `rm`, `git rm` or delete in `changed-setup.md`; the dropped agents' files are listed | R1 |
| The guard is removed, or asked about | LWY-405.3 | text pin: `unattended` false leaves the hook; true raises no question | R1 |

## Sweeps

### Read paths

- `setup get --version <M>` and `--version <N>`: LWY-405.2, fed to `setup-diff`.
- `.sdlc/leeway.md`, `setup-version:`: read by `setup-mode` (LWY-171), written by LWY-405.2.
- `process get`: LWY-405.2, before and after the write.
- `kit/wiring/<agent>/`: LWY-405.3.

### Blast radius

- `scripts/targets.mjs` and `scripts/build-targets.test.mjs` list the scripts and wrappers copied into the kit:
  LWY-405.1 adds `setup-diff` there, as LWY-171 adds `setup-mode`.
- `.github/scripts/check-manifests.mjs`: run by LWY-405.1, since a new `bin/` wrapper is a shipped file.
- `plugin/test/install-own-scripts.test.mjs` pins which scripts the install runs from its own copy outside Claude
  Code: LWY-405.1 adds the new one to its list.
- `plugin/test/install-commits-setup.test.mjs` pins the first setup's branch name: unaffected; LWY-405.2 pins the
  versioned name in its own file.
- `plugin/test/skills-wait.test.mjs`: one new raise site, the `process_in_use` question (LWY-405.2).
- `plugin/test/friction-project.test.mjs` pins the binding's friction line: LWY-405.2 runs it.
- `scripts/build-targets.mjs --check`: every task regenerates `targets/agents`.
- The process body's 16,384-byte cap (`SKILL.md:245`) applies to the adjustment write as it does today.

### Completeness

- No screen, so no phone frame.
- No migration.
- `run` keeps the plan branch current, merging the integration branch into it before the run starts, and reads
  "blocked by" as merged into the plan branch, not as a person's step.
