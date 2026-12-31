> Orchestrator: paste into the implementer's prompt from the `#` heading below down to the `---` rule above
> `## Worked example`, and not one line more. The worked example is your reference, not part of the template: do not
> paste it, and do not copy it into a brief.

# Handoff brief — <ref> · round <N>

- **Task:** <ref> — <title>
- **Story:** <story ref> — <title>
- **Status:** DONE | BLOCKED
- **Branch:** <task branch>

## Iteration

What the orchestrator turns into `iteration record`. You do not commit or push, so you do not know the sha:
leave it `pending` and the orchestrator writes `git -C <worktree> rev-parse HEAD` here after committing the round, before it
posts this brief.

- **Head sha:** pending (a BLOCKED round with nothing staged has no sha; the orchestrator writes
  `none (BLOCKED, nothing committed)`)
- **Lane line:** one line, at most 200 characters, of what you ran and the result, for example
  `typecheck, unit 412/412 green`. A lane that failed goes here too, starting `FAILED:`.
- **Passed:** yes | no | n/a (no lane owns this change)
- **Test minutes:** the whole minutes this round spent running the lanes, timed (`date +%s` before and after each
  run), or `unknown` when you did not time them. Never an estimate.
- **Addresses:** `c1, c3` — the earlier findings (`cN`, from the reviewer's last verdict) this round fixed, or
  `none`. The first round of a task is always `none`. Name only the `cN` your prompt lists as live (`open` or `addressed`): a
  `disputed` or `settled` finding cannot be addressed again, and the verdict re-raises a disputed one as a new
  finding, whose `cN` is the one to name.
- **Full run log:** the log's path and the tree its first line names, or `none` and why.

## What I built

What changed and where, in the order a reader should follow it. Name files. Not a diff summary — a
reader should understand the shape without opening the diff.

## Key decisions and tradeoffs

Each as: what I chose, what I chose against, and why. If a decision cuts against the intent doc in
your doc map, name the rule and say why here.

## Which project docs I followed

**Quote the heading you read, not a section number.** Section numbers differ between repos and go
stale inside one; heading text is stable and quoting it proves you opened the file. For example:
*"the invariants doc, under 'Every control-plane query is scoped by owner'"*.

If a doc in your map is marked `stub` or `absent`, it is a place to write a finding into, **not a
source to cite**. If a doc was silent where you needed it, say so — that is a gap worth closing.

## Rules read

Only when your prompt carries a *Required reading* table. Each file you opened under it, with the heading you
applied, or "none owed". The orchestrator compares this with the paths you staged.

## Tests

- **Lane:** which, and why that one.
- **Added:** file, and the behaviour it pins.
- **Registered to run:** yes / no / not applicable. If this repo names its tests in a runner array
  rather than discovering them, a test that no runner names never executes.
- **Modified:** what and why.
- **Disabled or removed:** what and the justification. Blank is the expected answer.

## Red tests

Only in round 0, and in the rounds after it. **Round 0:** one row per test, each skipped with a reason naming
its criterion (`red-test-AC-2`); un-skip it locally, run it, paste the failure, write a temporary stand-in, run the test un-skipped against it, paste the
passing run, delete the stand-in, re-skip it, stage it; where no stand-in can be written, the last column says why. **Later
rounds:** each frozen test you un-skipped, and nothing else changed in it. Write "none" when the task runs no
red tests.

**Typecheck:** in round 0, the typecheck lane's command and its result over the staged tests, or "no typecheck lane".

| Test | Criterion | Skip marker | Failure when un-skipped (verbatim) | Passes against the stand-in (verbatim), or why none |
|---|---|---|---|---|

In a round 0 with `review: adversarial`, both runs and the stand-in are in the copy of *Checked for gaps*, and the
stand-in stays there.

## Checked for gaps

Write `none` unless this is round 0 with `review: adversarial`. The implementer's "Checked for gaps" says how it is done.

One line per condition, a carried row marked `carried`:

| # | Condition | Test that fails without it | Wrong version (its patch, in a few words) | Failure (short, verbatim), or why none could be made |
|---|---|---|---|---|

Then the six questions, one line each: what you looked at and what you found.

After a rejected round 0, one line per finding: the kind, where you looked and what you found.

## Frozen test fix

Only when a frozen test needed a mechanical fix (the implementer's "Frozen tests"). One entry per frozen file
changed beyond its skip marker: the file, the criterion it serves, its diff against the round-0 commit
verbatim, and why each condition holds. **The section is cumulative:** re-list every fix since round 0, an
unchanged one marked `unchanged since round <N>`, with the round whose reviewer judged it. The reviewer checks each marker against that round's commit, and a marker
on an entry that changed since is a `freeze` BLOCKER. Write "none" when
no frozen file changed beyond its skip marker.

## Claims

Every non-obvious behavioural claim this diff asserts — in a code comment, a doc line, a test name,
or an error message — and how it was settled. A claim about a file is settled by reading it. **A
claim about runtime behaviour is settled only by running something, and then by reading what it
left behind.**

| Claim | Where it is asserted | Settled by | Command / file |
|---|---|---|---|
| e.g. the driver returns 64-bit ints as floats | `db.ts:214` comment | ran | `node -e "…"` → `9223372036854776000` |
| e.g. `\bload\b` does not fire before `_` | `test-guard.ts:31` | ran | `node -e "/\bload\b/.test('load_file(')"` → `false` |
| e.g. `loadOwned` exists and takes an owner id | `sources.ts:88` | read | `src/lib/ownership.ts:12` |
| e.g. a pinned timeout throws rather than warns | `db.ts:468` comment | **assumed** | nothing available to pin it — see Uncertainties |

An `assumed` row is not a failure; writing it as fact in a permanent comment is. **Every `assumed`
row must also appear under *Uncertainties*.**

## Assumptions

Things I took as true without being able to confirm them.

## Uncertainties and cut corners

**Be honest. The reviewer reads this first, and it is what makes the loop work.** Where you are
unsure, where you took a shortcut, where a second reading of the task would change the answer.

You have no user to ask, and you never ask one in the terminal. A doubt you can work around goes here. A
decision on the stop list goes under *Question* below, with `Status: BLOCKED`; any other the criteria leave open is built with your pick and goes under *Decided and continued*. A gap the criteria decide, because one
option follows from the story's `AC-n` and `TC-n` and every other leaves one unmet or contradicts one, goes here with the
deciding criterion, and you build it that way: not `BLOCKED`.

## Decided and continued

Each question off the stop list that you decided and built with your pick: the `## Question` fields, your pick marked `(suggested)`. `none` when there is none.

## Question

Only when `Status: BLOCKED`, which is for a decision on the stop list, and never for a gap the criteria decide. The orchestrator raises this block as a Leeway escalation, with its decision, options, order and pick as given, its words made readable (`PROCESS.md`, "Written for the person, then read by a fresh reader"). Write it as the human will read it:

Each line goes to its own field of the escalation. Every text is at most 1,000 characters. Quote code as
you would anywhere in the brief: no line passes through a shell, so a backtick, a `$` or an apostrophe is safe to quote.

- **Type:** `blocker`, the usual one for a BLOCKED round (the work has stopped on it), or `clarification` where the
  round could go on and only a later part waits.
- **Question:** one sentence. Longer context goes above, under *Uncertainties*.
- **Context:** the specific thing behind the question, in plain lines: what you found, in which file, and what each
  reading of the task would do. Never only a pointer ("see Uncertainties", a ref, a URL): the human decides from
  this escalation alone. Too much to fit: the worst items, then how many more and where.
- **Trade-off:** what the choice costs either way.
- **Advice:** which option you pick and why, in a sentence or two. Where you truly have no pick, invent none: say
  there is no pick and why, and mark no option.
- **Options:** 2 to 5, each a `label` (at most 60 characters) with its `argument`: what happens if it is picked,
  what you build next and what it costs. Your pick comes first and is marked `(suggested)`, so the human sees it and
  it survives being raised; the reason for it is in Advice, not in the argument.
  1. `<label>` (suggested) — <what happens if it is picked>
  2. `<label>` — <what happens if it is picked>
- **Meanwhile:** what you did before stopping, and what stays untouched until the answer. You stop implementing
  the blocked part; you do not guess.

Two decisions: where one answer would settle or change the other, merge them into this one block; where neither
would, write a second `## Question` block, so both go out in one round.

## Friction

A tooling, test-data, local-setup or process gap that cost this round time, one line each: what it cost and what
would have saved it. You only propose it; the orchestrator files it as an issue in the friction project, and
only on a human yes. Write "none" when there is none.

## Verification

Verbatim, not summarised. You stage; the orchestrator commits afterwards, so this is the staged state:

```
$ git -C <worktree> status --short
<output>

$ git -C <worktree> diff --cached --stat
<output>
```

## Evidence

The rung from the evidence ladder, and the proof it requires. Name the environment. Paste output
verbatim rather than describing it. For a control that refuses, include the negative case — a
refusal alone proves the request failed, not that your control is why.

## Response to review round <N-1>

Only on a FAIL round. Every BLOCKER and MAJOR, with how it was addressed. Disagreement goes under
Uncertainties, not here.

---

## Worked example (round 2 of an invented task)

This is what a filled brief looks like once the orchestrator has written the sha, and which fields feed which
`run` command. Round 1 of this invented task put `c1` (brief), `c2` and `c3` (findings) and `c4`
(verdict) on `LWY-12.3`; this is round 2, so the brief becomes `c5`.

````markdown
# Handoff brief — LWY-12.3 · round 2

- **Task:** LWY-12.3 — Skip unchanged files in the doc linter
- **Story:** LWY-12 — Faster doc lint
- **Status:** DONE
- **Branch:** feat/lwy-12.3-skip-unchanged-files-in-the-doc-linter

## Iteration

- **Head sha:** ce84f32a32c79f634395275e24549a2a035b7255
- **Lane line:** unit 31/31 green (docs-lint); typecheck n/a
- **Passed:** yes
- **Test minutes:** 2
- **Addresses:** c2, c3
- **Full run log:** `/home/sam/app/.worktrees/.run/LWY-12.3-r2-full-run.log`, tree
  `9b1f4c07d2a6e5b38c0f1a4d7e92b6c5a0d3f8e1`

## What I built

`scripts/lint-docs.mjs` now reads `.cache/doc-lint.json` and skips a file whose size and mtime match (c2).
`docs/TESTING.md` names the cache file (c3).

## Key decisions and tradeoffs

Key on size and mtime, not a content hash: a hash needs the read the cache exists to avoid.

## Which project docs I followed

The testing doc, under "Which lane does a change owe a test to".

## Tests

- **Lane:** unit (`scripts/lint-docs.test.mjs`).
- **Added:** `skips a file whose size and mtime match`.
- **Registered to run:** yes, discovered by the runner glob.
- **Disabled or removed:** none.

## Claims

| Claim | Where it is asserted | Settled by | Command / file |
|---|---|---|---|
| a touched file with the same size is not skipped | `scripts/lint-docs.mjs:44` comment | ran | `node scripts/lint-docs.mjs` after `touch` → `linted 1` |

## Assumptions

None.

## Uncertainties and cut corners

None.

## Friction

none

## Verification

```
$ git -C <worktree> status --short
M  docs/TESTING.md
M  scripts/lint-docs.mjs
M  scripts/lint-docs.test.mjs

$ git -C <worktree> diff --cached --stat
 docs/TESTING.md            |  2 +-
 scripts/lint-docs.mjs      | 21 ++++++++++++++++++---
 scripts/lint-docs.test.mjs | 14 ++++++++++++++
 3 files changed, 33 insertions(+), 4 deletions(-)
```

## Evidence

R1: the test run above.

## Response to review round 1

c2 (MAJOR): fixed, `scripts/lint-docs.mjs:40-52`. c3 (MINOR): fixed in `docs/TESTING.md`.
````

The orchestrator fills the round's commands from it (alias `quiet-wren`, this session's):

| Field | Becomes |
|---|---|
| Head sha, Lane line, Passed, Addresses, Test minutes | `leeway iteration record LWY-12.3 ce84f32a32c79f634395275e24549a2a035b7255 --as quiet-wren/implementer --tests "unit 31/31 green (docs-lint); typecheck n/a" --passed --addresses '["c2","c3"]' --tokens 48210 --minutes 9 --testMinutes 2 --note "addresses c2, c3"` (`Passed: no` or `n/a` omits `--passed`; `--tokens` is the implementer's new tokens, counted from its transcript, left out when they cannot be counted, and `--minutes` is the orchestrator's own timing: `run`, "Recording spend") |
| the whole brief, sha filled in | `leeway comment add LWY-12.3 --as quiet-wren/implementer --stdin body <brief.md`; `--json` gives `comment.number` = 5, so `c5` |
| `Status: DONE` | `leeway issue update LWY-12.3 --as quiet-wren/agent --status in_review` (and `LWY-12`) |
| `Status: BLOCKED` and `## Question` | the escalation described in the plugin's `PROCESS.md`, "Questions to the human are escalations" |
