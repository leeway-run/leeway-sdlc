# LWY-403: start a new project from the setup (path D)

The design doc for LWY-403 of the project "leeway-sdlc 0.4.0" (plan branch `feat/p_3053d7c3-leeway-sdlc-0-4-0`, in
`leeway-run/leeway-sdlc`). It is the plugin's half of path D; the web half is LWY-400. Board: the onboarding canvas,
D00, "Rules for leeway-sdlc on a new project". No screen.

It builds on LWY-171 (the install reads the setup) and LWY-401 (the install reports on the setup issue).

## Decisions it rests on

- **LWY-403 e1**: the install files one project holding one unshaped story, whose text is the vision's "the first
  version is done when" line. The person shapes it and splits it.
- **LWY-400 e3**: only "what it does, and for whom" must be filled. So `answers.vision.what` is always there and
  `who`, `doneWhen` and `not` may be empty. LWY-403 AC-3 carries the fallback: with no "done when" text, the one
  story asks for it.
- **LWY-393 e6**: the gate command is not on the setup record. The agent finds it in the repo and reports it; here
  there is nothing to find.
- **LWY-393 e4, LWY-171 AC-3**: what the install still asks goes where the setup's `questions` answer says.

## What a new project is, to the plugin

A setup whose `answers.start` is `new-project`. It carries `answers.vision`: `what`, `who`, `doneWhen`, `not`, each
at most 2,000 characters (the app's answers model). The mode is given by the setup, so step 1 of
`plugin/skills/sdlc-install/SKILL.md` ("decide which mode this is", lines 77-94) does not decide it: it says "new
project, from the setup" and goes on. Today's new-project mode, decided from the folder, stays for an install with
no setup (LWY-171 AC-4).

The rules live in a new file, `plugin/skills/sdlc-install/references/new-project.md`, which the skill reads when
the setup's start is `new-project`.

## An empty folder

- **No repository:** the install runs `git init` itself and uses the branch git made as the integration branch
  (`git symbolic-ref --short HEAD`), so a person's `init.defaultBranch` is respected. Today the skill only says
  "Not a git repository: skip this, and say the files are not committed" (`SKILL.md:482-483`); on a new project it
  never reaches that line.
- **Empty, or a README only:** both are the normal case. Any other file is read by detection as usual and reported;
  it does not change the mode, because the setup decided it.
- **A folder with code and history** under a setup marked as a new project: the install says what it found and
  asks one question where the setup says (carry on as a new project, or stop so the setup can be changed on the
  web). It never guesses.
- **The commit:** with no commits yet there is no branch to protect, so the setup is committed on the current
  branch, as `SKILL.md:482` already says.

## The docs

| Doc | On a new project from a setup |
|---|---|
| `docs/VISION.md` | the setup's vision, word for word (below) |
| `ENGINEERING.md` (the floor) | from the template, filled from the setup's answers and what detection found; empty rows say "not yet decided" |
| `docs/TESTING.md` | a stub: no lane exists; its first entry is owed when the first test command does |
| `docs/ARCHITECTURE.md` | a stub: its first entry is owed with the first directory of code |
| `docs/EVIDENCE-STANDARD.md` | the ladder verbatim, the instrument column "not yet decided" |
| `docs/GOTCHAS.md`, `docs/RECIPES.md`, `docs/CODEBASE-INVARIANTS.md` | stubs with their triggers, as in every install (`SKILL.md:304-310`) |

Every stub says it is a stub and what event produces its first entry, the rule the skill already has
(`SKILL.md:301-323`). `.sdlc/CONFIG.md`'s doc map marks each `real` or `stub` accordingly.

**VISION.md.** The file is the heading `# Vision` and then one section per answered field, in the web's order,
each under the label the person answered it under: "What it does, and for whom", "Who uses it first", "The first
version is done when", "What it is not". Each section's body is that answer's text, byte for byte. A field left
empty has no section. Nothing else is written: none of `scaffold/docs/VISION.md.tmpl`'s sections, no rule, no
closing line. The four labels are fixed text in `references/new-project.md`.

**The gate.** With no test command in the folder, `.sdlc/CONFIG.md`'s **Gate command** reads
`n/a: no test command yet` and the lane table has no rows. The install says so in a comment on the setup issue and
in its closing list of what it did not settle. It proposes no command and asks no question about it. A folder that
does have one (a README-only repo with a `package.json` script, say) is treated as any install treats it.

## The first project

After the process is read back, once:

- `project create <KEY> --name "First version"`. The name is fixed: it says what the project is, and the vision's
  own words are in the story.
- One issue in it: type the process's default type, status `backlog`, no step, title "The first version".
  Its description is `answers.vision.doneWhen`, word for word. With an empty `doneWhen`, the description is the
  fixed text "What is the first version done when? Write it here, then shape this story."
- Nothing else is filed in it: no second story, no sub-issue, no roadmap.
- The install names the project and the story in a comment on the setup issue opening `# First project`, with the
  project's id and the story's ref. That comment is what the web's done card (LWY-400) and a re-invoked install
  read: an install that finds it files nothing again.

The friction project the three unasked defaults create (LWY-171 AC-1) is a separate, empty project and is not
"another story".

## Boundaries

- Reading the setup, the unasked defaults, writing the process and where questions go: LWY-171. Reporting steps
  and marking the setup applied: LWY-401.
- The vision step, the review row and the done card's link: LWY-400. This story writes the comment the card can
  read and draws nothing.
- No scaffold of application code, no package manager, no CI file. The install configures a repo; it does not
  start the product's code.

## Tradeoffs

- **A VISION.md with no rules section.** Planning cites numbered rules from the intent doc, and a fresh VISION.md
  has none. That is honest for a product with no decisions yet, and "nothing is added" (AC-2) leaves no room for the
  template's headings. The first rule is the person's to add.
- **A fixed project name.** "First version" cannot be wrong and needs no text taken from free input into a name.
  A person renames it in one click.
- **An empty gate.** `run` cannot gate a story with no gate command, so the first thing built has to include a
  test command. The closing list says so in plain words.
- **A comment as the record of the first project.** It costs a read of the setup issue's comments on a re-invoke,
  and needs nothing new on the setup record.

## Sequence

1. LWY-403.1: `references/new-project.md`: the mode from the setup, the empty folder, the docs and the gate.
2. LWY-403.2: the first project and its one story. Blocked by 1.

LWY-403.1 is blocked by LWY-171's task that makes the install read the setup.

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| The install fails, or commits nothing, where there is no repository | LWY-403.1 | `plugin/test/new-project.test.mjs`: the text has the install run `git init`; and a real run in an empty temp folder ends with one commit | R1, R3 |
| The vision is reworded, trimmed or wrapped | LWY-403.1 | the same test fills the file from a fixture with trailing spaces, blank lines, a line starting `#` and non-ASCII text, by the lines `new-project.md` gives, and compares each section's body byte for byte | R1 |
| Template text reaches VISION.md | LWY-403.1 | the filled file holds none of `VISION.md.tmpl`'s headings and no `{{` | R1 |
| An empty optional field leaves an empty heading | LWY-403.1 | a fixture with only `what`: the file has one section | R1 |
| A gate command is invented | LWY-403.1 | text pin: with no test command the gate reads `n/a: no test command yet`, and no sentence proposes one | R1 |
| Code in the folder is described as if it were the product | LWY-403.1 | text pin: a folder with code and history under a new-project setup is one question, never a silent choice | R1 |
| A second story, or a roadmap, is filed | LWY-403.2 | text pin: exactly one `issue create` in the section, and "no other story" | R1 |
| A re-invoked install files the project twice | LWY-403.2 | text pin: the `# First project` comment is read first and nothing is filed when it is there | R1 |
| An empty "done when" files a story with no text | LWY-403.2 | text pin and fixture: the fallback text is used when `doneWhen` is empty or only spaces | R1 |
| The story is filed shaped, or past backlog | LWY-403.2 | text pin: `--status backlog` and no `--step` | R1 |

## Sweeps

### Read paths

- `setup get`: `answers.start`, `answers.vision`, the setup issue's ref. Read once by the install (LWY-403.1).
- The setup issue's comments, for `# First project` (LWY-403.2).
- `docs/VISION.md` is read afterwards by `shape-feature` and `plan-implementation` as the intent doc. Both read
  whatever the file holds and need no change: `plugin/test/product-check.test.mjs` and
  `shaping-product-check.test.mjs` pin how they use it, and stay green untouched.

### Blast radius

- `plugin/test/install-questions.test.mjs` pins the numbered interview: unaffected, because a new project from a
  setup asks at most one question, outside the numbered list; LWY-403.1 runs it.
- `plugin/test/install-commits-setup.test.mjs` pins "No commits yet" and "Not a git repository": LWY-403.1 changes
  the second sentence's reach (it no longer applies when the setup says new project) and updates that pin.
- `plugin/test/friction-project.test.mjs` pins that no issue is created in the friction project: unaffected.
- `plugin/test/skills-wait.test.mjs`: the one question (code in the folder) is a new raise site, LWY-403.1.
- `scripts/build-targets.mjs --check`: both tasks regenerate `targets/agents`.
- The app's caps hold on what is written: a project name of 13 characters, a title of 17, a description of at most
  2,000. No rate limit applies.

### Completeness

- No screen, so no phone frame.
- No migration.
- `run` keeps the plan branch current, merging the integration branch into it before the run starts, and reads
  "blocked by" as merged into the plan branch, not as a person's step.
