# LWY-171: the install takes its answers from the setup in Leeway

The design doc for LWY-171 of the project "leeway-sdlc 0.4.0" (plan branch `feat/p_3053d7c3-leeway-sdlc-0-4-0`).
It changes `sdlc-install` so that, given a setup saved on the web, it applies it and asks only what the repo leaves
open. The record it reads is LWY-393's, in the app repo
(`docs/archive/lwy-393-a-product-s-setup-is-saved-in-leeway-and.md` there); this doc restates none of it. It is
built on LWY-184 (the resume). LWY-401 adds the steps on the setup issue, LWY-402 to LWY-405 the other modes.

## Decisions it rests on

- **LWY-171 e1**: this story is the install reading the setup. No diagram.
- **LWY-171 e2**: with no setup named, the terminal interview of 0.3 stays.
- **LWY-171 e4**: an install with no setup writes no budget; the closing summary says how to set one.
- **LWY-171 e5**: "no terminal question during a setup install" is held by a hook for every agent, after a probe of
  each.
- **LWY-408 e2**: a `setup-version: N` line in `.sdlc/leeway.md`, with the version's state on the server, says
  whether a paste is a first setup, a teammate's or a changed setup.
- **LWY-393 e1, e3**: the setup is read and written with `leeway setup get|update`; admins write, members read.
- **LWY-393 e4**: where agents ask is `leeway` or `terminal`.
- **LWY-393 e6**: the gate is not on the record. The install finds it and reports it on the setup issue.
- **LWY-393 e8**: a `setup update` call moves the state or settles values, never both.
- **LWY-394 e2**: three answers are never asked: a product owner shapes, friction goes to a new project "Developer
  experience", the instructions file is patched.
- **LWY-394 e3**: for "Somewhere in between" the agent proposes the mix during install and saves it.
- **LWY-395 e1**: the agent writes the process, not Save.
- **LWY-396 e4, LWY-407 e2**: the prompt names the server and the setup issue's ref.

## How a setup is named

The pasted prompt (LWY-406) ends by running `sdlc-install` with the server and the setup issue's ref. The ref's key
is the product. With no ref, the skill is 0.3's, apart from the budget (below).

## Which paste this is: `setup-mode.mjs`

`plugin/scripts/setup-mode.mjs`, run as `<setup-mode> --server <server> <ref> -- <cli>` from the repo root, with a
wrapper `plugin/bin/leeway-sdlc-setup-mode` and a copy in the kit, as `raise.mjs` has. It reads
`<cli> setup get <KEY> --json` and the repo's `.sdlc/leeway.md`, and prints one JSON line
`{mode, product, version, state, issue, start, repoVersion}`. The first row that fits decides:

| # | Condition | `mode` | The skill then |
|---|---|---|---|
| 1 | the CLI asks for a sign-in | exit 4 | names `leeway login --server <server>` and stops |
| 2 | the product is not found | `not-found` | says the account cannot reach the product, stops |
| 3 | the product has no saved version | `no-setup` | says to save the setup on the web, stops |
| 4 | a binding exists and its `product:` is another key | `other-product` | says which product the repo is bound to, stops |
| 5 | the latest version's `issue` is not `<ref>` | `stale` | names the latest version's issue and says to paste the prompt from the hand-off step again, stops |
| 6 | the binding has `setup-version:` above the latest version | `invalid` | says so, stops |
| 7a | the binding has `setup-version:` below the latest version, whose state is `applied`, and the latest is a trial whose `kept` is not true, or its answers equal the binding's version's | `teammate` | LWY-404 |
| 7 | the binding has `setup-version:` below the latest version, and 7a does not fit | `changed` | LWY-405, or LWY-402 when `start` is `trial` |
| 8 | the binding has `setup-version:` equal to the latest, and the state is `applied` | `teammate` | LWY-404 |
| 9 | no `setup-version:` line, and the state is `applied` | `applied-elsewhere` | says the setup was applied in another checkout and to merge or pull its commit, then paste again; stops |
| 10 | anything else: no line or an equal one, the state `saved` or `applying` | `first` | this story |

