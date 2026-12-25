# LWY-404: a teammate pastes the same line and only installs and signs in

The design doc for LWY-404 of the project "leeway-sdlc 0.4.0" (plan branch `feat/p_3053d7c3-leeway-sdlc-0-4-0`, in
`leeway-run/leeway-sdlc`). It is what makes the web's promise "each person pastes the same line" true (LWY-397).
Board: the onboarding canvas, C09. No screen.

It builds on LWY-171: `plugin/scripts/setup-mode.mjs` prints `mode: "teammate"` when the repo's binding has
`setup-version:` equal to the product's latest version and that version is `applied`, and until this story the
skill names LWY-404 there and stops.

## Decisions it rests on

- **LWY-408 e2**: the binding's `setup-version:` against the server's latest version says which run a paste is.
- **LWY-404 e1**: the pre-push guard is added to a teammate's clone without asking, and the closing summary says
  so. The follow-up issue the first setup would have filed for the other clones is not filed.
- **LWY-404 e3**: a teammate whose agent has no wiring in the repo gets that wiring on a branch of its own and a
  pull request. The setup is not changed.
- **LWY-171 e5**: no question in the terminal while the setup says questions go to Leeway.
- **LWY-408 e1**: the start commands come from the generated `agents.json` (`start.shape`, `start.plan`,
  `start.run`), which `plugin/HARNESS.md`'s **commands** line is the source of.

## What a teammate's run does

In a new file `plugin/skills/sdlc-install/references/teammate.md`, which `SKILL.md` reads on `mode: "teammate"`.
The whole run, in order:

1. **Signed in and allowed.** `setup-mode` has already answered: exit 4 is "sign in with
   `leeway login --server <server>`", and `not-found` is the no-access case. On `not-found` with a binding in the
   repo the skill says: this account cannot open `<KEY>`; ask an admin of the product for an invite, then paste
   the line again. It writes nothing and stops (AC-1).
2. **Read the setup**, `setup get`, for the `unattended` answer and the setup issue's ref. No `setup save`, no
   `setup update`, no `process update`, no `product` or `project` write.
3. **The agent's wiring.** Below.
4. **The pre-push guard.** Below.
5. **The closing summary**, in the terminal: installed (the plugin's version), signed in (`whoami`'s name and the
   product), the guard line, the wiring line when there is one, and the three commands that start shaping,
   planning and the loop, as `HARNESS.md`'s **commands** spells them for this agent.

**It asks nothing.** No interview question, no plan to approve, no escalation, with one exception in "The agent's
wiring" below. It makes no commit on the checked-out branch and changes no tracked file there (AC-2).

**Order against the other modes.** A trial whose Keep or Drop is answered and not yet acted on is LWY-402's row
and comes first; then this one.

## The agent's wiring

"Picked" is read from the repo, not from the setup's list: an agent is wired when every file under this skill's
`kit/wiring/<agent>/` exists at its path in the checkout, and, where `HARNESS.md` says
`plugin-files: .sdlc/kit/`, `.sdlc/kit/HARNESS.md` exists. Claude Code has no wiring files and no kit
(`plugin/HARNESS.md:98`), so it is always wired.

- **Wired:** nothing is written. This is every teammate on a picked agent.
- **Not wired** (LWY-404 e3):
  1. Refuse to start with uncommitted changes to tracked files: say which, write nothing, and go on to the guard.
  2. `git switch -c chore/leeway-sdlc-wiring-<agent>` from the checked-out head. A branch of that name that exists:
     say so, write nothing, name the pull request if `gh pr list --head` finds one, and go on.
  3. Write what "Then write the wiring" (`SKILL.md:339-347`) writes for an agent: the kit where the harness needs
     it, and every file under `kit/wiring/<agent>/`, merging into a file that exists exactly as that section says.
     A merge that needs a person's choice ("show the diff and ask") is the one exception to "asks nothing": it is
     one escalation on the setup issue, or the terminal when the setup says `terminal`.
  4. Commit those paths only (`git add -- <path>`, `git commit --only`), push the branch, and open the pull
     request: `gh pr create --base <the branch that was checked out> --title "Add leeway-sdlc wiring for <agent>"`.
     Without `gh`, print the compare address and say the pull request is the person's to open.
  5. `git switch -` back to the branch the teammate was on.
  6. The summary names the branch and the pull request, and says the agent's guards are not active in this
     checkout until it merges. **The setup's list of agents is not written.**

## The pre-push guard

Only when the setup's `unattended` is true: an attended setup has no guard anywhere and a teammate gets none.

- Run detection's guard commands (`references/detection.md`, the pre-push section) as question 16 does today.
- **A guard that counts is there:** nothing is written; the summary says a guard is in place.
- **Nothing at the path and no `core.hooksPath`:** write `scaffold/hooks/pre-push.tmpl` filled with the
  *Integration branch* of `.sdlc/CONFIG.md`, make it executable and try it, by the same lines as
  `SKILL.md:280-292`. No question. The summary says: a pre-push guard was added to this clone; it refuses a push
  to `<branch>`, force pushes and tag moves, and `git push --no-verify` skips it.
- **A hook that does not count, or `core.hooksPath` set:** never overwritten, never moved. The summary says what
  is in the way and that an unattended run cannot start from this clone until the guard is added by hand, with the
  filled script's path printed.
