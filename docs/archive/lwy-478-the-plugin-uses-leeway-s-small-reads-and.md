# LWY-478: The plugin uses Leeway's small reads and its fast wait

Design for LWY-478, planned 2026-12-29. The commands it uses are LWY-437's, in `leeway-run/leeway`; their design is
`docs/archive/lwy-437-an-agent-can-read-one-thing-without-read.md` there.

## Decisions taken

No escalation of its own. LWY-437 e2 (within seconds) and e6 (Node 20 keeps checking) bind it.

## What Leeway gives

- `<cli> --json escalation get <ref> <eN> [--wait]`: `{ id, escalation, waiting, … }`. `<ref>` may be a plan's address. With `--wait` it
  ends once the question is answered, discarded, or a question for the agent is waiting.
- `<cli> --json issue read <ref>[,<ref>…] [--parts a,b]`, or `issue read --productKey <KEY> --projectId <id> [--parts a,b] [--after <ref>]`:
  `{ items, notFound, unknownParts, rest, next }`. Each item holds the parts under `issue get`'s own keys. At most 50 refs; a project
  comes in pages of 50.

## 1. How it knows what is there

**Ask the CLI for the command's help.** `<cli> --server <server> escalation get --help` exits 0 and lists the option `--wait` where both sides have
it; `issue read --help` exits 0 where that read exists. An unknown command exits 2. An older CLI on a new Leeway has `escalation get` and
no `--wait`. Only an option line counts, one that starts with spaces and `--wait`: the
description above it is the server's text, and could mention the flag to a CLI that lacks it. No version is compared: the CLI builds its commands from the server's list, so the help is the truth for both.

## 2. The wait script

`plugin/scripts/wait-answer.mjs` keeps its arguments, exit codes and output. Before its first check it asks for the help once.

- **With `--wait`,** it starts `<cli> --server <url> --json escalation get <ref> <eN> --wait` and lets it run, in both forms: `--plan` passes the
  address. It reads the answer at once, with no first minute.
- **The end** is read from `escalation`: an answer is exit 0, an unanswered question exit 5, in that order, as today. Discarded without an
  answer: the script goes on waiting as today, on the old checks, since only an answer is an answer.
- **The deadline** stays 16 hours. The script stops the child and exits 2. `--call-timeout` does not apply to the waiting child.
- **Nothing is left behind.** The child has no time limit of its own, so it runs in its own process group, which the script kills at the deadline
  and when it is itself stopped by a signal. Killing only the direct child would leave a CLI behind a wrapper waiting.
- **A failing child** counts as a failed check: tried again after the usual gaps, 4 in a row end it with exit 3, or 4 when the CLI asks for
  `leeway login`. `unknown_escalation` is exit 1. `not_found` goes on with today's checks, whose exits stand.
- **Without `--wait`,** or when the help cannot be read, it does what it does today, call for call.
- **It never writes,** and passes no `--as`.

## 3. The guard

`plugin/hooks/leeway-guard.mjs` lets a governed agent run the verbs in `READ_VERBS`. `issue read` needs `read` there; `escalation get` passes
already. No Leeway command named `read` writes. Every write verb stays refused.
The list is also written in the guard's block message, in `PROCESS.md` and in `run`: all three change with it, and a test compares them.

## 4. The skills and agents

**One rule, in `PROCESS.md`, "How the plugin reaches Leeway":** read only what the step uses. It gives the two commands, the help check
(once a session), what to do without them, and says a part has the same path in both. **Without them** an issue is read with `issue get`, and a question at a plan's address with `project get`,
`plan.questions[]`, as today: `issue get` answers `not_found` to that address. An item in `notFound`, a
name in `unknownParts`, a ref in `rest` or a `next` that is not null means the read is not complete: go on, or stop as for an item that
cannot be read.

**The skills' sentences stay.** A part has the same path in both reads, inside its item (`items[]`) in the small one, so the rule turns any `issue get <ref>` that a field is read from into
the small read, and the sentence as it stands is the fallback. It lists which part holds which field.
**A command piped into a filter stays on `issue get`,** `run`'s round count for one, unless the skill prints a small-read form of it: the filter
reads the top level, where the small read has `items[]`. LWY-440 did the same for a project's
plan. Many of these sentences are held word for word by a test, and none of those tests changes.

**A sentence is added** only where the small read changes how many calls are made, or where one place matters most:

| Place | Added |
|---|---|
| `plan-implementation`, "What is asked": the answers on every other story | one `issue read` of the project, `--parts escalations`, with a filter of its own, which also prints `next`, `rest`, `notFound` and `unknownParts` |
| `plan-implementation`, after an answer; `run`, "Wait, then carry on" step 5 | `escalation get` |
| `run`, the story's children | one `issue read` of the refs, `--parts fields,description,escalations` |
| `run`, the answers it left open | one `issue read` of the issues the follow-ups name, `--parts escalations` |
| `sdlc-divergence-reviewer`: every story and task of a plan | `issue read` of the project, `--parts fields,description`; comments and escalations per story |
| `sdlc-implementer`, `sdlc-reviewer`: their task | `issue read --parts fields,description,comments,escalations,iterations` |

The agents do not read `PROCESS.md`, so they name their fallback themselves.

**The reviewer's fingerprint** of a description is still the first 12 characters of its own SHA-256, computed from `issue.description`,
which is the same text in both reads. Its command takes it from the `issue read` already made. Leeway's `fingerprint` is another value and is never put in its table.