- Until LWY-404 and LWY-405 are built, `teammate` and `changed` say which story builds them and stop.
- `start` is the setup's starting point. This story builds `existing-repo`. On `trial` and `new-project` the skill
  says which story builds it (LWY-402, LWY-403) and stops; on `tracker` it says a tracker-only setup installs no
  loop, and stops.
- **Row 7a** is LWY-398 e11's: a trial over a setup in use runs on its own branch while the integration branch stays at its
  version, and a dropped one is followed by a new version with that version's answers (LWY-402, "A trial over a setup in use").
  The binding's version is read with `<cli> setup get <KEY> --version=<M> --json` (a bare `--version` is the CLI's own flag), and
  only when the latest is `applied` and no trial. `start`, `trial` and `vision` are left out of the comparison.
- The script makes no write. Exit codes as `wait-answer.mjs`: 0 with the line, 4 sign-in, 3 Leeway did not answer,
  1 a wrong call.

## A first setup

In `plugin/skills/sdlc-install/references/from-setup.md`, which `SKILL.md` sends to in one paragraph when a setup
is named. The skill's steps keep their numbers.

1. **Say it is being applied, which is also the admin check.** `<cli> setup update <KEY> --version <N> --state
   applying`. It is the install's first write. `not_found` here, after a `setup get` that worked, means the person
   may read the setup and not save it: say that an admin runs the first setup, write nothing, stop (AC-1). On a
   resume the same call is `applying` to `applying`, which the server accepts.
2. **The install's issue is the setup issue.** LWY-184's marks and resume apply to it unchanged.
3. **Detect** (step 2), then bind (step 3) with the product from the ref: `product create` is never called.
4. **The interview is replaced by the answers.** None of these is asked:

   | Today's question | From the setup |
   |---|---|
   | existing repo or new project (step 1) | `start` |
   | which agent | the agent running. Its id not among `agents` is not a question: the closing list says it was not one of those picked |
   | 1, the product | the ref's key |
   | 2, what is built | `building`: `mvp` and `maintained` are the presets; `between` is the mix, below. Never "(d) keep what is there": the setup is the answer the skill's rule asks for before overwriting a process (`SKILL.md:147`) |
   | 3 and 4, types and steps | the preset's, or the mix |
   | 5, unattended | `unattended`, set on every `build` step |
   | the budget | `budget`, set as `params.budget` on every `build` step; `null` writes none |
   | 10, patch or paste | patch (`instructionsFile`) |
   | 11, filing work | `filingWork`; the record's `plan-project` is written as `plan-implementation`, the name the skill already treats as the same answer (`SKILL.md:379-380`) |
   | 12, the friction project | the project named "Developer experience", created when the product has none; no question |
   | step 6's one yes | not asked: see "The plan is posted" |

5. **What may still be asked** is what board C06 lists, each only on its condition:

   | Question | Asked only when |
   |---|---|
   | 6, the gate | CI gives no command, or more than one candidate. With exactly one, it is a finding, reported on the setup issue (LWY-393 e6) |
   | 7, lanes CI lacks | never: a finding, reported with each lane's measured time |
   | 8, the evidence directory | as today: non-obvious or gitignored |
   | 9, doc mappings | as today: an ambiguous mapping |
   | 13, what the block repeats | as today |
   | 14, branch prefixes | as today |
   | 15, blocking rungs | as today |
   | 16, the pre-push guard | never. With `unattended` true, no guard that counts and nothing in the way, the install writes and tries the guard: board C04 told the person the agent sets one up. With something in the way, today's text applies: no offer, and the closing list says an unattended run cannot start |

   A repo that meets none of the conditions is asked nothing.
6. **Where they are asked.** With `questions: "leeway"`, each is an escalation on the setup issue, raised and
   waited on as the skill's "Where the human is asked" says, and nothing is asked in the terminal. With
   `"terminal"`, they are asked in the terminal, one at a time, and each answer is posted on the setup issue as a
   comment so the record is not lost.