- **A `'` in the integration branch's name:** no write, as today (`SKILL.md:212`), and the summary says why.
- **No follow-up issue is filed** for any of these (e1).

## Boundaries

- `setup-mode.mjs`, the binding's `setup-version:` line and the first setup: LWY-171. A binding older than the
  latest version: LWY-405, which also says what a person who may not save gets there.
- Installing the CLI and the plugin, and signing in, are the pasted prompt's steps (LWY-406) and run before the
  skill.
- The done card's line and "Invite people": LWY-397.
- Adding an agent to the setup itself is a new setup version on the web, not this story.

## Tradeoffs

- **Wiring is read from the repo, not from `answers.agents`.** The repo is what decides whether the guards run.
  A picked agent whose wiring was later deleted gets it back by pull request, and an agent the web cannot name
  (Cursor has wiring in the kit and no id in the setup's list) works the same way. The cost: the summary cannot
  say "your agent was not picked", only "this repo has no wiring for it".
- **The guard is written without asking.** e1 decided it. It is local, skippable with `--no-verify`, and said in
  the summary with the line that removes it.
- **A wiring branch from the teammate's head.** It is one more local branch and a push. It is the only write that
  leaves the machine, and it carries only the wiring's paths.
- **A teammate on an agent with unmerged wiring has no guards meanwhile.** The summary says so in plain words
  instead of writing the files into the working tree, which would change tracked files (AC-2).

## Sequence

1. LWY-404.1: `references/teammate.md`: the run, what it never does, the no-access stop and the summary.
2. LWY-404.2: the guard on a teammate's clone. Blocked by 1.
3. LWY-404.3: the wiring branch and pull request for an agent the repo has no wiring for. Blocked by 1.

LWY-404.1 is blocked by LWY-171's `setup-mode.mjs` task and its first-setup task (the binding line).

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| A teammate's run saves the setup or rewrites the process | LWY-404.1 | `plugin/test/teammate.test.mjs`: `teammate.md` names no `setup save`, `setup update`, `process update`, `product create` or `project create` | R1 |
| A teammate is asked a question | LWY-404.1 | text pin: the file sends to no interview step and raises nothing outside the wiring merge | R1 |
| No access reads as a broken install | LWY-404.1 | text pin: `not-found` with a binding says to ask for an invite, and stops before any write | R1 |
| A tracked file changes on the teammate's branch | LWY-404.1, LWY-404.3 | a real run in a clone of a set-up scratch repo: `git status --porcelain` empty and `git rev-parse HEAD` unchanged afterwards, for a wired agent and for an unwired one | R3 |
| The summary names commands the agent does not have | LWY-404.1 | text pin: the three commands are taken from `HARNESS.md`'s **commands** line, not typed in the file | R1 |
| An existing hook is overwritten | LWY-404.2 | `pre-push-guard.test.mjs`-style fixture: a clone with a `pre-push` of its own, the lines `teammate.md` gives leave it byte for byte | R1 |
| A guard is written where the setup is attended | LWY-404.2 | text pin: the guard section opens with `unattended` true | R1 |
| A follow-up issue is filed | LWY-404.2 | text pin: no `issue create` in `teammate.md` | R1 |
| The setup's agents are changed | LWY-404.3 | text pin: the wiring section names no setup write | R1 |
| The wiring commit carries the teammate's own changes | LWY-404.3 | text pin: stops on uncommitted tracked changes, stages by path; scratch run with a dirty file, the branch is not made | R1, R3 |
| The teammate is left on the wiring branch | LWY-404.3 | scratch run: `git branch --show-current` after equals before | R3 |

## Sweeps

### Read paths

- `setup-mode`'s line (`mode`, `issue`, `version`): read by `SKILL.md` to reach `teammate.md` (LWY-404.1).
- `setup get`, `answers.unattended`: LWY-404.2.
- `.sdlc/CONFIG.md`, *Integration branch*: LWY-404.2, for the guard's branch.
- `kit/wiring/<agent>/` and `HARNESS.md`'s `plugin-files:` and **commands**: LWY-404.3 and LWY-404.1.

### Blast radius

- `plugin/test/install-guard.test.mjs` pins question 16 as a question asked only when no guard counts. The first
  setup keeps its rule; LWY-404.2 adds the teammate's rule in another file and runs this test unchanged.
- `plugin/test/pre-push-guard.test.mjs` runs the lines the install prints for writing the hook: LWY-404.2 adds
  the teammate fixture there.
- `plugin/test/install-kit-copy.test.mjs` pins what is copied to `.sdlc/kit/`: LWY-404.3 reuses the section by
  reference, so the pin holds; it runs the test.
- `plugin/test/install-commits-setup.test.mjs` pins the first setup's commit branch: unaffected.
- `plugin/test/skills-wait.test.mjs`: one new raise site, the wiring merge (LWY-404.3).
- `scripts/build-targets.mjs --check`: every task regenerates `targets/agents`.
- No cap or rate limit in the touched text.

### Completeness

- No screen, so no phone frame.
- No migration.
- `run` keeps the plan branch current, merging the integration branch into it before the run starts, and reads
  "blocked by" as merged into the plan branch, not as a person's step.
