# LWY-473: escalations are written for a person who hasn't seen the code

Story: LWY-473 (project `afd11b27`, "leeway-sdlc 0.3.3"), shaped and planned 2026-12-29. Built in
`leeway-run/leeway-sdlc` on the plan branch, after LWY-440 and before the release chore. The story body (AC-1 to
AC-6) and its technical criteria (TC-1 to TC-7) are what the work is checked against. This doc says how it is built.

Shared contract: `docs/archive/afd11b27-shared-contract.md`. Abbreviations are the contract's: **PI**, **DR**, **RUN**,
**PROCESS**. **SF** is `plugin/skills/shape-feature/SKILL.md`. Lines are those of LWY-421.2's branch (`809c78e`); LWY-440
moves them, so a task finds each place by its words.

## Decisions it rests on

- **LWY-473 e1:** a question that is hard to follow is rewritten, and a fresh reader checks it. The original stays in
  the linked comment.
- **LWY-473 e2:** the short form, in the fields a question has today. No change to the app.
- **LWY-473 e3:** every question the plugin raises, `debt` and `nit` proposals too.
- **LWY-473 e5:** the overview is in the session only.
- **LWY-473 e6:** an answer given in the session counts when the record quotes the person's words.
- **LWY-473 e7:** shaping suggests an answer, with its catch.
- **LWY-473 e8:** the fresh reader is a new, small agent. The plugin then has four agents.
- **LWY-473 e9:** after two rewrites the question goes out, with a line on what was unclear.
- **LWY-473 e10:** the proof before the release is eight old questions, before and after, judged by the person.
- **LWY-473 e11:** where the reader cannot run, the question still goes out, with a line saying it was not checked and why.

## What exists today

- **One contract, many raisers.** PROCESS, `## Questions to the human are escalations` (`:337-520`), says what each field
  holds. Every raise goes through `plugin/scripts/raise.mjs`, called from RUN, PI, SF, `sync-repo`, `sdlc-install` and
  `sdlc-tune`. The rules already ask for "plain lines" in PROCESS, PI, RUN, SF, BRIEF and VERDICT, and questions still
  arrive hard to read. More words of the same kind would change nothing.
- **A subagent's question is passed on "unedited"**: RUN `:116`, `:123`, `:633`, `:667`, `:678`, `:698`, `:787`, BRIEF `:122`
  and PROCESS `:425-428` and `:516-518`. The reason is sound (an orchestrator must not soften a reviewer's question), and
  the effect is that nobody writes it for the person. Tests pin the wording: `criteria-triage`, `escalation-recommends`,
  `decide-and-continue`.
- **Shaping gives no suggestion**: SF `:62-63` and `:125`, PROCESS `:411` and `:434-435`, pinned in
  `escalation-recommends.test.mjs:183-186`.
- **A reply in the session is not an answer**: `sdlc-install/SKILL.md:42`. PI `:438` and `:445`, RUN `:196` and `:1336` and
  PROCESS `:502` say only the escalation's answer counts, which stays true: this story records the reply there.
- **The plan reviewer refuses an agent's answer**: DR `:239-243`, "a person answered it". Seen live on 2026-12-29 (LWY-459
  c8): answers recorded on the person's word were asked again, because the note did not quote them.
- **The raise script refuses an unknown key** and checks required ones (`raise.mjs`, `fields`).
- **Agents are generated for every harness from `plugin/agents/*.md`** (`scripts/build-targets.mjs`, `parseAgent`). A new
  file there is wired for all of them with no change to the generator. Read-only means no `Edit` and no `Write` in `tools`.

## The design

### 1. The fresh reader

`plugin/agents/sdlc-question-reader.md`: `model: haiku`, at most 2,500 characters of body. It is given the drafts of one
round, numbered, and nothing else: no ref, no path, no doc map, no reason why they are asked. It opens nothing, and its
text says so. Its `tools:` line is `Read` alone, the smallest that is sure to be a valid list and that keeps it read-only for the
generator; it has no `Bash`, so it cannot reach Leeway or the repo's history. For each question it returns:

```
Question <n>: CLEAR | UNCLEAR
Being decided: <one sentence, in your own words>
If I pick <label>: <one sentence per option>
I did not understand: <words or sentences, or "nothing">
```

It is `UNCLEAR` when it cannot say what is being decided, or cannot tell two options apart, or meets a word it would have to
look up. It gives no opinion on which option is right.

**Why an agent and not a mode of DR:** decided in e8. DR also knows every term the question must avoid.