7. **The process** (step 5), below.
8. **The plan is posted, not asked.** Step 6 posts its plan (every path with `create`, `map` or `patch`, each patch
   as a diff, the branch and the commit) as the comment that carries LWY-184's `# Install progress: plan approved`
   mark, then writes. The person agreed on the review screen to the agent doing this; the commit is on a branch of
   its own and nothing is pushed.
9. **The binding** gains `setup-version: <N>`, written with `.sdlc/leeway.md` in step 6
   (`scaffold/leeway.md.tmpl` gains the line and two sentences on what it is).
10. **The end.** After step 7's commit: `<cli> setup update <KEY> --version <N> --state applied`. The closing list
    goes to the terminal and, as one comment, to the setup issue.

## The process from the setup

- `mvp` or `maintained`: `<cli> process update <KEY> --preset <it>`, then one adjustment write that sets
  `unattended` and, when the setup has one, `params.budget` on every `build` step, then the read-back.
- **In use.** `process_in_use` on the preset write: write nothing more to the process, and raise one question on
  the setup issue naming the refs the server named (AC-2), with the options to move them first or to keep the
  process the product has. With `questions: "terminal"`, the same question in the terminal.
- **Between.** Start from the `maintained` definition. Board C03's table has six rows that are settings: tests
  before code (`redTests`), review (`review`), rounds before it stops (`roundCap`), a design doc for a feature
  (`designDoc`), a person checks the plan (the `gate` step after `plan`), and the path a feature takes (the `shape`
  and `shaped` steps, and the last manual step). Its seventh row, cost per story, is what the others cause and is
  stated in each question's tradeoff. For each of the six, propose a setting from what detection shows (no CI
  running tests proposes no red tests), and ask all six in one round, on the setup issue or in the terminal as the
  setup says. Then write the definition once, read it back, and save what was read back:
  `<cli> setup update <KEY> --version <N> --settled "$(cat <file outside the repo>)"`, the file holding
  `{"mix": <the definition>}`.
- No budget default. `SKILL.md:218-222` and step 5.4 (`:248-251`) go, for every install: with a setup the budget is
  the setup's, and without one none is written (LWY-171 e4). Step 7's closing list says, for an install with no
  setup, that a budget can be set in the product's process with `sdlc-tune`.

## No question in the terminal: the hook

While a setup whose `questions` is `leeway` is being applied, the agent's tool for asking the person is refused.

- **The marker.** `plugin/scripts/questions-marker.mjs on|off|status` writes `.sdlc/.questions/leeway` as
  `{since, until}`, four hours by default, in the form of `hooks/adapters/governed.mjs`. It is a directory of its
  own because a live marker in `.sdlc/.governed/` makes the guard judge every shell call as a subagent's
  (`governed.mjs:8-9`). The install turns it on after step 1 above and off at the end and on every stop. The
  install adds `.sdlc/.questions/` to `.gitignore`, and never stages it.
- **Claude Code.** `plugin/hooks/question-guard.mjs`, on `PreToolUse` with the matcher `AskUserQuestion` in
  `plugin/hooks/hooks.json`. With a live marker it exits 2 and says to raise the question on the setup issue; with
  none it exits 0. `AskUserQuestion` is the one tool for it there.
- **Every other agent.** `plugin/hooks/adapters/questions.mjs <agent>`, the same decision, wired on the agent's
  hook for its question tool by `scripts/targets.mjs` (a new `questionTool` field). The tool's name, and whether
  the agent's hooks fire for it and can refuse it, come from a probe of that agent, recorded under a new "Asking
  the person" heading in `docs/targets/<id>.md`. One task per agent.
- **An agent with no such tool**, or whose hooks do not fire for it, gets no hook: its page says so, its
  `questionTool` stays null, and the rule is held there by the skill's text and a pin.
- **An agent that could not be probed** because it is not installed where the task runs is not guessed at: its
  page says not probed, `questionTool` stays null, and the 0.4.0 release notes name it.
