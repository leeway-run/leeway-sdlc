# LWY-537: a slash command per skill in OpenCode

Story: LWY-537 (project `afd11b27`, "leeway-sdlc 0.3.3"), planned 2027-01-02 by brisk-heron/planner in a paired session. Built in
`leeway-run/leeway-sdlc` on the plan branch `feat/p_afd11b27-leeway-sdlc-0-3-3`. The story body is what the work is checked
against. This doc says how it is built.

Shared contract: `docs/archive/afd11b27-shared-contract.md`, cited by file name (the project has a Plan record, so the
contract is a file), for LWY-537's own row: the generated command files `.opencode/commands/leeway-sdlc/<skill>.md` and
the command names `/leeway-sdlc/<skill>`, read by no other story. The story enters it as a change of 2027-01-02.

## Decisions it rests on

None was raised. The developer interview closed with nothing open (LWY-537, `# Interview closed`); the story's criteria
decide every choice, and each section below cites the AC it answers.

## 1. The command files (AC-1, AC-3)

One command file per skill the plugin installs, under one namespace:

- **The list is derived, never a constant.** The skills are the directories of `plugin/skills/` that hold a `SKILL.md` —
  the seven today: `plan-implementation`, `run`, `sdlc-install`, `sdlc-tune`, `shape-feature`, `sync-repo`, `update`.
  A skill added to the plugin gets its command with the next build, and a skill renamed or dropped takes its command
  with it, so no skill is left out and none is doubled (AC-1's first bullet).
- **The path.** In the kit's wiring: `.opencode/commands/leeway-sdlc/<skill>.md`. `sdlc-install` writes every file under
  `kit/wiring/opencode/` to the same path from the repo root ("Then write the wiring", its step after the kit copy —
  generic over wiring files, so it needs no change); `sync-repo` keeps them current through the same rule it already has
  (AC-3's "written by sdlc-install … kept current by sync-repo"). The files are committed, like the agents under
  `.opencode/agents/`; nothing is gitignored.
- **The name.** OpenCode turns a nested command path into a command name with `/` separators
  (opencode.ai/docs/commands): `.opencode/commands/leeway-sdlc/run.md` registers `/leeway-sdlc/run`. The namespace is
  the story's: a command can neither collide with nor shadow one the user or another plugin defines at the top level,
  and the plugin writes nothing outside `leeway-sdlc/` (AC-3's "must not happen").
- **The content.** Frontmatter `description:` holds the skill's own frontmatter description, verbatim (AC-1's second
  bullet, "the skill's own"): the skill frontmatter is the one place the description lives, every description is a
  single line today, and `skill-descriptions.test.mjs` already caps them at 1,024 characters. No second, shorter text is
  written for the menu: that would be a text of its own to keep in step. How much of it the menu shows is the probe's to
  record (section 4); "in as few words as the menu carries" asks for no invention, and the tradeoffs say what the probe
  may find.
- **The body** is the prompt template OpenCode submits as a user prompt (the same docs): it names the skill by its ID,
  tells the agent to load it with the `skill` tool, and carries the argument:

  ```markdown
  ---
  description: <the skill's own description>
  ---
  Load the `<skill>` skill with the skill tool, and carry on as it says for the task at hand. Its argument, unchanged:
  $ARGUMENTS
  ```

  The wording is pinned by the build test (section 5); what matters is that it adds no behaviour of its own — stops,
  waits and escalations are the skill's own (AC-2's second bullet).

## 2. Where the names come from (build)

`scripts/build-targets.mjs` walks `plugin/skills/` already (it copies every skill into the package and the kit). It gains
one list: for each skill directory, the name and the single-line frontmatter `description:`. The list is handed down:

- `scripts/targets.mjs`: `wiring(agents)` becomes `wiring(agents, skills)`, and `harness(t, version, notice)` becomes
  `harness(t, version, notice, skills)`. Only the opencode row's body uses `skills`: it maps each skill to
  `.opencode/commands/leeway-sdlc/<skill>.md` with the content of section 1. The other five rows take the extra
  argument and ignore it; their wiring and harnesses stay byte for byte what they are. Claude Code has no row — its
  harness and wiring are the plugin itself — and is untouched.
- The harness's "## Wiring" list is built from the wiring keys (`Object.keys(t.wiring(...))` in `harness()`), so the
  seven command paths join the agents and the guard plugin there without a second source.
- The call sites of `wiring()` and `harness()` — `scripts/build-targets.mjs`, the tests that import it
  (`plugin/test/bin-wrappers.test.mjs`, `plugin/test/harness-opencode.test.mjs`, and
  `scripts/build-targets.test.mjs`, whose two existing `harness(t, 'x', '')` calls iterate every row including
  opencode), and `plugin/test/install-opencode-check.test.mjs`, whose "the wiring list keeps the two OpenCode paths the
  build writes" calls `opencode.wiring(...)` with one argument and deep-equals the keys — pass the list, the real one in
  the build, a stub in a test that needs no commands, as their calls require. The wiring pin's expectation grows with the build: the agents' path, the guard
  plugin's, and the command paths derived from the stub, so it keeps proving what the build writes.
- The opencode row's `commands` field gains the slash names beside "invoked by name", marked UNVERIFIED the way every
  mechanism no probe has shown is (the row's own comment at the head of `targets.mjs`, and
  `plugin/test/harness-opencode.test.mjs`, which holds the line: every mechanism a harness states is one
  `docs/targets/opencode.md` records, or is marked). The mark comes off when section 4's probe records the claim.

## 3. What writes, syncs and checks it

- **sdlc-install and sync-repo: no change.** Both are generic over the wiring tree; the new files are wiring. The
  install step 7 wiring-check (`plugin/test/install-opencode-check.test.mjs` pins its bullet) exercises the guard as
  OpenCode loads it; the commands are part of the same written wiring, and their listing is the probe's (section 4), not
  a second check.
- **Hand edits are caught** (AC-3's first bullet): the command files are generated, so `node scripts/build-targets.mjs
  --check` fails on a hand edit and names the file, the way it does for every generated file; the committed
  `targets/agents/` is what the build produces (`scripts/build-targets.test.mjs`, "the committed package is what the
  build produces").
- **An unsynced repo has no commands, and nothing breaks until it does** (AC-3's last bullet): the files arrive with
  `sdlc-install` or `sync-repo` and nowhere before; no existing file refers to them. The release notes say so — the
  hazard goes to the release chore LWY-439 as a comment, which owns the wording, as it owns every upgrade hazard for
  repos on agents other than Claude Code.

## 4. The probe (AC-4)

A real OpenCode session, run the way `docs/targets/README.md` runs its per-agent probes, in a scratch repo with the
plugin's skills installed and the wiring written (task LWY-537.2):

1. **Listed.** The session's command listing shows `/leeway-sdlc/<skill>` for every skill the plugin installs, each with
   a description. However the session lists commands (its `/` menu, or the server's command list, as the probe finds),
   the listing goes into the record verbatim, with the OpenCode version and the date, the way the page's other records
   carry theirs.
2. **Running.** Invoking one with an argument loads that skill and carries the argument unchanged: the probe invokes a
   skill whose load is observable and harmless — one that stops at once on what it is given — and records the prompt
   submitted, the skill loaded, and the agent's first action, which is the skill's own (AC-2). A command that appears
   but does not load its skill is a defect the probe would find, not a rough edge (AC-2's last bullet).

The record lands in `docs/targets/opencode.md` as a section of its own, and the UNVERIFIED mark on the row's `commands`
text comes off in the same commit, with the harness test's pin updated to the page (section 5). Until that commit the
harness states the commands as UNVERIFIED, so no claim outruns its probe.

## 5. Tests

- `scripts/build-targets.test.mjs` gains the pins of section 1, as set equality: the built kit's
  `wiring/opencode/.opencode/commands/leeway-sdlc/` contents deep-equal exactly the skill directories' `.md` files —
  one per directory of `plugin/skills/` that holds a `SKILL.md`, nothing more, so a stray file inside the namespace for
  a directory without a `SKILL.md` fails the pin (B2) and none is doubled (AC-1); each file's frontmatter description
  equals the skill's own; each body equals the template of section 1 byte for byte. The existing "the committed package
  is what the build produces" pin covers regeneration.
- `plugin/test/install-opencode-check.test.mjs`'s wiring pin passes the stub skills list and expects the keys the build
  writes — the agents' path, the guard plugin's, and the derived command paths (section 2's call-sites bullet).
- `plugin/test/harness-opencode.test.mjs`: the row's `commands` claim is on the probe page, or UNVERIFIED; the pin
  changes with LWY-537.2's commit, in the same commit, the way the contract's "Pins that bite" requires.
- Every task keeps the lanes green (the contract, "Tests every task must keep green"): the test lane,
  `build-targets --check`, `check-manifests`, with the four known macOS failures (`bin-wrappers` symlinks,
  `pre-push-guard`) as the floor's allowance.

## Sequencing

Two tasks, one after another; both branch from the story's branch, which cuts from the plan branch:

1. **LWY-537.1 — the commands are built and wired.** `targets.mjs` (the `wiring` and `harness` signatures, the
   command files, the `commands` field with its UNVERIFIED mark), `build-targets.mjs` (the skills list), the test pins
   of section 5, the regenerated `targets/agents/`, and the hazard comment on LWY-439. Branch
   `feat/lwy-537.1-opencode-slash-commands-are-built`.
2. **LWY-537.2 — the probe records the claim.** The session of section 4, the record in `docs/targets/opencode.md`, the
   mark off the row, the harness pin with it. Branch `feat/lwy-537.2-probe-the-opencode-slash-command`.

LWY-439 (the release chore) waits on LWY-537, so it cannot ship without both.

## Tradeoffs

- **The skill's own description, verbatim, in the menu.** `run`'s is 1,021 characters; the menu shows what it shows. A
  shorter second text would be a text of its own to keep in step with the skills, which is the thing AC-1's "the skill's
  own" exists to avoid. The probe records what the menu actually carries; if it is unreadable, that is a finding for a
  later story, not a reason to invent a second text now.
- **A wrapper is an instruction, not a native invocation.** The command submits a prompt; the agent loads the skill with
  the `skill` tool. One indirection — the same mechanism every OpenCode skill already relies on. When OpenCode makes
  skills slash commands natively, if it ever does, the wrappers drop and this story's files go with them (the story's
  out of scope).
- **The signature change touches every row's call site, one row's body.** `wiring(agents, skills)` is passed the list
  the build already computes; the five other generated rows ignore it, and Claude Code, which has no row, is untouched.
  The alternative — a command list constant inside the opencode row — would drift from `plugin/skills/` the first skill
  is added.

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| H1: a skill added or renamed gets no command, or two | LWY-537.1 | the build test derives the list from `plugin/skills/`: one file per directory with a `SKILL.md`, none outside the namespace | R1 |
| H2: the menu shows a description that is not the skill's own, or none | LWY-537.1 | the build test pins the frontmatter description to the skill's, verbatim | R1 |
| H3: a command shadows one the user or another plugin defines | LWY-537.1 | the build test: no file outside `.opencode/commands/leeway-sdlc/`; the namespace is the story's | R1 |
| H4: the argument is lost or reworded on the way | LWY-537.2 | the probe invokes a command with an argument and records it arriving unchanged (AC-2) | R1 |
| H5: a command appears but does not load its skill | LWY-537.2 | the probe records the skill loaded and the agent's first action as the skill's own | R1 |
| H6: the harness claims the commands before any probe | LWY-537.1 | the row's `commands` text carries UNVERIFIED until LWY-537.2's record; `harness-opencode` holds the line | R1 |
| H7: a hand edit of a generated command survives | LWY-537.1 | `build-targets --check` fails on it and names the file; the committed package is what the build produces | R1 |
| H8: an unsynced repo breaks on the missing commands | LWY-537.1 | nothing refers to the files before sync; the hazard is a comment on LWY-439, which owns the release-notes wording | R2 |

## Compound rules

| Rule | Where in the code | Condition | The check in which only it fails | Task |
|---|---|---|---|---|
| a command file exists | built here, targets.mjs opencode row | a directory of `plugin/skills/` holds a `SKILL.md` | B1 | LWY-537.1 |
| | | the directory is not a skill directory | B2: the set equality — a stray file inside the namespace fails it | LWY-537.1 |
| the description shown | built here, targets.mjs opencode row | the skill's frontmatter description is the file's, verbatim | B3 | LWY-537.1 |
| the namespace | built here, targets.mjs opencode row | every path is under `.opencode/commands/leeway-sdlc/` | B4 | LWY-537.1 |
| the body | built here, targets.mjs opencode row | it names the skill ID and `$ARGUMENTS`, and adds no behaviour | B5: the body equals section 1's template byte for byte | LWY-537.1 |
| the other agents' wiring | built here, targets.mjs | their rows ignore the skills argument | B6: byte for byte what they are | LWY-537.1 |
| the claim on the page | built here, harness text | before LWY-537.2's record: UNVERIFIED | B7 | LWY-537.1 |
| | | after the record: the page holds the listing and the run | B8 | LWY-537.2 |

## Sweeps

**Read paths.** Who touches the command files:

| Reader | Criterion or hazard | Test |
|---|---|---|
| `build-targets.mjs`: derives the skills list, writes the files | AC-1, AC-3 | B1 to B6 |
| `sdlc-install`: writes them with the rest of the wiring | AC-3 | unchanged; `install-kit-copy`, `install-opencode-check` green |
| `sync-repo`: keeps them current with the rest of the wiring | AC-3 | unchanged; `sync-repo-kit-take`, `sync-repo-trimmed-kit` green |
| the harness's "## Wiring" list, from the wiring keys | AC-1 | `harness-opencode` green |
| OpenCode: lists and submits them | AC-2, AC-4 | the probe, section 4 |
| the release notes (LWY-439): the unsynced-repo hazard | AC-3 | the hazard comment on LWY-439 |

**Blast radius.**

| Item | Owner, or why it is unaffected |
|---|---|
| the five other generated rows in `scripts/targets.mjs`, and Claude Code's own files | they ignore the skills argument; their generated files are byte for byte what they are (B6), and Claude Code has no row |
| the `wiring()` and `harness()` call sites | `build-targets.mjs`, `bin-wrappers.test.mjs`, `harness-opencode.test.mjs`, `build-targets.test.mjs` (its two existing `harness()` calls), `install-opencode-check.test.mjs` pass the list or a stub, in LWY-537.1's commit |
| the generated kit wiring tree, `targets/agents/` | LWY-537.1 regenerates and commits; `--check` holds it |
| the opencode row's `commands` field, in the harness and the package docs | LWY-537.1 adds the UNVERIFIED text; LWY-537.2 takes the mark off with the record |
| `docs/targets/opencode.md` | LWY-537.2 adds the probe section; the page's other records are untouched |
| LWY-439, the release chore | the hazard comment; it owns the wording and is blocked by LWY-537 |
| the other agents | their harnesses already say how each invokes a skill (`HARNESS.md` per agent); the story's out of scope |
| the Leeway app and CLI | untouched |

**Completeness.** No screen. No migration. The story's branch cuts from the plan branch as the process does for every
story; LWY-537 is the last story before the release chore, and LWY-439 waits on it.