**It is not handed the project's instructions.** A Claude Code agent gets the repo's `CLAUDE.md` at its start, with everything that
file includes, and those hold the very terms a question must not lean on. `omitClaudeMd: true` in its frontmatter keeps them out.
Measured on 2026-12-29 with Claude Code 2.1.358, one headless run each, in a project with a large `CLAUDE.md`: without the line the
agent quoted the project's name and a port from it and started at 11,981 tokens; with it, it had none of it and started at 2,655.
Other agents may still hand theirs over, and nothing here can stop that. So its text also says: a term the question does not
explain is one it does not know, wherever else it may have met it.

**It is a governed agent like the other three.** On another coding agent its `tools:` line is not carried over, only "read-only", so
`hooks/adapters/guard.mjs` names it in `GOVERNED_NAME`, and it is delegated as `HARNESS.md` says, the marker around it where that is
required.

### 2. The short form, in the fields we have

A new file, `plugin/craft/HOW-WE-ASK.md`, at most 6,000 characters, holds how to write a question. PROCESS cites it and says
to read it before the first raise of a session. PROCESS's own list keeps what is not about wording: the types, the number of options, the
pick's place and mark, "Never only a reference", the limits and the triage. What each text says goes to the new file. It holds:

- **Who reads it:** someone who has seen neither the code, the reviews nor the earlier rounds.
- **The form and its fields:**

  | Part | Field |
  |---|---|
  | one plain question, no term of the process | `"question"` |
  | what is there today and what they would notice, then why it is asked; a few lines | `"context"` |
  | `The catch: ` and what the suggested answer costs | `"tradeoff"` |
  | the suggested answer's reason, one or two sentences | `"advice"` |
  | what happens if it is picked, then `The catch: ` | each option's `"argument"` |
  | the technical detail, and the first wording where there is one | the linked comment |

  With no suggestion, `"tradeoff"` says what the choice costs either way and `"advice"` says there is none and why.
- **How it would feel to use:** when the choice clearly changes what people experience, each option says what they would
  see, do or wait for.
- **Words to leave out or explain** where used: seam review, coverage, gate, held, halted, round, frozen test, `AC-n`, `TC-n`,
  `cN`, `eN`, rung. Refs may follow a sentence, never carry it.
- **Two real examples**, before and after: LWY-421.3 e1 and LWY-459 e1.

### 3. Rewritten, then read, then raised

A new subsection of PROCESS, `### Written for the person, then read by a fresh reader`, inside `## Questions to the human are
escalations`, after the list of fields. Every raise of every skill follows it:

1. **Draft** every question of the round in the short form.
2. **Read:** one `sdlc-question-reader`, fresh, for the whole round, given only the drafts.
3. **Compare** what it says is being decided with the original. `CLEAR` and the same decision: raise it. Otherwise rewrite
   that question and have a fresh reader read it again. **At most two rewrites.** Then it is raised, and its context ends
   with the line `A fresh reader could not tell: <what>`.
4. **Raise**, with `"reader"` in the fields file (below).

**What a rewrite may not touch**, whoever wrote the question: what is being decided, the number of options, their order, and
which one is suggested. A subagent's question and a review's QUESTION are reworded for the person and are otherwise passed on
as given. **Wording quoted from a story is never reworded**: a departure's clause and its proposed wording, which its option repeats word
for word, stay as they are, and the plain words go around them. 

**The original is one click away, by one rule.** When the wording raised differs from the first one, the first one is whole (its
question, context, trade-off, advice and every option with its argument and the pick) under `## As first written` in the comment the
escalation is tied to. The one exception is a comment that already holds all of that: a brief with its `## Question` block, and
`# Decided and continued`, which keeps the block as written. No other comment does, so every other one follows the rule:

- **A comment posted for the question** (a `# QUESTION`, first or reopened, an interview, floor or departure question, a gap list, a
  proposal) is posted once the wording is settled, with the section at its end. A `# QUESTION` holds the report's question, options,
  pick and advice there.
- **A comment that is there already**, or that is posted for another reason (a finding, whose `Escalates:` block is in the verdict): the
  section goes in a reply to it.
- **No comment:** see the end of this section.

**The reader never holds a question back.** Where the harness cannot start it, or it fails once, the question goes out with
`"reader": "not read: <why>"`, its context ends with the line `Not checked by a fresh reader: <why>` (e11), and the session says so.
Nothing is dropped or answered because it was hard to rewrite.