**The rest stays on `issue get`:** a skill's first read of the one story it works on needs nearly all of it. The aliases still come from
its `agents` and `project.id`.

## Sequencing

1. LWY-478.1 the wait script. LWY-478.2 the guard and the agents. No order between them.
2. LWY-478.3 the rule and the skills, after LWY-478.2 and after LWY-473, which edits the same skills.
3. The release chore LWY-439 comes after, and its notes carry the three lines this story owes them.

The scripts and texts are built against a stand-in CLI. The live check needs LWY-437 on dev and
CLI 0.3.0 installed. Where a task is built before that, the check moves to LWY-478's `verify-on-dev` step and is recorded as a comment there.

## Tradeoffs

- **The help check costs one or two extra calls per wait.** A version number would cost none and be wrong when only one side is new.
- **One rule instead of many edits.** An agent has to apply the rule to a sentence that says `issue get`. Rewriting each would be plainer to
  read, and would change some thirty sentences that tests hold.

## Hazard register

| Hazard | Owning task | Check | Rung |
|---|---|---|---|
| an older CLI or Leeway, and the wait never starts | LWY-478.1 | stand-ins for each: help exits 2, and help without `--wait`; today's calls and exits | R1 |
| the waiting child outlives the script or its deadline | LWY-478.1 | a child behind a wrapper that never ends: the deadline, SIGTERM and SIGINT each leave no process | R1 |
| a description that mentions `--wait` makes an older CLI look new | LWY-478.1 | a stand-in whose description names it and whose options do not: today's calls | R1 |
| a plan's question cannot be read back with an older CLI or Leeway | LWY-478.2, LWY-478.3 | the texts: the fallback for a plan's address is `project get`, and none sends it to `issue get` | R1 |
| a question asked back is taken for an answer, or the reverse | LWY-478.1 | both present: exit 0; only the question: exit 5 | R1 |
| a discarded question ends the wait as answered | LWY-478.1 | `waiting` false with no answer and no question: no exit 0 | R1 |
| a plan's question is read from the wrong place | LWY-478.1 | the `--plan` form passes the address and prints the same | R1 |
| letting `read` through lets a write through | LWY-478.2 | every write verb of the current list is still refused, also beside `read` in one line | R4 |
| a review built on half a project, because a page or a ref was left out | LWY-478.2 | the agent's text says to follow `next` and `rest` and to stop on `notFound` and `unknownParts` | R1 |
| the reviewer puts Leeway's fingerprint in its table, and every re-review reads all | LWY-478.2 | the agent's text names the difference | R1 |
| a skill's text names the new read and no fallback | LWY-478.3 | a test over the skills: each `issue read` and `escalation get` is covered by the rule, and the rule names `issue get` | R1 |
| the interview's filter hides that there is a next page | LWY-478.3 | the filter on an answer with a `next`, and on one with a `rest`: the output shows them | R1 |
| a piped command is switched to the small read, whose shape differs | LWY-478.2 | the rule's sentence, held by a test; the piped lines in the skills are unchanged | R1 |
| a sentence that an existing test holds is changed | LWY-478.2, LWY-478.3 | every test file that exists today passes; only the guard's two gain cases | R1 |
| the other agents' copies of the script and the guard stay old | LWY-439 | the release notes name both with `sync-repo` | R1 |

## Sweeps

### Read paths

The story adds no rule on who may read. It adds one on who may not write: the guard.

| Path | Criterion | Test |
|---|---|---|
| a governed agent's `issue read`, plain, with `--server` first, through `sh -c` and `xargs` | AC-2, TC-2 | `leeway-guard.test.mjs` |
| the same through the other agents' adapter | AC-2, TC-2 | `hooks/adapters/guard.test.mjs` |

### Blast radius

| What the touched code enforces or feeds | Owner, or why unaffected |
|---|---|
| `wait-answer.test.mjs`: every case of today's checks | LWY-478.1: the stand-in answers the help call with exit 2 and does not record it; no assertion changes |
| `bin-wrappers`, `install-own-scripts`, `run-waits`, `harness-opencode`, `project-plan` tests, which name the script | LWY-478.1, unedited, because its arguments and exits stay |
| tests that hold sentences with `issue get`: `sibling-read`, `skills-wait`, `run-waits`, `project-plan`, `project-plan-run`, `developer-interview`, `answers-behind`, `run-spend`, `run-budget`, `no-allow-rules`, `frozen-test-fix-cumulative`, `plan-ends-at-main`, `alias-form`, `departures-reviewer`, `shared-contract-reviewer` | LWY-478.2 and LWY-478.3, which edit none of them: sentences are added, outside the spans they compare |
| `sync-repo`'s list of 14 commands | unaffected, because it is what 0.3.0 wrote, kept to clean it up |
| `targets/agents/`, generated | each task runs `node scripts/build-targets.mjs` and commits the result |
| the shared contract, "The scripts' plan form" | unaffected, because the arguments stay |
| the list of read verbs in `PROCESS.md`, `run` and the guard's block message | LWY-478.2, with a test that compares them |
| `raise.mjs` | unaffected, because it writes and reads nothing |
| LWY-473's edits to the same skills | LWY-478.3, blocked by LWY-473 |
| migrations | none |

### Completeness

- **Phone frames:** none.
- **Rollout:** nothing to order. With either side old, the plugin does what it does today.
- **The plan branch** is kept current by `run`. "Blocked by" means merged into the plan branch, except LWY-437's tasks, which are in the other
  repository: building needs only their design, and the live check needs them on dev with the CLI released.
