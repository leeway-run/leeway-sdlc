# LWY-506: design docs live in Leeway, not as Markdown files in the repo

Story: LWY-506 (project `afd11b27`, "leeway-sdlc 0.3.3"), shaped and planned 2026-12-31. Built in `leeway-run/leeway-sdlc` on the
plan branch `feat/p_afd11b27-leeway-sdlc-0-3-3`. The story body is what the work is checked against. This doc says how it is built.

Shared contract: `docs/archive/afd11b27-shared-contract.md`, cited here for every name of LWY-508 (`plan.get`, `plan.write`, the
`Plan` tab, `PLAN_MAX`, `invalid_plan`) and for its own row, the contract's place in Leeway. Abbreviations are the contract's:
**PI**, **DR**, **RUN**, **PROCESS**. This project has its designs as files, so they stay files (AC-4), this one included.

## Decisions it rests on

- **LWY-506 e1**: a story's design is a document of its own on the story, its plan. LWY-508 builds the place.
- **LWY-506 e2**: Leeway is the default, and files are a setting.
- **LWY-506 e3**: a project that has design doc files stays with files until it is done.
- **LWY-506 e4**: the setting is in the repo. It is one line of `.sdlc/leeway.md`, `design-docs: files`.
- **LWY-506 e5**: a story with no written plan has no design review. The plan gate's review of its finished tasks is its one check, and its
  hazards, compound rules and sweeps are in its `# Sweeps` comment.
- **LWY-508 e3**: a plan is long enough for the longest design so far, so a design is one text and is never split.

## 1. Where a design is kept

PROCESS gets one section, `## Where a design is kept`, after "A project's plan, or its Plan record". It is the only place that states the
rule. PI, DR, RUN, the implementer, the reviewer and the scaffold cite it by its heading.

**Read at the start of every invocation**, right after the way the project is served. The first row that fits decides:

| The project | Its designs and its shared contract are |
|---|---|
| has a design doc file already | files: it was planned with files, and stays so until it is done (AC-4) |
| any other, in a repo whose `.sdlc/leeway.md` holds `design-docs: files` | files (AC-3) |
| any other: the line is absent, is `design-docs: leeway`, or the project is not created yet | in Leeway (AC-1) |

- **A project has a design doc file** when its description, or a planner's line under `## Design docs` of its plan, names a path that ends in `.md` in the *Plans
  directory*. PI has linked every design doc from one of the two since before this release, so this is read from Leeway alone, on a machine
  that lacks the branch too. The way a project is served does not decide it.
- **One exception, so that a design is never in two places:** a story that has a plan in Leeway is revised there, and a shared contract that
  is a section of the project's plan is changed there, whatever the table says. This is a team that chose files after it had begun.
- Any other value of the line is a stop before the first write: *"`.sdlc/leeway.md` has `design-docs: <value>`. It takes `leeway` or
  `files`."* Guessing would put a design where nobody looks for it.
- **The *Plans directory* row of `.sdlc/CONFIG.md` is read only for files.** It says where, never whether: an install wrote it for every
  repo, so it is not a choice of files over Leeway.
- Nothing moves, changes or deletes a file that exists, and no design is copied from one place to the other.

**The setting.** The scaffold of `.sdlc/leeway.md` gains the line `design-docs: leeway` with one paragraph on its two values. `sdlc-install` writes
it and asks nothing: Leeway is the default. Run again, it keeps the line that is there. `sync-repo` neither asks for the line
nor adds it: absent means Leeway. The paragraph and the release notes tell a team that wants files what to write.

## 2. The server check

Where section 1 answers "in Leeway", PI runs `<cli> --server <server> plan write --help` before its first write, beside the check LWY-440 has.

- Exit 0: go on.
- A non-zero exit whose error holds `unknown command`: write nothing, stop, and say *"This Leeway server (`<server>`) cannot hold a story's
  plan. Update the server, then run this again. Nothing was created."* On the server of today, without LWY-508, `plan write --help` exits 2 with
  `unknown command "plan write"` (run on 2026-12-31).