**The raise script holds the step.** Prose alone has not been enough, so `raise.mjs` requires a key `"reader"`: `"clear"`,
`"unclear: <what>"` or `"not read: <why>"`. A file without it, or with another value, is refused with exit 2 and nothing is
raised. With `"unclear: …"` the context must contain `A fresh reader could not tell:`, and with `"not read: …"` it must contain
`Not checked by a fresh reader:`, or it is refused. The context stays within Leeway's 1,000 characters with that line in it. The key is not sent to
Leeway. It holds in the plan form (LWY-440) too.

**Every sentence that has a question copied as it stands** becomes "its decision, options, order and pick as given, its words made
readable (`PROCESS.md`, "Written for the person, then read by a fresh reader")". They are these, and the pin of each moves with it
(`criteria-triage`, `escalation-recommends`, `decide-and-continue`, `decided-questions`, `question-options`):

| File | Words today |
|---|---|
| PROCESS | "passes its fields through unchanged"; "Always raised, unedited"; "does not paraphrase it" |
| RUN | "the block's own `Type:` line, unedited" (the type stays as given); "do not decide unedited … copied into its field of the file as written"; "Always raised, unedited"; "fields unedited, its own type"; "its fields unedited except"; "**unedited**, as the implementer … copied into the fields file as written"; "Each line of the block goes to its field, unedited" |
| `run/templates/BRIEF.md` | "raises this, unedited"; "goes to its own field of the escalation, unchanged" |
| `run/templates/VERDICT.md` | "goes into a fields file as written" |
| `agents/sdlc-implementer.md` | "raises it as an escalation, unchanged" |
| PI, "The QUESTIONs" and the reopened line | "the options, the pick and the advice are the report's, as written"; "the report's options, pick and advice as written" |

A comment that keeps a block "as written" (`# Decided and continued`, `# Decided from the criteria`) stays: it is the original.

**A raise tied to no comment today** (`sdlc-install`'s questions, a verdict's question about the round as a whole) posts one first
when its wording changed, holding `## As first written`, and is tied to it. In LWY-440's plan form the original goes in `"body"`,
under the same heading.

### 4. Shaping suggests an answer

SF raises `"advice"` and one `"suggested": true` option like every other skill, with the catch. Its two sentences and PROCESS's
two are replaced, and so is step 2's "No advice and no suggested option" for a question on a rule of the intent doc: it had its
own reason (TC-5 of the story that added it, pinned in `shaping-product-check.test.mjs`), and LWY-473 e7 covers every shaping
question, so it gets a suggestion too. It adds: a suggestion is never taken as the PO's answer, an unanswered gap stays `OPEN:`, and where the agent
has no pick it says so. *Leave it OPEN* stays an option and is never the suggested one.

### 5. The overview, and answers in the session

Two subsections of PROCESS, after the one above.

