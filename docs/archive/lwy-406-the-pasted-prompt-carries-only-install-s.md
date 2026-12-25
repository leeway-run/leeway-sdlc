# LWY-406: one source for the per-agent steps, a short prompt and agents.json

The design doc for LWY-406 of the project "leeway-sdlc 0.4.0" (plan branch `feat/p_3053d7c3-leeway-sdlc-0-4-0`).
It makes the plugin's build write `agent-setup/agents.json`, the file the web hand-off step reads (the app's
LWY-396), and rebuilds `agent-setup/prompt.md` from the same rows. The file's contract is written in the app's
design doc (`docs/archive/lwy-396-hand-the-setup-to-a-coding-agent-with-on.md` there, "The contract: agents.json")
and is restated here only as the rules the build's tests hold.

## What is there today

- `scripts/build-targets.mjs` writes `agent-setup/prompt.md` (4,387 characters) from `scripts/targets.mjs`. It holds
  the CLI, the sign-in, eight agent sections and "Bind the repo".
- `TARGETS` has six rows: `codex`, `copilot`, `gemini`, `cursor`, `opencode`, `grok`. Claude Code has no row: its
  three install lines are written inside `prompt()`. "Any other agent" is a paragraph there too, and says to stop.
- No row says whether an agent is verified. `notice()` (`build-targets.mjs:45`) is VERIFIED for `opencode` by id.
  The probe pages say it: `docs/targets/claude.md` and `opencode.md` have a tested version; `codex.md`,
  `copilot.md`, `cursor.md`, `gemini.md` and `grok.md` say "Version tested: not run".
- Whether an agent waits is `t.wait` (set for `opencode` only), and for Claude Code the `wait: background` line of
  `plugin/HARNESS.md`.
- `--check` builds to a temporary directory and compares `targets/agents` and `agent-setup` with the committed
  copies, so a new file in `agent-setup/` is covered without a change to the check.

## Decisions it rests on

- **LWY-408 e1**: a generated `agents.json`, every agent in it, Claude Code included, with a verified field; the app
  fetches it live and keeps a fallback.
- **LWY-396 e3**: "Another agent" gets a generic prompt that points at the plugin's generic package, installs the
  skills by hand, and reads as unverified.
- **LWY-396 e1**: an agent that stops when it asks is told on the web to paste the same prompt again; the file says
  which agents those are (`waits`).
- **LWY-394 e5**: Grok Build stays Verified on the web: "It is verified in the plugin before this ships, and the
  story waits on that."
- **LWY-171 e2**: with no setup the terminal interview stays, and the public prompt keeps a path to it.
- **LWY-396 e4, LWY-407 e2**: the prompt names the server and the setup issue's ref, as `{{server}}` and
  `{{setup}}`.

## The rows

`scripts/targets.mjs` gains `FACTS`, an ordered list of the seven ids the app knows: `claude`, `opencode`, `grok`,
`codex`, `copilot`, `gemini`, `other`. `TARGETS` is not changed in shape: adding Claude Code to it would generate a
kit and wiring for an agent that has a plugin of its own.

| Field | Where it comes from |
|---|---|
| `id`, `name` | `FACTS`; for the five that have a `TARGETS` row, the row's `name`. At most 60 characters |
| `verified` | derived, never typed: true when `docs/targets/<id>.md` has a "Version tested" line that is not "not run". `other` has no page and is false |
| `waits` | derived: true when the agent's HARNESS says `wait: background` (`plugin/HARNESS.md` for Claude Code, `t.wait` for the others). `other` is false |
| `restart` | `FACTS`: whether a new session is needed after the install. False for `opencode` (its row says "no restart needed"), true for the rest |
| `start` | `FACTS`: how that agent starts `shape-feature`, `plan-implementation` and `run`, in the agent's own form (`/leeway-sdlc:<skill>` for Claude Code, `$<skill>` for Codex, `/<skill>` for Copilot and Grok, "run the <skill> skill" for the rest) |
| `prompt` | built: below |

- `cursor` keeps its `TARGETS` row, its kit and its section in `prompt.md`. It is not in `FACTS`, because the app
  has no such choice and drops an id it does not know.
- `notice()` reads the same derived `verified`, so the package's notice and the file cannot disagree.

## The prompt, from one builder