- Any other failure is a failed Leeway call, not an old server.

It comes before the first step move and the `# Planning started` comment. It does not run where designs are files: whether
a story has a plan is then read from `plan` in `issue get`, which an older server leaves out, and that reads as no plan. A plan that Leeway refuses
later (`invalid_plan`, or a command line that refuses a long input) is a failed write: planning stops, says the code, and leaves
the story at the plan step. **It never goes to a file, to a comment or into two parts** (AC-5).

## 3. A story's design is its plan

**Does it need one?** This holds in both places (AC-2). Before writing, the planner lists what the design would say that the story, its
criteria and the project's plan do not say already: a choice between two ways to build it, a shape of data, an order, a trap. With
nothing on that list no design is written. The planner posts one comment on the story, opening `# No written plan`, that says why in a
sentence and names where the approach is (the story, or the project's plan). The type's `designDoc` says which way to lean, not where:

| `designDoc` | A design is |
|---|---|
| `true` | written, unless that list is empty |
| `false` or absent | not written, unless its tasks would share something of that list that no other place says. No `# No written plan` comment is posted, as the type asks for no design |

**A story has a written design** when it has a plan in Leeway or a design doc file. That phrase takes the place of "a type whose plan step
writes a design doc" where PI, DR and PROCESS decide on it: the design review, who may start, a story halted or returned, the
sweeps' place, "Done when". A written design is reviewed before any task (mode `design`), whatever its type. A design written later for a
story that has a `# No written plan` comment takes over: the comment holds only while there is no design.

**Writing it.** From a file outside the repo, `<cli> … --as <alias>/planner plan write <story> --stdin body`, then read back with `plan get
<story> --json` and compared, white space at both ends left out. No Markdown file is made in the repo.

**Revising it** (a design review's BLOCKERs, an answer, the hazard table, the compound rules and the sweeps after the pass, a re-plan):

1. Read the newest version with `plan get` just before, and change that text, never a copy kept from before.
2. Write the whole text again. Leeway keeps the version before it.
3. The version that comes back is the one read plus one. Where it is not, someone saved in between: read that version, bring its change
   in and write once more. A person's words in a plan are kept, or the session says which line changed and why.

A design is never posted as a comment, whole or in parts. What stays a comment is what is not the design: the reviews, the replies to them, the
answers and `# Sweeps` for a story with no written plan.

**Hazards, compound rules and sweeps.** With a written design they are its sections, as today. With none they are in the `# Sweeps` comment, which gains a
section `## Hazards` with the same table (LWY-506 e5).

**What points at it.** A task cites `<ref>'s plan, "<heading>"`. In the project's plan, `## Design docs` reads `- <ref>: in its Plan tab`, `- <ref>: no
written plan`, `- <ref>: <path>` for a file, or `- <ref>: not written yet`. A project's description links design docs only when they are files.

## 4. The shared contract is a section of the project's plan

Where section 1 answers "in Leeway", the contract is the section `## Shared contract` of the project's plan, and no file is made. Every rule PI has for
its content stays.

- **Whose plan.** The project's plan. A project served by its Plan record has no plan of its own and the plugin never writes one for it (LWY-440 AC-4), so
  there it is the plan of that issue, written with `plan write <record>`: the Plan record is what stands for the project's plan. This is the narrow case of an old
  project with no design doc file yet. The command below takes either ref.
- **Its shape.** `### Names` with the same table, `### Changes`, and any other part under a `###` heading. It runs from its heading to the
  next line that opens `# ` or `## `, so none of its own lines opens that way, in a code block either.
- **In a project's plan it is the planner's fifth section** of the body, after `## Design docs`. The rewrite of step 5.2 carries it over as it stands and
  never builds it again: it changes only by "A change is made in the contract first". A person's edit in it is kept, and shows as a changed fingerprint, so it
  is reviewed.
- **When.** PI needs the project for it already ("run step 5.1 and step 5.2 now"), and that write now holds the section.
- **Its fingerprint** is the first 12 hex characters of the SHA-256 of the section, line ends as `\n` and white space at its end left out. It covers the
  section alone, so a new story line elsewhere in the plan does not ask for a new review. One command, printed in PI and in DR:

```sh
<cli> --server <server> plan get <address or record ref> --json | node -e 'const b=(JSON.parse(require("fs").readFileSync(0,"utf8")).plan||{body:""}).body.split(/\r?\n/),s=b.findIndex(l=>l.trimEnd()==="## Shared contract");if(s<0)console.log("none");else{let e=b.findIndex((l,i)=>i>s&&/^##? /.test(l));if(e<0)e=b.length;console.log(require("crypto").createHash("sha256").update(b.slice(s,e).join("\n").trimEnd()).digest("hex").slice(0,12))}'
```

  It was run on eight bodies: an edit of another section, the section last in the body and Windows line ends keep the value; a changed name
  and a new line under `### Changes` change it; no section and no plan print `none`.
- **Its review** is posted on the plan as LWY-440 has it, and carries `**Contract:** <address>, "## Shared contract" · **Fingerprint:** <12 hex>`.
- `- Shared contract:` under `## Design docs` reads `in this plan`, `<path>` or `none`.
- PI's sentence that a body over 20,000 characters is refused names Leeway's limit without a number (`PLAN_MAX`).

## 5. Who reads it, and how

**Each reader reads the text itself.** A prompt names the place, never what it says:

| In a prompt | Where it is |
|---|---|
| `design: <path>` | a file |
| `design: the plan of <ref>, version <n>` | `<cli> --server <server> plan get <ref> --number <n> --json`, in `plan.body` |
| `design: none` | the story has no written design |
| `contract: <path>`, `contract: the plan of <address or record ref>`, `contract: none` | the file, the section of that plan, or none |

- **DR** reads it in modes `design`, `full`, `re-review` and `seams`. The version it read goes in the report where the path goes now. The text is read to its end, in
  pieces where the harness cuts it, by the way DR already reads a long item. A design it could not read whole gives no verdict. On a re-review it is read whole again, as
  a file is.
- **DR** with `design: none` traces the story as it does today for a type with no design doc, from the tasks and the `# Sweeps` comment, `## Hazards` included. A task that leans on a
  decision written nowhere is a BLOCKER, as now.
- **The implementer and the reviewer of code** open what the task cites: the file in the worktree, or the plan with `plan get`. RUN puts the `design:` and `contract:` lines in
  both prompts.
- **An agent that cannot reach Leeway** gets the text pasted whole, as the descriptions are.
- **RUN** breaks a tie by the breakdown "in the story's design", else by `position`, as now. It never writes a plan.
- `leeway-guard` lets a subagent run `plan get` and refuses `plan write`, since it goes by the verb (`plugin/hooks/leeway-guard.mjs:40`). A test pins it.

## 6. Sequencing

Every task edits PI, DR or PROCESS and regenerates `targets/agents/`, so they are built one after another: the rule and the setting, then the readers, then the story's plan, then the
shared contract. The readers come before the writers, so that no state of the branch writes a design where nothing reads it. Before the last task's live proof, LWY-508 is on
the dev server and the command line it changes is published, which is a person's step: the one published today refuses a `--stdin` text over 64 KiB.

## Tradeoffs

- **A setting in the repo and not on the product** (e4): two repos of one product can differ. A design is then where its project's plan says it is.
- **The contract as a section, not a plan of its own:** a project has one plan and AC-1 asks for it there. The cost is a fingerprint over a part of a text, which the
  command above settles.
- **A version and no fingerprint for a design:** the version names what was reviewed, and Leeway keeps it. Holding a pass to a version was left out: the hazards and sweeps are added after the
  pass, so every pass would end at once.
- **No question at install:** a team that wants files has to know of the line. The scaffold and the release notes say it.