**Every skill that raises cites, and does not restate** (TC-1): RUN, PI, SF, `sync-repo`, `sdlc-install` and `sdlc-tune` each point
to PROCESS's three subsections, and their own descriptions of what a field holds go ("what each way costs", "the QUESTION itself and
the findings it rests on", and the like). What is the skill's own stays: the type, the options, the comment it ties to, and **what one
particular raise must hold**. Only the general description of a field goes, the kind that would be true of any question. These are
examples of what stays: PI's departure question ("the clause and the proposed wording quoted in full in `"context"`", and the option
that repeats the wording), its design out of rounds ("one line per open BLOCKER of that review"), its Three RETURNs ("what the rounds
could not trace") and its product gaps ("each gap in a line of its own"); RUN's "each outstanding finding, blocker or line in one plain
line", its stalled round and the lines of a friction or debt question; `sync-repo`'s "what differs, each change with the lines it
touches"; `sdlc-tune`'s "before and after". A fields file's example stays, in the new form.

`### The overview in the session`. After a round is raised, and whenever the session stops, waits or finishes with a question
open, it shows one table of the open questions of the issue, story or project it works on: the ref and `eN`, the question, the
suggested answer, the catch. Those that hold up work come first and are marked so, then the ones that matter most. It says the
person can answer in Leeway or right there. No open question: no table. It is read from `escalation list <KEY> --projectId`,
so a question of an earlier run is in it. It is shown at every such moment, also when nothing changed since the last one (AC-5).

`### An answer given in the session`. A person's reply that clearly picks an option of an open question is their answer. The
orchestrator records it, as `<alias>/agent`: `escalation answer <ref> <eN> --option "<label>" --note <note>`, the note opening
`In the person's words, in the session on <YYYY-MM-DD>: "<their words>"` and ending `Recorded by the agent.` A yes to several
questions at once is recorded on each, with the same quote.

- **Not clear which option:** ask what they meant in the session and record nothing. It is the one thing asked there, since the
  question is already on Leeway.
- **A secret in the reply** is not quoted: the words around it are, with `[left out]` in its place.
- **Never:** an answer the person did not give, a guess, a standing instruction ("do what you think best") recorded as a pick,
  or the agent's words in the quote.

DR says it once, in a section of its own, `## When an answer is a person's`, and cites it from both checks that rest on an answer: the
design review's "a person answered it", and step 6's **Departures**, where a `# Departure written` whose escalation was answered by
an agent without the person's words is a BLOCKER. The rule: a person answered it when the answer has no agent on it, or its note opens `In the person's words, in the
session on `. Any other answer by an agent does not count, as today. `sdlc-install`'s "a reply typed in the terminal is not an
answer" is replaced by a pointer to this subsection.

### What does not change

- A question is still raised in Leeway before anything is asked in the session. The repo rule against terminal questions, and
  its hook, stand.
- The limits of each field, the types, the triage, the stop list, decide-and-continue, the rounds and the waits.
- PI's frontmatter description, DR's modes and verdicts, LWY-422's `**Changes what the user gets:**` line.

## Tradeoffs

- **One reader per round, not per question:** faster, at the price that a question may be clearer because of its neighbour.
  The questions of one round are independent by rule, so little leaks.
- **A key in the raise script** breaks a raise written by hand without it. The refusal names the key and its three values, so
  the agent repairs it in the next call.
- **Answers recorded before this release** by an agent, in other words, do not count for a later review of an old plan. Such a
  question is asked again, once.
- **No fresh check of the meaning.** The orchestrator compares the reader's sentence with the original. A second agent for that
  would double the wait; the original is one click away for the person.

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| a rewrite softens a reviewer's question | LWY-473.2 | `ask-the-person.test.mjs`, "a rewrite may not touch the decision, the options, their order or the pick"; the proof page shows both | R1 |
| the reading step is skipped in a real session | LWY-473.2 | `raise.test.mjs`, "a file with no reader is refused, and the CLI is not run" | R1 |
| `reader` reaches Leeway, which refuses the raise | LWY-473.2 | `raise.test.mjs`, "reader is never an argument of the CLI", in both forms | R1 |
| a question goes out unclear and says nothing about it | LWY-473.2 | `raise.test.mjs`, "unclear without its line in the context is refused" | R1 |
| a question goes out unchecked and only the session knows (e11) | LWY-473.2 | `raise.test.mjs`, "not read without its line in the context is refused" | R1 |
| the reader is given a ref or a path and looks things up | LWY-473.1 | `question-reader.test.mjs`, "it is given the drafts and nothing else, and opens nothing" | R1 |
| a sentence somewhere still says "unedited" or "no suggested option" | LWY-473.2, LWY-473.3 | a test that greps `plugin/` for each old sentence and finds none | R1 |
| an agent's own answer passes as the person's | LWY-473.4 | `answer-in-session.test.mjs`, "an agent's answer without the opening is not a person's" and "a standing instruction is not a pick" | R1 |
| a harness with no agent wired yet (the first install) cannot raise | LWY-473.2 | `raise.test.mjs`, "not read: <why> with its line is accepted" | R1 |
| the reader is handed the project's instructions and knows the terms it should trip over | LWY-473.1 | `question-reader.test.mjs` pins `omitClaudeMd: true`; the orchestrator's live run with and without the line | R4 |
| on another coding agent the reader can write to git or Leeway | LWY-473.1 | `guard.test.mjs`, "the question reader is governed" | R1 |
| a question is reworded and its first wording is nowhere near it | LWY-473.2 | `ask-the-person.test.mjs`, "the first wording is whole in the linked comment, or in a reply to it" | R1 |
| the clean-up of the skills takes what one raise must hold, such as the wording a person approves | LWY-473.4 | `departures.test.mjs` and `design-review.test.mjs` ("T35f") stay green, unedited | R1 |
| a repo on another agent has the new skills and an older copy of `raise.mjs`, which refuses the unknown key `reader`, so no question can be raised | LWY-439 (the release chore) | the printed release notes name `raise.mjs`, `sdlc-question-reader` and `sync-repo` together | R1 |

## Compound rules

**When the raise script accepts a fields file**, beside today's rules. Each condition has a test in which only it fails:
`reader` is there; it is one of the three forms; `not read:` and `unclear:` have text after them; with `unclear:` the context
holds its line; with `not read:` the context holds its own.

**When an answer is a person's (DR):** no agent on it; or an agent on it and a note that opens with the fixed words. One test
for each: agent and no note, agent and another note, agent and the opening, no agent.

## Sweeps

**Read paths.** No op of Leeway changes. The answer's note is read by PI, RUN, SF and DR from `escalations[].answer`; only DR
judges who gave it, in two places, the design review and the departures check, each with its test in
`answer-in-session.test.mjs`.

**Blast radius.**
- Every raise site must carry `reader`: RUN (stalled round, BLOCKED brief, verdict, decide-and-continue, debt, friction, the
  plan's end, run status), PI (gaps, interview, floor, departures, QUESTIONs, design out of rounds, Three RETURNs), SF,
  `sync-repo`, `sdlc-install`, `sdlc-tune`. Owner LWY-473.2: the examples of a fields file gain the key, and a test finds none
  without it.
- `raise.test.mjs`, `bin-wrappers.test.mjs` and `skills-wait.test.mjs` call or pin the raise. Owner LWY-473.2.
- `escalation-recommends`, `criteria-triage`, `decide-and-continue`, `decided-questions`, `question-options`: pins on the sentences of
  the table in section 3. Owner LWY-473.2.
- `shaping-product-check.test.mjs` (step 2 has "No advice and no suggested option" and no other "advice" or "suggested") and the
  fields-file test of `escalation-recommends` (`shape-feature` has no advice). Owner LWY-473.3.
- Pins on what a field holds. In PROCESS: `escalation-recommends` "TC-4, TC-5: the contract names the fields" (its last assertion) and
  "AC-4: a context is the specific thing" (its first). Owner LWY-473.2. In the skills: the loop of that same "AC-4" test, which wants
  "never only" in all six, `escalation-recommends` "TC-4: plan-implementation and shape-feature name their types" (its second
  assertion) and `decided-questions` `FIRST_PARAGRAPH` ("the context the QUESTION and the findings it rests on"). Owner LWY-473.4: the
  loop then wants the three citations in each skill, and "never only a reference" stays pinned once, in PROCESS.
- Pins on what one raise must hold, unaffected because that stays: `departures.test.mjs` (the clause and the proposed wording in the
  context), `design-review.test.mjs` "T35f" (one line per open BLOCKER). LWY-473.4 edits neither.
- `skills-wait.test.mjs`, "a person at the terminal does not stop install or tune from waiting": both assertions. Owner LWY-473.4.
- `hooks/adapters/guard.mjs`, `GOVERNED_NAME`: the list of the plugin's agents that a guard on another coding agent holds to. Owner
  LWY-473.1, with `guard.test.mjs`.
- `planning-order.test.mjs`, "T7": the HARNESS sentence that lists the agents. Owner LWY-473.1.
- The lists of the three agents: `HARNESS.md:24`, PROCESS `:4` and "The cast", `detection.md:186-187`, README. Owner LWY-473.1.
- `targets/agents/`: regenerated by every task. A repo on another agent gets the reader with `sync-repo`, which this release's
  notes already ask for. The release chore names it, with the older `raise.mjs` (Hazards).
- `plugin/hooks/leeway-guard.mjs`: unaffected, because in Claude Code the reader has no shell, and elsewhere the adapter above calls it.
- Migrations: none.

**Completeness.** No screen, so no phone frame. No migration. `run` keeps the plan branch current and reads "blocked by" as
merged into the plan branch.

## The proof (e10)

Made by the orchestrator, never by an implementer, once LWY-473.2's review has passed and before it merges. It takes eight real
questions of this release, two each from planning a story, a build round, a debt proposal and shaping, among them LWY-421.3 e1
and LWY-459 e1. Each goes through the new steps as written: draft, a fresh `sdlc-question-reader`, rewrite. The reader runs in
a headless Claude Code session started with `--plugin-dir <the task's worktree>/plugin --setting-sources project`, as LWY-421.2's live
proof did. The shaping questions are shown with the suggestion they get from LWY-473.3. One comment on LWY-473.2 opening `# Before and after` shows, per question, the old text, the new text, and what the
reader said each time. Then one escalation asks the person whether they are good enough: *Good enough*, or *Not yet* with a
note. On *Not yet* the task goes back with the note. Nothing is raised or changed on the old issues.

**Not shown by it:** that a real session keeps every step in order. That is the person's next project.
