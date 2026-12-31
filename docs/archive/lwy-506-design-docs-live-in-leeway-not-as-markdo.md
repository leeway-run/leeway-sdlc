# LWY-506: design docs live in Leeway, not as Markdown files in the repo

Story: LWY-506 (project `afd11b27`, "leeway-sdlc 0.3.3"), shaped and planned 2026-12-31. Built in `leeway-run/leeway-sdlc` on the
plan branch `feat/p_afd11b27-leeway-sdlc-0-3-3`. The story body is what the work is checked against. This doc says how it is built.

Shared contract: `docs/archive/afd11b27-shared-contract.md`, cited here for every name of LWY-508 (`plan.get`, `plan.write`, the
`Plan` tab, `PLAN_MAX`, `invalid_plan`) and for its own row, the contract's place in Leeway. Abbreviations are the contract's:
**PI**, **DR**, **RUN**, **PROCESS**. This project has a Plan record, so its designs stay files (AC-4), this one included.

## Decisions it rests on

- **LWY-506 e1**: a story's design is a document of its own on the story, its plan. LWY-508 builds the place.
- **LWY-506 e2**: Leeway is the default, and files are a setting.
- **LWY-506 e3 and e6**: a project that has a Plan record issue stays with files until it is done. In any other project a design that is a
  file stays a file, and a new one goes to Leeway.
- **LWY-506 e4**: the setting is in the repo. It is one line of `.sdlc/leeway.md`, `design-docs: files`.
- **LWY-506 e5**: a story with no written plan has no design review. The plan gate's review of its finished tasks is its one check, and its
  hazards, compound rules and sweeps are in its `# Sweeps` comment.
- **LWY-506 e8 and e9**: where a design is in Leeway, that text is the design in every project, and a Markdown file of it is no longer used.
- **LWY-506 e7**: planning may change a person's words in a story's plan, and tells the person which.
- **LWY-508 e3**: a plan is long enough for the longest design so far, so a design is one text and is never split.

## 1. Where a design is kept

PROCESS gets one section, `## Where a design is kept`, after "A project's plan, or its Plan record". It is the only place that states the
rule. PI, DR, RUN, the implementer, the reviewer and the scaffold cite it by its heading.

**Read at the start of every invocation**, right after the way the project is served, and again for a design just before it is written. For each design, and for the shared
contract, the first row that fits decides:

| The design | It is |
|---|---|
| has a text in Leeway: the story has a plan, or, for the shared contract, the project's plan has a `## Shared contract` section | that text, in any project and whatever the repo's setting (AC-4, LWY-506 e8 and e9) |
| is a file already | that file, revised there as today |
| is of a project that has a Plan record issue, as "A project's plan, or its Plan record" tells it | a file, by the instructions of today, until the project is done (AC-4) |
| is of any other project, where the repo's `.sdlc/leeway.md` holds `design-docs: files` | a file (AC-3) |
| is of any other project: the line is absent or is `design-docs: leeway`. A project not created yet follows the same line | in Leeway (AC-1) |

- **A design is a file already** when the story's description, the project's description or a line under `## Design docs` of the project's plan names a path that ends
  `/<ref lower>-<slug>.md` for that story, or when the *Plans directory* holds such a file on the plan branch. For the shared contract the name is `<first 8 hex of
  the project id>-shared-contract.md`. Any other `.md` path is an archived plan or a discussion and decides nothing.
- **The repo planning runs in decides**, for every story of the project: it is the one whose `.sdlc/` PI reads.
- Any other value of the line is a stop before the first write: *"`.sdlc/leeway.md` has `design-docs: <value>`. It takes `leeway` or
  `files`."* Guessing would put a design where nobody looks for it. In a project with a Plan record the line decides nothing, so it is not read there.
- **The *Plans directory* row of `.sdlc/CONFIG.md` is read only for files.** It says where, never whether: an install wrote it for every
  repo, so it is not a choice of files over Leeway.