- A question an agent types as plain text and ends its turn on cannot be refused by any hook. The skill's text
  forbids it, and a pin holds the text.

## Boundaries

- No change to the app. The plugin calls `leeway setup get` and `leeway setup update`, which exist once LWY-393
  has shipped; `setup-mode.mjs` answers `not-found` on a server without them and the skill says the server is too
  old.
- Step statuses on the setup issue, decision steps and the setup issue's own status are LWY-401's.
- `sync-repo`, `run` and `plan-implementation` are not touched. What `questions: "terminal"` means for them is not
  part of this story: it decides where the install's own questions go.
- The prompt and `agents.json` are LWY-406's.

## Tradeoffs

- **A script for the mode, text for the rest.** Ten conditions in prose would be read differently by each agent; a
  script is tested per condition. The rest of the install is judgment over a repo, which is what a skill is for.
- **The plan is not confirmed.** One fewer stop, on a write that lands on a side branch. A person who wants to see
  it first reads the comment before merging the branch.
- **The setup overwrites a process a person edited.** The review screen said so. `process_in_use` still stops it.
- **The marker is a file in the checkout.** A crashed install leaves it for at most four hours; it refuses only the
  question tool, never a shell call, so nobody is locked out of work.
- **Hooks after probes cost a task per agent**, four of which cannot be run on a machine with only Claude Code and
  OpenCode installed. That is what LWY-171 e5 chose over a hook on Claude Code alone.

## Sequence

1. LWY-171.1: `setup-mode.mjs`. No blocker.
2. LWY-171.2: a first setup in the skill. Blocked by 1 and LWY-184.2.
3. LWY-171.3: the process from the setup, and the mix. Blocked by 2.
4. LWY-171.4: no budget without a setup. No blocker.
5. LWY-171.5: the marker, the Claude Code hook, the adapter and the probe's procedure. Blocked by 2.
6. LWY-171.6 to LWY-171.11: one probe and wiring per agent (OpenCode, Codex, Copilot, Gemini, Cursor, Grok). Each
   blocked by 5.

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| A paste is taken for the wrong kind | LWY-171.1 | `plugin/test/setup-mode.test.mjs`: one fixture per row of the table, each differing from `first` in that one condition | R1 |
| The script writes to Leeway | LWY-171.1 | the fake CLI records every call: only `setup get` and `whoami` are made | R1 |
| A member who cannot save gets files written | LWY-171.2 | the pin: `setup update … --state applying` is the first write, and `not_found` there stops with nothing written | R1 |
| An answer the setup holds is asked again | LWY-171.2 | the pin on the table of step 4: each row says not asked; `install-from-setup.test.mjs` | R1 |
| A repo that agrees with everything is still asked | LWY-171.2 | the pin: question 6 only on none or several candidates; 7 and 16 never; step 6's yes not asked | R1 |
| A question goes to the terminal when the setup says Leeway | LWY-171.2, LWY-171.5 | the pin on step 6; the hook's test with a live marker | R1 |
| A terminal answer leaves no record | LWY-171.2 | the pin: each terminal answer is posted on the setup issue | R1 |
| A product is created, or another product bound | LWY-171.2 | the pin: `product create` is never called with a setup; `setup-mode`'s `other-product` row | R1 |
| A budget nobody chose is written | LWY-171.3, LWY-171.4 | `run-budget.test.mjs` and `budget-notice-more.test.mjs` rewritten: no `8000000` in the install | R1 |
| The process is written over open issues | LWY-171.3 | the pin: on `process_in_use` nothing more is written and one question names the refs | R1 |
| The mix saved is not the process written | LWY-171.3 | the pin: `settled.mix` is the definition read back, never the answers | R1 |
| `setup update` is called with both a state and settled values | LWY-171.3 | the pin: the two are separate calls (LWY-393 e8) | R1 |
| The marker blocks shell calls | LWY-171.5 | `guard.test.mjs`: a live `.sdlc/.questions/leeway` leaves `decide()` unchanged for a shell call | R1 |
| The hook refuses a question outside a setup install | LWY-171.5 | `question-guard.test.mjs`: no marker, and an expired marker: exit 0 | R1 |
| A crashed install leaves the tool refused for good | LWY-171.5 | the expired-marker case above, and `questions-marker.mjs status` | R1 |
| The marker is committed | LWY-171.5 | the pin: `.sdlc/.questions/` in the `.gitignore` lines; `install-commits-setup.test.mjs` still stages by path only | R1 |
| A hook is wired for a tool name nobody measured | LWY-171.6 to LWY-171.11 | `scripts/build-targets.test.mjs`: an agent has a `questionTool` only when its page has an "Asking the person" section that names it | R1 |
| The generated package differs | every task | `node scripts/build-targets.mjs --check` | R1 |