One function, `agentPrompt(id)`, builds an agent's steps from the row. It is used twice: as each entry's `prompt`
in `agents.json`, and as that agent's section of `prompt.md`.

A per-agent prompt has four parts and nothing else:

1. **The CLI**: install `@leeway-run/cli` if `leeway` is not on the path.
2. **Sign in**: the person runs `leeway login --server {{server}}` themselves. The agent never asks for, reads or
   handles a token or a password.
3. **The plugin for this agent**: the row's install lines and its `after` line. For Claude Code the three lines
   that are in `prompt()` today, moved into its `FACTS` row.
4. **One line**: run `sdlc-install` with the server `{{server}}` and the setup `{{setup}}`.

- For `other`: parts 1 and 2, then where the generic package is (`targets/agents/` in the plugin's repository) and
  that its skills are copied into the agent's skills directory by hand, then part 4. It says the agent is not
  verified.
- No answer of a setup is in it, and no version of the setup. It names the plugin's version, from
  `plugin/.claude-plugin/plugin.json`, as today.
- Each is plain text of at most 4,000 characters with no placeholder but those two.

`prompt.md` keeps its address and its head (the notice, the CLI, the sign-in), then one section per agent built by
the same function with the server and setup left as "from the snippet you were given", `cursor` included, then one
closing section in place of "Bind the repo":

- a setup named in the snippet (a ref such as `BC-1`) → run `sdlc-install` with it;
- none → run `sdlc-install` with the server only: it asks its questions in the terminal (LWY-171 e2).

## agents.json

Written by the build to `agent-setup/agents.json`:
`{ "schema": 1, "plugin": "<plugin.json's version>", "agents": [ …seven entries in `FACTS` order… ] }`, two-space
JSON with a final newline, so `--check` compares bytes.

`scripts/build-targets.test.mjs` holds the app's rules against the built file: seven entries with exactly the seven
ids; `name` at most 60; `prompt` a string of at most 4,000 or null; no `{{…}}` but `{{server}}` and `{{setup}}`;
each `start` value a string of at most 200 or null, and each skill it names a directory of `plugin/skills/`; the
booleans booleans; the file at most 64 KiB and at most twelve agents; `schema` 1.

`.github/scripts/check-manifests.mjs` adds `agent-setup/agents.json`'s `plugin` to the versions that must equal
`plugin.json`'s, so a release cannot ship the file a version behind.

## Grok Build

LWY-394 e5 makes the web's Verified tag for Grok Build wait on the plugin. In the plugin today
`docs/targets/grok.md` says "Version tested: not run. `grok` is not installed on the machine this was checked on",
so the derived `verified` is false. One task fills that page from a real Grok Build session, by the procedure of
`docs/targets/README.md`. When the page has a tested version, `verified` turns true with no other change. Until
then the file says false, which is what the plugin can show.

## Boundaries

- The website's route for `agents.json` and the app's fetch, cache and fallback are the app's LWY-396. Nothing here
  changes either repo's server.
- What `sdlc-install` does with a setup is LWY-171.
- The connect prompt for tracker-only teams and the trial's wording are the app's LWY-399 and LWY-398.
- No new agent is added and no agent's wiring changes.

## Tradeoffs

- **`verified` is derived from the probe page.** It cannot be turned on by editing a boolean, and it cannot say
  more than a page shows. The cost is that the tag follows the page's one line, so the page's form is now held by a
  test.
- **`prompt.md` still lists every agent.** It is served to an agent that has not said which it is. The short text
  is the per-agent `prompt` the web shows; both are built by one function.
- **The file on `main` can be ahead of the released plugin.** The website serves `main`, as it does for
  `prompt.md` today. The `plugin` field says which version the steps were written for.
- **`FACTS` beside `TARGETS`, not one list.** Two lists to keep, joined by id and held together by a test that
  every `FACTS` id but `claude` and `other` has a `TARGETS` row.

## Sequence

1. LWY-406.1: `FACTS`, the derived fields and `agentPrompt`, with `prompt.md` rebuilt from it. Blocked by
   LWY-171.2, which makes `sdlc-install` take a setup.
2. LWY-406.2: `agents.json`, its contract tests and the manifest check. Blocked by 1.
3. LWY-406.3: Grok Build verified from a real session. Blocked by 2.

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| The web and the prompt show different steps | LWY-406.1 | `scripts/build-targets.test.mjs`: for each id in both, the section of `prompt.md` contains every install line of that entry's `prompt` | R1 |
| A prompt holds a credential or asks for one | LWY-406.1 | the test: no prompt matches a token-shaped string, and each holds the sentence that the person signs in themselves | R1 |
| A prompt holds an answer of the setup | LWY-406.1 | the test: the only placeholders are `{{server}}` and `{{setup}}`, and no prompt names a preset, a budget or an agent list | R1 |
| The public prompt loses the no-setup path | LWY-406.1 | the test on `prompt.md`'s closing section: both branches present | R1 |
| `prompt.md` moves or changes name | LWY-406.1 | the build still writes `agent-setup/prompt.md`; `--check` | R1 |
| The file breaks the app's rules and the app falls back silently | LWY-406.2 | the contract tests listed under "agents.json", one assertion per rule | R1 |
| An id the app does not know, or one of its seven missing | LWY-406.2 | the test: exactly the seven ids, in order | R1 |
| A start command names a skill that does not exist | LWY-406.2 | the test: each named skill is a directory of `plugin/skills/` | R1 |
| The file's version is behind the plugin's | LWY-406.2 | `check-manifests.mjs` fails when `plugin` differs; a test runs it against a copy with the version changed | R1 |
| The committed file is stale | LWY-406.2 | `node scripts/build-targets.mjs --check`, and a test that a hand edit to `agents.json` fails it | R1 |
| An agent reads Verified with no probe behind it | LWY-406.2, LWY-406.3 | the test: `verified` is true exactly for the ids whose page has a tested version | R1 |
| An agent that stops is shown as one that waits | LWY-406.2 | the test: `waits` equals the HARNESS's `wait: background` for each id | R1 |

## Sweeps

### Read paths

- `agent-setup/agents.json` is read by the website's proxy and the app's server (the app's LWY-396.1 and .2), and by
  `check-manifests.mjs`.
- `agent-setup/prompt.md` is read by agents at `leeway.run/agent-setup/prompt.md` and linked from `README.md:35-39`
  and from the web's "No prompt" state.
- `docs/targets/<id>.md`'s "Version tested" line is now read by the build: the test in LWY-406.2 holds its form.

### Blast radius

- `scripts/build-targets.test.mjs` (316 lines) asserts parts of `prompt.md` and copies `agent-setup` at line 248:
  LWY-406.1 changes the prompt assertions it breaks and adds its own.
- `scripts/build-targets.mjs:40-45` (`VERIFIED`, `notice`): LWY-406.1 makes `notice` read the derived field. The
  generated notices do not change, since `opencode` is the only `TARGETS` row with a tested page.
- `README.md:31-39` describes the prompt: LWY-406.1 corrects it. `.github/workflows/release.yml` and
  `scripts/release-workflow.test.mjs` pin the release's steps: unaffected, the three lanes are the same commands.
- The app's `apps/app/src/shared/agent-facts-fallback.json` and its example in the LWY-396 doc show
  `/leeway-sdlc:shape-project` and `plan-project` as start commands. The plugin's skills at `main` are
  `shape-feature` and `plan-implementation`, and the file says those. The app's fallback is the app's to align.
- `plugin/skills/sdlc-install/SKILL.md` is not changed here.
- `RELEASE_NOTES.md`: the 0.4.0 release chore.

### Completeness

- No screen, no migration.
- The website must proxy `agents.json` (the app's LWY-396.1) before the web shows these steps; until then the app
  uses its fallback, by design.
- `run` keeps the plan branch current, merging `main` into it before the run starts, and reads "blocked by" as
  merged into the plan branch, not as a person's step.

## Added after drafting: two more prompts per agent

`agents.json` also carries `trialPrompt` and `newProjectPrompt` per agent (LWY-398 e2), built in LWY-406.2: `trialPrompt` may hold `{{server}}`, `{{setup}}` and `{{branch}}`; `newProjectPrompt` and `prompt` hold `{{server}}` and `{{setup}}` only. The app shows `trialPrompt` for a trial (LWY-398) and `newProjectPrompt` for a new project (LWY-400), never the ordinary `prompt` in their place.