- No file that exists is moved, changed or deleted because of this rule.

**A story's plan is not the project's.** What PROCESS says about running no plan command for a project with a Plan record is about the project's plan. `plan get` and `plan write` on a
story that has a plan are run there too.

**Leeway wins where there is both** (LWY-506 e8, e9). A person can copy a file into a story's Plan tab, or a team can choose files after planning began in Leeway. From then on the
text in Leeway is the design: planning, the reviewers and the builder read it, and every revision is written there by section 3's one way. A Markdown file of the same design is
left as it is, and nobody reads or updates it. Nothing is compared or carried over from it. The session says once, when it first finds both: *"The design of `<ref>` is its plan in Leeway. The file
`<path>` is no longer used."* This holds in a project with a Plan record too, and it is the one thing that changes there; its shared contract is in Leeway only where a person put that
section in the project's plan. Planning never makes such a copy itself.
A copy made after the design review passed does not undo the pass, and a task that cites the file by a heading is read against the same heading in Leeway.

**The setting.** The scaffold of `.sdlc/leeway.md` gains the line `design-docs: leeway` with one paragraph on its two values. `sdlc-install` writes
it and asks nothing: Leeway is the default. Run again, it keeps the line that is there. `sync-repo` neither asks for the line
nor adds it: absent means Leeway. The paragraph and the release notes tell a team that wants files what to write.

## 2. The server check

Where a new design of the project goes to Leeway (the last row of section 1), PI runs `<cli> --server <server> plan write --help` before its first write, beside the check LWY-440 has.

- Exit 0: go on.
- A non-zero exit whose error holds `unknown command`: write nothing, stop, and say *"This Leeway server (`<server>`) cannot hold a story's
  plan. Update the server, then run this again. Nothing was created."* On the server of today, without LWY-508, `plan write --help` exits 2 with
  `unknown command "plan write"` (run on 2026-12-31).
- Any other failure is a failed Leeway call, not an old server.

It comes before the first step move and the `# Planning started` comment. It does not run in a project whose new designs are files: whether
a story has a plan is then read from `plan` in `issue get`, which an older server leaves out, and that reads as no plan. A plan that Leeway refuses
later (`invalid_plan`, or a command line that refuses a long input) is a failed write: planning stops, says the code, and leaves
the story at the plan step. **It never goes to a file, to a comment or into two parts** (AC-5).

## 3. A story's design is its plan

**Does it need one?** This is asked only where the design would be in Leeway. A story whose designs are files gets one exactly when its type asks for one, as today (AC-3,
AC-4). Before writing, the planner lists what the design would say that the story, its criteria and the project's plan do not say already: a choice between two ways to
build it, a shape of data, an order, a trap. The type's `designDoc` says which way to lean, not where:

| `designDoc` | A design is |
|---|---|
| `true` | written, unless that list is empty |
| `false` or absent | not written, unless its tasks would share something of that list that no other place says |

