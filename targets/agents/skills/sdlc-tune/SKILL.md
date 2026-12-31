---
name: sdlc-tune
description: Change the process of this repo's Leeway product in the human's words ("my bugs should skip the plan gate", "features need a design doc", "add a type spike that behaves like experiment") - show before and after for each affected type and the open issues it would touch, write it through process update, read it back. Use any time after sdlc-install, when the way work flows should change.
---

> **leeway-sdlc for agents other than Claude Code.** This plugin's files (`PROCESS.md`, `HARNESS.md`, `craft/`,
> `agents/`, `hooks/`, `scripts/` and `skills/`, not `harness/` or `wiring/`) are in **`.sdlc/kit/`** at the repo root once `sdlc-install` has
> run: "in this plugin" below means there, except that `skills/<name>/SKILL.md` is the `<name>` skill itself
> (load it as a skill; its other files are in `.sdlc/kit/skills/<name>/`). Read `.sdlc/kit/HARNESS.md` for how this agent delegates, marks a
> subagent's run and updates. With no `.sdlc/kit/` yet, run `sdlc-install` first; it reads them from its own `kit/`.

# Tune the product's process

You change **one thing: the product's process in Leeway**. You never edit a repo file: not `.sdlc/*`, not
`CLAUDE.md`, not `CONFIG.md`. The loop reads the process at runtime (`PROCESS.md`, "The process, read at
runtime"), so a change in Leeway is a change everywhere, and nothing in the repo needs to follow.

**Everything goes through the `leeway` CLI**, never an MCP server and never a hand-made HTTP call.
`<cli>` is `cli:` in `.sdlc/leeway.md`, `<KEY>` its `product:`, `<server>` its `server:`. Pass `--server
<server>` on every call. Writes carry `--as <alias>/agent` (the alias is this session's, an adjective and
a bird, `quiet-wren`, chosen as `PROCESS.md`, "The cast", describes: against the project of the issue named for the
escalations, `issue get <ref>`'s `project.id`, or, in the terminal with no issue named, a pair at random, as there is
no project to read). **No token, credential or server secret is shown or
written anywhere.** Without `.sdlc/leeway.md` the repo was never installed: ask for the command and the
product key, or point to `sdlc-install`; write neither down. How it reads Leeway: `PROCESS.md`, "How the plugin reaches Leeway".

## Where the human is asked

The test is whether `.sdlc/leeway.md` exists in the repo you run in.

- **With it** (the Leeway repo, and any repo set up by `sdlc-install`), questions go to the human as Leeway
  escalations, not the terminal. Each confirmation below is: the before and after posted first as a comment
  (`comment add <ref> --stdin body`) on the issue the human named when invoking this skill (no ref given:
  stop and say an issue is needed), then one escalation on it with `"comment"` that comment's `cN`, the pre-filled
  option first, marked `"suggested": true`. It carries the fields of
  `PROCESS.md`, "Questions to the human are escalations", written as JSON to a file outside the repo, by absolute
  path, never on a command line: `"type": "clarification"`, and in the context the before and after, as
  many as fit. Before it is raised, it goes through `PROCESS.md`, "Written for the person, then read by a fresh reader". Raise it
  with `<raise> --server <server> --as <alias>/agent <ref> <fields file> -- <cli>` (`<raise>` as `HARNESS.md`,
  "Running the plugin's scripts", names it) and **note the id it returns** (`escalation.escalation`:
  `e1`, `e2`, ...); an issue can hold several, and an earlier yes is not this one. Then **wait on it**, as `run`
  does: start one background wait per open escalation of the round, all together (`run`, "Wait, then carry on", with this
  skill in place of `run`), answering a question asked of you and waiting again on that escalation only (exit 5); wait even with the person at the terminal, and record a reply they give in the session (`PROCESS.md`, "An answer given in the session"). After a round is raised, and where you wait, stop or finish, show the overview (`PROCESS.md`, "The overview in the session"). On
  its answer, or on resume, read `<cli> issue get <ref> --json`, find the entry of `escalations[]` whose `number`
  is the noted id without its `e` (`e3`: `number` 3), and read **that entry's** `answer.label`. Write only when it
  is the yes option, and go on from the step that asked. No answer there, or an answer only on another escalation,
  is "not yet": write nothing. On any exit but 0 and 5, or where `HARNESS.md` says `wait: stop`, stop the turn as
  run's table says, naming the issue and the escalation.

  **Check the round before raising it** (`PROCESS.md`, "Questions to the human are escalations"): where one answer would settle or change another
  question, merge them into one, or hold the dependent one for the next round. Independent questions go out
  together, not rationed, each with its own noted id, and a later round drops what an answer settled.
- **Without it**, ask in the terminal, one question at a time.

## Step 1 - read what is there

```sh
<cli> process get <KEY> --json > <file outside the repo>/before.json
```

The answer is `{process, version, updatedAt}`. `version` is the revision counter. `0`, with `updatedAt: null`, is
a product created before products stored their process: it has no stored row and reads the `mvp` preset. `1` or
more is a stored process, and that includes the `maintained` process `product create` stores at version 1, so it
does not mean that a person set it. `process.version` is the schema version, `1`.

**State each type in one line**, in the words `sdlc-install` uses for its questions 3 and 4: "A `<type>` goes
`<step labels joined with →>`." ("An" before a vowel.) Add what its question 5 shows: whether the type's
`build` step is `unattended`. A type with no `build` step is one the plugin does not run; say so in its line.
Then ask what the human wants to change, unless the invocation already said.

**The old flow.** A type is on the old flow when it has a `shape` step and no shaped step, "the type's first `gate`
step after `shape` with no `plan` step between them" (`PROCESS.md`, "Before the plan: shaping"): no `gate` after
`shape` before its `plan` step, or after `shape` at all when it has no `plan`. Its shaping ends at no step a person
moves on. When any type is, offer the new flow (Step 2) as a change of its own, alongside anything the invocation
asked for: Steps 3 to 6 run for it alone, with its own question. Offer it once per run. On a yes, a request is
turned into an edit afterwards, from a fresh Step 1 read; on a no, leave it and go on to the request. In escalation
mode that order holds only for a request on a type the new flow changes, whose before and after that answer changes.
A request on any other type depends on no open answer: its question goes out in the same round, and each yes is
written in turn, from a fresh Step 1 read. A yes the fresh read already carries is not written again; one it does not carry is, unless the person took it back with "Leave it" at Step 5. A type with no `shape` step (the `mvp` preset's, for one) is not on the old flow, and neither is one
that differs from the new flow only in its labels; neither is offered it. A relabel is an ordinary request.

## Step 2 - turn the request into an edit

Take the request in the human's words. It is one or more of these, and nothing else is touched:

- **A step removed, added or reordered on a type** ("bugs skip the plan gate"; "features need a design doc"
  is the `plan` step's `designDoc: true`). Name the type; a request that names none applies to none, so ask
  which.
- **A type dropped**, or **added by analogy** ("a type spike that behaves like experiment"): copy that type's
  steps under a new `id`, `label` and `branchPrefix`, and say so. The new type's `id`, `label` and prefix come from
  the human's word (the `id` lower-cased and hyphenated, the prefix the same, within the rules below) and are
  shown in the before → after. The `defaultType` is never the dropped one: if the human drops it, ask which
  type becomes the default.
- **A type the request names that is not in the definition** ("spikes skip plan" with no spike): say so and
  ask; do not guess a neighbour.
- **Unattended** ("run chores without me") sets `unattended` on that type's `build` step.
- **The new flow**, on each type on the old flow (Step 1): the step `{"id": "shaped", "kind": "gate", "label":
  "shaped"}` inserted directly after `shape`, at the `shape` step's status, and the labels of the type's
  `shape`, `plan`, plan gate (its first `gate` after `plan`, if it has one) and `build` steps set to "shaping",
  "planning", "planned" and "building". Nothing else on the type changes. A type whose result would break a rule
  below (a step id `shaped` already in it, a third `gate`, more than 12 steps) is shown, naming the rule it
  breaks, and not offered.
- **A build parameter** (red tests, review depth, caps, blocking rungs, the per-story budget) on that type's
  `build` step. The `build` step's `params`: `redTests` boolean; `round0Cap` an integer 1 to 10; `roundCap` an
  integer 1 to 10; `review` one of `light | standard | adversarial`; `blockingRungs` a list of at most 5 from `R1`
  to `R5`; `unattended` boolean; `budget`, optional, `{tokens, rounds, hours}`, each optional, `tokens` an integer
  1 to 1,000,000,000, `rounds` 1 to 500, `hours` 1 to 720, and a dimension left out is not limited. The `plan`
  step's `params.designDoc` is a boolean.

Edit only the named types in the `process` value of `before.json`, into `after.json` (a short `node` script
is enough). Every other type, and every field not asked about, stays **byte-identical**. The edit keeps the
rules the server enforces:

- ids `^[a-z][a-z0-9-]{0,23}$`, labels 1 to 40 characters, `branchPrefix` `^[a-z][a-z0-9-]{0,15}$`;
- type ids unique and `defaultType` one of them; step ids unique per type; each non-`manual` kind at most
  once per type, except `gate`, at most twice (in the presets, the shaped step and the plan gate);
- step kinds `shape | plan | gate | build | manual`; statuses `backlog | ready | in_progress | in_review`,
  non-decreasing along a type's steps; a `build` step has status `in_progress`.

**The bounds.** At most **12 types**, **12 steps per type**, and the definition at most **16384 bytes**
(`wc -c after.json`). Write `after.json` **compact**: `JSON.stringify` without indent, the `process` value
alone, no envelope. The server measures that compact form, so `wc -c` on that file is its count; an indented
file counts about twice and would refuse a legal request. A request that would exceed any of them is **refused before any
write**: say which bound, the count it would reach, and what the human could drop instead. The server refuses
the same as `invalid_process`; that is the backstop, not the check.

## Step 3 - show before and after, and what it touches

For **each affected type only**, show it before → after in the Step 1 words (and the changed fields, if the
change is not a step list). Then the open issues it would affect:

```sh
<cli> project list <KEY>
<cli> issue list <KEY> <projectId> --json      # every project of the product
```

The server's rule, which you apply the same way, in this order: `done` and `cancelled` issues are skipped (they
keep their strings). An issue that is not a sub-issue, has a type, and whose type is not in the new definition is
**affected**, whether or not it has a step. A sub-issue (it has a parent, and its `type` is null) is never
stranded by a type edit: its steps are the fixed task steps (`red-tests`, `implementing`). An issue with no
`step` is otherwise fine. Any other open issue is **affected** when its `step` is not a step of its type in the
new definition at the issue's status. List the refs, or say none.

## Step 4 - confirm, then write

Ask once: "Change `<types>` as shown, and write it to `<KEY>`?" Two options, "Write it" first, then "Leave it".
On no, change nothing. On yes:

```sh
<cli> process update <KEY> --stdin process --as <alias>/agent < <file outside the repo>/after.json
```

`--stdin process` takes the whole definition, `{version, defaultType, types}`, not the
`{process, version, updatedAt}` envelope. A preset is not a tune: `--preset` replaces the whole definition and
belongs to `sdlc-install`; never use it here.

## Step 5 - if the server answers `process_in_use`

An open issue would be stranded and **nothing was written**. Do not force it. The error does not name the
issues, so read `issue list` for every project of the product as in Step 3 and list the offending refs with
their type, status and step. For each, offer a move the human can pick:

- `<cli> issue update <ref> --step <step> --as <alias>/agent`: onto a step the new definition has; it also sets
  that step's status.
- `<cli> issue update <ref> --status <status> --as <alias>/agent`: a status that is **not** the issue's
  current step's status clears the step (the same status keeps it, so it moves nothing). `--type <id>` moves
  it to a type that exists. `--step null` does not clear a step from the CLI: it is sent as the text "null"
  and refused as `invalid_step`.
- or **leave the process as it was** and finish the issue first.

This is a second question to the human, in a later round because it follows a refused write (escalation mode: a second escalation, with the refs and the moves in
a comment first, one option per plan of moves and one for "Leave it"; note its id as above and read only that
entry's `answer`). Make no move without the answer. After
it, make the moves, **retry the write once, rebuilt from a fresh Step 1 read** (a new `before.json` and `after.json`: a write replaces the whole definition and no version guards it, so the old file would undo a yes written since), and if it is refused again report the refs that remain and stop.

## Step 6 - read it back

```sh
<cli> process get <KEY> --json
```

Show the new `version` and the Step 1 line for every type, and say which types changed and that the others
did not: compare each type you were not asked to touch with `before.json`, byte for byte, not by eye. A
difference there is a bug in this run; say so plainly.

Then state what this run did not do: no repo file was written, and no issue was moved except those the human
chose.