## Sweeps

### Read paths

- `<cli> setup get <KEY> --json`: read by `setup-mode.mjs` (tests in LWY-171.1) and by the skill for the answers
  (pins in LWY-171.2).
- `.sdlc/leeway.md`: `setup-mode.mjs` reads `product:` and `setup-version:`; a binding with neither line and no
  binding at all are two fixtures.
- `<cli> process get <KEY> --json`: the read-back, as today (`SKILL.md:252`).
- The marker: read by `question-guard.mjs` and `adapters/questions.mjs` only; the guard does not read it (hazard
  row above).

### Blast radius

- `plugin/test/run-budget.test.mjs:108-141` pins the default budget's three passages and the closing list's
  sentence; `budget-notice-more.test.mjs:12-20` pins its description: LWY-171.4 rewrites both.
  `run-budget.test.mjs:193-204` allows `2,000,000` only in a conversion: unaffected.
- `plugin/test/install-questions.test.mjs:22` counts sixteen questions: unaffected, the numbered list stays for an
  install with no setup.
- `plugin/test/install-guard.test.mjs` pins question 16 and its ending: the text stays for an install with no
  setup; LWY-171.2 runs it and adds no second offer.
- `plugin/test/install-commits-setup.test.mjs:22` pins "the plan the person approves names the commit": stays true
  without a setup; LWY-171.2 adds the posted-plan sentence beside it.
- `plugin/test/filing-work.test.mjs:28` pins the binding template's `filing-work:` line: LWY-171.2 adds a line and
  keeps that one.
- `plugin/test/bin-wrappers.test.mjs:16,39,65`, `.github/scripts/check-manifests.mjs:36` and
  `scripts/build-targets.mjs` (the kit's `scripts/` list) each list the plugin's scripts by hand: LWY-171.1 adds
  `setup-mode`, LWY-171.5 adds `questions-marker`. `plugin/HARNESS.md` and `harness()` in `scripts/targets.mjs`
  gain the two lines under "Running the plugin's scripts".
- `plugin/hooks/leeway-guard.mjs` judges Leeway writes made by a governed subagent: the install is the
  orchestrator, so `setup update` is not refused; LWY-171.2 adds a case to `leeway-guard.test.mjs` that says so.
- `plugin/hooks/hooks.json` gains one `PreToolUse` entry; `no-allow-rules.test.mjs` and `no-markers.test.mjs` are
  run by LWY-171.5 and changed only if they list hooks or marker directories by hand.
- `plugin/skills/sync-repo/SKILL.md` compares the `.gitignore` lines the install writes: LWY-171.5 adds
  `.sdlc/.questions/` to its list.
- `docs/targets/README.md` and `TEMPLATE.md` gain the "Asking the person" probe: LWY-171.5.
- `RELEASE_NOTES.md`: the 0.4.0 release chore. The budget change is a behaviour change for upgraders and is named
  there.

### Completeness

- No screen and no migration.
- The app must ship `setup.get` and `setup.update` (LWY-393) before a setup install can be tried end to end. The
  tasks here are proven with a fake CLI and text pins, and none waits on the app.
- `run` keeps the plan branch current, merging `main` into it before the run starts, and reads "blocked by" as
  merged into the plan branch, not as a person's step.