Where none is written, whatever the type, the planner posts one comment on the story, opening `# No written plan`, that says why in a sentence and names where the approach
is (the story, or the project's plan). It is posted before the first task.

**A story is in one of three states**, read from Leeway alone, and the plan branch for a file:

| State | What shows it | What it lets through |
|---|---|---|
| written | a plan in Leeway, or a design doc file | its design review, in mode `design`, whatever its type. No task before the review passes |
| none needed | a `# No written plan` comment and no design. Where designs are files: a type that asks for none, and no comment | its tasks. A story that waits on it starts when it is past the plan step, as for a type with no design doc today |
| not decided yet | neither, on a story at or before its plan step | nothing: no task, no review, and no story that waits on it starts. A resumed session decides it first, by the test above |

A story past its plan step is not asked again. The three states take the place of "a type whose plan step writes a design doc" where PI, DR and PROCESS decide on it: the design
review, who may start, a story halted or returned, the sweeps' place and "Done when". A design written later for a story that has the comment takes over: the comment holds only
while there is no design. It stops holding too when a later coverage report of the story has a BLOCKER *"needs a written design"* (section 5): the story is then "not decided yet", and the decision is
made: its design is written and reviewed before its tasks are touched.

**Every write of a plan goes one way** (TC-3): a story's plan with `plan write <story> --stdin body`, the first text included, and the project's plan, the shared contract in it, with `plan edit`.
It is the same for a design review's BLOCKERs, an answer, the hazard table, the compound rules and the sweeps after the pass, and a re-plan.

1. Read the newest version just before (`plan get`), and change that text, never a copy kept from before. A plan that a person already wrote for the story is that text.
2. Write the whole text from a file outside the repo. Leeway keeps the version before it.
3. The write answers a `version`. Where it is not the one read plus one (or 1, where there was no plan), someone saved in between: the session says so, the version in between is read with
   `--number`, its change is brought in, and the text is written once more.
4. Read it back and compare, white space at both ends left out. A difference is a save after this one: say so and go back to 1, once. A second one is said and left to the next planning.

Step 5.2's comparison of the project's plan becomes this rule. Its sections and what it keeps of a person's text stay as LWY-440 has them.

**A person's words in a story's plan** may be changed where a finding or an answer needs it (LWY-506 e7). The session then names each one: the old line, the new one and why. A line that
nothing asks to change is kept as it is. The project's plan keeps LWY-440's rule: a person's text there is never dropped or reworded. Where the review of the shared contract returns on a line a person
wrote there, planning does not change it: it asks that person by an escalation, with the line, the finding and the wording it proposes.

A design is never posted as a comment, whole or in parts. What stays a comment is what is not the design: the reviews, the replies to them, the
answers and `# Sweeps` for a story with no written plan.

**Hazards, compound rules and sweeps.** With a written design they are its sections, as today. With none they are in the `# Sweeps` comment, which gains a
section `## Hazards` with the same table (LWY-506 e5).

**What points at it.** A task cites `<ref>'s plan, "<heading>"`, or the file as today. In the project's plan, `## Design docs` reads `- <ref>: in its Plan tab`, `- <ref>: no
written plan`, `- <ref>: <path>` for a file, or `- <ref>: not written yet`. A project's description links design docs only when they are files.

## 4. The shared contract is a section of the project's plan

Where section 1 answers "in Leeway", the contract is the section `## Shared contract` of the project's plan, and no file is made. Every rule PI has for
its content stays. A project with a Plan record keeps the file, unless a person put that section in the project's plan (section 1): then planning edits that section alone, by section 3's
one way, writes nothing else of that plan, and posts the review on the Plan record as today. PROCESS's two sentences that forbid a plan command there get this one exception. An issue's plan never holds a contract.

- **Its shape.** `### Names` with the same table, `### Changes`, and any other part under a `###` heading. It runs from its heading to the
  next line that opens `# ` or `## `, so none of its own lines opens that way, in a code block either.
- **In a project's plan it is the planner's fifth section** of the body, after `## Design docs`. The rewrite of step 5.2 carries it over as it stands and
  never builds it again: it changes only by "A change is made in the file first", whose heading becomes "A change is made in the contract first". A person's edit in it is kept, and shows as a changed fingerprint, so it
  is reviewed.
- **When.** PI needs the project for it already ("run step 5.1 and step 5.2 now"), and that write now holds the section.
- **Its fingerprint** is the first 12 hex characters of the SHA-256 of the section, line ends as `\n` and white space at its end left out. It covers the
  section alone, so a new story line elsewhere in the plan does not ask for a new review. One command, printed in PI and in DR:

```sh
<cli> --server <server> plan get <address> --json | node -e 'const b=(JSON.parse(require("fs").readFileSync(0,"utf8")).plan||{body:""}).body.split(/\r?\n/),s=b.findIndex(l=>l.trimEnd()==="## Shared contract");if(s<0)console.log("none");else{let e=b.findIndex((l,i)=>i>s&&/^##? /.test(l));if(e<0)e=b.length;console.log(require("crypto").createHash("sha256").update(b.slice(s,e).join("\n").trimEnd()).digest("hex").slice(0,12))}'
```

  It was run on eight bodies: an edit of another section, the section last in the body and Windows line ends keep the value; a changed name
  and a new line under `### Changes` change it; no section and no plan print `none`.
- **DR reads that shape.** Its check "The section is there" and its read of the table in `seams` take `### Names` and `### Changes` inside the section, as they take `## Names` and `## Changes` in a file. PI's
  planning order, which compares itself with the `## Names` table, reads it there too.
- **Its review** is posted on the plan as LWY-440 has it, and carries `**Contract:** <address>, "## Shared contract" · **Fingerprint:** <12 hex>`.
- `- Shared contract:` under `## Design docs` reads `in this plan`, `<path>` or `none`.
- **How it is cited** (it has no file name): `the shared contract in the plan of <address>, "## Shared contract"`, the same in a design, in a task and from another repository. A contract that is a file
  is cited by its file name, as today. These sentences change to say "cites the shared contract, by its file name or, in Leeway, as `the shared contract in the plan of <address>, "## Shared contract"`": in PI,
  "After the pass the contract is cited, never restated", step 3's "the doc cites it by file name" and step 6's "cites the shared contract by file name"; in DR, step 6's
  BLOCKER for a story or task that "does not cite the file".
- PI's sentence that a body over 20,000 characters is refused names Leeway's limit without a number (`PLAN_MAX`).

## 5. Who reads it, and how

**Each reader reads the text itself.** A prompt names the place, never what it says:

| In a prompt | Where it is |
|---|---|
| `design: <path>` | a file |
| `design: the plan of <ref>, version <n>` | `<cli> --server <server> plan get <ref> --number <n> --json`, in `plan.body` |
| `design: none` | the story has no written design |
| `contract: <path>`, `contract: the plan of <address>`, `contract: none` | the file, the section of that plan, or none |

- **DR** reads the design in modes `design`, `full` and `re-review`, and the shared contract in every mode. In `seams` it gets no design, as today. The version it read goes in the report where the path goes now. The text is read to its end, in
  pieces where the harness cuts it, by the way DR already reads a long item. On a re-review it is read whole again, as
  a file is.
- **DR** with `design: none` traces the story as it does today for a type with no design doc, from the tasks and the `# Sweeps` comment, `## Hazards` included. It gains one rule, in `full` and `re-review`, for a
  story with a `# No written plan` comment (LWY-506 e5): where tasks rest on a choice that the story, its criteria, the project's plan and the tasks themselves state nowhere, or two tasks state it differently, that is a BLOCKER
  *"needs a written design"*, naming the choice and the tasks.
- **What planning does on it.** The fix is a decision, so it is never a wording fix: the story stays at the plan gate with its report, like any such RETURN. The next planning writes the plan, asks what nobody was asked,
  has the design reviewed, brings the tasks in line and gates the story again.
- **A type that asks for a design and has no plan gate** still gets the one check: a story of it with a `# No written plan` comment is reviewed in mode `full` before `--status ready`, and moves on a PASS. On PASS WITH DECISIONS its QUESTIONs are
  handled as at the plan gate, and the story moves once they are applied. On a RETURN it is
  still at its plan step, and planning goes on as above. A type that asks for no design keeps the checks it has today.
- **The implementer and the reviewer of code** open what the `design:` and `contract:` lines name: the file in the worktree, or the plan with `plan get`. A heading a task cites is read there, also where the task
  still names a file that is no longer used. RUN puts the `design:` and `contract:` lines in
  both prompts.
- **Read in part is not read** (TC-5). A reader that could not read the design or the contract to its end says so and stops there: DR and the reviewer of code give no verdict, and the implementer
  returns BLOCKED. RUN and PI treat a missing verdict as they treat a truncated report.
- **An agent that cannot reach Leeway** gets the text pasted whole and word for word, as the descriptions are. It is the text itself and never an account of it. PI's lists of what to paste gain it: the
  design for the design review and the plan gate, and the contract's section for those two, the contract's own review and the seam review.
- **PI passes the lines**: `design:` with the version to the design review and the plan gate, and `contract:` to every delegation of DR. The check of a design review's read log takes the version where it takes the path today.
- **RUN** breaks a tie by the breakdown "in the story's design", else by `position`, as now. It never writes a plan.
- `leeway-guard` lets a subagent run `plan get` and refuses `plan write`, since it goes by the verb (`plugin/hooks/leeway-guard.mjs:40`). A test pins it.

## 6. Sequencing

Every task edits PI, DR or PROCESS and regenerates `targets/agents/`, so they are built one after another: the rule and the setting, then the readers, then the story's plan, then the
shared contract. The readers come before the writers, so that no state of the branch writes a design where nothing reads it. 

**The live proof** is the last task's, on a server and a command line that have LWY-508: a local Worker and a CLI built from LWY-508's branch are enough, so it waits for no
deploy and no release. On a scratch product, with the built plugin: a project of two stories, one that needs a design of over 20,000 characters and one that needs none, is
planned to the plan gate, with a save by a person in between two of planning's writes, and planned a second time. No Markdown file is made in the repo. The text
published to users needs the command line released first, because the one published today refuses a `--stdin` text over 64 KiB.

## Tradeoffs

- **A setting in the repo and not on the product** (e4): two repos of one product can differ. A design that exists stays where it is, so the two do not move one back and forth.
- **The contract as a section, not a plan of its own:** a project has one plan and AC-1 asks for it there. The cost is a fingerprint over a part of a text, which the
  command above settles.
- **A version and no fingerprint for a design:** the version names what was reviewed, and Leeway keeps it. Holding a pass to a version was left out: the hazards and sweeps are added after the
  pass, so every pass would end at once.
- **The Plan record decides, not a search for files** (e6): one test that Leeway answers. The cost is a project with designs in both places.
- **Leeway wins over a file, and the file is not marked** (e8): one text is kept up to date. The cost is an old file that goes out of date with nothing in it that says so.
- **No question at install:** a team that wants files has to know of the line. The scaffold and the release notes say it.

## Hazards

The pins are text pins in four new files of `plugin/test/`: `design-place.test.mjs` (D), `design-readers.test.mjs` (R), `design-in-leeway.test.mjs` (S) and
`contract-in-leeway.test.mjs` (C). A letter splits one pin into its conditions.

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| H1: a copy in Leeway and its file are both taken for the design | LWY-506.1 | D1a, D1b, D2: a text in Leeway comes first, in every project, and the file is not read | R1 |
| H2: a project with a Plan record starts writing its designs to Leeway | LWY-506.1 | D4; the existing `design-review.test.mjs`, `shared-contract.test.mjs` and `project-plan.test.mjs` green | R1 |
| H3: the *Plans directory* row, which every install wrote, is read as a choice of files | LWY-506.1 | D8 | R1 |
| H4: a prompt gives a design's place and the agent opens the old file its task cites | LWY-506.2 | R4a, R4b | R1 |
| H5: an agent reads a cut-off design and judges it | LWY-506.2 | R7a (plan reviewer), R7b (code reviewer), R7c (implementer) | R1 |
| H6: a subagent writes a plan | LWY-506.2 | `leeway-guard.test.mjs`: `plan write` and `plan edit` refused, `plan get` and `plan list` allowed | R2 |
| H7: a story is left with no design and no word about it, and its tasks are cut | LWY-506.3 | S5c | R1 |
| H8: a save by someone else is lost under a planning write | LWY-506.3 | S7a to S7e; the live proof saves in between | R4 |
| H9: planning stops half way on an old server, with things created | LWY-506.3 | S2a to S2e | R1 |
| H10: a long design falls back to a comment or a file, or is split | LWY-506.3 | S3a, S3b; the live proof writes a design of over 20,000 characters | R4 |
| H11: the planner and the reviewer work out two fingerprints for one contract | LWY-506.4 | C4: the command printed in PI and the one in DR are the same text, and it is run on eight bodies | R2 |
| H12: rewriting the project's plan drops or rebuilds the contract | LWY-506.4 | C6a, C6b; the live proof plans twice | R4 |
| H13: planning writes the rest of a plan that a person made in a project with a Plan record | LWY-506.4 | C8b | R1 |
| H14: a text pin passes while a session does otherwise | LWY-506.4 | the live proof of section 6 | R4 |

## Compound rules

| Rule | Where in the code | Condition | The check in which only it fails | Task |
|---|---|---|---|---|
| where a design is (section 1, the first row that fits) | built here, PROCESS | the story has a plan in Leeway, in a project with a Plan record | D1a | LWY-506.1 |
| | | the same, in a repo set to files | D1b | LWY-506.1 |
| | | the contract: the project's plan has the section | D1c | LWY-506.1 |
| | | no text in Leeway, and a file already | D3 | LWY-506.1 |
| | | neither, and the project has a Plan record | D4 | LWY-506.1 |
| | | neither, no Plan record, and the line is `files` | D5a | LWY-506.1 |
| | | the same, and the line is absent | D5b | LWY-506.1 |
| | | the same, and the line is `leeway` | D5c | LWY-506.1 |
| | | the same, and the line is anything else | D5d (a stop) | LWY-506.1 |
| a design is a file already | built here, PROCESS | named in the story's description | D6a | LWY-506.1 |
| | | or in the project's description | D6b | LWY-506.1 |
| | | or on a line under `## Design docs` | D6c | LWY-506.1 |
| | | or it is in the *Plans directory* on the plan branch | D6d | LWY-506.1 |
| | | the name has the form of that story's design, or of the contract | D6e (any other `.md` decides nothing) | LWY-506.1 |
| planning stops on an old server | built here, PI | new designs of the project go to Leeway | S2a (not run where they are files) | LWY-506.3 |
| | | the command exits non-zero | S2b (exit 0 goes on) | LWY-506.3 |
| | | its error holds `unknown command` | S2c (any other failure is a failed call) | LWY-506.3 |
| | | it runs before the first write, the step move included | S2d | LWY-506.3 |
| a story gets a design | built here, PI | its designs are in Leeway | S4a (files: exactly when the type asks) | LWY-506.3 |
| | | `designDoc` is `true`, and there is something left to say | S4b (nothing left: none, whatever the type) | LWY-506.3 |
| | | `designDoc` is not `true`, and its tasks would share something said nowhere else | S4c | LWY-506.3 |
| a story is "not decided yet" | built here, PI | it has no design | S5a | LWY-506.3 |
| | | it has no `# No written plan` comment | S5b | LWY-506.3 |
| | | it is not a story with file designs whose type asks for none | S5f (that one is "none needed") | LWY-506.3 |
| | | it is at or before its plan step | S5d | LWY-506.3 |
| a plan is written once more | built here, PI | the version answered is not the one read plus one | S7b | LWY-506.3 |
| | | or the text read back differs | S7d | LWY-506.3 |
| | | and it was not written once more already | S7e | LWY-506.3 |
| BLOCKER "needs a written design" | built here, DR | the story has a `# No written plan` comment | R5a | LWY-506.2 |
| | | tasks rest on a choice stated nowhere | R5b | LWY-506.2 |
| | | or two tasks state it differently | R5c | LWY-506.2 |
| | | the mode is `full` or `re-review` | R5d | LWY-506.2 |
| a story is reviewed before `ready` with no plan gate | built here, PI | its type asks for a design | S8a (a type that asks for none keeps today's checks) | LWY-506.3 |
| | | the type has no plan gate | S8b | LWY-506.3 |
| | | it has a `# No written plan` comment | S8c | LWY-506.3 |
| the comment `# No written plan` holds | built here, PI | there is no design | S5a | LWY-506.3 |
| | | no later coverage report has the BLOCKER "needs a written design" | S16a | LWY-506.3 |
| what the fingerprint covers | built here, PI and DR | from the heading `## Shared contract` | C4a: no section prints `none` | LWY-506.4 |
| | | to the next line opening `# ` or `## `, or the end | C4b: another section's edit keeps it; C4c: last in the body | LWY-506.4 |
| | | Windows line ends and white space at the end do not count | C4d; C4e | LWY-506.4 |
| planning writes the contract section of a project with a Plan record | built here, PROCESS and PI | the section is already there | C8a (absent: the file) | LWY-506.4 |
| | | only that section is written | C8b | LWY-506.4 |
| a contract line is asked, not changed | built here, PI | the review returns on it | C7a | LWY-506.4 |
| | | a person wrote it | C7b (the planner's own line is fixed) | LWY-506.4 |

## Sweeps

**Read paths.** Who reads a design or the shared contract:

| Reader | Criterion or hazard | Test |
|---|---|---|
| the plan reviewer: the design in `design`, `full` and `re-review`, the contract in every mode | TC-5, H5 | R1a to R1d, R7a, S13, S14; C11 to C13 |
| the implementer | TC-5, H4, H5 | R3a, R4a, R7c |
| the reviewer of code | TC-5, H4, H5 | R3b, R4b, R7b |
| `run`, for the prompts and to break a tie in the task order | TC-5 | R2, R6 |
| planning itself: a design's place, a resumed session, a halted story, a story read again after a contract change | TC-1, TC-3 | S1, S5a to S5f, S7a; C5 |
| `sync-repo`, `shape-feature`, `sdlc-tune`, `update` | read none | D9: no `design-docs` in them |
| a person: the Plan tab, and a line under `## Design docs` | AC-1 | LWY-508.4; S9 |

**Blast radius.**

| Item | Owner, or why it is unaffected |
|---|---|
| the 21 files of `plugin/test/` that name a design doc or the shared contract, first of all `design-review.test.mjs`, `design-review-agent.test.mjs`, `shared-contract.test.mjs`, `shared-contract-reviewer.test.mjs`, `planning-order.test.mjs`, `developer-interview.test.mjs`, `self-check.test.mjs`, `project-plan.test.mjs` | the task that changes the pinned sentence. New text goes beside the old where it can; an edited pin is named in the brief with why |
| PROCESS: the cast's rows, the table of kinds, "The plan gate", the Records row of the shared contract | LWY-506.3 (design), LWY-506.4 (contract) |
| PROCESS, "A project's plan, or its Plan record": "no plan command is run for the project" and "write to the plan of a project that has a Plan record" | LWY-506.4 adds the one exception (section 4) after each, and keeps the words P6 and P27c pin. A story's plan is not the project's: LWY-506.1 says so |
| `leeway-guard`, which goes by the verb | unaffected, because `write` and `edit` are not read verbs; LWY-506.2 pins it |
| `sdlc-install`: `SKILL.md`, `references/detection.md` ("Plans directory"), `scaffold/leeway.md.tmpl`, `scaffold/CONFIG.md.tmpl` | LWY-506.1 |
| the prompt that `scripts/build-targets.mjs` builds, and `targets/agents/` | each task runs it and commits the result |
| the limit of a CLI `--stdin` text (64 KiB today) and of a plan (20,000 characters today) | raised by LWY-508.2. A release of this plugin needs that command line published, which is a person's step: named to the release chore LWY-439 |
| the release notes: the line a team that wants files writes | LWY-439, told by a comment |
| the friction and nit records, the budget, the wait | unaffected, because none of them holds a design |

**Completeness.** No screen: the Plan tab is LWY-508's. No migration. `run` keeps the plan branch current with `main`, and "blocked by" means merged into it: LWY-508 is
built in the other repository, so for it that means merged into that repository's plan branch.
