# LWY-440: the plugin uses the project's plan in place of a Plan record issue

Story: LWY-440 (project `afd11b27`, "leeway-sdlc 0.3.3"), shaped and planned 2026-12-25. Built in
`leeway-run/leeway-sdlc` on the plan branch `feat/p_afd11b27-leeway-sdlc-0-3-3`. The story body (AC-1 to AC-4) and
its technical criteria (TC-1 to TC-7) are what the work is checked against. This doc says how it is built.

Shared contract: `docs/archive/afd11b27-shared-contract.md`. This story is built last, after LWY-421, and before
the release chore. Abbreviations are the contract's: **PI**, **DR**, **RUN**, **PROCESS**.

## Decisions it rests on

- **LWY-440 e1** (new projects only; old ones keep their issue): a project that has a Plan record issue is served
  by it, as today. Nothing is moved, closed or rewritten.
- **LWY-440 e2** (require it: say the server is too old and stop): a project with no Plan record issue is served by
  the project's plan, and where the server has none, planning and `run` stop before they write anything. No Plan
  record issue is created as a fallback.
- **LWY-440 c5** (the interview's close): `.sdlc/leeway.md` holds no row for a project with no Plan record issue;
  the plugin tells an old server from what the server and the command line answer; the reviews other stories post on
  the Plan record go on the plan as far as the plan commands carry them, and what they cannot carry is asked
  (it was: LWY-440 e3).
- **The contract's build order**, with LWY-440 added after LWY-421 (see `contract-rows.md`).
- **LWY-440 e3** (a status update on the plan): the shared contract's review and the seam review are status
  updates on the plan, and a report over the cap is continued in further updates.
- **LWY-440 e4** (a status update on the plan): what says a plan waits to merge is a status update with a fixed
  opening. No question is raised on the plan for it.
- **LWY-440 e5** (rewritten at each planning, with the note "You can always update the plan, also if a person
  contributed to it"): the planner brings the plan's body up to date at every planning, whoever wrote it last. It
  rewrites its own parts and keeps a person's text.
- Decided in planning, from the code: **the scripts gain a plan form** rather than the skills calling `plan ask`
  and polling by hand; **one section of PROCESS maps every use**, and PI and RUN cite it, so the many sentences
  that name the Plan record are not edited and the path of a project that has one is untouched; **a stale row in
  `.sdlc/leeway.md` is left and said once** ("Tradeoffs").

## What exists today

### In Leeway (the app, `/Users/nickscheynen/Development/leeway`, read on 2026-12-25)

Each fact says how it was settled: **run** (a read against `https://dev.leeway.run` or a command's own output),
**source** (the file and line) or **test** (the app's own test).

- **Three write commands and one read.** `plan edit <KEY> <projectId> --body`, `plan post <KEY> <projectId> --tag
  <status|nit|question> --body`, `plan ask <KEY> <projectId> --body --covers <json> --type --question --options
  [--context --tradeoff --advice --meanwhile]`. Each takes `--stdin <field>`. (run: `leeway --server
  https://dev.leeway.run plan edit --help`, and `post`, `ask`.) `plan ask` has no `--comment`: it writes its own
  update, tagged `question`, and the escalation tied to it, both or neither (source:
  `apps/app/src/server/ops/plans.ts:243-300`; test: `apps/app/adapters/plan-ops.test.ts:609-655`).
- **The read is `project get <KEY> <projectId> --json`**, top-level key `plan` beside `project`: `null` while the
  project has no plan, else `{address, body, by, at, updates, updatesTruncated, questions}`. `updates` is newest
  first, each `{id: "cN", tag, body, by: {userName, actor: {alias, role}}, at, escalation: N|null}`. `questions` are
  escalations in `issue get`'s shape (`ref`, `number`, `answer: {label, note, by}`, `clarifications[]`, `comment`)
  plus `escalation: "eN"`, `covers: [refs]` and `turn`. (run: `project get LWY 4163f246-…` returned 69 updates and
  three questions with exactly these keys; `project get LWY afd11b27-…` returned `"plan": null`. source:
  `plans.ts:30-58, 102-180`.)
- **How a plan is addressed.** Writes take the product's key and the project's id. Its escalations are addressed by
  `<KEY>-<project key>`, for example `LWY-L1`: that is `plan.address`, and the `ref` of each question (source:
  `ops/issue-model.ts:72-83`, `parseAddress`). `escalation answer <address> eN` and the clarification commands take
  it (source: `ops/escalations.ts:355, 439, 508`, `ops/access.ts:246-248`; run: `LWY-IS e1` reads `decided` with
  its answer).
- **An update cannot be replied to, and an issue command does not reach a plan.** `comment add`, `issue get`,
  `issue update` and `escalation raise` answer `not_found` to a plan's address (source: `ops/comments.ts:178`
  `parseRef`, `ops/escalations.ts:320`; test: `plan-ops.test.ts:702-727`; run: `issue get LWY-SD31` answered
  `not_found`). No command writes a reply to an update, and `project get` shows only top-level, tagged comments
  (source: `plans.ts:124`; test: `plan-ops.test.ts:355`). There is no `--kind review`, verdict, anchor or `--parent`
  on a plan.
- **A plan question cannot be raised or waited on with the plugin's scripts as they are.**
  `plugin/scripts/raise.mjs` runs `escalation raise <ref>` (`argsFor`, lines 79-90), which refuses an address.
  `plugin/scripts/wait-answer.mjs` runs `issue get <ref>` (`check`, line 76) and reads `escalations[]` (line 127):
  on an address every check fails and it exits 3 after four. (source, both; not run against a plan, since that
  needs a write.)
- **The limits.** A plan holds at most 500 comments, replies counted, and 50 escalations, answered ones counted;
  past them `plan post` and `plan ask` answer `comment_limit` or `escalation_limit` (409) and write nothing. A body
  is at most 20,000 characters (`invalid_body`, or `invalid_plan` for `plan edit`). An archived project refuses all
  three (`project_archived`). (source: `ops/comments.ts:17`, `ops/escalation-model.ts:12`, `shared/text-max.ts`;
  test: `plan-ops.test.ts:262, 276, 339, 619, 633`.) An issue has the same three ceilings, so nothing here is
  tighter than a Plan record was.
- **An older server.** The command line has no feature code: it lists what the server offers. On a server without
  the plan commands, `leeway --server https://app.leeway.run plan post …` and `plan edit --help` exit 2, print
  nothing on stdout, and stderr opens `unknown command "plan post" on https://app.leeway.run. Commands it offers:`
  (run, CLI 0.2.3; source: `apps/cli/src/cli.ts:150`). On dev, `plan ask --help` exits 0. The tool list is
  revalidated on every call (`cli.ts:88-93`), so a server that is updated answers at once.
- **The app has already turned Plan records into plans, and will again on each server that takes migration
  0035.** `apps/app/migrations/0035_plan_records_to_projects.sql`: a top-level issue with no sub-issue that its
  project's description names on its last line as `Plan record: <ref>` became the project's plan, in place. Its
  comments are the updates, its ref answers `not_found`, and the line is gone from the description. (run:
  `issue get LWY-198` answers `not_found`; `project get LWY 20860e30-…` has a plan at `LWY-SD31` with 48 updates;
  this repo's `.sdlc/leeway.md` still has the row `20860e30-… | LWY-198`.) Records made after the migration ran
  are untouched: LWY-407, LWY-408, LWY-409, LWY-424, and LWY-249, which has a sub-issue.
- **A project's health reads "in review" while a linked pull request is open** and every leaf is done or in review,
  whatever a Plan record's status is (source: `ops/issue-model.ts:187-201`).

### In the plugin (worktree at 0.3.2; later stories move the lines, so tasks find each place by its words)

- **PI.** The binding and the table (`:21-22`). "one that stories share goes on their Plan record" (`:83`). The
  interview: where a shared question lives and how the record is found (`:196-200`), what a resume reads
  (`:214-215, 220`), the table's second row (`:227`), earlier answers (`:244`), the wait's `<ref>` (`:286`), the
  guard before step 3 (`:330-332`). Step 5: the intro (`:433-434`), "its status updates are comments on the Plan
  record" (`:449`), step 5.2, which creates the issue, writes `Plan record: <ref>` into the description, appends
  the table row and posts the first status line (`:451-477`), floor questions shared (`:498-502`). "Done when"
  (`:758-759, 767`).
- **RUN.** The binding (`:25-26`). The refusal of the Plan record (`:50-51`). The follow-up's type (`:666`). A nit
  is a comment on the collector (`:802, 808`, row 11 at `:1056`). The collector never counts and is never run
  (`:884, 958, 1143, 1379, 1390-1392`). "The plan's end" sets the collector's status, reads and raises escalations
  on it and posts status updates on it (`:968-1023`). "When the plan merges into `main`" closes it (`:1434-1444`).
  "Done when" (`:1453-1461`).
- **PROCESS.** Records, "nits / friction" (`:490`). "Where a finding goes", "Anything else" (`:501`). "Definition
  of done", the plan (`:522-525`).
- **`sdlc-install`.** The scaffold's `## Nit collectors` section and its sentence (`scaffold/leeway.md.tmpl:23-27`);
  "an empty nit-collector table that `plan-implementation` appends to" (`SKILL.md:330`). **`sync-repo`** never opens
  `.sdlc/leeway.md` for more than a missing key (`SKILL.md:249-256`): not edited.
- **The hooks.** `plugin/hooks/leeway-guard.mjs` lets a governed subagent run only the verbs `get`, `list`,
  `whoami`, `help`, `version` (`:40`), so `plan edit`, `plan post` and `plan ask` are already refused to one, and
  any call of the raise script is (`:189-197`). No hook names the Plan record.
- **What the earlier stories of this release add** (their design docs): LWY-416 posts `# Shared contract review:`
  whole on the Plan record, across a comment and a reply when over the cap, and DR reads it there. LWY-417 posts
  `# Seam review:` the same way and heads each story's copy `# Seam findings of <record ref> c<N>`. LWY-421 posts
  `# Planning order` there and says "with none yet, run step 5.1 and step 5.2 now". LWY-416, LWY-417 and LWY-421
  say the Plan record is not a story. LWY-265's read log names "the project, the Plan record". LWY-420 names it as
  one place an escalation may sit. LWY-418, LWY-419 and LWY-422 do not use it.

## The design

### 1. One rule and one table, in PROCESS

A new section of `plugin/PROCESS.md`, `## A project's plan, or its Plan record`, after `## Questions to the human
are escalations` and before `## Records`. PI and RUN cite it by this name and do not restate it. Its text:

> Every project has one place for what belongs to the plan and to no single story: its status lines, its nits, the
> questions several stories share, the planning order and the reviews of the whole plan. That place is the
> project's own plan in Leeway. A project planned before 0.3.3 has an issue titled `Plan record` instead, and keeps
> it. A project is served one way only.
>
> **Which way is read from Leeway at the start of every invocation, before its first write.**
>
> - **By its Plan record**, when the project has that issue. A ref is named for it in one of three places: the last
>   line of the project's description (`Plan record: <ref>`), the project's row in the *Nit collectors* table of
>   `.sdlc/leeway.md`, or an issue titled `Plan record` in the project's `issue list`. The ref counts only when
>   `issue get <ref>` answers an issue whose `project.id` is this project. **One ref that counts is enough**,
>   whatever the other two places say: a stale row beside a good description line is still a project with a Plan
>   record. Where two refs count and differ, the description's wins, then the table's, then the titled issue's.
>   Everything the skills say about the Plan record then holds as written, the collector is that ref, and no plan
>   command is run for the project.
> - **By its plan**, only when none of the three names a ref that counts: a project this session creates, a
>   project nobody gave a Plan record, and a project whose every named ref answers `not_found` or names an issue of
>   another project. No issue titled `Plan
>   record` is created for it, no `Plan record:` line is written, and no row is added to the table.
>
> The way holds for every write of the invocation. A row that names a ref which is no longer an issue is left as it
> is and said once in the session: Leeway turned that Plan record into the project's plan, and the row can be
> deleted. Leeway kept that record's comments and escalations with their numbers, so an old Plan record ref in a
> heading or a `Held on` (`# Seam findings of <old ref> c<N>`, `Held on <old ref> eN`) means the plan's address
> with the same `c<N>` or `eN`, and is read so.
>
> **A project served by its plan needs a server that has one.** Before the first write, run `<cli> --server
> <server> plan ask --help`. Exit 0: go on. A non-zero exit whose error holds `unknown command`: write nothing,
> stop, and say *"This Leeway server (`<server>`) has no project plan, and this project has no Plan record issue.
> Update the server, then run this again. Nothing was created."* Any other failure is a failed Leeway call, not an
> old server. A project served by its Plan record is not checked: it works on any server.
>
> **What each use becomes.** Where a skill names the Plan record, a project served by its plan does this instead.
> The plan's address is `<KEY>-<project key>`: `plan.address`, and the `ref` of each of its questions.
>
> | For a project with a Plan record | For a project served by its plan |
> |---|---|
> | create the issue, write `Plan record: <ref>` into the project's description, append the table row | write the plan's body, and bring it up to date at every planning: `plan edit <KEY> <projectId> --as <alias>/planner --stdin body`, built from the body `project get` reads now, the planner's own lines replaced and every other line kept (`plan-implementation`, step 5.2) |
> | a status line, a status update, the `# Planning order` comment: `comment add <record> --stdin body` | `plan post <KEY> <projectId> --tag status --stdin body`, the same opening |
> | a nit: one line as a comment on the collector | `plan post <KEY> <projectId> --tag nit --stdin body` |
> | a review of the whole plan posted on the Plan record (`# Shared contract review:`, `# Seam review:`), `--as <alias>/reviewer` | `plan post <KEY> <projectId> --tag status --as <alias>/reviewer --stdin body`, the same opening |
> | a report over the 20,000-character cap goes across the comment and a reply | it goes across updates, posted in order. Every part but the last ends with the line `Continues in the next update.`, and every part after the first opens `# Continued from c<N>`, `c<N>` being the first part. A first part with that last line and no later update naming it is a report that was not posted whole: the review is still due |
> | a question several stories share: a comment on the Plan record, then an escalation with `"comment"` set to its `cN` | one call, `<raise> --server <server> --as <alias>/<role> --plan <projectId> <KEY> <fields file> -- <cli>`. The file also holds `"body"`, the text the comment would have had, opening as it would have, and `"covers"`, the refs of the stories it binds, and it holds no `"comment"`. The update and its escalation are written together or not at all |
> | a shared question that is held: a comment on the Plan record holding `Held on <ref> eN`, with no escalation, raised later "on that comment" | a status update with the same opening and the same `Held on <ref> eN` lines: `plan post <KEY> <projectId> --tag status --stdin body`. Once every escalation it holds on is answered and it is still undecided, it is raised by the one call above, its `"body"` the same text with `Held on` replaced by the line `Raised from c<N>`, `c<N>` being the held update. A held update with no later question naming it so is still held |
> | read it: `issue get <record> --json`, `comments` and `escalations[]` | `project get <KEY> <projectId> --json`: `plan.updates[]`, newest first, and `plan.questions[]` |
> | read one escalation of the Plan record with `issue get <ref> --json` (the wait's exit 5 and the role to answer as, the re-read after an answer, "On resume") | `project get <KEY> <projectId> --json`, `plan.questions[]`: the entry whose `ref` is the address and whose `number` is N, its `by.actor.role` included. A question asked about it is answered with `clarification answer <address> eN qN` |
> | "the latest comment on the Plan record opening X" | the first entry of `plan.updates` whose `body` opens X |
> | "after", by `createdAt` | by `at` |
> | wait on an escalation of the Plan record: `wait-answer … <record> <eN>` | `wait-answer … --plan <projectId> <address> <eN>`, the address and `eN` as the raise printed them (`escalation.ref`, `escalation.escalation`) |
> | `<record ref>` in a heading or a `Held on <ref> eN` | the plan's address: `# Seam findings of LWY-L1 c12`, `Held on LWY-L1 e2` |
> | the collector's status: `in_review` at the plan's end, `done` once the plan has merged into `main` | no status is set. The plan's end posts a status update opening `# Plan status: in review`, and the merge one opening `# Plan status: merged into main`; the latest of the two says where the plan stands |
> | "the Plan record aside", "never run the Plan record", "the Plan record is not a story" | nothing to set aside: the plan is not an issue and is in no list |
>
> **A refused plan write is never written somewhere else.** `comment_limit` (500 updates), `escalation_limit` (50
> questions), `project_archived` or any other refusal is a failed Leeway call: say the code and handle it as the
> skill handles any failed write. Never fall back to a comment on an issue, and never create a Plan record for it.
>
> **Three things the plugin never does on a plan:** post an update tagged `question` without its escalation, drop or
> reword a line of the body that is not the planner's own, and write to the plan of a project that has a Plan record.

The same file, three existing lines, each gaining a clause and keeping its words:

- Records, the row "nits / friction" (`:490`): after "comments on the project's nit collector" add ", or nit
  updates on the project's plan where it has no Plan record ("A project's plan, or its Plan record")".
- "Where a finding goes", "Anything else" (`:501`): the cell becomes "**One line, as a comment on the nit
  collector, or as a nit update on the project's plan where the project has no Plan record.** No issue".
- "Definition of done", the plan (`:522-525`): one sentence after it: "A project served by its plan has no issue to
  move: the two states are the status updates opening `# Plan status: in review` and `# Plan status: merged into
  `main``, posted at the same two points."

### 2. The two scripts gain a plan form

`plugin/scripts/raise.mjs`, a new option `--plan <projectId>`:

- With it, `<ref>` is the product's key and the script runs `<cli> --server <url> --json plan ask <KEY>
  <projectId> --as <alias>/<role> --body=… --covers=<JSON array> --type=… --question=… …`, the rest in today's
  order. The fields file must hold `"body"` (a string) and `"covers"` (an array of strings, which may be empty) and
  must not hold `"comment"`. A `"body"` that is not a string, or a `"covers"` entry that is not one, is refused
  like any wrong field.
- Without it, nothing changes: `"body"` and `"covers"` stay unknown keys and are refused, as any unknown key is.
- Exit codes, the usage line and "nothing was raised" are today's. The header comment documents the form.

`plugin/scripts/wait-answer.mjs`, a new option `--plan <projectId>`:

- With it, `<ref>` is the plan's address. Each check runs `<cli> --server <url> --json project get <KEY>
  <projectId>`, `<KEY>` being the address up to its first `-`, and reads `plan.questions[]`: the entry whose `ref`
  is the address and whose `number` is N. Its `answer`, its open `clarifications` entry and every exit code are
  read as today.
- `plan: null`, or no such entry, exits 1 with `<address> has no escalation eN`. Output that is not one JSON
  document with a `plan` key is a failed check, as output without `escalations` is today.
- Without it, nothing changes.

The bin wrappers and `HARNESS.md` are not edited: they name the commands, and the forms are in PROCESS and in each
script's header. `scripts/build-targets.mjs` copies both scripts into the kit, so the generated copies change.

### 3. PI

Every sentence of PI that names the Plan record stays as it is, apart from step 5's, listed below. PI gains:

- **Step 0, item 3, at its end** (the item that reads `issue get <story>`, before item 4's first write): a
  paragraph led `**The project's plan, or its Plan record.**` It says: decide which way the story's project is
  served, as PROCESS, "A project's plan, or its Plan record", says, and for a project served by its plan run the
  server check there before anything is written; a story in no project yet goes into a project this skill creates,
  which is served by its plan; from here on, wherever this skill names the Plan record, a project served by its
  plan does what that section's table gives in its place, and wherever it reads an escalation with `issue get
  <ref>` and the ref is a plan's address, it reads as that table says. Several stories in several projects are
  decided per project.
- **The interview, "A story that does not exist yet is created first"** (the path that runs step 5.1 and step
  5.3's command before the story has been through step 0): one sentence before "Then step 5.1": "Before that,
  where the story's project is one this skill creates or one with no Plan record, run the server check
  (`PROCESS.md`, "A project's plan, or its Plan record"): on a server with no project plan nothing is created."
  The two other places that say "run step 5.1 and step 5.2 now" (a shared question, LWY-421's planning order)
  concern stories that have been through step 0, where the check has run.
- **Step 0, item 1:** after "the *Nit collectors* table" add "(a row only for a project that has a Plan record)".
- **The interview, the paragraph "Each question lives on one issue"** (`:196-200`), one sentence at its end: "In a
  project served by its plan it goes on the plan, in one call (`PROCESS.md`, "A project's plan, or its Plan
  record"): its `"body"` opens as the comment would and its `"covers"` are the same stories, all of this project."
  The sentence that follows in PI today, "With neither and such a question to raise, run step 5.1 and step 5.2
  now", stays: step 5.2 now writes the plan.
- **Step 5, the intro** (`:433-434`): "plus the **Plan record** issue (the nit collector)" becomes "plus the
  project's plan, or, for a project that has one, its **Plan record** issue (the nit collector)".
- **Step 5.1** (`:449`): "its status updates are comments on the Plan record" gains ", or status updates on its
  plan". And one sentence after "and carries the first status line.": "For a project served by its plan the
  description carries no status line: the first one is the plan's first status update (step 5.2)." AC-4 wants a
  status line in one place.
- **Step 5.2 is rewritten.** Its lead becomes `2. **The project's plan, or its Plan record, now, once:**`. Then:
  - **Served by its plan** (every project this skill creates, and one adopted with no Plan record). The text:

    > **Write the plan's body, or bring it up to date, every time this step is reached, and once more at step 8
    > before any story moves**, whoever wrote it last. Here the project may be minutes old: the body says what
    > exists now, and step 8 says the rest. Read `project get` now: `plan.body`, or nothing while `plan` is `null`.
    >
    > **The planner owns four sections, by their headings:** `## Stories`, `## Build order`, `## Design docs` and
    > `## Plan branch`. A section runs from its heading to the next line that opens `# ` or `## `, or to the end
    > of the body. Where a heading stands twice, the first is the planner's and the others are a person's.
    >
    > **In those sections the planner's lines are the ones that open** `- <KEY>-<number>`, `- Shared contract:`,
    > `- No story waits on another.` or `- Branch:`. Every other line of the body is a person's.
    > - `## Stories`: `- <ref> <title>: <what it delivers, in one line>`, one per story of the project that is
    >   planned or being planned, a `cancelled` one left out.
    > - `## Build order`: `- <B> waits on <A>`, one per pair of stories of the project where B, or a task of B,
    >   is blocked by A or by a task of A, as Leeway holds it, or the one line `- No story waits on another.`
    > - `## Design docs`: `- <ref>: <path>`, or `- <ref>: not written yet`, one per story, then `- Shared
    >   contract: <path>` or `- Shared contract: none`.
    > - `## Plan branch`: `- Branch: <name> in <owner/repo>`, one per repository, or `- Branch: none`.
    >
    > **Build the new body from the old one.** In each of the four sections, put today's lines in place of the
    > planner's lines, and keep every other line of the section, in its order, after them. Keep everything
    > outside the four sections as it is, character for character. A section the body lacks is added at its end,
    > in the order above. A body that is empty or missing starts with `# Plan: <project name>` and one paragraph:
    > what the plan delivers, and that its status lines, nits and shared questions are the updates below. That
    > heading and paragraph are written once: after that they are a person's text like any other.
    >
    > **A person's text is never dropped or reworded.** A person's change inside one of the planner's lines is
    > not kept: that line says what Leeway and the repo hold, and it is written again from them. Say in the
    > session each of the planner's lines the write changed or removed, the old line and the new.
    >
    > **Write only a body that differs from the one read.** Leeway trims a body, so both comparisons of this
    > paragraph leave out white space at the start and at the end. Write it with `plan edit <KEY> <projectId> --as
    > <alias>/planner --stdin body`, with nothing done between the read and the write. Then read it back. A
    > read-back that is not the body sent means someone wrote meanwhile: build again from the read-back and write
    > once more. If the second read-back differs too, say so and go on: the next planning brings it up to date.
    > A body over 20,000 characters is refused by Leeway. Nothing of a person's is cut to make it fit: it is a
    > failed write.

    Then post the first status line with `plan post --tag status`, unless the plan has a status update already.
    **No issue is created, the description gets no `Plan record:` line, and `.sdlc/leeway.md` is not edited.**
    `run` never writes the body.
  - **Served by its Plan record:** the sentence PI has today, word for word: "use that collector, and create
    nothing, adding a missing row and a missing `Plan record: <ref>` line; when its `issue.summary` is empty, fill
    one in the same way as an adopted story's (step 3)." The paragraph before it, "Its description says what it
    is: one comment per nit and per status update, and any interview question that binds several stories, never
    an edit to its body. It stays `backlog` while the plan runs: it is not work anyone picks up.", stays under
    this branch (`developer-interview.test.mjs:165` pins it).
  - **The `issue create … --title "Plan record"` command is removed**, with "Create it **with the plan**, not when
    the first nit arrives" and the three bullets under "Then:". After this story nothing reaches them: a project
    with a Plan record is adopted, and every other project is served by its plan. The paragraph that picks
    `<type>` stays, since RUN's follow-up cites it (`RUN:666`), reworded only in its lead: "`<type>`, for an issue
    that is not plannable work (a follow-up `run` files; a Plan record took it):".
  - "**A project or record made before the design doc existed** gets the design doc link and the plan branch's
    name now, in one more resend of its description, re-read first." stays.
- **Step 8, at its head**, after the paragraph "No story moves with a departure not settled." and whatever a
  later story placed after it, before "A type without a plan gate": "**The plan's body is brought up to date
  before any story moves.** For a project served by its plan, write the body once more as step 5.2 says: by now
  the stories, their tasks and blocking relations, the design docs and the plan branch exist. This holds on a
  re-plan too, which comes back to this step without passing step 5." It adds no step or status write.
- **Step 8, "Delegate"**, one item after the shared contract's path: "For a project served by its plan, the line
  `plan: <KEY> <projectId> (<address>)`. It is passed in every delegation to the reviewer, in every mode
  (`contract`, `design`, `seams`, `full`, `re-review`), also where a section says to pass only what it lists. A
  delegation without it is of a project with a Plan record." And in the
  sentence on what is pasted when the reviewer cannot read Leeway (LWY-416's): the plan's updates opening `# Shared
  contract review:` are pasted as the Plan record's comments would be.
- **"Done when"** (`:758-759`): after "the Plan record with its ref in the project description and a row in
  `.sdlc/leeway.md`" add ", or, for a project served by its plan, the plan's body written and its first status
  update posted, with no issue titled `Plan record` in the project and no row for it".

What the sections LWY-416, LWY-417 and LWY-421 add to PI is not edited: each says "the Plan record", and step 0's
paragraph sends a project served by its plan to the table. The rows a reader needs for them are in it: the review
reports, the over-cap case, `# Planning order`, "the latest comment opening X", `<record ref>`.

### 4. DR

One paragraph in "What you receive, and what you must not", after the paragraph LWY-416 adds for the modes:

> **A project with no Plan record.** When your prompt holds a line `plan: <KEY> <projectId> (<address>)`, the
> project has no Plan record issue: what the sections below read on the Plan record, you read from `<cli> --server
> <server> --json project get <KEY> <projectId>`, in `plan.updates[]`, newest first, by the same openings. An
> update opening `# Continued from c<N>` is the rest of the report at `c<N>`, not a report of its own. An
> escalation a section lets you read on the Plan record is in `plan.questions[]` of the same read: the entry whose
> `ref` is `<address>` and whose `number` is N. `issue get` answers `not_found` to that address. `<record ref>` is
> `<address>`. The line is given in every mode. With no such line, nothing changes.

Nothing else in DR changes. No mode is added, no template is edited, and no report opens with `# Plan coverage:`
that did not before.

### 5. RUN

Every sentence of RUN that names the Plan record or the collector stays as it is. RUN gains:

- **"What the ref is", item 3, a third bullet** (the item's lead and its two bullets are pinned and not edited):
  "- **a project with no Plan record issue, on a server with no project plan**: decide which way the ref's project
  is served and, for one served by its plan, run the server check (`PROCESS.md`, "A project's plan, or its Plan
  record"). Where it fails as an old server, say the sentence given there and stop." The bullet must not hold the
  words `done` or `cancelled` in backticks (`run-refusals.test.mjs` counts the bullets that do).
- **After item 4's table**, one paragraph: "**The project's plan, or its Plan record.** From here on, wherever this
  skill names the Plan record or the nit collector, a project served by its plan does what the table in that
  section of `PROCESS.md` gives in its place, and wherever it reads an escalation with `issue get <ref>` and the
  ref is a plan's address ("Wait, then carry on", the wait's exit 5, "On resume"), it reads as that table says."
- **"Land the task", under the follow-ups table** (`:796-802`), one sentence: "In a project served by its plan the
  line is a nit update on the plan, `leeway plan post <KEY> <project.id> --as <alias>/agent --tag nit --stdin body
  <nit.md`, and nothing is written to an issue."
- **"The plan's end", one paragraph before "Before the status update"**: "**In a project served by its
  plan** there is no issue to set, so step 1 of the first list is left out and no status is written. The status
  update is a status update on the plan whose body opens `# Plan status: in review`, posted unless the plan's
  latest status update already opens so and names the same pull requests and follow-ups. The ask for the pull
  request is read first in `plan.questions`, and asked with the plan form of the raise, covering no story, then
  waited on with the plan form of the wait. With no plan branch and every story merged, the final status update
  opens `# Plan status: merged into `main``. Where this section or "Run a project" reads a status off the
  collector, read the opening of the plan's latest status update of these two instead, and none of them as not
  started." No sentence of this paragraph holds "Plan record" or "collector" together with a word of
  `plan-ends-at-main.test.mjs`'s `CLOSES` pattern.
- **"When the plan merges into `main`", step 3, one sentence after its code block**: "In a project served
  by its plan the final status update is `leeway plan post <KEY> <project> --as <alias>/agent --tag status --stdin
  body <status.md`, its body opening `# Plan status: merged into `main``, and no issue is moved."
- **"Done when", "At the plan's end"**, one sentence at its end: "In a project served by its plan the same
  two points are the plan's status updates opening `# Plan status: in review` and `# Plan status: merged into
  `main``, and no issue titled `Plan record` exists in the project."

RUN's frontmatter description is not edited (it is near the 1,024-character cap, and "the Plan record" there is
still a thing `run` refuses).

### 6. `sdlc-install`

- `scaffold/leeway.md.tmpl`, the sentence under `## Nit collectors`: "One row per project that has a Plan record
  issue, which is a project planned before leeway-sdlc 0.3.3. A project planned since has no row: its status, nits
  and shared questions are on the project's plan in Leeway. Empty at install."
- `SKILL.md:330`: "an empty nit-collector table that `plan-implementation` appends to" becomes "an empty
  nit-collector table, which holds a row only for a project that has a Plan record issue".

### 7. What is not edited

`plugin/HARNESS.md`, `plugin/bin/`, `plugin/hooks/*.mjs` (their tests gain cases), `plugin/agents/sdlc-reviewer.md`
(its "One line on a collector, never an issue" names no issue and stays true), `plugin/agents/sdlc-implementer.md`,
`plugin/skills/sync-repo/`, `shape-feature`, `sdlc-tune`, `update`, the frontmatter descriptions of PI and RUN,
and every existing sentence about the Plan record other than step 5's.

### 8. How the earlier stories' rules meet this one

- **LWY-265** (`Story` column, `## Verdict per story`, the compound-rules precondition): no review is added, so
  nothing to say. The read log's row "the Plan record" is, for a project served by its plan, the `project get` row
  it already has.
- **LWY-418** (`# Departures`): the comment is on the story. Untouched.
- **LWY-416, LWY-417** (reports on the Plan record): the table's rows. Their gating of the reply (proof of life,
  `git status`, the read log) is unchanged. `--as <alias>/reviewer` on `plan post` is recorded on the update as
  `by.actor` (run: updates on dev carry `{alias, role}`), with the role `reviewer` owed as evidence.
- **LWY-420** (design review, on the story): its report and its replies are on the story. Its mode may read an
  escalation "on the story, its Plan record or another story": for a project served by its plan that is an entry
  of `plan.questions[]`, which DR's paragraph names, and the `plan:` line reaches that delegation because it is
  passed in every mode. No sentence of LWY-420's is edited. **LWY-422** (decided QUESTIONs, on the story): untouched.
- **LWY-421** (`# Planning order`): a status update with the same opening; "the latest is in force" reads
  `plan.updates`. Its wait rule (the contract, "The wait rule after LWY-421") holds a story whose question is
  "on it, or on the Plan record or a sibling and names it": for a project served by its plan that is a question in
  `plan.questions` whose heading names the story, by the table's read row. No sentence of it is edited.
- **The live proofs.** The combined proof of LWY-417, LWY-422 and LWY-421 (LWY-424 e2) runs in this release's own
  project, which has a Plan record, so it proves nothing about a plan. LWY-440.1 has its own, on a scratch project.

## Sequence

1. **LWY-440.1**, the two scripts. Blocked by LWY-421.2, the last task of LWY-421 in build order (LWY-421.1, then
   LWY-421.3, then LWY-421.2), as the contract's build order asks. The filing script names LWY-421.2 directly:
   `lib.mjs` resolves `LAST:` to the highest-numbered task, which would be LWY-421.3.
2. **LWY-440.2**, PROCESS's section, PI, DR and `sdlc-install`. Blocked by LWY-440.1: its text names the scripts'
   plan form.
3. **LWY-440.3**, RUN and PROCESS's three lines. Blocked by LWY-440.2: it cites the section, and both tasks edit
   PROCESS and regenerate `targets/agents/`.
4. The release chore, blocked by LWY-440 as by every story.

## Tradeoffs

- **One table against an edit at every mention.** The Plan record is named in about 60 sentences of PI and RUN,
  most of them pinned by `developer-interview.test.mjs` and `plan-ends-at-main.test.mjs`. Editing each would touch
  the path AC-2 says stays as it is and would trip those pins. One section, cited at each skill's entry, leaves
  them alone. The cost: a session serving a project by its plan reads "the Plan record" and must translate. The
  three places where a literal reading does damage (step 5.2's create, RUN's nit line, RUN's status writes) get
  their own sentence for that reason.
- **The scripts, not the skill, speak to the plan**. A skill that called `plan ask` itself would put a
  question's text on a command line, which `raise.mjs` exists to prevent, and a hand-rolled poll would lose the
  wait's deadline, backoff and exit codes. The cost is a second form in two scripts and a kit copy that an agent
  other than Claude Code gets only from `sync-repo`.
- **A status update, not a fourth tag, for a review**. The story puts Leeway's plan out of scope, so the
  three tags are all there is. A review is not a nit and has no escalation, which leaves `status`. The cost: a
  person filtering the Plan tab to Status sees reports among the status lines.
- **Continuation updates in place of a reply**. They keep the report whole on the plan. The cost: a reader
  must join parts, and a session that ends between two parts leaves a half report, which the last line of the
  first part makes visible.
- **Fixed openings in place of the collector's status**. They cost nothing in Leeway and make the state
  readable by a later run. With a plan branch the project still reads "in review" on the board, from its linked
  open pull request. With no plan branch nothing on the board shows that stories wait to merge: only the status
  update says so.
- **Fixed headings and line openings mark the planner's part of the body** (LWY-440 e5). Leeway shows raw HTML
  as text, so no hidden marker is possible, and the plan has no field that says who wrote which line. Headings
  and line openings are visible, a person can see what will be rewritten, and the rule needs no memory of the
  last write. The cost: a person who edits inside one of the planner's lines loses that edit at the next
  planning (the session says which lines changed), and a person who writes a line that opens like one of the
  planner's inside one of the four sections loses it too.
- **No lock on the body.** `plan edit` replaces the whole body and takes no version. Reading right before the
  write and reading back after it narrows the window and repairs the common case. Two people and a planner
  writing in the same seconds can still lose one edit. Stated, not closed.
- **Decided in planning: a stale row is left and said once.** `.sdlc/leeway.md` is the repo's own file, the
  planning skill edits it only to append, and `sync-repo` never opens it. Deleting a row would be a new kind of
  edit for one line of housekeeping. The release notes say such a row can be deleted by hand.
- **Decided in planning: a shared question stays on the plan**, raised through the scripts' plan form (the second
  bullet of this section). Raising it on the first story it covers would need no script change and would not
  deliver AC-1's third rule.
- **The create command is removed from PI.** Leaving unreachable text that creates a Plan record is how one gets
  created against AC-4. The cost is an edit to step 5.2 and to the one pin that slices it by its lead.
- **`plan ask --help` as the check.** It writes nothing, needs no project (planning creates the project later) and
  is the command shipped last. The cost: it rests on the command line's wording `unknown command`.

## The pins

Three test files. `plugin/test/raise.test.mjs` and `plugin/test/wait-answer.test.mjs` exist and gain cases;
`plugin/test/project-plan.test.mjs` and `plugin/test/project-plan-run.test.mjs` are new. Two cases are added to
`plugin/hooks/leeway-guard.test.mjs`.

### LWY-440.1 (scripts)

| Pin | File | What it holds |
|---|---|---|
| K1 | raise | `--plan p1 LWY f.json` runs `plan ask LWY p1`, never `escalation raise`, with `--as` as given |
| K2 | raise | `--body=` and `--covers=` are sent, covers as a JSON array, before `--type=`; an empty `covers` is sent as `[]` |
| K3 | raise | refused, exit 2, nothing run: `--plan` and no `"body"` |
| K4 | raise | refused, exit 2, nothing run: `--plan` and no `"covers"` |
| K5 | raise | refused, exit 2, nothing run: `--plan` and a `"comment"` |
| K6 | raise | refused, exit 2, nothing run: `"covers"` that is not an array |
| K6b | raise | refused, exit 2, nothing run: `--plan` and a `"body"` that is not a string |
| K6c | raise | refused, exit 2, nothing run: `--plan` and a `"covers"` entry that is not a string |
| K7 | raise | refused, exit 2, nothing run: no `--plan` and a `"body"` or a `"covers"` in the file |
| K8 | raise | a body with a backtick, a `$`, a newline and a leading dash reaches the CLI as written |
| K9 | raise | `--plan` with no value is a usage error, exit 2 |
| K10 | raise | every existing test of the file passes unedited |
| K11 | wait | `--plan p1 LWY-L1 e2` runs `project get LWY p1`, never `issue get` |
| K12 | wait | an answer on the entry whose `ref` is the address and `number` is 2 exits 0 and prints `{label, note, by}` |
| K13 | wait | not ended: an answer on another number of the same plan |
| K14 | wait | not ended: an answer on an entry with the same number and another `ref` |
| K15 | wait | `"plan": null` exits 1, naming the address and `eN` |
| K16 | wait | a plan with no such entry exits 1 |
| K17 | wait | output with no `plan` key is a failed check, and four in a row exit 3 |
| K18 | wait | an open clarification on the entry exits 5; an answer wins over it |
| K19 | wait | the product key is the address up to its first `-` (`LWY-L1` gives `LWY`) |
| K20 | wait | every existing test of the file passes unedited |
| K21 | guard | a governed agent is refused `leeway plan post LWY p --tag nit --body x`, `plan edit` and `plan ask`, and allowed `leeway project get LWY p --json` |
| K22 | guard | a governed agent is refused `leeway-sdlc-raise … --plan p LWY f.json -- leeway`, and allowed `leeway-sdlc-wait-answer … --plan p LWY-L1 e1 -- leeway` if it is allowed without `--plan` today (the case copies today's outcome for the plain form) |

K21 and K22 are green before the task: they pin what must not be loosened.

### LWY-440.2 (`project-plan.test.mjs`)

| Pin | Where | The sentence or pattern |
|---|---|---|
| P1 | PROCESS | the heading `## A project's plan, or its Plan record` exists once, between `## Questions to the human are escalations` and `## Records` |
| P2 | section | "A project is served one way only." |
| P3 | section | "Which way is read from Leeway at the start of every invocation, before its first write." |
| P4a | section | the description's last line, `Plan record: <ref>`, as a place a ref is named |
| P4b | section | the *Nit collectors* row as a place |
| P4c | section | "an issue titled `Plan record` in the project's `issue list`" as a place |
| P5a | section | "The ref counts only when `issue get <ref>` answers an issue" |
| P5b | section | "whose `project.id` is this project" |
| P5c | section | "One ref that counts is enough", with "whatever the other two places say" (accepted as a Plan record project: a stale row beside a good description line) |
| P5d | section | "Where two refs count and differ, the description's wins, then the table's, then the titled issue's." |
| P6 | section | "no plan command is run for the project" in the Plan record bullet |
| P7a | section | by its plan: "a project this session creates" |
| P7b | section | by its plan: "a project nobody gave a Plan record" |
| P7c | section | by its plan: "only when none of the three names a ref that counts", and "a project whose every named ref answers `not_found` or names an issue of another project" |
| P8a | section | "No issue titled `Plan record` is created for it" |
| P8b | section | "no `Plan record:` line is written" |
| P8c | section | "no row is added to the table" |
| P9 | section | "The way holds for every write of the invocation." |
| P10 | section | the stale row: "is left as it is and said once in the session" |
| P10b | section | an old Plan record ref "means the plan's address with the same `c<N>` or `eN`, and is read so", with both examples |
| P11a | section | the check's command, `plan ask --help`, with "Before the first write" |
| P11b | section | "Exit 0: go on." |
| P11c | section | "A non-zero exit whose error holds `unknown command`: write nothing, stop" |
| P11d | section | the sentence, word for word, from "This Leeway server" to "Nothing was created." |
| P11e | section | "Any other failure is a failed Leeway call, not an old server." |
| P11f | section | "A project served by its Plan record is not checked: it works on any server." |
| P12 | table | the header row, both cells, and exactly 15 body rows |
| P13 | table | the body row: `plan edit`, "bring it up to date at every planning", "the planner's own lines replaced and every other line kept", and the pointer to step 5.2 |
| P14 | table | the status row: `--tag status`, with `# Planning order` named |
| P15 | table | the nit row: `--tag nit` |
| P16 | table | the review row: `--tag status --as <alias>/reviewer` |
| P17a | table | "Every part but the last ends with the line `Continues in the next update.`" |
| P17b | table | "every part after the first opens `# Continued from c<N>`" |
| P17c | table | "is a report that was not posted whole: the review is still due" |
| P18a | table | the question row: `--plan <projectId> <KEY> <fields file>` |
| P18b | table | `"body"` "opening as it would have" |
| P18c | table | `"covers"`, "the refs of the stories it binds" |
| P18d | table | "it holds no `"comment"`" |
| P18e | table | "written together or not at all" |
| P18f | table | the held row: a status update, "the same opening and the same `Held on <ref> eN` lines", `--tag status` |
| P18g | table | "Once every escalation it holds on is answered and it is still undecided, it is raised by the one call above", with `Raised from c<N>` |
| P18h | table | "A held update with no later question naming it so is still held" |
| P19 | table | the read row: `plan.updates[]`, "newest first", and `plan.questions[]` |
| P19b | table | the one-escalation row: `plan.questions[]`, "the entry whose `ref` is the address and whose `number` is N", "its `by.actor.role` included" |
| P19c | table | `clarification answer <address> eN qN` |
| P20 | table | "the first entry of `plan.updates` whose `body` opens X" |
| P21 | table | "after" by `at` |
| P22 | table | the wait row: `--plan <projectId> <address> <eN>` with `escalation.ref` and `escalation.escalation` |
| P23 | table | the address row, with both examples |
| P24 | table | the status row's "no status is set" (the openings are LWY-440.3's pins) |
| P25 | table | "the plan is not an issue and is in no list" |
| P26a | section | "A refused plan write is never written somewhere else." with `comment_limit`, `escalation_limit` and `project_archived` named |
| P26b | section | "Never fall back to a comment on an issue, and never create a Plan record for it." |
| P27a | section | never: "post an update tagged `question` without its escalation" |
| P27b | section | never: "drop or reword a line of the body that is not the planner's own" |
| P27c | section | never: "write to the plan of a project that has a Plan record" |
| P28 | PI step 0 item 3 | the paragraph led `**The project's plan, or its Plan record.**` sits before item 4, and cites the PROCESS section by name |
| P29 | same | "run the server check there before anything is written" |
| P30 | same | "A story in no project yet goes into a project this skill creates, which is served by its plan." |
| P30b | PI, "A story that does not exist yet" | the sentence "Before that, … run the server check", standing before "Then step 5.1", with "nothing is created" |
| P31 | same | "wherever this skill names the Plan record, a project served by its plan does what that section's table gives in its place" |
| P31b | PI step 0 item 3 | "wherever it reads an escalation with `issue get <ref>` and the ref is a plan's address, it reads as that table says" |
| P32 | PI step 0 item 1 | "(a row only for a project that has a Plan record)" |
| P33 | PI interview | the sentence "In a project served by its plan it goes on the plan, in one call", with `"body"` and `"covers"` |
| P34 | PI step 5 | the intro's new words; step 5.1's ", or status updates on its plan" |
| P34b | PI step 5.1 | "For a project served by its plan the description carries no status line: the first one is the plan's first status update (step 5.2)." |
| P35 | PI step 5.2 | the lead `2. **The project's plan, or its Plan record, now, once:**` |
| P36a | PI step 5.2 | "Write the plan's body, or bring it up to date, every time this step is reached, and once more at step 8 before any story moves", with "whoever wrote it last" |
| P36e | PI step 5.2 | the four headings, each by name, and "by their headings" |
| P36f | PI step 5.2 | "A section runs from its heading to the next line that opens `# ` or `## `, or to the end of the body." |
| P36g | PI step 5.2 | "Where a heading stands twice, the first is the planner's and the others are a person's." |
| P36h | PI step 5.2 | the four line openings, each by its own pattern, and "Every other line of the body is a person's." |
| P36i | PI step 5.2 | the line form of each section, one pattern per section, with "a `cancelled` one left out", "B, or a task of B, is blocked by A or by a task of A" and "as Leeway holds it" |
| P36j | PI step 5.2 | "put today's lines in place of the planner's lines" |
| P36k | PI step 5.2 | "keep every other line of the section, in its order, after them" |
| P36l | PI step 5.2 | "Keep everything outside the four sections as it is, character for character." |
| P36m | PI step 5.2 | "A section the body lacks is added at its end, in the order above." |
| P36n | PI step 5.2 | "A person's text is never dropped or reworded." |
| P36o | PI step 5.2 | "A person's change inside one of the planner's lines is not kept" with "it is written again from them" |
| P36p | PI step 5.2 | "Say in the session each of the planner's lines the write changed or removed, the old line and the new." |
| P36q | PI step 5.2 | "Write only a body that differs from the one read" |
| P36r | PI step 5.2 | "with nothing done between the read and the write" |
| P36s | PI step 5.2 | "A read-back that is not the body sent means someone wrote meanwhile: build again from the read-back and write once more." |
| P36t | PI step 5.2 | "If the second read-back differs too, say so and go on" (no third write) |
| P36u | PI step 5.2 | "Nothing of a person's is cut to make it fit: it is a failed write." |
| P36v | PI step 8 | the paragraph led `**The plan's body is brought up to date before any story moves.**`, standing before "A type without a plan gate", with "as step 5.2 says" |
| P36w | PI step 8 | "This holds on a re-plan too, which comes back to this step without passing step 5." |
| P36x | PI step 5.2 | "both comparisons of this paragraph leave out white space at the start and at the end" |
| P36b | PI step 5.2 | an empty or missing body: the first line `# Plan: <project name>` and its paragraph, with "written once: after that they are a person's text like any other" |
| P36c | PI step 5.2 | "post the first status line with `plan post --tag status`, unless the plan has a status update already" |
| P36d | PI step 5.2 | "No issue is created, the description gets no `Plan record:` line, and `.sdlc/leeway.md` is not edited." |
| P37 | PI, whole file | absent: the string `--title "Plan record"` is nowhere in PI |
| P38 | PI step 5.2 | kept: the adoption sentence, word for word; "Its description says what it is" to "it is not work anyone picks up."; the three alternatives of `<type>` |
| P39 | PI step 8 "Delegate" | the line `plan: <KEY> <projectId> (<address>)` and "A delegation without it is of a project with a Plan record." |
| P39b | PI step 8 "Delegate" | "It is passed in every delegation to the reviewer, in every mode", each of the five modes named, and "also where a section says to pass only what it lists" |
| P40 | PI step 8 "Delegate" | the pasted updates opening `# Shared contract review:` |
| P41 | PI "Done when" | the added clause, with "no issue titled `Plan record` in the project and no row for it" |
| P42 | DR "What you receive" | the paragraph led `**A project with no Plan record.**`, with `plan.updates[]`, "newest first", "by the same openings" |
| P42b | DR | "An escalation a section lets you read on the Plan record is in `plan.questions[]`", with `ref` and `number`, and "`issue get` answers `not_found` to that address" |
| P42c | DR | "The line is given in every mode." |
| P43 | DR | "An update opening `# Continued from c<N>` is the rest of the report at `c<N>`, not a report of its own." |
| P44 | DR | "With no such line, nothing changes." |
| P45 | DR | `# Plan coverage:` opens exactly as many fenced blocks as before the task (one) |
| P46 | scaffold | the new sentence under `## Nit collectors`; the table's header row unchanged |
| P47 | install SKILL | "which holds a row only for a project that has a Plan record issue" |
| P48 | PI | kept, word for word: "A question that binds one story goes on that story." and "With neither and such a question to raise, run step 5.1 and step 5.2 now" (RUN is not this task's: `git diff --stat` in the brief shows no change to it) |

### LWY-440.3 (`project-plan-run.test.mjs`)

| Pin | Where | The sentence or pattern |
|---|---|---|
| U1 | RUN "What the ref is", item 3 | a third bullet opening `**a project with no Plan record issue, on a server with no project plan**` |
| U2 | same | it cites the PROCESS section and "say the sentence given there and stop" |
| U3 | same | the item's lead still says "saying why and writing nothing", and the bullet holds neither `` `done` `` nor `` `cancelled` `` |
| U4 | RUN, after item 4's table | the paragraph led `**The project's plan, or its Plan record.**` with "the Plan record or the nit collector" |
| U4b | same | "wherever it reads an escalation with `issue get <ref>` and the ref is a plan's address", with the three places named |
| U5 | RUN "Land the task" | the nit sentence with `plan post`, `--tag nit` and "nothing is written to an issue" |
| U6a | RUN "The plan's end" | "there is no issue to set, so step 1 of the first list is left out and no status is written" |
| U6b | same | the opening `# Plan status: in review` |
| U6c | same | "posted unless the plan's latest status update already opens so and names the same pull requests and follow-ups" |
| U6d | same | "read first in `plan.questions`" |
| U6e | same | "asked with the plan form of the raise, covering no story" |
| U6f | same | "then waited on with the plan form of the wait" |
| U6g | same | with no plan branch, the final opening `# Plan status: merged into `main`` |
| U6h | same | "and none of them as not started" |
| U7 | RUN "When the plan merges" | the sentence with `plan post`, `--tag status`, the opening, and "no issue is moved" |
| U8 | RUN "Done when" | the added sentence, with "no issue titled `Plan record` exists in the project" |
| U9 | RUN | absent: no `plan edit` anywhere in RUN (`run` never writes the body) |
| U10 | PROCESS Records | the added clause of "nits / friction" |
| U11 | PROCESS "Where a finding goes" | the cell, with "No issue" kept |
| U12 | PROCESS "Definition of done" | the added sentence with both openings |
| U13 | RUN | the count of lines holding `--status done` that are not a story's or a task's is still 2 (`plan-ends-at-main.test.mjs:270` unedited) |

### Existing pins this story trips, and what each task does

| Pin | Why | Task and edit |
|---|---|---|
| `developer-interview.test.mjs:33`, `step52 = stepPart('2. **The Plan record, now, once', …)` | step 5.2's lead changes | LWY-440.2 changes the lead in the slice to the new one, in the same commit, and says so in its brief. Line 166's sentence is kept word for word, so its assertion is not edited |
| `issue-summary.test.mjs:36`, `commands.length >= 7` | the plugin has exactly 7 `issue create` commands with a flag, and one is the Plan record's, which step 5.2 loses | LWY-440.2 lowers the floor by one, to the count as it then stands (6 if no earlier story added one), in the same commit, and says so in its brief. The assertion that every one passes `--summary` is not edited |
| `skills-wait.test.mjs`, `RAISES` and `sites` | PI's new interview sentence and step 0 paragraph must not read as a raise with no wait | LWY-440.2 words them without `<raise>`, `escalation raise` or "raise … escalation" (they cite PROCESS instead), so the file passes unedited. If a sentence cannot avoid it, it gets a `sites` entry in the same commit |
| `run-waits.test.mjs`, `parallel-waits.test.mjs`, `escalation-recommends.test.mjs:157` | RUN's new paragraph speaks of the ask for the pull request | LWY-440.3 words it as "asked with the plan form of the raise" and "waited on", inside "The plan's end", after the existing site's lead. It runs the three files and names any `sites` entry it had to add |
| `plan-ends-at-main.test.mjs:42-50`, `CLOSES` | a new sentence with "Plan record" or "collector" and a closing word would read as closing the record | LWY-440.3's sentences say "served by its plan" and never pair those words. The file passes unedited |
| `run-refusals.test.mjs:34-45` | item 3 gains a bullet | the bullet does not open `**the Plan record**` and holds no `` `done` or `cancelled` ``. The file passes unedited |
| `moves-when-asked.test.mjs` | PI's tally `{plan: 3, ready: 5, build: 0}` | no step or status write is added. Unedited |
| `skill-descriptions.test.mjs` | description lengths | no description is edited |
| `friction-project.test.mjs:45` | "comments on the collector" wording | no sentence about friction is edited. Unedited |
| `install-*.test.mjs` | the scaffold and install text | LWY-440.2 runs them; the table's header row and the keys are unchanged |

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| A project is served both ways: a plan update for a project with a Plan record, or a Plan record for one without | LWY-440.2 | P2, P6, P8a, P9, P27c, P37 | R1 |
| A nit or status line lands in neither place: a refused plan write is dropped, or retried on an issue | LWY-440.2 | P26a, P26b | R1 |
| A nit lands in both: `run` posts the comment and the update | LWY-440.3 | U5 ("nothing is written to an issue"), U4 | R1 |
| The way is decided from the table alone, and a stale row (its record turned into a plan by Leeway's migration 0035) sends writes to a ref that answers `not_found` | LWY-440.2 | P5a, P7c, P10 | R1 |
| The three places disagree (a stale or wrong row, a real record named by the description or the title) and the project gets a plan beside its record | LWY-440.2 | P5c, P5d, P7c | R1 |
| A new project's first status line is in the description and on the plan | LWY-440.2 | P34b, P36c | R1 |
| A held shared question has nowhere to wait on a plan, or is posted as a bare `question` update, or is lost on a re-invoke | LWY-440.2 | P18f, P18g, P18h, P27a | R1 |
| A question asked about a plan's escalation, or the re-read after its answer, runs `issue get` on the address and finds nothing | LWY-440.2, LWY-440.3 | P19b, P19c, P31b (PI); U4b (RUN) | R1 |
| The removed create command turns `issue-summary.test.mjs` red | LWY-440.2 | that file green with its floor lowered by one, named in the brief | R1 |
| A Plan record in another project is taken for this project's, through a wrong row | LWY-440.2 | P5b, P7c | R1 |
| A project whose record is `done` or `cancelled` is taken as having none, and gets a plan | LWY-440.2 | P4a to P5b name no status: the issue existing is the whole condition | R1 |
| A project with a Plan record is stopped on an old server | LWY-440.2 | P11f | R1 |
| Planning writes before it finds the server too old: a move to the plan step or `# Planning started`, or, for a story that does not exist yet, a project and a story created ahead of step 0 | LWY-440.2 | P28 (the paragraph is in item 3, before item 4), P29, P30b | R1 |
| `run` writes (an iteration, a worktree, a comment) before it finds the server too old | LWY-440.3 | U1 to U3 (the bullet is in "What the ref is", which writes nothing) | R1 |
| A network failure is reported as "the server is too old" | LWY-440.2 | P11c, P11e | R1 |
| A Plan record issue is created from text left in step 5.2 | LWY-440.2 | P37 | R1 |
| The planner's rewrite drops or rewords what a person wrote on the Plan tab, or what Leeway's migration carried over | LWY-440.2 | P36h, P36k, P36l, P36n, P27b | R1 |
| A person's heading that repeats one of the four is taken for the planner's and its text replaced | LWY-440.2 | P36g | R1 |
| A person's edit inside one of the planner's lines disappears without a word | LWY-440.2 | P36o, P36p | R1 |
| A person saves the Plan tab between the planner's read and its write, and the planner's write replaces it | LWY-440.2 | P36r, P36s, P36t; what is left is a stated limit ("Tradeoffs", no lock) | R1 |
| Every planning takes the plan's credit ("written by") from the person though nothing changed, or writes twice and says "someone wrote meanwhile", because Leeway trimmed the body | LWY-440.2 | P36q, P36x | R1 |
| The body is cut to fit 20,000 characters, a person's text first | LWY-440.2 | P36u | R1 |
| A stale section stays: the body is written at step 5.2, before the stories' tasks, blocking relations and the plan branch exist, and a re-plan never passes step 5 | LWY-440.2 | P36a, P36v, P36w, P36i, P36j | R1 |
| `run` rewrites the body | LWY-440.3 | U9 | R1 |
| A session that ended after the body and before the first status line never posts it, or posts it twice | LWY-440.2 | P36c | R1 |
| A shared question is posted as a plain `question` update with no escalation, so nobody is asked | LWY-440.1, LWY-440.2 | K1 (one call writes both), P27a, P18e | R1 |
| A shared question names stories in its heading and not in `covers`, or the reverse | LWY-440.2 | P18b, P18c, P33 | R1 |
| `covers` holds a task or a story of another project and the server refuses the whole question | LWY-440.2 | P33 ("all of this project"); the server's `invalid_covers` is a failed call (P26a) | R1 |
| The wait runs `issue get` on an address and gives up as "unreachable" after four checks | LWY-440.1 | K11, K17 | R1 |
| The wait ends on another question's answer | LWY-440.1 | K13, K14 | R1 |
| The raise sends a question's text through a shell or a different flag form | LWY-440.1 | K8 | R1 |
| The plain forms of the two scripts change | LWY-440.1 | K7, K10, K20 | R1 |
| A subagent writes to a plan | LWY-440.1 | K21, K22 | R1 |
| The CLI does not take `--body=` and `--covers=<json>` in the form the raise sends, or does not record `--as <alias>/reviewer` on a plan update | LWY-440.1 (the run is the orchestrator's, on a scratch project the person allowed for the proof and that is deleted after, before the merge; the scratch question is answered by the orchestrator, as in LWY-424 e2's combined proof, and that is the one place an agent answers an escalation) | the comment opening `# Live proof` on LWY-440.1: one `plan ask` through the raise, its `project get`, one wait that exits 0 after `escalation answer <address> e1`, one `plan post --as <alias>/reviewer` read back with `by.actor.role` `reviewer`, `comment add <address>` answering `not_found`, then `project delete` | R2 |
| A review over 20,000 characters is cut, or its second part is read as a new report | LWY-440.2 | P17a, P17b, P43 | R1 |
| A session ends between two parts and the half report is taken as the review in force | LWY-440.2 | P17c | R1 |
| The reviewer looks for a review or an escalation on an issue that does not exist, or is never told the project has a plan (the `contract`, `design` and `seams` delegations) | LWY-440.2 | P39, P39b, P42, P42b, P42c | R1 |
| A delegation of a project with a Plan record changes | LWY-440.2 | P39 second sentence, P44 | R1 |
| `run` on a project with every story done runs "The plan's end" for ever, since there is no status to read `done` | LWY-440.3 | U6g, U6h, U7 | R1 |
| The status update is posted again on every re-invoke | LWY-440.3 | U6c | R1 |
| The ask for the plan's pull request is raised twice | LWY-440.3 | U6d | R1 |
| New wording reads as closing the Plan record, as an unpaired raise, or as a refusal the tests count | LWY-440.3 | `plan-ends-at-main`, `run-waits`, `parallel-waits`, `escalation-recommends`, `run-refusals` green; `git diff --stat` shows no edit, or the brief names the `sites` entry | R1 |
| After Leeway turns a project's record into its plan mid-plan, a story's `# Seam findings of <old ref> c<N>` or `Held on <old ref> eN` points at a ref that answers `not_found`, and the story stays held | LWY-440.2 | P10b | R1 |
| The right text and a wrong session: a real plan of a new project still creates a Plan record | LWY-440.2 (the run is a person's, after the merge, on a scratch product) | not owed by the task: named in its brief as the follow-up | a stated limit |
| A repo on an agent other than Claude Code has kit scripts older than its skills, and the raise answers `unknown option --plan` | the release chore, "Release leeway-sdlc 0.3.3: version files, release notes, regenerated targets" | its "Negative case": the upgrade paragraph names the two scripts with `sync-repo` (see `chore.md`) | R1 in that issue |
| A person on an older server learns only at their first plan that they cannot plan a new project | the release chore | its "Negative case": the notes' upgrading paragraph says which server is needed | R1 in that issue |
| The sentence above the table in an existing repo's `.sdlc/leeway.md` still says every project gets a row | the release chore | the notes say the sentence is old and nothing reads it; `sync-repo` never opens that file | R1 in that issue |

## Compound rules

| Rule | Where in the code | Condition | The check in which only it fails | Task |
|---|---|---|---|---|
| A project is served by its Plan record | PROCESS, the new section | a ref is named: by the description's last line | P4a (accepted with only this place) | LWY-440.2 |
| | | or by the table's row | P4b | LWY-440.2 |
| | | or by an issue titled `Plan record` in the list | P4c | LWY-440.2 |
| | | `issue get <ref>` answers an issue | P5a, P7c (refused: `not_found`) | LWY-440.2 |
| | | that issue's `project.id` is this project | P5b, P7c (refused: another project) | LWY-440.2 |
| | | one place names a ref that counts while another names one that does not | P5c (accepted as a Plan record project) | LWY-440.2 |
| | | two refs count and differ | P5d | LWY-440.2 |
| The server check runs and stops | PROCESS, the new section | the project is served by its plan | P11f (accepted with no check: a Plan record) | LWY-440.2 |
| | | the command exits non-zero | P11b (accepted: exit 0) | LWY-440.2 |
| | | its error holds `unknown command` | P11e (not a stop as "too old": any other failure) | LWY-440.2 |
| | | it is before the first write | P11a, P28 (PI, a story that exists), U1 (RUN) | LWY-440.2, LWY-440.3 |
| | | it is before `project create` for a story that does not exist yet | P30b | LWY-440.2 |
| The plan's body is written | PI step 5.2 | the project is served by its plan | P27c | LWY-440.2 |
| | | step 5.2 is reached (whoever wrote last) | P36a | LWY-440.2 |
| | | or step 8 is reached, before any story moves, a re-plan included | P36v, P36w | LWY-440.2 |
| | | the built body differs from the one read | P36q (not written: the same body) | LWY-440.2 |
| | | the difference is more than white space at either end | P36x | LWY-440.2 |
| A line of the body is replaced | PI step 5.2 | it is inside one of the four sections | P36l (kept: a line outside them, even one that opens like the planner's) | LWY-440.2 |
| | | that section is the first under its heading | P36g | LWY-440.2 |
| | | it opens with one of the four openings | P36h, P36k (kept: any other line of the section) | LWY-440.2 |
| The body is written a second time | PI step 5.2 | the read-back is not the body sent | P36s | LWY-440.2 |
| | | it is the first read-back, not the second | P36t | LWY-440.2 |
| A question goes on the plan | PI, the interview; PROCESS's table | it binds several stories | PI's existing sentence "A question that binds one story goes on that story", unedited (`developer-interview.test.mjs:154`) | exists |
| | | the project is served by its plan | P33, P6 | LWY-440.2 |
| | | one call writes the update and the escalation | K1, P18e, P27a | LWY-440.1, LWY-440.2 |
| A held shared question is raised | PROCESS's table | every escalation its `Held on` names is answered | P18g | LWY-440.2 |
| | | it is still undecided | P18g (PI's "The next round", unedited, drops what an answer settled) | LWY-440.2 |
| | | no later question names it with `Raised from c<N>` | P18h | LWY-440.2 |
| The raise takes the plan form | `raise.mjs` | `--plan` is given | K7 (refused without it: `body`, `covers`) | LWY-440.1 |
| | | the file has `body` | K3 | LWY-440.1 |
| | | the file has `covers`, an array | K4, K6 | LWY-440.1 |
| | | `body` is a string | K6b | LWY-440.1 |
| | | every entry of `covers` is a string | K6c | LWY-440.1 |
| | | the file has no `comment` | K5 | LWY-440.1 |
| The wait ends as answered | `wait-answer.mjs` | the entry's `ref` is the address | K14 | LWY-440.1 |
| | | the entry's `number` is N | K13 | LWY-440.1 |
| | | it has an `answer` | K18 (an open clarification alone exits 5) | LWY-440.1 |
| A posted report is whole | PROCESS's table; DR | its first part does not end `Continues in the next update.` | P17a | LWY-440.2 |
| | | or a later update opens `# Continued from c<N>` naming it | P17b, P17c (refused: none) | LWY-440.2 |
| "The plan's end" is still owed (a project run, "Nothing left") | RUN "The plan's end" | the project is served by its plan | U4 | LWY-440.3 |
| | | no status update opens `# Plan status: merged into `main`` | U6h, U7 | LWY-440.3 |
| The status update is posted | RUN "The plan's end" | the latest does not already open `# Plan status: in review` | U6c | LWY-440.3 |
| | | or names other pull requests or follow-ups | U6c (the same sentence holds both; the pin asserts each half by its own pattern) | LWY-440.3 |

## Resume cases

Every state is read from Leeway, by the section's read rows.

| A session ended | What Leeway shows | The next invocation |
|---|---|---|
| after `project create`, before the plan's body | a project, `plan: null`, no Plan record | served by its plan; step 5.2 writes the body (P36a, P36b) |
| between the read of the body and its write | the old body, untouched | nothing was written; step 5.2 reads again and builds from what is there now (P36a) |
| between the write and the read-back | the new body | step 5.2 builds the same body and writes nothing (P36q) |
| after a read-back that differed, before the second write | the other writer's body | step 5.2 builds from it, as it would have (P36s) |
| after the body, before the first status line | a plan with a body and no status update | posts it (P36c) |
| after the first status line | a status update | writes nothing at step 5.2 |
| while raising a shared question | either the update with its escalation, or neither (Leeway writes both or none) | the interview's table reads `plan.questions`: open means wait, absent means it was not raised. The table's first row ("a question comment with no escalation": a session ended between the two calls) never fits a question on a plan, and P27a keeps it so |
| after a held shared question was posted, before it could be raised | a status update opening as a question, with `Held on` lines, and no question naming it `Raised from c<N>` | still held: wait on what it holds on, then raise it (P18g, P18h) |
| after a held question was raised | the held status update, and a question whose body holds `Raised from c<N>` | not raised again (P18h) |
| at step 5.2, before step 8 | a body with `- <ref>: not written yet` lines or no branch | step 8 writes it again (P36v) |
| on a re-plan after a RETURN | the body of the last planning | step 8 writes it again before the gate (P36w) |
| while a wait on a plan question ran | an open question | the wait is started again with the plan form (P22) |
| between two parts of a long report | a first part ending `Continues in the next update.` and no continuation | the review is still due and runs again (P17c) |
| after the seam review on the plan, before a story's copy | LWY-417's rule, with the address in the heading | posts what is missing (LWY-417's G18, unedited) |
| in "The plan's end", after the pull request, before the status update | a linked pull request, no `# Plan status: in review` | posts it (U6c) |
| in "The plan's end", with the ask for the pull request open | an open question in `plan.questions` | waits on it, raises nothing (U6d) |
| after the merge, before the final status update | every link `merged`, no `# Plan status: merged into `main`` | "Nothing left" runs "The plan's end" and then the merge's read-back posts it (U6h, U7) |
| on an older server, at the check | nothing written | the same stop, until the server is updated (P11c) |
| between two invocations, Leeway's migration turned the Plan record into the plan | the ref answers `not_found`, `plan` holds the old comments as updates | served by its plan from now on; the old description is a person's text by the rule and is kept, with the four sections added at its end (P7c, P36l, P36m); the stale row is said once (P10); an old ref in a heading or a `Held on` is read as the address (P10b) |

A story planned before this release, in a project with a Plan record: nothing changes (AC-2). A story planned
before this release whose project never got a Plan record (planning stopped early): served by its plan.

## Sweeps

### Read paths

Every place that reads a thing this story writes or moves, with its criterion and its test.

| Reader | What it reads | Change | Criterion | Test |
|---|---|---|---|---|
| PI step 0, item 3 | which way the project is served; the server check's exit | built by LWY-440.2 | AC-1, AC-3, AC-4, TC-1, TC-2 | P28 to P31 |
| PI, "Where it stands, from Leeway alone" (`:214-229`) | shared question comments and their escalations on the Plan record | no edit: the table's read rows send it to `plan.updates` and `plan.questions` | AC-1 third rule | P19, P20, P31; `developer-interview.test.mjs` green, its six rows unedited |
| PI, "Do not ask what is already settled" (`:240-245`) | `escalation list <KEY> --projectId`, and answers "on this story, the Plan record or a sibling story" | no edit: a plan's questions are in that list with the address as `ref` (run: eight such rows on dev), and in `plan.questions` | AC-1 third rule | P19 |
| PI, "Wait, then read" (`:283-287`) | the wait's `<ref>` | no edit to the sentence; the wait row | AC-1 third rule, TC-4 | P22, K11 to K19 |
| PROCESS, "A question asked of the agent is answered" and "On resume"; PI's wait table (exit 5); RUN, "Wait, then carry on" (the exit 5 read, step 5's re-read, "On resume") | one escalation, by `issue get <ref>`, and the role to answer as | no edit to those sentences: the table's one-escalation row, reached from PI step 0's paragraph and RUN's paragraph | AC-1 third and fourth rules | P19b, P19c, P31b, U4b |
| PI, "The first round" (held comments) and "The next round" ("raised on that comment") | a comment holding `Held on <ref> eN` with no escalation | no edit: the table's held row | AC-1 third rule | P18f to P18h |
| PI, "A story that does not exist yet" | nothing yet: it creates a project and a story | LWY-440.2's sentence | AC-3, TC-2 | P30b |
| PI step 5.4, floor questions (`:498-502`) | a `# Floor question` "on the Plan record naming it, with an escalation on it" | no edit: `plan.updates` with `escalation` not null | AC-1 third rule | P19, P18a |
| PI, LWY-416's "The shared contract" | the latest `# Shared contract review:` on the Plan record, and its fingerprint | no edit: "the first entry of `plan.updates` whose `body` opens X" | AC-1 second rule | P16, P20; `shared-contract.test.mjs` unedited |
| PI, LWY-417's "The seam review" | the latest `# Seam review:`; a story's `# Seam findings of <record ref> c<N>` | no edit: the review and address rows | AC-1 second rule | P16, P23; `seam-review.test.mjs` unedited |
| PI, LWY-421's "Planning order", "Who may start" and "On resume" | the latest `# Planning order` | no edit: the status row | AC-1 second rule | P14; `planning-order.test.mjs` unedited |
| PI step 0, the count of `# Plan coverage:` reports, and "Three RETURNs" | comments on a story | no edit: nothing of this story is on a story or opens so | TC-6 | P45 |
| DR, the modes `contract`, `full`, `re-review`, `seams` | the Plan record's `# Shared contract review:` comments | LWY-440.2's paragraph | AC-1 second rule | P42 to P44 |
| DR, the mode `design` (LWY-420) | an escalation the design cites, "on the story, its Plan record or another story" | LWY-440.2's paragraph, and the `plan:` line in every delegation | AC-1 third rule | P42b, P42c, P39b |
| RUN, "What the ref is" | which way; the check | LWY-440.3's bullet and paragraph | AC-1 fourth rule, AC-3, TC-1, TC-2 | U1 to U4 |
| RUN, the plan gate's proof (`# Plan coverage:`, `# QUESTION … of c<report>`, `# QUESTIONs applied`, around `:1092-1102`) | comments on a story | no edit: none of them is on the Plan record | TC-6 | `decided-questions.test.mjs` and `run-waits.test.mjs` unedited |
| RUN, "Reading the answers behind" | escalations on the project's stories | no edit: it reads stories; the one plan question `run` asks is read by "The plan's end" (U6d) | AC-1 fourth rule | U6d |
| RUN, "The plan's end", "Run a project" ("Nothing left"), "The end", "Done when" | the collector's status, its latest comment, its escalations | LWY-440.3's paragraph and sentences | AC-1 fourth rule, AC-4 | U6a to U8 |
| The person, on the project's Plan tab | the body, the updates by tag, the questions with the stories they cover | built by LWY-440.2 and LWY-440.3 | AC-1 | P13 to P18c, U5, U6b |
| `wait-answer.mjs` | `plan.questions[]` | LWY-440.1 | TC-4 | K11 to K19 |
| `leeway-guard.mjs` | the verb of a `leeway` call | no edit | AC-4 | K21, K22 |

What writes each value this story reads: the three plan commands, `project get`'s `plan` and the address are
Leeway's (LWY-342, shipped on dev). The openings `# Shared contract review:`, `# Seam review:`, `# Seam findings
of`, `# Planning order` are LWY-416's, LWY-417's and LWY-421's (the contract, "Comment openings"). The plan form of
the scripts is LWY-440.1's, read by LWY-440.2 and LWY-440.3. The PROCESS section is LWY-440.2's, read by
LWY-440.3.

### Blast radius

- `plugin/test/issue-summary.test.mjs`: line 36 counts at least 7 `issue create` commands; the plugin has exactly
  7 and step 5.2 loses one. LWY-440.2 lowers the floor by one in the same commit (checked by the reviewer on a
  scratch copy: `found only 6 issue create commands`).
- `plugin/test/developer-interview.test.mjs`: line 33's slice lead changes with step 5.2's lead (LWY-440.2, same
  commit). Every other assertion passes unedited: line 166's sentence is kept, and no interview sentence is edited.
- `plugin/test/plan-ends-at-main.test.mjs`, `run-refusals.test.mjs`, `run-project-skips.test.mjs`,
  `answers-behind-more.test.mjs`, `decide-and-continue.test.mjs:179`: pin RUN's sentences on the Plan record and
  the collector. LWY-440.3 edits none of them and runs all five unedited.
- `plugin/test/skills-wait.test.mjs`, `run-waits.test.mjs`, `parallel-waits.test.mjs`,
  `escalation-recommends.test.mjs`: owner LWY-440.2 for PI's wording and LWY-440.3 for RUN's, as "Existing pins
  this story trips" says.
- `plugin/test/raise.test.mjs`, `wait-answer.test.mjs`, `bin-wrappers.test.mjs`: LWY-440.1. The wrappers pass the
  arguments through and are not edited.
- `plugin/test/friction-project.test.mjs`, `install-*.test.mjs`, `sync-repo-*.test.mjs`: read the scaffold and the
  install text. LWY-440.2 runs them; no key and no header row changes.
- `targets/agents/`: PROCESS, the three skills, DR and the two scripts have generated copies (the kit and each
  agent's wired files). Each task runs `node scripts/build-targets.mjs` and commits them.
- `scripts/targets.mjs` and `HARNESS.md`: name the two scripts by command, not by form. No edit, no owner needed.
- `plugin/skills/sync-repo/SKILL.md`: never opens `.sdlc/leeway.md` beyond a missing key. No edit. The stale
  sentence in an existing repo's file is the release chore's to say.
- `plugin/agents/sdlc-reviewer.md:125` and `sdlc-implementer.md`: name "a collector" and no issue. No edit.
- `shape-feature`: raises its questions on the story it shapes. No edit.
- This release's own project has LWY-424, so it is served by its Plan record to its end, and the release chore's
  run posts there.
- `RELEASE_NOTES.md` and the version files: the release chore.

### Completeness

- No screen, so no phone frame. No migration in the plugin. Leeway's own migration 0035 is named above as a state
  the plugin meets, not one it makes.
- `run` keeps the plan branch current, merging the integration branch into it before the run starts, and reads
  "blocked by" as merged into the plan branch, not as a person's step.
- Every use of the Plan record found by `grep -rniE "plan record|collector"` over `plugin/`, and by the same search
  over the design docs of LWY-265, LWY-416, LWY-417, LWY-418, LWY-420, LWY-421 and LWY-422, has a row in the
  section's table or a line under "What is not edited": create, the description line, the table row, the first
  status line, status updates, nits, shared interview and floor questions, their wait, `Held on`, the two reviews
  and the over-cap reply, `<record ref>`, `# Planning order`, "not a story" and "aside", the refusal to run it, the
  collector's two statuses, the ask for the pull request, the follow-up's type.
- Both servers (with and without the plan), both kinds of project (with and without the issue), and the project
  that changed kind under the plugin (migration 0035) are each a row of "Resume cases" or a hazard.
- Every new state has its resume row: no plan, a body and no status line, a question raised or not, a half
  report, in review, merged.
- Limits: 500 updates and 50 questions a plan, 20,000 characters a body, 50 stories a question. None is new
  against a Plan record except that a report's second part is an update where it was a reply; both count toward
  the 500.
- Not covered, and said so: moving a project from its Plan record to its plan (out of scope, LWY-440 e1); what a
  person sees when Leeway's own migration moves it (Leeway's); a live session on a real new project (a person's
  follow-up after the merge).
