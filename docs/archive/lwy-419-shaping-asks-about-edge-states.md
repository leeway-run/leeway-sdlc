# LWY-419: shaping asks about edge states

The design doc for LWY-419 of the project "leeway-sdlc 0.3.3" (plan branch `feat/p_afd11b27-leeway-sdlc-0-3-3`, in
`leeway-run/leeway-sdlc`). Four rows are added to the gap checklist, and one rule says which stories planning holds
to them. No screen. The shared names of the release are in `docs/archive/afd11b27-shared-contract.md` ("the shared
contract"); this story shares none of them and is blocked by nothing ("Build order of this release").

Line numbers are of the plugin at 0.3.2 (`35a1b16`), which the plan branch still holds for every file under
`plugin/`. No other story of the release edits the checklist, so they hold until this story is built.

## What exists today

- **The checklist has thirteen rows.** `plugin/skills/shape-feature/references/gap-checklist.md:20-34`, a table
  `Area | Applies when | The question the story must answer`. It asks about roles (`:23`), limits on what the user
  sends (`:26`), the default, empty, error and loading states (`:27-30`) and reset (`:31`). It has no row for what
  each role that gets in sees, for the time before and after the main state, for a thing the feature depends on
  being gone or full, or for a person who comes back.
- **A row is asked only when it applies.** `:7-11`: "A row that does not apply is skipped: nobody asks it, and
  the body says nothing about it, not even `n/a`."
- **The product check already counts every row.** `:80`: "A checklist row the story leaves open is **missing**
  only when it applies, by its *Applies when*." Both readers take the rows from this one file:
  `plugin/skills/shape-feature/SKILL.md:131-134` (walks the rows that apply) and `:182` (runs the product check
  before it writes), and `plugin/skills/plan-implementation/SKILL.md:141-148` ("this skill repeats neither").
  So a new row is asked by shaping and counted by planning with no edit to either skill.
- **Planning checks every story the same way, whenever it was shaped.** `plan-implementation/SKILL.md:124-126`:
  "Whether it was shaped with `shape-feature`, written by hand, or shaped months ago and gone stale, the check is
  the same." With four new rows and nothing else, a story shaped last week would be sent back for them.
- **A story carries the date it was shaped.** `shape-feature/SKILL.md:170`: "The Status line is set last:
  `**Status:** shaped by <PO's name> on <today>`", set again each time shaping writes the body. A planned story's
  Status line has a second date, after `planned by`
  (`plugin/skills/sdlc-install/scaffold/templates/STORY.md.tmpl:20`; `plan-implementation/SKILL.md:365`). A story
  written by hand may have no Status line, and that is not a gap (`gap-checklist.md:80-81`).
- **Nothing pins the row count.** `plugin/test/product-check.test.mjs` pins the seven gap kinds and
  `entry-points.test.mjs` pins "Hidden scope"; neither reads the main table.

## The design

One file changes: `plugin/skills/shape-feature/references/gap-checklist.md`. Its two generated copies follow from
`node scripts/build-targets.mjs` (`targets/agents/skills/shape-feature/references/gap-checklist.md` and
`targets/agents/skills/sdlc-install/kit/skills/shape-feature/references/gap-checklist.md`).

### The four rows

Each question is the story's own wording (AC-1), pinned word for word. Each row sits on the line directly after
the existing row it is closest to, so a reader sees the difference. The *Applies when* cells are pinned word for
word too.

After "Roles and permissions" (`:23`):

```
| Other roles | more than one role can open it | For each role that can open it, what do they see and what can they do? |
```

After "Default on load" (`:27`):

```
| Before and after | its main state has a start or an end: something is set up, published or started, or it expires, closes or completes | What shows before the main state exists, and after it has ended? |
```

After "Error state" (`:29`):

```
| Something it depends on is gone | it needs another record, setting or allowance that can be deleted, archived or at its limit | What happens when that thing was deleted, archived or is at its limit? |
```

After "Reset / clear" (`:31`):

```
| Coming back | it takes more than one step, or can be done more than once | What does a person find who leaves half-way and returns, or does it a second time? |
```

**"Other roles" stands beside "Roles and permissions"; it is not merged into it** (the story's open question for
dev). The existing row asks where the line is: who gets in, and what everyone else sees. The new row asks what
differs between the roles that do get in. Their *Applies when* differ ("not everyone may see it or do it" against
"more than one role can open it"), so a feature every role can open, with different rights, is asked the new row
and not the old one. AC-1 also counts four rows.

**How the other three differ from their neighbours.** "Before and after" is about the life of the thing itself;
"Default on load" (`:27`) and "Empty state" (`:28`) are about a view of it. "Something it depends on is gone" is
about another thing the feature needs; "Checks and limits" (`:26`) is about what the user sends, and "Error state"
(`:29`) about a failure. "Coming back" is about a second visit; "Reset / clear" (`:31`) is about undoing a choice in
one visit. The *Applies when* cell carries each difference; no prose is added for it.

### Which stories planning holds to them

A new paragraph ends `## The product check`, after the paragraph at `:80-81` (it ends "and a missing Status
line."). The date in it is the day the task is built; the release chore sets it to the day the chore is built, and the
release notes name the same day as the checklist's date.

```
**Four rows are newer than some stories.** *Other roles*, *Before and after*, *Something it depends on is gone*
and *Coming back* came with the release of <YYYY-MM-DD>. `plan-implementation` counts one of them as **missing**
on a story whose Status line gives a shaping date on or after that day. The shaping date is the one after
`shaped by`, never the one after `planned by`. A story with no shaping date is held to the four rows too. A story
shaped before that day is not sent back for them. `shape-feature` asks them whenever it shapes a story, a story
it shapes again included, and the Status line then carries the new date.
```

This is AC-3's first rule as it now reads (LWY-419 e1, written into the body by c5): "A story whose Status line
shows it was shaped before the release date is not sent back for these rows unless it is shaped again. A story
with no shaping date is held to them." Each clause has a sentence of its own, so each has a pin of its own.

Why a date in the checklist, and why there:

- The Status line's date is the only record a story keeps of when it was shaped, and `shape-feature` sets it again
  on every write, so "unless it is shaped again" (AC-3) needs no second rule.
- `plan-implementation/SKILL.md:147-148` already sends the reader to this section for "which rows of the checklist
  count as **missing**", so the planning skill needs no edit and the release's build order stays as the shared
  contract gives it.
- A story with no shaping date was not shaped by the skill at a known time. It is held to the rows (AC-3 as it now
  reads), so that AC-2 ("a row that applies and has no answer in the story is a gap") has no way round it.
- The `planned by` date is named as the wrong one because a planned story's Status line carries both, and a story
  shaped before the day and planned after it must not be read as shaped after it.

### What does not change

- The seven gap kinds (`:70-78`), "What must not happen" and "Hidden scope".
- `:9-10` ("A row that does not apply is skipped") and `:80` ("only when it applies"): they already deliver AC-2,
  and the new test pins them so a later edit cannot drop them.
- `shape-feature/SKILL.md` and `plan-implementation/SKILL.md`: no edit.
- `gap-checklist.md:4` says planning's "step 0" checks a story; it is step 1. The slip is older than this story
  and is left as it is.

### What the earlier stories' rules mean here

None applies. This story adds no review, no delegation and no comment opening, edits neither PI nor DR, and is
blocked by nothing (the shared contract, "Build order of this release"). LWY-265's "Gate the reply" checks and
`## Compound rules` precondition, and LWY-418's `# Departures` rule, are rules for reviews of a plan; the checklist
is read by shaping and by planning's step 1, before any review. The reviewer does not read the checklist, so no
definition is owed to its file. Nothing here has a state to resume: the rule is read from the checklist and the
story's Status line on every run.

## Decisions it rests on

- LWY-419 c1: the four rows, and that stories already shaped are left alone unless reshaped.
- LWY-419 e1 (written into the body by c5, `# Departure written`): "shaped before the release" is told by the date
  on the Status line, and a story with no shaping date is held to the rows.
- LWY-419 c3 (interview closed): the open question for dev is settled here from the code, "Other roles stands
  beside", above.
- LWY-424 e1 does not bind this story.

## Tradeoffs

- **A date, not the release itself** (LWY-419 e1). The checklist cannot know when a repo took the release. A story
  shaped with the older plugin on or after the date is held to the rows. The release chore moves the date to the
  release day to keep that window to the days a repo takes to update.
- **Rows beside their neighbours, not at the end.** A reader comparing "Roles and permissions" and "Other roles"
  sees both at once. The cost is a table that no longer reads as "the old thirteen, then four".
- **No row count is pinned.** The test pins each of the four rows, its place and every sentence of the rule; a
  count would fail on the next row anyone adds, for no reason.
- **More rows, the same three to six criteria.** `shape-feature/SKILL.md:153` asks for three to six criteria. An
  answer to a row lands as a rule under the criterion it belongs to (`gap-checklist.md:17-18`), so the rows add
  rules, not criteria.

## Sequence

One task, LWY-419.1, blocked by nothing: the shared contract, "Build order of this release", puts this story
outside the chain, because it edits only the checklist and its two generated copies. The release chore waits on
it, and sets the date.

## The pins

All are in the new `plugin/test/gap-checklist-rows.test.mjs`, LWY-419.1's. Each is a fixed phrase or a pattern,
matched on one line, read from the plugin's files only. "The main table" is the table before
`## What must not happen`.

| Pin | File, section | It pins |
|---|---|---|
| E1a | checklist, the main table | a row whose *Area* is "Other roles" and whose question is "For each role that can open it, what do they see and what can they do?" |
| E1b | same | "Before and after": "What shows before the main state exists, and after it has ended?" |
| E1c | same | "Something it depends on is gone": "What happens when that thing was deleted, archived or is at its limit?" |
| E1d | same | "Coming back": "What does a person find who leaves half-way and returns, or does it a second time?" |
| E2a | same | the "Other roles" row's *Applies when* is "more than one role can open it" |
| E2b | same | "Before and after": "its main state has a start or an end: something is set up, published or started, or it expires, closes or completes" |
| E2c | same | "Something it depends on is gone": "it needs another record, setting or allowance that can be deleted, archived or at its limit" |
| E2d | same | "Coming back": "it takes more than one step, or can be done more than once" |
| E3a | same | the "Other roles" row is the line directly after the "Roles and permissions" row |
| E3b | same | "Before and after" directly after "Default on load" |
| E3c | same | "Something it depends on is gone" directly after "Error state" |
| E3d | same | "Coming back" directly after "Reset / clear" |
| E4 | same | the "Roles and permissions" row is unchanged: "not everyone may see it or do it" and "Who can see it, who can act on it, and what does everyone else see?" |
| E5 | same | refused: none of the four rows matches `/\b(endpoint|column|table|schema|query|API|database|migration|cache|index)\b/i` |
| E6 | checklist, intro | "A row that does not apply is skipped" still stands |
| E7 | checklist, intro | "one it leaves open is a gap" still stands |
| E8 | checklist, `## The product check` | "A checklist row the story leaves open is **missing** only when it applies, by its *Applies when*." still stands |
| E9 | same | a paragraph opening "**Four rows are newer than some stories.**", after "and a missing Status line.", that names all four rows by their *Area* cell |
| E10 | that paragraph | one date matching `/\d{4}-\d{2}-\d{2}/`, in "came with the release of"; refused: the paragraph holds no `<` |
| E11 | same | "`plan-implementation` counts one of them as **missing** on a story whose Status line gives a shaping date on or after that day." |
| E12 | same | "The shaping date is the one after `shaped by`, never the one after `planned by`." |
| E13 | same | "A story with no shaping date is held to the four rows too." |
| E14 | same | "A story shaped before that day is not sent back for them." |
| E15 | same | "`shape-feature` asks them whenever it shapes a story, a story it shapes again included" |
| E16 | same | "and the Status line then carries the new date" |
| E17 | `plan-implementation/SKILL.md`, `shape-feature/SKILL.md` | refused: neither names one of the four *Area* cells (checked today: neither does) |
| E18 | `plugin/test/product-check.test.mjs` | green and unedited: the seven gap kinds are unchanged |

**Existing pins a change trips: none.** Nothing pins the main table's rows or their count.
`product-check.test.mjs` reads the gap-kind rows of `## The product check` by their bold first cell, and the new
paragraph is prose after that table.

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| A row's question drifts from the story's wording | LWY-419.1 | E1a to E1d | R1 |
| A new row is asked where it does not apply | LWY-419.1 | E2a to E2d; E6 | R1 |
| A new row is asked and never counted | LWY-419.1 | E8 | R1 |
| A new row replaces its neighbour, or lands where a reader cannot compare them | LWY-419.1 | E3a to E3d; E4 | R1 |
| A story shaped before the release is sent back for the rows | LWY-419.1 | E14; E9 (all four rows named) | R1 |
| A story written by hand, with no date, slips past the rows | LWY-419.1 | E13 | R1 |
| A story shaped before the day and planned after it is read as shaped after it | LWY-419.1 | E12 | R1 |
| A reshaped story escapes the rows | LWY-419.1 | E15, E16 | R1 |
| A row asks how something is built | LWY-419.1 | E5 | R1 |
| A skill names a row, so the checklist is no longer the one source | LWY-419.1 | E17 | R1 |
| The date is left at the build day when the release goes out | the release chore | its Negative case: the date in the rule is the day of the chore's commit, and the notes name the same day | R1 |
| The generated copies fall behind the source | LWY-419.1 | `node scripts/build-targets.mjs --check` green | R1 |

## Compound rules

| Rule | Where in the code | Condition | The check in which only it fails | Task |
|---|---|---|---|---|
| Planning counts a new row as **missing** | `gap-checklist.md`, `## The product check` (`:80`, and the paragraph built here) | the row applies, by its *Applies when* | E8 | LWY-419.1 |
| | | the story leaves it open | E7 | LWY-419.1 |
| | | the story's shaping date is on or after the rule's date | E11 (accepted), E14 (refused: shaped before) | LWY-419.1 |
| | | or the story has no shaping date | E13 | LWY-419.1 |
| | | the date read is the `shaped by` one | E12 | LWY-419.1 |
| Shaping asks a new row | `gap-checklist.md:7-11`, and the paragraph built here | the row applies | E6 | LWY-419.1 |
| | | the story is being shaped, a first time or again | E15 | LWY-419.1 |

## Sweeps

### Read paths

Everything that reads the checklist or the date the rule compares, with its criterion and its test.

| Reader | What it reads | Change | Criterion | Test |
|---|---|---|---|---|
| `shape-feature`, step 1 (`:103`), step 3 (`:131-134`) and step 5's product check (`:182`) | the whole checklist: the rows that apply, `## The product check` | no edit to the skill: the rows and the rule reach it through the file | AC-1, AC-3 rule 1 ("unless it is shaped again") | E1a to E1d, E2a to E2d, E15, E16; E17 |
| `plan-implementation`, step 1 (`:141-148`) | the whole checklist, and "which rows of the checklist count as **missing**" in `## The product check` | no edit to the skill | AC-2, AC-3 rule 1 | E8, E11 to E14; E17 |
| `plan-implementation`, step 1, through the rule | the story's Status line: the date after `shaped by` | the rule names which date | AC-3 rule 1 | E12 |
| `shape-feature/SKILL.md:170` | writes the Status line's shaping date on every write of the body | no edit | AC-3 rule 1 | E16 |
| The checklist's `stale` row (`:76`) | "If the Status line has a date" | no edit: another use of the same date | TC-1 | E18 |
| The two generated copies, read by the six other agents | the checklist | regenerated | AC-1 | `node scripts/build-targets.mjs --check` |
| The release chore | the date in the paragraph | sets it to the release day | AC-3 rule 1 | the chore's Negative case; E10 holds the form, not the value |

The reviewer (`sdlc-divergence-reviewer.md`) and `run` do not read the checklist.

### Blast radius

- `plugin/test/product-check.test.mjs` pins the seven gap-kind rows of `## The product check` and that neither
  skill carries one: unaffected, because the new paragraph is prose after the table and adds no row there.
  LWY-419.1 runs it unedited.
- `plugin/test/entry-points.test.mjs` pins "Hidden scope" and its product-check row: unaffected, not edited.
- `plugin/test/shaping-product-check.test.mjs`, `shaping-product-check-guards.test.mjs` and
  `shared-rule-question.test.mjs` pin `shape-feature/SKILL.md`: unaffected, that file is not edited.
- `scripts/build-targets.test.mjs` compares the committed package with a build: LWY-419.1 regenerates and commits.
- `sync-repo` compares no copy of the checklist in a Claude Code repo; for other agents it is inside the kit row
  it already compares. No new row in its table.
- Stories now at `shape`, the shaped step or the plan step in any repo: those shaped before the rule's date are
  not sent back, and those with no shaping date are held to the rows; the rule is the owner (LWY-419.1, E13, E14).
- A story returned at the plan gate, or planned before this release and planned again: its shaping date has not
  changed, so it is not sent back for the rows unless it goes through shaping again (LWY-419.1, E14, E15).
- A story in a round trip through shaping gets a new shaping date and is asked the rows (LWY-419.1, E15, E16).
- No migration, no cap, no rate limit.

### Completeness

- No screen, so no phone frame.
- No migration.
- `run` keeps the plan branch current, merging the integration branch into it before the run starts, and reads
  "blocked by" as merged into the plan branch, not as a person's step.
