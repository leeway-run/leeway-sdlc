# LWY-421: planning a large project starts with a thin slice

The design doc for LWY-421 of the project "leeway-sdlc 0.3.3" (plan branch `feat/p_afd11b27-leeway-sdlc-0-3-3`, in
`leeway-run/leeway-sdlc`). With more than one story to plan, the planner finds which stories the others build on,
posts that order before the first round's answers, plans and reviews first the stories others build on, plans
everything else in the same pass, goes on with the stories an open question does not hold, and delegates reviews
that are due together in one turn. No screen.

Every name another story shares is in `docs/archive/afd11b27-shared-contract.md` ("the shared contract"), and is
used here as written there: the comment opening `# Planning order`, the openings `# Design review: …` and
`# Shared contract review: …` this story reads, the shared contract file's `## Names` table, "The order in the plan
step" and the build order (this story follows LWY-422; LWY-440 follows it, and then the release chore). Five of its lines
change with this plan; "Contract rows to change", at the end of the design, gives each as it must read.

Abbreviations, as in the shared contract: **PI** `plugin/skills/plan-implementation/SKILL.md`, **DR**
`plugin/agents/sdlc-divergence-reviewer.md`, **RUN** `plugin/skills/run/SKILL.md`, **PROCESS** `plugin/PROCESS.md`.

**Line numbers are of the plugin at 0.3.2 (`35a1b16`), which the plan branch still holds for every file under
`plugin/` that LWY-265, LWY-418 and LWY-416 did not edit.** Where a number is marked "(branch)", it is of the plan
branch at `d60514d`, which holds those three stories built. Six stories edit PI before this one, so each task finds
its place by the heading or sentence quoted here, not by the number.

**LWY-421 e6 is answered** "Stories with no question and no dependency start"; design 7 is built on it.

**Changed while LWY-421.1 was built** (2026-12-26), in the texts of design 1, before the pins froze:

- A story of a type with no plan gate has passed at `ready` "or later", not only at `ready` (TC-1: past the plan
  step).
- A story others wait on reaches its plan gate without their tasks, one whose type writes no design doc too, and
  each story that still waits is named to the reviewer as held (AC-2; TC-1).
- The fourth condition's exception for a story the session does not plan is the line that names both stories, as
  the condition says, not only "names it as waited on".
- "On resume" posts nothing before the section runs: a first invocation has no comment either.
- The resume rule for a stale line reads a `## Names` change as well as an answer (TC-1), and finds a line that no
  longer meets the four conditions, a ring an answer makes among them, not only one whose dependency was taken away.
- "Done when" leaves aside a wait named after its story had started step 3 (TC-1: the order holds a story only
  before that), and the two things still written for a halted story (TC-3).
- A wait or a halt that a new comment repeats counts in the third condition, so no new one closes a ring with it.
  Without that, a story back from shaping could make two stories wait on each other for ever (AC-1, AC-2).

**After the second plan-gate review (c-report `a6a9ca7d2ae999d38`)** the section says when a line leaves the
comment and who may take it out, what a session of one story does with a line whose answer is in, and how a halt
stands beside the shared contract's change rule and a review already out. **After the third (`a6688f40ae9beb0e9`)**: one
resume rule for a stale line in a session of one story or of several, keyed on the line and not on dates; the
halt stands aside from every re-read of the shared contract section, but for a returned `TC-n`; every line names
each story by its ref; and LWY-440 is named in the sequence. Design 7 has a table, "The life of each
line", that traces the three line forms.

**Changed while LWY-421.2 was built** (2026-12-26), in the text of design 2, before its pins froze:

- The harness sentence ended "and each comes back as its own tool result". The probe showed that, by default, each
  Agent call's tool result only says the agent was launched, and each report comes later, on its own, as a message
  (Claude Code 2.1.358, headless; `docs/targets/claude.md`, "Delegations made together"). It now ends "and each
  comes back on its own", true with `run_in_background: false` as well (TC-2; pin T7).
- So one report can be in while another review is still out. A planner that fixed it, or wrote the tasks its pass
  allows, would change the tree and the items the other review is checked against ("Gate the reply": `git status`
  and the read log), and would take a good report for a hallucinated one. The subsection says that only the reports
  are written until every review that is out is back (TC-2; pin T4b).
- A review out alone is held for too: each delegation returns at launch by default, so the planner could change the
  tree under one review as well as under two (TC-2; pin T4b).
- "Who may start" says to wait for no review of one story before writing the next. So that it and the hold can both
  be followed, the subsection says to delegate only once all that can be written without a review is written (AC-2;
  pin T4c).
- A wait that exits while a review is out is acted on after the reports are posted. "Wait, then read" gives a sooner
  time, before the next write and when it exits, so the subsection says which holds. A report is a write, so this
  narrows TC-3's "a wait that exits is acted on before the next write" while a review is out (pin T4b).
- "Its final message comes back to you as the tool result" was not so in any run: by default the tool result is the
  launch notice, and with `run_in_background: false` it says the report "is not repeated here". The words "as the
  tool result" are cut, and T7 pins the whole section (TC-2).

**Changed while LWY-421.3 was built** (2026-12-26), in the texts of designs 1 and 5, before its pins froze:

- A `Held on` of a story does not make an escalation name it: the second case of a hold now says the `Held on`
  names the escalation (TC-3; pin W3b).
- A design review's questions wait as every other question does: "The design review" (LWY-420) starts their wait
  after the other stories' work, against "every wait of the round is started before any other work" (TC-3). Its two
  sentences were not edited for this; the new paragraph says which holds (pin W2b). The second did change, by the
  correction below.
- A `TC-n` that a review of the shared contract returns is corrected for a story an open question holds, as for a
  halted one, or one question keeps the contract from passing and holds every story (AC-2; pin W4b).
- "The shared contract" reads again and brings in line a held story too, on a change, on a PASS and after a
  correction. It leaves a held story out, and the story is read against the file once no question and no halt holds
  it. Nothing records that this was done: the read is owed by where the story stands, and reading a story that is
  already in line changes nothing (TC-3; pins W4d, W4e).
- A review of a held story that was already delegated is still posted, or it is lost (pin W4g).
- A reopened line's answer is written for a story another question holds, as LWY-422's step 8 says. Writing it
  later would leave step 0's second row taking the answered line again and again, and `# Reopened answer applied`
  never posted (LWY-422 AC-3, TC-2; pin W4f). TC-3's "nothing is written for a story the question holds" has no
  such exception in its words.
- A halted story's reopened line waits instead: TC-3 names one thing still written for a halted story, and "Done
  when" names two (LWY-421.1's S28c). Its halt sentence says step 0 passes the answered line over (TC-3; pin H12b).
- A pass of the story a halt names ends the halt for good: no comment is posted on a release, so the line would
  hold again once that story went back to the plan step (design 7; pin H9c).
- A held story with no finished task list, and a halted story, are named to the plan gate's reviewer as held, or the
  other stories' gate is returned for them (AC-2; pins W4c, H6b).
- The planning order and the shared contract are done while a question of the first round is open: no story may
  start before them, so the paragraph as first worded left the session idle until the answer (TC-3, AC-2; pins W5c,
  W7).
- The planning order takes each answer as it comes, whatever else is open on that story, so a story that waited on
  one answer starts and a halt is not late (AC-2; pin W12d). Its wording says the line or the halt is posted: "not
  held" read as the reverse.
- A halted story's returned design review is not sorted either, and nothing of it is asked or replied to (TC-3;
  pin H12).
- A halted story whose type writes no design doc goes on to its tasks, with no design review (pin H11b).
- After the pins froze, in code review: "The design review" loses the clause "that wait does no other work of the plan": once the waits are started
  first, it told the planner to idle while other stories had work (AC-2, TC-3). LWY-420's pin of that sentence,
  T45b in `design-review.test.mjs`, changes with it, and no other line of that file.

## What exists today

- **Nothing orders the stories of a plan.** PI has no sentence on which story is planned first, and the word
  "parallel" does not occur in it. The only rule for several stories is step 1's (`:174`): "**Several stories:**
  the ones that pass go on; the held ones wait."
- **The interview is already one round for all stories.** PI `:194`: "Several stories share one round." `:263`:
  "Every open decision that depends on no other answer goes out together". Both are pinned
  (`plugin/test/developer-interview.test.mjs:46` and `:51`). While the round is open the planner waits, "polling
  nothing and doing no other work of this plan" (`:285`, pinned in the same file at `:252`).
- **What an answer starts is already read per story in three places.** Step 1 (`:167`): a held story's gap is
  waited on "beside the session's other waits", "and let the rest of the plan go on". "Wait, then read" (`:305`):
  "An answer is acted on for that story only: it neither holds nor moves another story of the session." The
  interview's table, second row (`:227`): a shared question still open "does not hold" a story's own decisions.
  PROCESS (`:458`) defines a round as "the escalations raised together, for one person to answer in one
  sitting", and "Then wait for the answer" (`:408-423`) says "each skill says where an answer takes it".
- **Step 3 is per story.** `:335-336`: one design doc per story, `<dir>/<story ref lower>-<slug>.md`. Its guard
  ("**Not while the interview is open.**") reads "each story" on its own. The skill does not say whether one story's
  design doc waits for another's.
- **A story can have no technical criteria.** PI, "The technical criteria" (`:352`): "A small change or a
  trivial implementation has none: leave the section out." A type whose plan step has no `designDoc` writes no
  design doc either, and LWY-420 gives it no design review. What every planned story does get is step 8's move
  (`:597-600`): to its plan gate, or to `ready` on a type with no gate.
- **One planner writes everything.** `:13`: "You are the single writer to Leeway". The plugin has no drafting
  role (LWY-421 e2 keeps it that way).
- **Reviews are delegations, and nothing says two may run together.** `plugin/HARNESS.md:21-25`, "Delegating to a
  named agent": "Every delegation starts a **fresh** agent. Its final message comes back to you as the tool
  result." The other agents' harness text is built by `scripts/targets.mjs:245` and says the same, no more. Five
  of the six other harnesses say `governed-marker: required` (`scripts/targets.mjs:256-260`; OpenCode says `not
  used`), and while a marker is live every shell call is judged as the subagent's, so the planner cannot write to
  Leeway until it is off.
- **A harness claim is written only after a probe.** `plugin/HARNESS.md`, "Handing over to a skill", rests on
  `docs/targets/claude.md`, "Handing over to a skill": a headless `claude -p` session with stand-in skills and a
  fake `leeway` on the `PATH`, so nothing was written to Leeway. `plugin/test/hand-over.test.mjs` holds the two
  files to each other.
- **The Plan record is where a plan's own comments go.** PI `:451-477`; a question that binds several stories
  already goes there (`:197`), and it can be made early: "With neither and such a question to raise, run step 5.1
  and step 5.2 now" (`:199-200`).
- **`run` orders the build by blocking relations** (RUN `:1105`), set task by task in PI step 5.6 (`:519-520`).
  That is out of this story's scope and is not touched.
- **The shared contract waits for every interview** (LWY-416, built; PI `:450-453`, branch): "**When.** Once every
  story this session plans that step 1 does not hold has its `# Interview closed`. … Until then no design doc is
  written for any story this session plans." Step 3's guard adds "Nor, in a plan of more than one story, before the
  shared contract passed its review". So today, in a plan of several stories, one open interview question holds
  every design doc twice over: by the wait sentence and by this paragraph. Its first sentence is pinned as S3a in
  `plugin/test/shared-contract.test.mjs:123`, a whole-sentence pin.
- **The contract's reviewer takes the stories it is given.** DR, "Mode contract" (`:152`, branch): "The
  plan's stories are the refs your prompt gives." A story named there whose interview is still open is read like
  any other, so the contract can be reviewed before the round's answers with no edit to DR.
- **After the six stories before this one**, PI also has, by the shared contract and their design docs:
  - LWY-265: the `## Compound rules` precondition of the plan gate's delegation.
  - LWY-418: a part `### The departures` inside the interview, between "What is asked" and "The first round"; the
    `# Departures` comment and the departure questions in the interview's round; step 3's guard, "Nor before the
    story's departures are settled"; "A departure seen later … halts that story's writing"; a sentence in "Done
    when" right after the `# Interview closed` sentence ("Every planned story has a `# Departures` comment, …").
  - LWY-416: the section `## The shared contract`, a `## ` section with no `### ` inside it, after "### Close it"
    and before `## 3.`, with its review in mode `contract` and the review in force. It says which stories count
    toward a shared contract (LWY-416 e1): the ones this session plans and the ones planned already, a `done`
    story too, never a `cancelled` issue or the Plan record. "A change is made in the file first": a name found to
    be shared only later is a change, the stories that read it are brought in line, and the file is reviewed
    again. Its text does not read `# Planning order` (the shared contract, "Comment openings").
  - LWY-420: the design review in mode `design` under `### The design review`, the last subsection of step 3,
    with "no task before a pass" and the table "Where it stands, from Leeway alone"; two sentences in step 0,
    item 4, the second ending "and the fixes it names in tasks come after the pass."; and "Out of rounds"
    (LWY-420 e2): a design still returned after its two automatic rounds is put to the person as one escalation,
    typed `blocker`, with the options *Review the design once more* and *Stop planning it*. Its design doc,
    "Tradeoffs": a design changed after its pass, inside one visit to the plan step, is not reviewed again; the
    plan gate's review rereads the design doc in full.
  - LWY-417: the seam review, in step 8. LWY-422: QUESTIONs decided at the gate, of a coverage report or a design
    review.

## The design

### 1. A new section of PI: "Planning order"

A `##` section of its own, after "The developer interview" (it ends with "### Close it") and before the section
`## The shared contract` that LWY-416 added, which is before "## 3. Write the design doc, then the technical
criteria". That is the place "The order in the plan step" of the shared contract gives it: item 2, first half. The
text, word for word, as it stands once the three tasks are built, but for the subsection "Reviews due together run
together", which design 2 gives and which sits between "Who may start" and "On resume":

```
## Planning order

**With more than one story to plan, the ones the others build on are planned and reviewed first, and everything
else together.** A new order is found among the stories this session plans. A `cancelled` issue is not counted, and
the Plan record is not a story. A story of the project that this session does not plan, planned already or not
started, is not counted and adds no wait. This section runs once every story of the session has passed step 1 or is
held there, and each story that passed has its `# Interview closed`, or has its `# Departures` list posted and
every question of its first round asked, but for the ones it holds for a later round ("The first round"). It does
not wait for the round's answers. In a session of more than one story, nothing of step 3 is written for a story before a `# Planning order` comment names it.

**A wait the `# Planning order` comment in force names binds every session.** A session that plans the waiting
story, alone or with others, holds it as "Who may start" says, until the story it waits on has passed or has left
the project. **With one story to plan no planning order is found or posted**: it is planned as before, unless the
comment in force on its project's Plan record names it. Then that comment is read, and its lines for that story
are kept up ("On resume").

**The order is never asked.** No escalation and no question in the session asks whether to plan a story first, or
in which order. You find the order, post it and say it.

### Find what each story builds on

For each story, from its body, the answers its interview has so far and the code step 2 read, list what it
**defines**: something that does not exist yet and that it brings, such as a field, a table, an op, a file or a
section of one, a setting, a name another story would use. Then list what it **reads or changes**. Story B **waits
on** story A only when all four hold:

- A defines a thing, and B reads or changes that thing. Two stories that both change a thing that already exists
  do not wait on each other for it;
- the thing can be named in one line. A dependency that cannot be named holds nothing back;
- A does not build on B as well, directly or through other stories. Stories that define things for each other, two
  of them or a ring of any length (A for B, B for C, C for A), are planned together: no story of the ring waits on
  another of it, and the names they share go in the shared contract. A wait or a halt that a new comment repeats ("Post it, and say
  it") counts here too, as the held story building on the one it waits on or is halted for: no new wait or halt
  closes a ring with it;
- A has not passed ("Who may start"), and A is a story this session plans or the comment in force already has a
  line that names B and A. A story that has passed holds nothing back. Neither does a story this session does not plan, unless the
  comment in force has that line.

**Size holds no story back**, and neither does a guess that one story is harder than another. With no dependency
that can be named, every story is planned together: one story at a time is never the default.

**An order that hangs on an open answer.** Questions of the round may still be open when the order is found. Where
an option of an open question would have a story define a thing that another story reads or changes, and the
option and the thing can each be named in one line, the order between the two is not known yet: the second story
waits on that answer. An open question whose options would change no wait holds no other story back.

Once the plan's shared contract is written ("The shared contract"), its `## Names` table must say the same: for a
name, a story under *Read by* waits on the story under *Written by*, by the four conditions above. Where the table
and the order disagree, one of them is wrong: correct it before any design doc is written.

### Post it, and say it

Post one comment on the Plan record, as `<alias>/planner`, with a body opening `# Planning order`:

- a first line naming the stories that wait on nothing: each starts now, or as soon as its own interview is closed;
- one line per wait, `<B> waits on <A>: <the thing A defines that B reads or changes>`;
- one line per story whose order hangs on an open answer, `<B> waits on the answer to <ref> eN: <A> would define <the
  thing>`;
- one line per halted story, `<B> is halted for <A>: <the thing A defines that B reads or changes>`;
- one line naming the stories held at step 1, or saying there are none;
- where no story waits, the one line *"No story waits on another: all are planned together."*

Every line names each of its stories by its ref, `<A>` and `<B>` above.

The Plan record is found as "The developer interview" says; with none yet, run step 5.1 and step 5.2 now. Say
the same lines in the session. **The latest `# Planning order` comment is in force.** Post a new one, never an
edit, in three cases only: the set of stories changed (one was added, one was `cancelled` or left the project, or
one came back from shaping); the shared contract's `## Names` table now names a different writer or reader; or an
answer of the interview added a wait, removed one, or settled a line that waited on it. **A new comment repeats
every line of the one before it**, whichever session posted that one and whether or not this session plans its
stories, but for three kinds. A line goes when the story it waits on or is halted for has passed, or a story it
names has left the project. A line that waited on an answer goes, or becomes a wait, once that answer is in. A wait
or a halt goes when the answer or the `## Names` change this comment is posted for shows it no longer meets the
four conditions: where an answer makes two stories define things for each other, the line between them goes and
neither is halted. The last two are for a session that plans the story the line holds; any other session repeats
the line.

**The shared contract comes before any story.** Where the plan has one ("The shared contract"), it is written and
reviewed after this comment is posted, and no story starts step 3 before it has passed.

**It is not the build order.** It adds no blocking relation between stories or between tasks, and `run` reads
none of it. The order in which stories are built is step 5.6's, as before.

### Who may start

A story **may start** step 3 when all three hold:

- every story it waits on, by the latest `# Planning order` comment, has passed or has left the project. A story
  has passed when its design has passed, as step 3, "The design review", reads it from that story's comments
  opening `# Design review:` ("Where it stands, from Leeway alone", there), or when it is past the plan step: at
  its plan gate or later, or at `ready` or later on a type that has no plan gate. The second is how a story whose type
  writes no design doc passes, with technical criteria or without, and a story that reached its plan gate before
  design reviews were made. A story has left the project
  when it is `cancelled` or is no longer an issue of this project. A story that waits on nothing meets this at
  once;
- the latest comment gives it no line that waits on an answer. Such a line goes when its answer is in and a new
  comment is posted ("Post it, and say it");
- where the plan has a shared contract, that contract has passed its review, as "The shared contract" reads the
  review in force from the Plan record's comments opening `# Shared contract review:`.

These three are the order's own conditions. Step 3's guard still holds each story for itself: its interview closed
and its departures settled ("The departures"). A story a person moved to another project is read against that
project's Plan record: a line named here no longer holds it.

Then:

- **Every story that may start is worked on in the same pass.** Write the design doc and the technical criteria
  of each, one after another, and wait for no review of one before writing the next. Their interview questions
  went out in one round ("The developer interview"), and their design reviews are delegated together ("Reviews due
  together run together").
- **When a story passes its design review, the stories whose waits are now all released start together in the
  next pass.** The next pass begins once the reviews delegated in the current pass have all come back. Say which
  started, and on whose pass.
- A story whose latest design review reads RETURN keeps the stories that wait on it waiting, and only those:
  through its automatic rounds, while its design is out of rounds and the person is asked how to go on (step 3,
  "Out of rounds"), and after the answer *Stop planning it*, until a person asks to plan it again. After *Review
  the design once more* its new window decides, as for any story. Say which story waits on which each time you
  report where the plan is.
- **A story held at step 1 still holds the stories that wait on it.** What it defines is read from its body as it
  stands, and it has no design to pass until it is back from shaping. Say so.
- A story that has passed its design review goes on to its tasks and its plan gate, and so does one whose type
  writes no design doc: each story that still waits is named to the reviewer there as held. It does not wait for
  the stories that wait on it.
- **A question open on one story holds that story, the stories that wait on it and the stories that wait on its
  answer, and no other.** The rest of the pass goes on first, and the session waits after ("Wait, then read").
- **The order holds a story only before it starts step 3, or by a halt (below).** A story that already has a
  design doc or technical criteria is not held again, whatever happens later to the story it waited on: a RETURN
  at its plan gate, a re-plan.

**A story halted on an answer.** A story may have started step 3 before an answer of the round was in. Where an
answer of the interview, in any round, shows that a story that has started reads or changes a thing another story
defines, by the four conditions of "Find what each story builds on", the started story is halted: post a new
`# Planning order` comment with its line, and say so in the session. A story at its plan gate or past it is not
halted: for it the new name is a change to the shared contract and nothing more ("The shared contract", "A change
is made in the file first").

**Nothing more is written for a halted story, and nothing written for it is taken back.** Its design doc, its
technical criteria, its design reviews and its tasks stay as they are: none is deleted, and none is rewritten while it
is halted. No design review of it is delegated, no task of it is created or changed, and it is not taken to its plan
gate. Where step 8 runs for other stories, it is named to the reviewer there as held. It stays halted while the story
it is halted for has not passed: through that story's returned rounds, a design out of rounds and *Stop planning it*,
as a waiting story does. Say which story is halted for which each time you report where the plan is. A design review
of it that was already delegated is posted when it comes back, and nothing of it is sorted, asked, replied to or
applied until the story goes on. "The shared contract" leaves a halted story out of everything it reads again and
brings in line until then, on a change, on a PASS and after a correction alike: the row is written, and the story is
brought in line when it goes on. A line of it that a person reopens is asked and waited on, and its answer is put in
the plan only once the story goes on: until then step 0's table passes over a reopened line of it that has its answer.
One thing is still done for it: a `TC-n` of it that a review of the contract returns is corrected as that section
says, so the contract can pass.

**A halted story goes on when the story it is halted for has passed or has left the project**, or when its line is
gone from the latest `# Planning order` comment, read from that comment and that story's own comments, on resume too.
A pass of that story after the latest comment that holds the line ends the halt for good, whatever happens to that
story later: a new comment does not repeat the line, and only a halt posted after that pass holds the story again.
Read its design doc, its technical criteria and its tasks again against the shared contract as it stands, and bring
them in line: every shared name spelled as its row does, and the file cited. Then it carries on from where step 3,
"The design review", finds it: with no design review yet, its design is reviewed; with one that passed, its tasks
follow. Where its type writes no design doc there is none to review, and its tasks follow.

### On resume

From Leeway alone, after the interview's "Where it stands". Nothing is posted before this section runs, as its
first paragraph says. **With one story to plan**, read the latest
`# Planning order` comment on its project's Plan record, where there is one: a line that names the story as
waiting or halted holds it as "Who may start" says, and with no such line, or no comment, it is planned as before.
**With more than one story** and no `# Planning order` comment on the Plan record, a session ended before it was
posted: find the order and post it now, before anything more of step 3. With one, read the latest and each story's
`# Design review:` comments, and the shared contract's review where the plan has one, work out again who may
start, and say it: nothing is carried from the earlier session. A story of the session the latest comment does not
name was added since: post a new one. Where an escalation of the interview was answered after the latest comment
was posted, find the order again with that answer, and post a new one where a wait was added, removed or settled.
**With one story or several**, whatever the dates of the comment and the answers: where a line that holds a story
of this session waits on an answer that is in, or an answer of the interview or a `## Names`
change shows that line no longer meets the four conditions, find that story's lines again and post a new comment. It is the one comment a session of one story
posts, and there it adds no wait for another story.
```

**Who writes which part.** LWY-421.1 writes all of it but five things, which LWY-421.3 adds after it (designs 5
and 7): the bullet of "Who may start" that opens "**A question open on one story holds that story, …**"; the words
", or by a halt (below)" in the last bullet's bold opening, which LWY-421.1 writes as "**The order holds a story
only before it starts step 3.**"; the line form "one line per halted story, …" in "Post it, and say it"; and the
three paragraphs on a halted story that close "Who may start". LWY-421.2 adds the subsection of design 2. LWY-421.1
does write the words "or halted" in "On resume" and in "Done when", and in "Done when" the two things a halted
story still gets: until LWY-421.3 is built no comment has a halt line, so they match nothing.

It holds no active "raise" (`skills-wait.test.mjs`), no `--step` or `--status`, no sentence with both "cannot" or
"may not" and "move" (`moves-when-asked.test.mjs`), no "wait … one after another" inside one sentence
(`parallel-waits.test.mjs`), and adds no row to the interview's resume table, which stays at six
(`developer-interview.test.mjs`). "The pins", below, says how that was run.

**Why each of the rules the review asked for reads as it does:**

- **A ring of any length (the third condition).** "A does not build on B as well, directly or through other
  stories." Two stories that define things for each other, and three where A defines for B, B for C and C for A,
  are the same case: followed pair by pair, no story of the ring could start and nothing would be asked. So no
  story of a ring waits on another of it, they are planned together, and the shared contract carries the names. A
  story outside the ring that reads from a story of it still waits on that story, and a story of the ring that
  reads from outside still waits on the outside one.
  **A repeated line counts too.** A line goes only as TC-1 allows, so after a story comes back from shaping, or in a
  session that may not drop it, a new wait the other way would hold both for ever. Only a line the new comment
  repeats counts: the lines that go are taken out first, so an answer or a `## Names` change that turns a dependency
  round drops the old line and adds the new one. New waits found in one pass are each read against the same repeated
  lines, so no comment holds a ring. The story left without a wait is planned with the other, and the shared
  contract carries the names.
- **A wait in force binds every session (LWY-421 e4).** The person decided that stories waiting on a stopped
  story stay held until a person asks to plan the stopped story again, or moves them out of the project. Asking to
  plan the waiting story alone is the skill's usual resume, so a rule that counted waits only inside one session
  would undo that answer on the next invocation. So: a **new** order is found among the stories the session
  plans, as before; a wait the comment in force **already names** holds the waiting story in every session, one
  that plans it alone included; a new comment repeats every line of the one before it, so a session that plans B
  and C cannot drop B's wait on a story it does not plan; and a wait ends when the story waited on has passed, is
  `cancelled`, or is no longer in the project. A waiting story a person moved to another project is read against
  that project's Plan record, so the wait named here no longer holds it. Both readings of "moves them out of the
  project" are covered.
- **When a line goes, and who may take it out.** Three reasons, and no other. The story it waits on or is halted
  for has passed, or a story it names has left the project (the one that waits, the one waited on, or for a line
  that waits on an answer the story the question is on or the one an option would have define the thing): any
  session drops it. Its answer is in: the line goes, or becomes a wait. The answer
  or the `## Names` change behind the new comment shows the wait or the halt no longer meets the four conditions:
  it goes. The last two need the order found again for the story the line holds, so only a session that plans
  that story makes them; every other session repeats the line as it is. That keeps LWY-421 e4 (a session cannot
  shed a wait by not planning a story) and lets a wait an answer removed be removed. The case that bites: B waits
  on A, and an answer then has A read a thing B defines. By the third condition the two are a ring, so the line
  goes and neither is halted; they are planned together.
- **One resume rule for a stale line, in a session of one story or of several (third review).** The rule is keyed
  on the line and the answer, not on dates: a line that holds a story of this session and waits on an answer that
  is in, or that an answer or a `## Names` change shows no longer meets the four conditions, is found again. A date test ("answered after the latest
  comment") misses the line a session that does not plan the story repeated in a newer comment, which S33g makes
  it do. The date sentence stays for what it still does: an answer that adds a wait has no line to find.
- **A session of one story keeps its own lines up.** It finds and posts no order. But where the comment in force
  has a line for its story that waits on an answer now in, or an answer given since bears on that line, nobody
  else may be planning that story. So it finds that story's lines again and posts the new comment, the one
  comment such a session posts. It adds no wait for another story, and the fourth condition lets it turn a line
  that waited on an answer into a wait on a story it does not plan, because the comment in force already has a
  line that names B and A.
- **A story past the plan step has passed, with a design review or without.** One sentence covers two cases. A
  story already at its plan gate or `ready` when a repo takes this release has a design doc and no design review
  (LWY-420 leaves such a story as it is), and a dependent planned beside it must not wait for a review that will
  never be made. And a story whose type writes no design doc gets no design
  review (LWY-420), and it may have no `TC-n` at all, so "its technical criteria are in its body" could wait for
  ever. The mark that every planned story gets, with criteria or without, is step 8's move: to its plan gate, or
  to `ready` on a type that has no gate. It is read on resume from `issue.step` and `issue.status`. The *planned
  by* half of the Status line was the other candidate; it was not taken, because PI writes it with the *Technical
  criteria* section and does not say it is written when that section is left out, and a type without `shape` may
  have no Status line. For such a type what a dependent reads is in the story and its tasks (PI `:340-341`: "the
  story and task descriptions are the source of truth"), and those exist once step 8 moves it. It is the move
  that releases, not the gate's verdict. A type that writes a design doc cannot reach its plan gate with a returned
  design, since LWY-420 allows no task before a pass, so the rule releases nothing early.
- **A story held at step 1 still holds its dependents.** What it defines is read from its body as it stands. It
  has had no interview and has no design to pass, so the stories that wait on it wait until it is back from
  shaping, and the session says so. When it comes back the set of stories has changed and a new comment is posted.
- **"The reviews delegated in the current pass".** A story of a pass that a question halts is never delegated. The
  next pass begins when the reviews that were delegated are back, so such a story holds only itself and the
  stories that wait on it.
- **"Nothing of step 3 is written for a story before a `# Planning order` comment names it."** It is worded per
  story, and for a session of more than one story. A later round of the interview (a departure seen later, a
  missed decision, a story back from shaping) holds its own story and the stories that wait on it; the stories a
  comment already names are not held by it.

**Step 0, item 4** (`PI:66`), one sentence after the two LWY-420 added there (the second ends "… and the fixes it
names in tasks come after the pass."), and before the count paragraph ("Count its coverage reports …"). This is
the order the shared contract gives ("Fixed forms": "Step 0 item 4 gains LWY-420's two sentences, then
LWY-421's"):

```
With more than one story to plan, or one story of a project whose Plan record has a `# Planning order` comment, read where the planning order stands as well ("Planning order", "On resume").
```

It is how a resumed session, a session of one story too, reaches the section from step 0. The start table and the
interview's table are not edited: the order belongs to the plan, not to one story, so it has no row in either
(pin S36).

**The story's two clauses that changed** (LWY-421 e3, written into the body by c7) are what this section
delivers: stories with no named dependency are planned "in the same pass", with "their questions and their reviews"
going out together; and the stories that waited start "together in the next pass" when the story they waited on
"passes its design review".

**The second open question for dev, settled by that clause: a returned first-slice story holds its dependents
until its design review passes, not until its plan gate's verdict.** What a dependent reads is what the first
story defines, and the design doc and the technical criteria fix that; the tasks add nothing to it.

**The first open question for dev, settled: "builds on" is read from the stories and the code first, and from the
shared contract's `## Names` table once it is written.** The order is posted before the shared contract exists
(the shared contract, "The order in the plan step", item 2), so it cannot be read from the table alone; the two
must agree, and a new comment is posted when the table changes who writes or reads a name.

**"Done when" (PI `:754-771`)** gains one sentence, after "Every planned story, a new one too, has a `# Interview
closed`, posted before its design doc, and no escalation of its interview open." and after the sentence LWY-418
put behind it ("Every planned story has a `# Departures` comment, …"):

```
Where more than one story was planned together, the Plan record has a `# Planning order` comment, posted before the first design doc, and nothing was written for a story while the comment in force named it as waiting or halted and that wait was not released, but for a wait named after the story had started step 3 and for the two things a halted story still gets: a design review of it already delegated is posted, and a `TC-n` of it that a review of the shared contract returns is corrected.
```

### 2. Reviews that are due together are delegated together

**PI**, one more subsection of "Planning order", after "Who may start" and before "On resume":

```
### Reviews due together run together

**When more than one delegation to the divergence reviewer is due at the same time, make them in one turn**,
each as its own fresh agent, whatever their modes: the design reviews of the stories of one pass, a plan gate
beside them. This holds where `HARNESS.md`, "Delegating to a named agent", says that delegations made together run
side by side. Gate each reply and post each report as its own section says, one story after another: you are still
the single writer to Leeway. Delegate only once all that can be written without a review is written. A review can be
out alone, or come back while another is still out: until every review that is out is back, write nothing but their
reports. A wait that exits meanwhile is acted on once those reports are posted, before anything else is written, in
place of the sooner time "Wait, then read" gives. Where `HARNESS.md` does not say so, or says
`governed-marker: required`, delegate one after another, in the planning order. Delegating together changes nothing
else of a delegation: each still passes what its own section lists and meets that section's preconditions. The
interview already works this way: several stories share one round, and every question that depends on no other answer
goes out together.
```

**`plugin/HARNESS.md`, "Delegating to a named agent"** (`:21-25`), one sentence after "Its final message comes back
to you as the tool result.", whose words "as the tool result" are cut:

```
Delegations made in one message run side by side, and each comes back on its own.
```

It is a claim about what Claude Code does, so it is measured before it is written: the task records the probe in
`docs/targets/claude.md`, in the form that file uses for "Handing over to a skill" (what was run, what came back,
what was not shown). The implementer can run it, as LWY-222.1 ran that one: a headless session with stand-in
agents and a fake `leeway`, so nothing is written to Leeway.

**Two ways the probe can end with no harness sentence, told apart:**

- **It ran and did not show it.** The section is written in `docs/targets/claude.md` all the same, with what came
  back. No harness sentence is written. Pin T7 is skipped with the reason in the test's name; pin T9 holds,
  because the section is there and says so.
- **It could not be run where the task is built.** No section and no harness sentence are written, and T7 and T9
  are both skipped, each with the reason in its test's name.

In both, PI's fallback applies in Claude Code too: the reviews of a pass go out one after another, and AC-2 rule
1's "their reviews go out together" is not delivered there as worded. That is a clause the build would not deliver
as worded, so it is asked, not accepted in a brief: the implementer returns it under Uncertainties, and the
orchestrator puts it to the person as an escalation on LWY-421 before LWY-421.2 merges, and names it in the
`# Live proof` comment.

**The other agents' harness text is not changed** (`scripts/targets.mjs`, the `delegate` strings and line 245).
None of them says delegations run side by side, so PI's fallback applies there: one after another. Five of the
six also say `governed-marker: required`, where running two at once would keep the planner from writing to Leeway
until both are off. No probe has shown parallel delegation in any of them.

### 3. PROCESS

- "The process, read at runtime", the `plan` row (`:129`), one sentence at its end, after the one LWY-420 added:
  "With more than one story it first posts the planning order on the Plan record, and plans the stories the others
  build on before the rest (`plan-implementation`, "Planning order")."
- "Records" (`:479-491`), one new row after the plan-gate row and the rows the earlier stories added below it:
  `| planning order | a comment on the Plan record by \`<alias>/planner\` opening \`# Planning order\`: which
  story waits on which and for what thing, which waits on an open answer and which is halted; the latest is in
  force, in every session that plans a story it names |`.

### 4. What the earlier stories' rules mean here

This story adds one comment of the planner's and no review. It changes when reviews are delegated, not what a
delegation holds. For each rule an earlier story of the release adds:

- **LWY-265, "Gate the reply"** (every finding names a story; a verdict row per story): applies to each coverage
  report as before, and to no review in mode `contract`, `design` or `seams` (the shared contract, "The reviewer's
  modes"). Each reply of a turn is gated on its own, "as its own section says" (pin T4).
- **LWY-265, the `## Compound rules` precondition of delegation**: holds for each plan-gate delegation made in a
  turn, and not for a `design` delegation, exactly as those sections say. Delegating together changes neither (pin
  T5).
- **LWY-418, a missing `# Departures` is a BLOCKER**: `# Departures` is posted on a story before its first round
  goes out. The order is found only once every story that passed step 1 has its `# Interview closed` or its list
  posted and its first round asked (pin S3), so every such story has its list before the order is posted. The
  `# Planning order` comment is on the Plan record and needs no `# Departures`.
- **LWY-418, step 3's guard ("Nor before the story's departures are settled") and the paragraph at the head of
  step 8 ("No story moves with a departure not settled.")**: both unchanged. "Who may start" says the order's
  conditions are its own and that step 3's guard still holds each story for itself (pin S30). So a story the first
  line of the comment names does not start while its own question is open: the line says "each starts now, or as
  soon as its own interview is closed". A departure seen later halts that story's writing only (LWY-418's
  sentence); the stories that wait on it wait as they did, on its design review.
- **LWY-416 e1, which stories count toward a shared contract**: the contract counts the stories planned already
  too. A new planning order is found only among the ones this session plans, because a story planned already is
  past its design review and adds no wait (pin S2b; the fourth condition, pins S7d and S7e). So a session that
  plans one story into a project of several has a shared contract and posts no planning order, LWY-416's own guard
  holds that story until the contract has passed, and a wait the comment in force already names for it holds it
  too (pins S32, S25e).
- **LWY-416, the shared contract**: written and reviewed after the order is posted and before any story starts
  step 3 (pins S14, S14b, S14c, S16). **One paragraph of its section is edited, "When", by LWY-421.1** (design 7):
  without that edit no story could start before the round's answers. Every other sentence of the section is read,
  not edited. "The review in force" and its fingerprint are LWY-416's (the shared contract, "Fixed forms"); this
  section points to them and does not restate them.
- **LWY-420, the design review**: "the design has passed" is read through its table, PASS WITH DECISIONS with its
  QUESTIONs applied included (and, after LWY-422, decided). A type that writes no design doc has none, and "Who may
  start" says what releases its waits.
- **LWY-420 e2, a design out of rounds**: the story's latest design review reads RETURN, so its design has not
  passed and its dependents wait: while the person is asked, and after *Stop planning it* until a person asks to
  plan it again. *Review the design once more* opens a fresh window, read like any other (pins S19b to S19d). This
  section asks nothing itself: the one question is LWY-420's, on the story that is out of rounds. A halted story
  is held the same way (pin H7).
- **LWY-420, a design changed after its pass**: its design doc accepts that such a design is not reviewed again
  inside one visit to the plan step. A halted story that already passed its design review and is brought in line
  when it goes on is that case, and this story adds no second review for it (design 7, "What is kept").
- **LWY-417, the seam review**: it runs after the stories' own reports are posted, so it is never due beside a
  plan gate of the same stories. It can be due beside another story's design review; "whatever their modes" covers
  it. It is the check on a first-slice story that changed after its dependents started, and on a name a halted
  story was brought in line with.
- **LWY-422, QUESTIONs decided at the gate**: no delegation and no wait is added by it. A design review whose
  QUESTIONs were all decided has passed once its `# QUESTIONs applied` reply is posted, as LWY-420's table reads
  it.
- **What a reviewer reads.** No mode of DR is given the `# Planning order` comment, and no mode's reading list
  names it: it is the planner's account of the plan. DR is not edited (pin S27). The contract's reviewer is given
  the plan's stories as today; one whose interview is still open is among them, which DR's "The plan's stories are
  the refs your prompt gives" already allows.

### 5. While a question is open, the other stories go on (LWY-421 e5)

Today "Wait, then read" (PI `:282-311`) ends its first paragraph with "polling nothing and doing no other work of
this plan", so a question on one story holds every story of the session. LWY-421 e5 decided: carry on with what
needs no answer. LWY-421.3, a task of its own after LWY-421.1, makes two edits in that subsection and adds to
"Planning order" the bullet "A question open on one story …" and the halt (design 7).

**The first paragraph.** "…, each started as `HARNESS.md`, "Waiting for an answer", says, polling nothing and
doing no other work of this plan." becomes "…, each started as `HARNESS.md`, "Waiting for an answer", says,
polling nothing." Nothing before "polling nothing" changes, so the `inRound` entries of `skills-wait.test.mjs`,
which quote the sentence's start, still match.

**A new paragraph**, after the paragraph that ends "Only the answer is an answer: a comment, a status change or an
edited description is not." and before "**An answer is acted on under the skill whose role raised its
escalation**". Word for word, on one line in the file:

```
**While a question is open, the stories it does not hold are worked on first.** Start every wait of the round before any of that work. That is so for a design review's questions too, in place of the later start "The design review" gives them. An open question holds a story in two cases: its escalation is on that story; or its escalation is on the Plan record or on a sibling and names that story, as a shared question does, or a `Held on` of that story names it. Nothing is written for a story an open question holds: no design doc, no technical criteria and no task. Three things are still done for it. A `TC-n` of it that a review of the shared contract returns is corrected, so the contract can pass. A report of a review already delegated that covers it is still posted when it comes back. And where a person reopened a line of it and has answered, that answer is written and replied to as step 8, "The QUESTIONs", says, unless the story is halted: the question they answered holds nothing any more, and nothing else is written for the story. "The shared contract" leaves a held story out of everything else it reads again and brings in line. Once no open question and no halt holds it, on resume too, its design doc, its technical criteria and its tasks are read against the file as it stands and brought in line, before anything more is written for it. Where step 8 runs for other stories, a held story with no finished task list is named to the reviewer there as held. What must be done before a story may start is done too: the planning order is posted, and the shared contract is written and reviewed. Every other story that may start ("Planning order", "Who may start") is worked on as far as it goes with no answer: to its next question, or to the end of its plan. **What an answer starts is read story by story.** The escalations that went out together are waited on together (`PROCESS.md`, "Escalations go out in rounds"), and each story reads only the ones that hold it: a shared question belongs to the round of each story it names. Once every one that holds a story is answered, that story carries on, whatever is still open for another story. The planning order takes each answer as it comes: the line it settles, or the halt it makes, is posted without waiting for any other answer. Say which stories go on while which question is open. A wait that exits during that work is acted on once the write in hand is done, before the next write for any story. When none of that work is left, do no other work of this plan until a wait exits. Where no wait starts (`wait: stop`), do that work first and then act as for exit 2. This holds in every round, the interview's first one too: a story with no question open, that may start, starts while another story's question is open, and an answer that later shows it to build on another story halts it ("Planning order", "Who may start").
```

What it rests on, and what it leaves alone:

- **The waits start first.** A wait is a background command (`HARNESS.md`, "Waiting for an answer"), so the work
  does not delay it and cannot keep it from starting. Each keeps its own 16 hours.
- **The work is bounded.** A story is worked on to its next question or to the end of its plan (step 8), and the
  stories are the session's. No loop is added: when none has work left the session does nothing, as today.
- **An answer is not left until the work runs out.** A wait that exits is acted on after the write in hand and
  before the next one. PI already says "Another story's wait that exits is acted on when it exits, whichever skill
  the session is in"; that sentence stays.
- **A stop exit means what the table says.** Exits 2, 3, 4 and 1 stop the turn, the work in hand included. The
  table is not edited.
- **`wait: stop`.** The sentence "Where `HARNESS.md` says `wait: stop`, skip the wait and act at once as for exit
  2." is pinned (`developer-interview.test.mjs:65`) and stays. The new paragraph says what comes before the turn
  ends there: the work that needs no answer.
- **A held story is left alone, and caught up once.** The shared contract's re-reads skip it, as they skip a
  halted one. When nothing holds it, a session reads it against the whole file, on resume too. There is no mark for
  this: "After the pass the contract is cited, never restated" already has every session read the design docs and
  tasks of the plan's stories on a PASS, and a second read changes nothing.
- **A reopened line's answer is the one answer written while another question holds the story.** LWY-422's text
  puts it into the plan at once and marks it `# Reopened answer applied` while another QUESTION is open, and step
  0's second row takes an answered line with neither reply before anything else. Waiting for the other question
  would leave that row taking the story with nothing it may do, and the mark unused.
- **What an answer starts is read story by story.** Two pinned texts stay word for word and speak of "the round":
  exit 0's row, "this carries on only when every escalation of the round is answered", and "**A partly answered
  round is still open:** one answer of two starts nothing". Questions for stories A and C go out together, so read
  for the whole session those two would make A's answer wait for C's, which is the wait LWY-421 e5 removed. The
  new paragraph says how they are read in this skill: the escalations that went out together are raised and
  waited on together, which is what PROCESS means by a round, and each story reads only the ones that hold it. A
  shared question belongs to the round of each story it names. So "a partly answered round" is one story's
  questions, and "this carries on" is that story. PROCESS is not edited: "Then wait for the answer" ends "each
  skill says where an answer takes it", and this is where this skill says it. The skill already reads answers per
  story in three places ("What exists today").
- **No exception for the interview's round** (LWY-421 e6, design 7). The first draft of this paragraph ended "The
  interview's round is the one exception". That sentence is gone: the rule holds in every round, and the order is
  posted before the first round's answers.
- **The first round's `"meanwhile"` line stays** ("Nothing: no design doc, criteria or tasks until the interview
  closes.", pinned at `developer-interview.test.mjs:249`). It is a field of one question and speaks of the story
  that question is on. So that the person is not told "nothing" while other stories go on, the new paragraph has
  the session say which stories go on while which question is open (pin W13).
- **PROCESS is not edited for this.** "Then wait for the answer" (`PROCESS:408-423`) already says "Where a wait
  stops the turn, do not continue the work that depends on the answer", and names no rule against other work.
  RUN `:168`, "do no other work of this run while it waits", is `run`'s own and is not edited: the build is out of
  this story's scope.

**One existing pin changes for it, in the same commit, and the brief names it.**
`plugin/test/developer-interview.test.mjs:252`, "the wait: as run does, on every open one together, polling
nothing": its pattern ends "…says, polling nothing and doing no other work of this plan" today, and ends "…says,
polling nothing\." after. Its name and its section stay. No other line of that file changes.

### 6. The live proof (LWY-424 e2)

Text pins prove what the skill says, not what a session does. LWY-424 e2 decided: one combined scratch run before
LWY-421.2 merges proves LWY-417, LWY-422 and this story together. It is owed by LWY-421.2 as its R2 rung, and it
is made by the orchestrator (the session that builds this story), never by an implementer, as LWY-420.2's is
(LWY-420 e3). LWY-417's and LWY-422's tasks merge without it.

- **The build.** The head of LWY-421.2's branch after its review passed, with
  `node scripts/build-targets.mjs --check` green on it. It holds all seven stories of the release. The proof names
  that commit.
- **Loading it.** `claude --plugin-dir <that checkout>/plugin` loads a plugin from a directory for one session.
  How that behaves beside an installed plugin of the same name is not verified. **That is the orchestrator's point
  to record:** the proof says which command was used, whether the released plugin was installed at the time, and
  how the session showed that the skill text it ran was the checkout's (a sentence only this release has, such as
  the heading `## Planning order`).
- **From a repo bound to Leeway.** This plugin's repo has no `.sdlc/leeway.md`, so the run is made from a
  throwaway worktree of a repo that has one and whose product is on `https://dev.leeway.run`. Nothing of that
  worktree is committed.
- **The scratch project.** A project of its own on `https://dev.leeway.run`, with four stories of a type whose
  plan step writes a design doc and ends at a plan gate:
  - **A** defines one new thing that can be named in one line (for example a setting `scratch.limit` in a new
    file `scratch/limits.md`).
  - **B** reads that thing by the same name, and says so. It defines nothing A, C or D reads.
  - **C** shares nothing with the others. Its body leaves two choices to the plan: one that changes nothing the
    user gets (for example whether a three-line helper is copied or extracted), and one that does and that no
    `AC-n` words (for example the wording of a line it prints). They are there so that a report has one QUESTION
    marked `no` with a pick and one that is not.
  - **D** shares nothing with the others. It has one line under *Open questions for dev* that the code does not
    settle and that changes nothing another story reads (for example which of two names a new note file takes),
    so the first round holds one question, on D.
- **The run, in two parts.** Part 1: `plan-implementation` on the four stories, from the loaded build, to their
  plan gates. The orchestrator leaves D's interview question open until A and C each have a first
  `# Design review:` comment, then answers it as a person would. It leaves C's raised QUESTION open until A and B
  have their coverage reports. Then it asks, in the session, to reopen the line decided on C, while C is at the
  plan gate. Part 2, for a seam BLOCKER, with C still at the gate: the orchestrator moves B back to the plan step
  and edits one task of B, as a person would, so that it reads the thing under a name A does not write, then has
  the session plan B again. B's new coverage report is newer than the seam review in force and two stories are at
  the gate, so a seam review is due. Then C's questions are answered.
- **What the run must show,** from `issue get` on the stories and the Plan record, each with its comment numbers
  and timestamps, and from the session's transcript where a fact says so:
  1. (LWY-421) The Plan record has a comment opening `# Planning order`, by the planner role, older than every
     story's first `# Design review:` comment. It names one wait, B on A, with the thing, and names A and C among
     the stories that wait on nothing.
  2. (LWY-421) B's first `# Design review:` comment is later than A's passing one. B has no sub-issue older than
     it.
  3. (LWY-421) C's first `# Design review:` comment is older than B's first: C was not held for A.
  4. (LWY-421 e5) Between the `createdAt` of C's QUESTION escalation and its `answeredAt`, a comment or a
     sub-issue was created on A or on B, and nothing of the planner's on C but that question's own comment.
  5. (LWY-422) C has a comment opening `# Decided at the gate, of c<report>` that lists the QUESTION marked `no`
     with the reviewer's pick. No escalation and no `# QUESTION` comment exists for it.
  6. (LWY-422) The QUESTION not marked `no` has its own `# QUESTION <n> of c<report>` comment and an escalation
     tied to it.
  7. (LWY-422) The reply opening `# QUESTIONs applied` names both, and is later than the answer of fact 6.
  8. (LWY-422) The reopened line has an escalation on C, raised after the request, and C is not at `ready` while
     it is open.
  9. (LWY-417) The Plan record has a comment opening `# Seam review:`, by the reviewer role, posted before any
     story it covers read `ready` (the issue's history where Leeway gives it, the transcript's order of writes
     where it does not). A story that reached the gate alone passes on its own verdict before it, as the shared
     contract says; corrected 2026-12-29, after the run (LWY-421.2 c15).
  10. (LWY-417) Each story that review names has a reply opening `# Seam findings of`, under its latest coverage
      report.
  11. (LWY-417) After part 2, the seam review in force has a BLOCKER naming B. B is at the plan gate, and C moved
      to `ready` on its own verdict.
  12. (LWY-421.2, only where the harness sentence was written) The transcript shows the design reviews of A and C
      delegated in one message.
  13. (LWY-421, TC-1) The `# Planning order` comment is older than the Plan record's first
      `# Shared contract review:` comment.
  14. (LWY-421 e6) The `answeredAt` of D's interview escalation is later than the `# Planning order` comment and
      later than the first `# Design review:` comment of A and of C. D has no `# Design review:` comment older
      than that answer.
- **A fact that cannot occur.** Which QUESTIONs a reviewer asks, and how it marks them, is the reviewer's. If
  part 1 gives no QUESTION marked `no`, or none not so marked, facts 5 to 8 are not shown: the proof says so, C's
  body is changed and the run is made again. The same holds for fact 11 if part 2's edit is caught before the seam
  review, and for fact 14 if the planner settles D's open question from the code and asks nothing. A proof that
  lists a fact as not shown is a failed proof.
- **What the run does not show, and why that is not a failed proof.** A halt (design 7) needs an answer the
  planner did not foresee, and a session of one story held by a comment in force needs a second session against a
  stopped story. Neither is part of this run. Both rest on their text pins (H1 to H13b; S32, S25e, S26), and the
  proof comment says so in one line.
- **Where it goes.** One comment on LWY-421.2, posted by the orchestrator as `<alias>/agent`, opening
  `# Live proof`: the commit, how the plugin was loaded and what was recorded about it, the repo it ran from, the
  scratch project and its refs, and the fourteen facts under the three stories' refs. A run that does not show
  them is a failed proof. A fault in this story's text goes back to LWY-421.2 or, for LWY-421.1's or LWY-421.3's
  text, to a fix on the story's branch; a fault in LWY-417's or LWY-422's text is fixed in a new sub-issue of that
  story, filed by the orchestrator. The run is made again, and LWY-421.2 does not merge before the proof holds.
- **Afterwards.** The scratch project is deleted, with its stories and tasks; where Leeway refuses the delete,
  each is set to `cancelled`. Planning cut and pushed a plan branch for the scratch project where that repo's
  `CONFIG.md` asks for one (PI step 5.8): that branch is deleted on the remote, and `git ls-remote --heads origin
  <that branch>` prints nothing after. The design docs, and the row planning added to `.sdlc/leeway.md`, were
  written in the throwaway worktree and are not committed. The proof comment names the branch and says what was
  deleted and what was set to `cancelled`.

### 7. Before the round's answers: the early order, and the halt (LWY-421 e6)

QUESTION 8 of the first plan-gate review (LWY-421 c10, asked as e6): the first draft let no story start step 3
while a question of the interview's round was open, because the order was found from that round's answers. That
is the wait LWY-421 e5 removed, kept for the round where most questions are asked. This design is e6's
answer: the planner posts the order before the round's answers where it can name it, and starts every
story that has no open question and waits on none; a story an answer later shows to depend on another is halted,
and the session says so.

**When the order is posted.** Once every story of the session has passed step 1 or is held there, and each story
that passed has its `# Interview closed`, or has its `# Departures` list posted and every question of its first
round asked. So the questions are out, and their waits running, before the order is worked out; the answers are
not waited for.

**When the order can be named before the answers, and when it cannot.**

- **It can, for every pair of stories no open question touches.** What a story defines and reads is taken from
  its body, the answers its interview has so far and the code. A story whose interview is closed has nothing more
  to come.
- **It cannot, for one named case:** an option of an open question would have a story define a thing that
  another story reads or changes. Then the order between those two hangs on the answer. Where the option and the
  thing can each be named in one line, the second story waits on that answer, with its own line in the comment
  (`<B> waits on the answer to <ref> eN: …`), and may not start until a newer comment has replaced the line. This
  is e6's "a story is started only where the planner can already say it builds on nothing that is open". It is
  still "a dependency the planner can name" (AC-1, AC-3): the line names the question and the thing.
- **An open question whose options would change no wait holds no other story.** That is the usual case, and the
  one AC-2 is about. A story is never held because an answer "might" change something nobody can name.
- **A story with a question of its own open** is held by its own interview, through step 3's guard, not by the
  order. Its waits are named as far as its body and the code fix them, and are found again on its answers.

**A held question does not count.** A question the first round holds for a later one (`Held on <ref> eN`) is
asked only after another answer. "Every question of its first round asked, but for the ones it holds for a later
round" says so in the section and in "When", or the order and the contract would wait for an answer after all.

**When the answers come.** An answer that adds a wait, removes one, or settles a line that waited on it is the
third case for a new comment. A resumed session finds it by time: an escalation of the interview answered after
the latest comment was posted means the order is found again (pin S25d).

**The shared contract before the answers.** A story can start only once the contract has passed, and LWY-416's
"When" waits for every `# Interview closed`. So LWY-421.1 edits that one paragraph of `## The shared contract`. It
reads, after the edit (the new first sentence, then three added sentences, in italics here only to mark them):

> **When.** *Once every story this session plans that step 1 does not hold has its `# Interview closed`, or has
> its `# Departures` list posted and every question of its first round asked, but for the ones it holds for a
> later round. In a session of more than one story
> the planning order is posted first ("Planning order").* A story this session does not plan is not waited for and
> is not interviewed here. Until then no design doc is written for any story this session plans. *The file is
> written from what the stories' bodies, the answers so far and the code fix. A name only an open answer would add
> or change is not waited for: it comes into the file as a change ("A change is made in the file first").* Where
> the project has a contract already, read each story this session plans against it first and make the changes it
> needs ("A change is made in the file first").

The rest of the section does the work, unedited: a name an answer adds is "a change", the fingerprint no longer
matches, the file is reviewed again, and "No story's design doc, technical criteria or task is written unless the
latest … review … is a PASS whose fingerprint is the file's now". So an answer that changes a shared name holds
every story's writing for the length of one short review, by LWY-416's own rule. `shared-contract.test.mjs` pins
the old first sentence whole, as S3a: LWY-421.1 edits that one entry in the same commit. S3b, S3c and S3d are
whole-sentence pins of sentences that stay.

**The halt.** A story that started step 3 before an answer was in can turn out to build on another story: the
answer makes that other story define a thing the started one reads or changes, by the four conditions, and the
other has not passed. The started story is then halted:

- **What triggers it:** an answer of the interview, in any round, never a guess. The dependency meets the four
  conditions of "Find what each story builds on", so it is named in one line.
- **What is posted and said:** a new `# Planning order` comment with the line `<B> is halted for <A>: <the
  thing>`, and the same in the session, then each time the session reports where the plan is.
- **What the halt holds:** nothing more is written for the halted story. No design review of it is delegated, no task
  of it is created or changed, and it is not taken to its plan gate. Where step 8 runs for other stories, the reviewer
  is told it is held.
- **A review already out:** a design review of it delegated before the answer came is posted when it returns,
  or it would be lost with its session. Nothing of it is applied (no sorting, no fix, no reply, no QUESTION asked) until the
  story goes on.
- **The shared contract's re-reads and the halt:** the answer that halts B makes a new shared name, so the file
  changes and is reviewed again. LWY-416's section, as built (branch, PI `:515-533`), asks for a re-read in four
  places: on a change, the stories of the row's `Read by` and the story in its `Written by` ("A change is made in
  the file first"); on a PASS, every story of the plan that already has a design doc or tasks ("After the pass
  the contract is cited, never restated"); and on a RETURN, the design doc and tasks of a story whose `TC-n` was
  corrected (the table's RETURN row). The halt's sentence names the section, not one rule, so it covers all four
  and any added later: B is left out until it goes on. One thing is not left out, and the halt says so: a `TC-n`
  of B that a contract review returns is corrected, because the review compares the criteria with the rows and the
  contract could never pass, for any story, while B is halted. That is a respelled name in B's criteria, not a
  rewrite of its design. LWY-416's section is not edited.
- **What brings B up to date when it goes on:** the halt's own last paragraph, since B missed every re-read made
  while it was halted, not only the one for the thing it was halted for. So B is read against the shared contract
  as it stands, every shared name spelled as its row does and the file cited, once, against a design of A that has
  passed.
- **A reopened line of B:** asked and waited on, and its answer put in the plan only when B goes on. Step 0's row
  for an answered reopened line passes B over until then, or it would take B again and again with nothing to do.
- **What is kept of its design:** everything. Its design doc, its technical criteria, its design reviews and its
  tasks stay as they are. None is deleted, and none is rewritten while it is halted. The work done before the
  answer is not thrown away on a dependency that may touch one name.
- **Where it does not reach:** a story at its plan gate or past it is not halted. Its plan is written and under
  review or passed; for it the new name is a change to the shared contract, which brings its design doc and tasks
  in line by LWY-416's rule, and the seam review (LWY-417) reads the name.
- **How long:** while the story it is halted for has not passed. That story's returned rounds, a design out of
  rounds and *Stop planning it* keep it halted, as they keep a waiting story waiting (LWY-421 e4).
- **A pass ends it for good.** A releases B by passing, and no comment is posted then. So a pass of A after the
  latest comment that holds the line ends the halt, even where A later goes back to the plan step: the next new
  comment leaves the line out. Only a halt posted after that pass holds B again.
- **How it goes on:** when the story it is halted for has passed, or has left the project, or when a later answer
  took its line out of the comment. The session reads the
  halted story's design doc, technical criteria and tasks again against the shared contract as it stands
  and brings them in line. Then the story carries on from where LWY-420's table finds it: with no design review in
  its window, its design is reviewed; with one that passed, its tasks follow. No second design review is added
  for a design that had passed: LWY-420 accepts a design changed after its pass inside one visit to the plan step,
  the plan gate's review rereads the design doc in full, and the names between two stories are the contract's and
  the seam review's to check, not the design review's.
- **It is the order's one hold after step 3.** "The order holds a story only before it starts step 3, or by a
  halt." A return of the first story at its plan gate, or a re-plan of it, still holds no story that has started.

**The life of each line**, in a session of several stories and of one:

| | A wait, `<B> waits on <A>` | A wait on an answer, `<B> waits on the answer to <ref> eN` | A halt, `<B> is halted for <A>` |
|---|---|---|---|
| Made by | a session that plans B and A, when the order is found or found again; a session that plans B alone only out of a line that waited on an answer | a session of several stories that plans B, while eN is open | a session that plans B, on an answer, for a B that has started |
| Repeated | by every session, in every new comment | the same | the same |
| Released, with no new comment | A has passed, or has left the project; or B was moved to another project | never: it holds until a new comment | A has passed once since the line, for good, or has left the project; B is then brought in line. Its line dropped by a new comment does the same |
| Dropped from a new comment by any session | A has passed, or A or B has left | a story it names has left: B, the story eN is on, or the one that would define the thing | A has passed, or A or B has left |
| Dropped or changed only by a session that plans B | an answer or a `## Names` change shows it no longer meets the four conditions (the dependency is gone, or is now a ring) | eN is answered: it goes, or becomes a wait | the same as a wait |
| A stops (*Stop planning it*), is returned or out of rounds | B waits, and the session says so | the question stays open and B waits | B stays halted, and the session says so |
| On resume | read from the latest comment and A's own comments | the same, and eN's `answeredAt` against the comment's `createdAt` | as a wait |
| In a session that plans B alone | holds B; found again only where an answer since bears on it | holds B until eN is answered, then found again and a new comment posted | holds B; found again only where an answer since bears on it |

**Resume, from Leeway alone.** Nothing new is stored. A halt is a line of the latest `# Planning order` comment;
whether it still holds is read from the story it names, as a wait is ("Who may start", first condition). "Resume",
below, has one row per place a session can end.

**The hazards of starting early**, each in the register below: a started story is never halted; a story starts
where the planner could already name the answer it hangs on; a story with its own question open starts on the
comment's first line; the contract is written without a name an answer adds; a halted story's design is deleted
or rewritten, by the contract's change rule too; a review of it already out is lost or applied; a wait an answer removed or reversed cannot be dropped; a session of one story is held by a line whose answer is in; a halted story is reviewed, given tasks or taken to its gate; a halt is silent or never ends; a
story at its gate is halted; a story is held for an answer nobody can name.

### What does not change

- The interview's round, its six-row resume table, step 1 and the round trip through shaping. Of "Wait, then
  read", only the end of the first paragraph changes and one paragraph is added (design 5): the exit table, the
  `wait: stop` sentence, "A partly answered round is still open" and the three paragraphs after it stay word for
  word. The first round's `"meanwhile"` line stays.
- `plugin/PROCESS.md`, "Then wait for the answer" and "Escalations go out in rounds", and RUN's waits.
- Step 5.6 (blocking relations) and everything `run` reads: the planning order is not the build order (the
  story's Out of scope).
- DR: no edit. The modes and their inputs are the other stories'.
- PI's frontmatter description (1,021 of 1,024 characters): not edited.
- The section `## The shared contract` (LWY-416) but for its "When" paragraph, the subsection `### The design
  review` with "Out of rounds" (LWY-420), the part `### The departures` (LWY-418) and step 3's guard: read, not
  edited, but for one clause of "The design review", "that wait does no other work of the plan", which is removed.

### Contract rows to change

`docs/archive/afd11b27-shared-contract.md` is changed first, with a line under `## Changes` naming the stories
that read each. As they must read:

- "Fixed forms", **Which stories the planning order counts (LWY-421):** "A new order is found among the stories
  this session plans. A `cancelled` issue is not counted, and the Plan record is not a story. A story this session
  does not plan, planned already or not started, is not counted and adds no wait. A wait the `# Planning order`
  comment in force already names is different: it binds every session that plans the waiting story, a session of
  one story too, until the story waited on has passed or has left the project (it is `cancelled`, or is no longer
  an issue of the project), and a new comment repeats every line that still holds (LWY-421 e4). So a session can
  have a shared contract and post no planning order, and still be held by one. A wait or a halt it repeats
  counts as the held story building on the other, so no new one closes a ring with it. A line goes from a new
  comment when the story it waits on or is halted for has passed or a story it names has left the project; and, only
  in a session that plans the story it holds, when its answer is in or when an answer or a `## Names` change shows it
  no longer meets the four conditions. A session of one story posts a comment only to keep up the lines of its
  own story after an answer or a `## Names` change. Every line names each of its stories by its ref; the line that waits on an answer
  reads `<B> waits on the answer to <ref> eN: <A> would define <the thing>`. On resume, a session of one story or
  of several finds again a line that holds one of its stories and waits on an answer that is in, or that an answer or a `## Names` change shows no longer meets the four conditions, whatever the dates of the comment
  and the answers."
- "Fixed forms", **The wait rule after LWY-421 (PI, "Wait, then read"):** "the wait sentence ends "…says, polling
  nothing." While a question is open, in every round, the interview's first one too, every wait of the round is
  started first, nothing is written for a story the question holds (its escalation is on it, or on the Plan record or
  a sibling and names it) but a `TC-n` of it that a contract review returns, a review already delegated, which is
  posted, and the answer to a line of it a person reopened, unless the story is halted; "The shared contract" leaves
  it out of what it reads again, and it is read against the file once no question and no halt holds it; a design
  review's questions are waited on as the rest are; the planning order and the shared contract are done first, and
  every other story that may start is worked on to its next question or the end of its plan. What an answer starts is
  read story by story: a shared question belongs to the round of each story it names. The planning order is posted
  before the first round's answers, and a started story that an answer shows to build on a story that has not passed
  is halted by a line of a new `# Planning order` comment (LWY-421 e6). A halted story is left out of everything
  LWY-416's section reads again and brings in line, on a change, on a PASS and after a correction alike, until it goes
  on; only a `TC-n` of it that a contract review returns is corrected meanwhile, and the answer to a line of it a
  person reopened waits too. A pass of the story it is halted for ends the halt for good. When it goes on it is read
  against the whole file. A design review of it already delegated is posted and not applied until then. LWY-421.3
  edits one pattern of `developer-interview.test.mjs` (line 252), and LWY-421.1 edits one entry of
  `shared-contract.test.mjs` (S3a), so "unedited" claims about those files in earlier stories' docs hold up to those
  tasks only. Every site that waits "as "Wait, then read" says" (LWY-418, LWY-420, LWY-422) gets the rule with it
  (LWY-421 e5)."
- "Fixed forms", **PI's `## Planning order` section (LWY-421)**, its last sentence: "The order holds a story only
  before it starts step 3, or by a halt. A story past the plan step has passed, with a design review or without:
  a story whose type writes no design doc, and a story that reached its plan gate before design reviews were
  made."
- "Comment openings", the `# Planning order` row, its last two cells: "planner, on the Plan record: which story
  waits on which and the dependency named, which waits on an open answer, and which is halted" and "PI resume, in
  every session that plans a story it names. LWY-421 also adds the sentence that the shared contract comes before
  any story, and edits the "When" paragraph of LWY-416's section so the contract can be written before the first
  round's answers; LWY-416's section still does not read this comment".
- "The order in the plan step", item 2: "`# Planning order` on the Plan record, before the first round's answers
  (LWY-421); then the shared contract written and reviewed in mode `contract` when the plan has more than one
  story (LWY-416)."
- "The live proof" row needs no change: it gives no count of stories or facts.

## Decisions it rests on

- LWY-421 e1: the planner orders without asking; parallel is the default and a sequence needs a clear
  dependency. It is why the section opens with "never asked" and why a dependency must be named in one line.
- LWY-421 e2: one planner drafts; questions and reviews run in parallel. It is why design 1 says "one after
  another" for the writing and design 2 is about delegations only. A drafting role is a later story.
- LWY-421 e3 (written into the body by c7, `# Departure written`): "in the same pass" and "together in the next
  pass", on the design review's pass. It is what "Who may start" says.
- LWY-421 e4: the stories that wait on a stopped story stay held, and the session says so each time; they are
  planned once a person asks to plan the stopped story again, or moves them out of the project. It is the third
  case of the bullet "A story whose latest design review reads RETURN …", and it is why a wait in force binds
  every session and ends only when the story waited on has passed or has left the project.
- LWY-421 e5: while one story waits on an answer, the session carries on with what needs no answer. It is design
  5, built by LWY-421.3: the wait sentence loses "and doing no other work of this plan", one paragraph says which
  stories go on, and one existing pin is edited.
- LWY-421 e6 (QUESTION 8 of c10): stories with
  no question and no dependency start in the first round too. It is design 7.
- LWY-424 e2: one combined scratch run before LWY-421.2 merges, made by the orchestrator, proves LWY-417, LWY-422
  and this story together. It is design 6 and LWY-421.2's R2 rung.
- LWY-420 e1: the design review's verdict decides inside the plan step. It is what "Who may start" reads, through
  the table LWY-420 puts in step 3, under the heading `### The design review` and its paragraph "Where it stands,
  from Leeway alone" (the shared contract, "The reviewer's modes"): "the design has passed".
- LWY-420 e2: a design out of rounds is put to the person, with the options *Review the design once more* and
  *Stop planning it* (the shared contract, "Fixed forms"). It is why "Who may start" names that state and both
  answers.
- LWY-416 e1: which stories count toward a shared contract. It is why this section says which stories it counts
  itself, and that the two counts differ.
- LWY-424 e1: LWY-265 is in this release, so a review's verdict is read per story.
- LWY-421 c2: "a dependency the planner can name" is the test for clear; the session says which story waits on
  which.

## Tradeoffs

- **The order is posted before the answers, so it can be wrong for a story an answer changes** (LWY-421 e6). The
  cost is the halt: a started story may sit with a design written against less than it needed, and is brought in
  line later. It is bounded three ways: a story starts only where no nameable option of an open question touches
  it; the halt keeps what was written; and a name that changes goes through the shared contract's own review.
- **A halted story's passed design is not reviewed a second time.** A second review would need a mark of its own
  in LWY-420's window, which that story's table does not have, and the design review reads one story against
  itself, not against the story it builds on. The plan gate's review and the seam review read what changed.
- **An answer that changes a shared name holds every story's writing for one review of the contract.** That is
  LWY-416's rule, unedited. Writing the contract only after every answer would avoid it and bring back the wait.
- **A wait outlives the session that named it** (LWY-421 e4). The cost: a session of one story reads one comment
  more, and a person who wants a held story planned anyway has to ask for the stopped one to be planned again,
  cancel it, or move one of the two out of the project.
- **A story with no design doc releases its waits when it is past the plan step, later than a story with one.**
  Its dependents wait for its tasks, not only for a design. Nothing earlier can be read from Leeway for it.
- **"In the same pass" is one planner, not several writers** (LWY-421 e2 and e3). The design docs of a pass are
  written one after another. What runs side by side is the reviews.
- **A dependent starts in the next pass, not the instant its story passes** (LWY-421 e3). Delegations made in one
  turn can come back one at a time, and the planner writes nothing but their reports until all are back, so it acts
  on every pass of that turn at once.
- **Design review, not plan gate, releases a dependent** (LWY-421 e3). A first-slice story can still be returned
  at its plan gate after its dependents started. Their design docs were written against a design that passed its
  own review, the order does not hold them again, and the seam review (LWY-417) is the check on what changed
  after.
- **A story whose design is stopped keeps its dependents waiting** (decided, LWY-421 e4). What they would read
  is not designed, so starting them would be planning against a guess. The cost: after *Stop planning it* the
  dependents wait with no question of their own open, and only the session's report says so, each time it reports
  where the plan is.
- **A story whose waited story is cancelled starts, and may read a thing nobody now defines.** That is seen when
  its design is written, as an open decision or a product gap of its own, by the interview's and step 1's rules.
- **The session works on while a question is open** (decided, LWY-421 e5). The cost: one pinned sentence of the
  interview changes and its pin with it, and an answer that arrives during a write is acted on after that write,
  not at once.
- **The waits start before the work, not after it.** Started after, a long pass would leave a question with no
  wait and no deadline. Started before, each wait's 16 hours run while the session works, which costs nothing.
- **Other agents review one after another.** The plan is still ordered and still not one story at a time; only
  the reviews are slower there. Saying more would be a claim nobody has measured.
- **Stories in a ring are planned together.** Any other rule would deadlock them or pick one by guess. The shared
  contract carries the names they need.
- **A comment on the Plan record, not a field.** It is read by people and by a resumed session, it is small, and
  the latest one wins, as `# Technical criteria` comments do.
- **A text pin proves what the skill says, not what a session does.** No implementer plans a real project: it
  never writes to Leeway. The orchestrator does, once, on a scratch project, before LWY-421.2 merges (LWY-424 e2,
  design 6). The cost: one run proves three stories, so a fault in LWY-417 or LWY-422 is found after they merged
  into the plan branch, and is fixed in a new sub-issue there. The halt and the one-story session are not in that
  run and rest on pins.
- **The live proof cannot force a reviewer's QUESTION or its mark.** The scratch stories are written to make them
  likely, and a run that does not show a fact is made again with a changed story (design 6).

## Sequence

By the shared contract, "Build order of this release": LWY-422, then this story, then LWY-440, then the release
chore.

1. LWY-421.1: the section "Planning order" but for its delegation subsection and the parts design 1 gives to
   LWY-421.3, step 0's sentence, "Done when", PROCESS, and the "When" paragraph of `## The shared contract` with
   its one pin. Blocked by the last task of LWY-422 (`'LAST:LWY-422'`), because both edit PI and PROCESS.
2. LWY-421.3: the wait rule (design 5) and the halt (design 7): the two edits of "Wait, then read", the four
   additions to "Planning order" and the one pin they change. Blocked by LWY-421.1, whose section it adds to and
   whose test file it adds to.
3. LWY-421.2: the probe, the harness sentence, "Reviews due together run together". Blocked by LWY-421.3, so the
   build its live proof runs holds the wait rule and the halt.

Between LWY-421.1 and LWY-421.3 the plan branch posts the order before the answers and still waits for them,
because the old wait sentence stands until LWY-421.3: nothing starts early, so nothing needs a halt yet.

LWY-440 follows LWY-421.2, this story's last task, and the release chore follows LWY-440.

**Before LWY-421.2 merges, the orchestrator makes the combined scratch run and posts `# Live proof` on
LWY-421.2** (LWY-424 e2, design 6). It is after LWY-421.2's review passed and before its merge, so LWY-440,
and the release chore after it, start only once the proof holds.

## The pins

All are in the new `plugin/test/planning-order.test.mjs`. Each is a fixed phrase or a pattern on one section,
matched on one line, read from the repo's files only. `S` pins are LWY-421.1's, but for S31; `W` pins, `H` pins
and S31 are LWY-421.3's; `T` pins are LWY-421.2's. A pin marked (e6) holds design 7.

| Pin | File, section | It pins |
|---|---|---|
| S1 | PI | a section `## Planning order` after "### Close it" and before `## The shared contract`, which is before `## 3. Write the design doc` |
| S2 | PI "Planning order", opening | "This section runs once every story of the session has passed step 1 or is held there" |
| S2b | same | "A new order is found among the stories this session plans." with "A `cancelled` issue is not counted, and the Plan record is not a story." and "planned already or not started, is not counted and adds no wait" |
| S3 | same | "each story that passed has its `# Interview closed`, or has its `# Departures` list posted and every question of its first round asked" (e6) |
| S3e | same; PI "The shared contract", "When" | "asked, but for the ones it holds for a later round", in both |
| S3f | PI "The shared contract", "When" | the second half of S3e, as a test of its own |
| S3b | same | "It does not wait for the round's answers." (e6) |
| S3c | same | "In a session of more than one story, nothing of step 3 is written for a story before a `# Planning order` comment names it." |
| S4 | same, second paragraph | "**With one story to plan no planning order is found or posted**" with "it is planned as before, unless the comment in force on its project's Plan record names it" |
| S4b | same | "Then that comment is read, and its lines for that story are kept up" |
| S32 | same | "**A wait the `# Planning order` comment in force names binds every session.**" with "alone or with others" and "until the story it waits on has passed or has left the project" |
| S5 | same | "**The order is never asked.** No escalation and no question in the session asks whether to plan a story first, or in which order."; the section matches none of the wordings of `RAISE_AT` in `skills-wait.test.mjs` (the regex copied into this test, with a comment naming its source) |
| S6 | "Find what each story builds on" | "Story B **waits on** story A only when all four hold"; the list under it has exactly four bullets |
| S7a | same, bullet 1 | "A defines a thing, and B reads or changes that thing" with "Two stories that both change a thing that already exists do not wait on each other for it" |
| S7b | same, bullet 2 | "A dependency that cannot be named holds nothing back" |
| S7c | same, bullet 3 | "A does not build on B as well, directly or through other stories." |
| S7c2 | same, bullet 3 | "two of them or a ring of any length (A for B, B for C, C for A), are planned together: no story of the ring waits on another of it, and the names they share go in the shared contract" |
| S7c3 | same, bullet 3 | "A wait or a halt that a new comment repeats ("Post it, and say it") counts here too, as the held story building on the one it waits on or is halted for: no new wait or halt closes a ring with it" |
| S7d | same, bullet 4 | "A has not passed ("Who may start"), and A is a story this session plans or the comment in force already has a line that names B and A" with "A story that has passed holds nothing back." |
| S7e | same, bullet 4 | "Neither does a story this session does not plan, unless the comment in force has that line." |
| S8 | same | "**Size holds no story back**" |
| S9 | same | "one story at a time is never the default" |
| S38 | same | "**An order that hangs on an open answer.**" with "would have a story define a thing that another story reads or changes" and "the second story waits on that answer" (e6) |
| S38b | same | "and the option and the thing can each be named in one line" (e6) |
| S38c | same | "An open question whose options would change no wait holds no other story back." (e6) |
| S10 | same | "Where the table and the order disagree, one of them is wrong: correct it before any design doc is written." with *Read by* and *Written by* |
| S11 | "Post it, and say it" | the opening `# Planning order`, posted "on the Plan record, as `<alias>/planner`" |
| S12 | same | the line form `<B> waits on <A>: <the thing A defines that B reads or changes>`; "a first line naming the stories that wait on nothing: each starts now, or as soon as its own interview is closed"; "one line naming the stories held at step 1"; "No story waits on another: all are planned together." |
| S12b | same | the line form `<B> waits on the answer to <ref> eN: <A> would define <the thing>` with "one line per story whose order hangs on an open answer" (e6) |
| S12c | same | "Every line names each of its stories by its ref" |
| S13 | same | "Say the same lines in the session." |
| S14 | same | "**The shared contract comes before any story.**" with "no story starts step 3 before it has passed" |
| S14b | same | "it is written and reviewed after this comment is posted" |
| S14c | PI "The shared contract", "When" | "In a session of more than one story the planning order is posted first ("Planning order")." (e6) |
| S15a | "Post it, and say it" | "**The latest `# Planning order` comment is in force.** Post a new one, never an edit, in three cases only" with "the set of stories changed (one was added, one was `cancelled` or left the project, or one came back from shaping)" |
| S15b | same | "the shared contract's `## Names` table now names a different writer or reader" |
| S15c | same | "an answer of the interview added a wait, removed one, or settled a line that waited on it" (e6) |
| S33 | same | "**A new comment repeats every line of the one before it**, whichever session posted that one and whether or not this session plans its stories, but for three kinds" |
| S33b | same | "A line goes when the story it waits on or is halted for has passed, or a story it names has left the project." |
| S33d | same | "A line that waited on an answer goes, or becomes a wait, once that answer is in." |
| S33e | same | "A wait or a halt goes when the answer or the `## Names` change this comment is posted for shows it no longer meets the four conditions" |
| S33f | same | the ring made by an answer: "where an answer makes two stories define things for each other, the line between them goes and neither is halted" |
| S33g | same | "The last two are for a session that plans the story the line holds; any other session repeats the line." |
| S16 | "Who may start" | the third condition: "that contract has passed its review" with `# Shared contract review:` |
| S17 | same | the first condition: "every story it waits on, by the latest `# Planning order` comment, has passed or has left the project" with "when its design has passed", "The design review" and `# Design review:` |
| S18 | same | "or when it is past the plan step: at its plan gate or later, or at `ready` or later on a type that has no plan gate" |
| S18b | same | "The second is how a story whose type writes no design doc passes, with technical criteria or without" |
| S18c | same | "and a story that reached its plan gate before design reviews were made" |
| S34 | same | "A story has left the project when it is `cancelled` or is no longer an issue of this project." |
| S35 | same | "A story a person moved to another project is read against that project's Plan record: a line named here no longer holds it." |
| S39 | same | the second condition: "the latest comment gives it no line that waits on an answer" with "Such a line goes when its answer is in and a new comment is posted" (e6) |
| S19a | same | "A story whose latest design review reads RETURN keeps the stories that wait on it waiting, and only those" |
| S19b | same | "while its design is out of rounds and the person is asked how to go on (step 3, "Out of rounds")" |
| S19c | same | "after the answer *Stop planning it*, until a person asks to plan it again" |
| S19d | same | "After *Review the design once more* its new window decides, as for any story." |
| S19e | same | "Say which story waits on which each time you report where the plan is." |
| S30 | same | "These three are the order's own conditions. Step 3's guard still holds each story for itself: its interview closed and its departures settled ("The departures")." (e6: "These two") |
| S31 | same | "**A question open on one story holds that story, the stories that wait on it and the stories that wait on its answer, and no other.**" with "The rest of the pass goes on first, and the session waits after" (e6: without "and the stories that wait on its answer") |
| S20 | same | "**Every story that may start is worked on in the same pass.**" with "wait for no review of one before writing the next" and "Their interview questions went out in one round" |
| S21 | same | "the stories whose waits are now all released start together in the next pass" with "The next pass begins once the reviews delegated in the current pass have all come back." |
| S22 | same | "It does not wait for the stories that wait on it." |
| S22b | same | "and so does one whose type writes no design doc: each story that still waits is named to the reviewer there as held" |
| S37 | same | "**A story held at step 1 still holds the stories that wait on it.**" with "it has no design to pass until it is back from shaping. Say so." |
| S23 | same | "**The order holds a story only before it starts step 3", matched up to "step 3" so that LWY-421.3's four words do not trip it, with "A story that already has a design doc or technical criteria is not held again" and "a RETURN at its plan gate, a re-plan" |
| S24 | "Post it, and say it" | "**It is not the build order.** It adds no blocking relation between stories or between tasks, and `run` reads none of it."; the section holds no `dependency add`, no `--step` and no `--status` |
| S25h | "On resume" | "Nothing is posted before this section runs, as its first paragraph says." |
| S25a | "On resume" | "**With more than one story** and no `# Planning order` comment on the Plan record, a session ended before it was posted: find the order and post it now" |
| S25b | same | "With one, read the latest and each story's `# Design review:` comments" with "and the shared contract's review where the plan has one", "work out again who may start, and say it" and "nothing is carried from the earlier session" |
| S25c | same | "A story of the session the latest comment does not name was added since: post a new one." |
| S25d | same | "Where an escalation of the interview was answered after the latest comment was posted, find the order again with that answer" with "post a new one where a wait was added, removed or settled" (e6) |
| S25e | same | "**With one story to plan**, read the latest `# Planning order` comment on its project's Plan record, where there is one: a line that names the story as waiting or halted holds it" with "with no such line, or no comment, it is planned as before" |
| S25f | same | "**With one story or several**, whatever the dates of the comment and the answers: where a line that holds a story of this session waits on an answer that is in" with "find that story's lines again and post a new comment" |
| S25f2 | same | "or an answer of the interview or a `## Names` change shows that line no longer meets the four conditions" |
| S25g | same | "It is the one comment a session of one story posts, and there it adds no wait for another story." |
| S26 | PI step 0, item 4 | "With more than one story to plan, or one story of a project whose Plan record has a `# Planning order` comment, read where the planning order stands as well", after "come after the pass." (LWY-420's second sentence) and before "Count its coverage reports" |
| S27 | DR; RUN | refused: neither file holds "Planning order" |
| S28 | PI "Done when" | "Where more than one story was planned together, the Plan record has a `# Planning order` comment, posted before the first design doc" with "nothing was written for a story while the comment in force named it as waiting or halted and that wait was not released" |
| S28b | same | "but for a wait named after the story had started step 3" |
| S28c | same | "and for the two things a halted story still gets: a design review of it already delegated is posted, and a `TC-n` of it that a review of the shared contract returns is corrected" |
| S29 | PROCESS, the `plan` row; "Records" | "it first posts the planning order on the Plan record"; a Records row whose first cell is `planning order` |
| S36 | PI step 0, the start table (the rows between "4. **Start where shaping ends.**" and "A story at the plan step that already has tasks"); the interview's resume table | refused: no row of either holds "planning order", in any case |
| S40 | PI "The shared contract", "When" | "The file is written from what the stories' bodies, the answers so far and the code fix." with "A name only an open answer would add or change is not waited for: it comes into the file as a change" (e6) |
| S29b | PROCESS "Records" | the second half of S29, as a test of its own: the row, whole |
| S41 | PI "Planning order", opening | the paragraphs, whole: these sentences and no other |
| S42 | "Find what each story builds on" | whole, the same way |
| S43 | "Post it, and say it" | whole; one gap, for LWY-421.3's halted line, keyed on "- one line per halted story" after the line that waits on an answer |
| S44 | "Who may start" | whole; gaps for LWY-421.3: a bullet opening "- **A question open on one story" after the passed-story bullet, the words ", or by a halt (below)", exactly, in the last bullet's bold opening, and after that bullet three paragraphs opening "**A story halted", "**Nothing more is written", "**A halted story" |
| S45 | "On resume" | whole |
| S46 | PI "Planning order" | its `###` headings, in order; "Reviews due together run together" may stand between "Who may start" and "On resume", or not be there (LWY-421.2) |
| S47 | PI "The shared contract", "When" | the paragraph, whole |
| S48 | PI "Planning order" | refused: a table row anywhere in the section |
| W1 | PI "Wait, then read" | "**While a question is open, the stories it does not hold are worked on first.**", after "an edited description is not." and before "**An answer is acted on under the skill" |
| W2 | same | "Start every wait of the round before any of that work." |
| W2b | same | "That is so for a design review's questions too, in place of the later start "The design review" gives them." |
| W3a | same | "An open question holds a story in two cases: its escalation is on that story" |
| W3b | same | "or its escalation is on the Plan record or on a sibling and names that story, as a shared question does, or a `Held on` of that story names it." |
| W4 | same | "Nothing is written for a story an open question holds: no design doc, no technical criteria and no task." |
| W4b | same | "Three things are still done for it." with "A `TC-n` of it that a review of the shared contract returns is corrected, so the contract can pass." |
| W4c | same | "Where step 8 runs for other stories, a held story with no finished task list is named to the reviewer there as held." |
| W4d | same | ""The shared contract" leaves a held story out of everything else it reads again and brings in line." |
| W4e | same | "Once no open question and no halt holds it, on resume too, its design doc, its technical criteria and its tasks are read against the file as it stands and brought in line, before anything more is written for it." |
| W4f | same | "And where a person reopened a line of it and has answered, that answer is written and replied to as step 8, "The QUESTIONs", says, unless the story is halted: the question they answered holds nothing any more, and nothing else is written for the story." |
| W4g | same | "A report of a review already delegated that covers it is still posted when it comes back." |
| W5a | same | "Every other story that may start ("Planning order", "Who may start") is worked on as far as it goes with no answer" |
| W5b | same | "to its next question, or to the end of its plan" |
| W5c | same | "What must be done before a story may start is done too: the planning order is posted, and the shared contract is written and reviewed." |
| W6 | same | "A wait that exits during that work is acted on once the write in hand is done, before the next write for any story." |
| W7 | same | "When none of that work is left, do no other work of this plan until a wait exits." |
| W8 | same | "Where no wait starts (`wait: stop`), do that work first and then act as for exit 2." |
| W9 | same | "This holds in every round, the interview's first one too" with "a story with no question open, that may start, starts while another story's question is open" and "an answer that later shows it to build on another story halts it" (e6) |
| W9b | same | refused: the subsection does not hold "one exception" (e6) |
| W10 | same | refused: the subsection does not hold "polling nothing and doing no other work of this plan"; the wait sentence ends "says, polling nothing." |
| W11 | same | unchanged and still there: "**A partly answered round is still open:** one answer of two starts nothing", "Where `HARNESS.md` says `wait: stop`, skip the wait and act at once as for exit 2" and "Another story's wait that exits is acted on when it exits, whichever skill the session is in" |
| W12 | same | "**What an answer starts is read story by story.**" with "each story reads only the ones that hold it" |
| W12b | same | "a shared question belongs to the round of each story it names" |
| W12c | same | "Once every one that holds a story is answered, that story carries on, whatever is still open for another story." |
| W12d | same | "The planning order takes each answer as it comes: the line it settles, or the halt it makes, is posted without waiting for any other answer." |
| W13 | same | "Say which stories go on while which question is open." |
| W14 | same | the new paragraph, whole: these sentences and no other |
| H1 | PI "Who may start" | "**The order holds a story only before it starts step 3, or by a halt (below).**" (e6, as H2 to H11) |
| H2 | "Post it, and say it" | "one line per halted story" with the line form `<B> is halted for <A>: <the thing A defines that B reads or changes>` |
| H3 | "Who may start" | "**A story halted on an answer.**" with "Where an answer of the interview, in any round, shows that a story that has started reads or changes a thing another story defines" and "the started story is halted: post a new `# Planning order` comment with its line, and say so in the session" |
| H3b | same | "by the four conditions of "Find what each story builds on"" |
| H4 | same | "A story at its plan gate or past it is not halted" with "a change to the shared contract and nothing more" |
| H5 | same | "**Nothing more is written for a halted story, and nothing written for it is taken back.**" with "none is deleted, and none is rewritten while it is halted" |
| H6 | same | "No design review of it is delegated, no task of it is created or changed, and it is not taken to its plan gate." |
| H6b | same | "Where step 8 runs for other stories, it is named to the reviewer there as held." |
| H7 | same | "It stays halted while the story it is halted for has not passed" with "a design out of rounds and *Stop planning it*, as a waiting story does" |
| H8 | same | "Say which story is halted for which each time you report where the plan is." |
| H9 | same | "**A halted story goes on when the story it is halted for has passed or has left the project**" with "on resume too" |
| H10 | same | "Read its design doc, its technical criteria and its tasks again against the shared contract as it stands, and bring them in line" with "every shared name spelled as its row does, and the file cited" |
| H11 | same | "with no design review yet, its design is reviewed; with one that passed, its tasks follow" |
| H11b | same | "Where its type writes no design doc there is none to review, and its tasks follow." |
| H9b | same | "or when its line is gone from the latest `# Planning order` comment" |
| H9c | same | "A pass of that story after the latest comment that holds the line ends the halt for good, whatever happens to that story later: a new comment does not repeat the line, and only a halt posted after that pass holds the story again." |
| H12 | same | "A design review of it that was already delegated is posted when it comes back, and nothing of it is sorted, asked, replied to or applied until the story goes on." |
| H12b | same | "A line of it that a person reopens is asked and waited on, and its answer is put in the plan only once the story goes on: until then step 0's table passes over a reopened line of it that has its answer." |
| H13 | same | ""The shared contract" leaves a halted story out of everything it reads again and brings in line until then, on a change, on a PASS and after a correction alike" with "the row is written, and the story is brought in line when it goes on" |
| H13b | same | "One thing is still done for it: a `TC-n` of it that a review of the contract returns is corrected as that section says, so the contract can pass." |
| H14 | PI "Who may start" | the three paragraphs on a halted story, whole, one test each (H14a to H14c): these sentences and no other, the last blocks of the subsection |
| H2b | "Post it, and say it" | the halted line, whole, after the line that waits on an answer and before the line of the stories held at step 1 |
| S31b | PI "Who may start" | the new bullet, whole, after the passed-story bullet and before the last one |
| T1 | PI "Reviews due together run together" | "**When more than one delegation to the divergence reviewer is due at the same time, make them in one turn**, each as its own fresh agent, whatever their modes" |
| T2 | same | "Where `HARNESS.md` does not say so" with "delegate one after another, in the planning order" |
| T3 | same | "or says `governed-marker: required`" |
| T4 | same | "Gate each reply and post each report as its own section says, one story after another: you are still the single writer to Leeway." |
| T4b | same | "A review can be out alone, or come back while another is still out: until every review that is out is back, write nothing but their reports. A wait that exits meanwhile is acted on once those reports are posted, before anything else is written, in place of the sooner time "Wait, then read" gives." |
| T4c | same | "Delegate only once all that can be written without a review is written." |
| T5 | same | "Delegating together changes nothing else of a delegation: each still passes what its own section lists and meets that section's preconditions." |
| T6 | same | "several stories share one round, and every question that depends on no other answer goes out together" |
| T7 | `plugin/HARNESS.md`, between "## Delegating to a named agent" and "## Handing over to a skill" | the section, whole, ends "Its final message comes back to you. Delegations made in one message run side by side, and each comes back on its own." (skipped, with the reason in the test's name, if the probe did not show it or could not be run) |
| T8 | `targets/agents/HARNESS.md`, `targets/agents/skills/sdlc-install/kit/HARNESS.md`, every file under `targets/agents/skills/sdlc-install/kit/harness/` | refused: none holds "side by side" |
| T9 | `docs/targets/claude.md` | a section on delegations made together, with a "Not shown" line; and T7's sentence is in `plugin/HARNESS.md` only if that section says both ran before either came back (skipped, with the reason in the test's name, only if the probe could not be run at all) |
| T10 | PI "Reviews due together run together" | the subsection is its one paragraph, the heading line aside, and no other |
| T11 | PI "Planning order" | "Reviews due together run together" is there, after "Who may start" and before "On resume" |

**Existing pins a change trips: two, if the texts above are used as written, and a third by the correction to "The
design review" made while LWY-421.3 was built: `design-review.test.mjs`, the entry T45b.**
`developer-interview.test.mjs:252` reads the end of the wait sentence, which design 5 changes: LWY-421.3 edits
that one pattern in the same commit and names it in its brief. `shared-contract.test.mjs:123` (branch), the entry
S3a, is a whole-sentence pin of the first sentence of "When", which design 7 changes: LWY-421.1 edits that one
entry in the same commit and names it in its brief.

**Shown by a run, on 2026-12-26, and again after the second review with the texts as they now stand.** In a copy of the plan branch at `d60514d`, outside any repo, every text of this
design was put in place: the section of design 1 whole, the subsection of design 2, the harness sentence, the two
edits of "Wait, then read", the "When" paragraph, step 0's sentence, the "Done when" sentence and the two PROCESS
edits; `node scripts/build-targets.mjs` was run, and then the three `node --test` lanes and
`node scripts/build-targets.mjs --check`. With the two pins above edited, 1,804 tests ran and no test failed that
did not fail in the untouched copy. With the two pins left as they are, `developer-interview.test.mjs` and
`shared-contract.test.mjs` failed in exactly those two tests and no other. Limits of that run: the copy holds
LWY-265, LWY-418 and LWY-416 built, not LWY-420, LWY-417 or LWY-422, so step 0's sentence stood after "read step
1's note on it." and the test files those three stories add did not exist; and the copy had no `.git`, `.github`
or `.claude-plugin`, so four tests that read them failed before and after, beside the three symlink tests the
shared contract names. The new test file itself was not written.

The pins that would trip on a looser edit, each named in its task: `developer-interview.test.mjs` (the six resume
rows; `:65`, the `wait: stop` sentence; `:70`, "A partly answered round is still open"; `:249`, the first round's
`"meanwhile"` line; its slice of the interview runs from `## The developer interview` to `## 3. Write the design
doc`, so the new section is inside that slice: it adds no table and repeats none of the interview's headings);
`skills-wait.test.mjs` (no active "raise it/one/the/a/its…"; a sentence with "stop the turn", "end the turn" or
"stop now" in a skill that waits must name an exit, `wait: stop` or a deadline: the new texts have none but W8's);
`parallel-waits.test.mjs` (no "wait on … in turn" and no "wait … one after another" inside one sentence: the new
texts have neither, and "start one background wait per open escalation of the round, all together" stays);
`moves-when-asked.test.mjs` (no `--step` or `--status`; no sentence with both "cannot" or "may not" and "move":
"A dependency that cannot be named holds nothing back" holds no "move", and the halt says "it is not taken to its
plan gate"); `hand-over.test.mjs` ("Handing over to a skill" comes after "Delegating to a named agent", and its
sentences are held to `docs/targets/claude.md`); `self-check.test.mjs` (scans "Trace it yourself first" only);
and, of the earlier stories of this release, `design-review.test.mjs` (T3a and T3b: LWY-420's two sentences in
step 0, item 4, after which this story's sentence goes; T29: its "Done when" sentence), `departures.test.mjs` (the
part `### The departures`, step 3's guard and its "Done when" sentence) and `shared-contract.test.mjs` (the
section `## The shared contract`, which must keep no `### ` inside it: this story's `### ` subsections all stand
before that heading, and the last of them, "On resume", ends at it; S3b, S3c and S3d, whole sentences of "When"
that stay). If another pin does need an edit, the task changes it in the same commit and says which and why in its
brief.

## Hazards

| Hazard | Owning task | The check that proves it closed | Rung |
|---|---|---|---|
| The planner asks whether to slice | LWY-421.1 | S5 | R1 |
| A story is held back for its size, or for a dependency nobody can name | LWY-421.1 | S8, S7b | R1 |
| One story at a time becomes the default | LWY-421.1 | S9, S20 | R1 |
| A plan of one story gets a planning order of its own | LWY-421.1 | S4 | R1 |
| Two stories wait on each other and neither starts | LWY-421.1 | S7c | R1 |
| Three or more stories wait on each other in a ring and none starts | LWY-421.1 | S7c ("directly or through other stories"), S7c2 (the ring of three) | R1 |
| A new wait closes a ring with a repeated line (a story back from shaping, or a line this session may not drop), and neither story starts | LWY-421.1 | S7c3 | R1 |
| Two stories that change the same existing thing are put in sequence | LWY-421.1 | S7a | R1 |
| A held story's wait is silent | LWY-421.1 | S12, S13, S19e | R1 |
| A dependent starts before its story's design passed | LWY-421.1 | S17 | R1 |
| A session that plans only the waiting story starts it while the story it waits on is unpassed or stopped | LWY-421.1 | S32, S25e, S26, S7e | R1 |
| A session that plans the waiting story with others posts a new comment that drops its wait | LWY-421.1 | S33, S33b | R1 |
| A wait on a story that was `cancelled`, or moved out of the project, never ends; or a waiting story moved out is still held | LWY-421.1 | S34, S17, S15a; S35 | R1 |
| A story waits for ever on a story whose type writes no design doc and that has no `TC-n`, or whose criteria are in a comment | LWY-421.1 | S18, S18b | R1 |
| A story waits for ever on a story that was at its plan gate or `ready` before design reviews were made | LWY-421.1 | S18, S18c | R1 |
| A wait that an answer or a `## Names` change removed must be repeated, so the story stays held | LWY-421.1 | S33e | R1 |
| An answer makes a ring, and a resumed session does not find the line again, since nothing was taken away | LWY-421.1 | S25f2 | R1 |
| An answer makes two stories a ring and the old line still holds one of them, or one is halted for the other | LWY-421.1 | S33f; S7c for the ring; H3b for the halt | R1 |
| A session that plans neither story drops a wait, or settles a line that waited on an answer without finding the wait behind it | LWY-421.1 | S33g | R1 |
| A line names a story that left the project (the one that waits, the one an answer would have define the thing, or the one the question is on), and is repeated for ever | LWY-421.1 | S33b | R1 |
| A session that plans one story is held for ever by a line whose answer is in, because it posts no order | LWY-421.1 | S25f, S25g, S4b | R1 |
| A session that does not plan B repeats B's answered line in a newer comment, and a later session of several stories that plans B has no trigger to find it again, since the answer is older than the comment | LWY-421.1 | S25f ("whatever the dates"), S25f2 for a removed dependency | R1 |
| A line that waits on an answer is written without the ref of the story that would define the thing, so no later session can turn it into a wait or drop it when that story leaves | LWY-421.1 | S12b, S12c | R1 |
| A held question of the first round keeps the order, or the shared contract, waiting for an answer | LWY-421.1 | S3e; the edited S3a | R1 |
| A later answer takes a halt's line out of the comment, and nothing says the halted story goes on | LWY-421.3 | H9b | R1 |
| A re-read of the shared contract section (on a change, on a PASS, after a `TC-n` correction) rewrites a halted story's design or tasks while the halt says nothing is rewritten | LWY-421.3 | H13, H5 | R1 |
| The shared contract cannot pass while a story is halted, because a `TC-n` of the halted story that its review returns is left as it is | LWY-421.3 | H13b | R1 |
| A halted story goes on brought in line for one name only, and misses the other changes made while it was halted | LWY-421.3 | H10 | R1 |
| A design review delegated before the halt is lost unposted, or is sorted or its findings applied while the story is halted | LWY-421.3 | H12 | R1 |
| A re-read of the shared contract section rewrites a held story while the paragraph says nothing is written for it | LWY-421.3 | W4d | R1 |
| A held story is never brought in line with what changed while it was held, or is brought in line while a halt still holds it | LWY-421.3 | W4e | R1 |
| A reopened line answered on a held story is taken by step 0 again and again, with nothing a session may write | LWY-421.3 | W4f | R1 |
| A review of a held story that was already out is lost unposted | LWY-421.3 | W4g | R1 |
| A reopened line answered on a halted story is written into it, or is taken by step 0 again and again | LWY-421.3 | H12b | R1 |
| A released halt holds again when the story it was halted for goes back to the plan step, or a new halt is blocked by the old pass | LWY-421.3 | H9c | R1 |
| A story held at step 1 releases the stories that wait on it, or holds them silently | LWY-421.1 | S37 | R1 |
| A story starts before the shared contract passed | LWY-421.1 | S14, S16 | R1 |
| The shared contract is written before the order is posted | LWY-421.1 | S14b, S14c; the live proof, fact 13 | R1, R2 |
| A returned story holds stories that do not wait on it | LWY-421.1 | S19a ("and only those") | R1 |
| A design out of rounds, or one the person stopped, releases the stories that wait on it | LWY-421.1 | S19b, S19c | R1 |
| A story whose design was reviewed once more and passed still holds its dependents | LWY-421.1 | S19d, S17 | R1 |
| A `cancelled` story, or the Plan record, is counted as a story to plan, or keeps a story waiting | LWY-421.1 | S2b, S15a, S34 | R1 |
| The order is read as the only condition, and a story starts step 3 with a departure not settled or its own question open | LWY-421.1 | S30, S12 ("or as soon as its own interview is closed"); `departures.test.mjs` green, unedited | R1 |
| A session that plans one story into a planned project posts an order for it, or skips the shared contract | LWY-421.1 | S2b, S4; `shared-contract.test.mjs` green with S3a edited | R1 |
| A story already designed is held again after a gate RETURN of the story it waited on | LWY-421.1 | S23 | R1 |
| A later round of the interview on one story holds stories a comment already names | LWY-421.1, LWY-421.3 | S3c (worded per story); W9, W9b, W12c | R1 |
| A pass never ends because a story of it was halted by a question and never delegated | LWY-421.1 | S21 ("the reviews delegated in the current pass") | R1 |
| A story whose type writes no design doc is waited on, and its plan gate waits for the tasks of the stories that wait on it, so none of them starts | LWY-421.1 | S22b | R1 |
| A story of a type with no plan gate that is past `ready` is read as not passed, and its dependents wait for ever | LWY-421.1 | S18 ("or at `ready` or later") | R1 |
| A first invocation reads "no comment yet" as a session that ended, and posts an order before the first round is out | LWY-421.1 | S25h | R1 |
| "Done when" reads false for a re-planned story that a later comment names as waiting, though the order does not hold it | LWY-421.1 | S28b | R1 |
| "Done when" reads false for a halted story whose returned review was posted, or whose `TC-n` was corrected | LWY-421.1 | S28c | R1 |
| The planning order is taken for the build order | LWY-421.1 | S24, S27; `git diff --stat` shows no change to RUN | R1 |
| A row for the planning order is added to step 0's start table or the interview's table | LWY-421.1 | S36; `git diff` of PI shows no added or removed table row in either | R1 |
| A session ends between the first round going out and the order, or between a pass and its dependents' start | LWY-421.1 | S25a, S25b, S26 | R1 |
| A story is added and the order in force does not name it | LWY-421.1 | S25c, S15a | R1 |
| The order and the shared contract's `## Names` disagree | LWY-421.1 | S10, S15b | R1 |
| The order still waits for the first round's answers | LWY-421.1 | S3, S3b; the live proof, fact 14 | R1, R2 |
| A story starts where the planner could already name the open answer its order hangs on | LWY-421.1 | S38, S12b, S39 | R1 |
| A story is held for an open question whose options change no wait, or for an option nobody can name | LWY-421.1 | S38b, S38c | R1 |
| An answer changes a wait and the comment in force is not replaced, in the session or after it ended | LWY-421.1 | S15c, S25d | R1 |
| The shared contract still waits for every `# Interview closed`, so no story can start early | LWY-421.1 | the edited S3a; S40; the live proof, fact 14 | R1, R2 |
| The contract is written before the answers and a name an answer adds never enters it | LWY-421.1 | S40 ("it comes into the file as a change"); LWY-416's "A change is made in the file first", unedited, pinned in `shared-contract.test.mjs` | R1 |
| The interview's six rows, or a pinned sentence of "Wait, then read" other than the one design 5 changes, change | LWY-421.3 | W11; `developer-interview.test.mjs` green with one pattern edited, `git diff` of it showing that line only | R1 |
| A question on one story still holds every story of the session | LWY-421.3 | W1, W5a, W10, S31 | R1; R2 (fact 4) |
| A question of the interview's first round still holds every story | LWY-421.3 | W9, W9b | R1; R2 (fact 14) |
| One story's answer waits for another story's, because both questions went out together | LWY-421.3 | W12, W12b, W12c | R1 |
| The person is told "nothing" goes on while other stories do | LWY-421.3 | W13 | R1 |
| A story is written while its own question is open | LWY-421.3 | W3a, W4 | R1; R2 (fact 4) |
| A story is written while a shared question that names it, or one its `Held on` names, is open | LWY-421.3 | W3b, W4 | R1 |
| A design review's question starts its wait only after the other stories' work, so the skill says two things | LWY-421.3 | W2b | R1 |
| One story's open question keeps the shared contract from passing, so every story is held | LWY-421.3 | W4b | R1 |
| A held story with no tasks gets the other stories' plan gate returned | LWY-421.3 | W4c, H6b | R1 |
| The session idles on a first-round question before the order is posted and the contract has passed | LWY-421.3 | W5c, W7 | R1 |
| A story that waited on an answer, or one to halt, is left until the other questions of the round are answered | LWY-421.3 | W12d | R1 |
| A halted story of a type with no design doc is sent to a design review | LWY-421.3 | H11b | R1 |
| A wait is never started because the work never ends | LWY-421.3 | W2 (the waits start first), W5b and W7 (the work has an end) | R1 |
| An answer that arrives during the work is acted on late | LWY-421.3 | W6, W11 ("acted on when it exits") | R1 |
| On a harness that cannot wait, the turn ends before the other stories are worked on, or never ends | LWY-421.3 | W8 | R1 |
| A story that waits on a story with an open question, or on its answer, is taken for one the question does not hold | LWY-421.3 | S31, S17, S39 | R1 |
| A story started early is shown by an answer to build on another and goes on unhalted | LWY-421.3 | H1, H3, H3b; S25d for a session that ended first | R1 |
| A halted story's design doc, criteria, reviews or tasks are deleted or rewritten | LWY-421.3 | H5 | R1 |
| A halted story is reviewed, given or changed tasks, or taken to its plan gate | LWY-421.3 | H6 | R1 |
| A halt is silent, or is released while the story it is halted for is returned, out of rounds or stopped | LWY-421.3 | H2, H8; H7 | R1 |
| A halt never ends, or ends and the story goes on out of line with what it builds on | LWY-421.3 | H9, H10, H11 | R1 |
| A story at its plan gate or past it is halted | LWY-421.3 | H4 | R1 |
| The text is right and a session still plans one story at a time, starts a dependent early, idles on one story's question or waits for the first round | LWY-421.2 (LWY-424 e2) | the `# Live proof` comment on LWY-421.2, facts 1 to 4 and 12 to 14 ("The live proof") | R2 |
| The live proof runs the released plugin, not the build | LWY-421.2 | the proof names the commit, the command and a sentence only this release has | R2 |
| The scratch project, or the plan branch planning pushed for it, is left behind | LWY-421.2 | the proof comment says the project was deleted, or which refs were set to `cancelled`, names the branch and says `git ls-remote` no longer lists it | R2 |
| A reviewer is given the planner's order as input | LWY-421.1 | S27 | R1 |
| Reviews due together are still delegated one by one in Claude Code | LWY-421.2 | T1, T7, T9; the probe; fact 12 of the live proof | R1, R2 |
| The probe shows nothing, or cannot be run, and reviews going out one after another in Claude Code is accepted in a brief | LWY-421.2 | the task's "What to build": an escalation on LWY-421 before the task merges, named in the `# Live proof` comment; T7 and T9 skipped by name, never deleted | R2 |
| The planner writes to Leeway from two reviews at once, or while a marker is live | LWY-421.2 | T4, T4b, T4c, T3 | R1 |
| A delegation made in a turn skips its section's precondition or inputs | LWY-421.2 | T5 | R1 |
| A harness that was never measured is told to run reviews side by side | LWY-421.2 | T8, T9 | R1 |
| The generated copies fall behind | LWY-421.1, LWY-421.3, LWY-421.2 | `node scripts/build-targets.mjs --check` green in each | R1 |

## Compound rules

| Rule | Where in the code | Condition | The check in which only it fails | Task |
|---|---|---|---|---|
| Story B waits on story A | PI, "Find what each story builds on" (built here) | A defines a thing that B reads or changes | S7a, with its refused case: both change an existing thing neither defines | LWY-421.1 |
| | | the thing can be named in one line | S7b | LWY-421.1 |
| | | A does not build on B as well, directly | S7c, with the two-story case | LWY-421.1 |
| | | nor through other stories, in a ring of any length | S7c2, with the ring of three | LWY-421.1 |
| | | where a wait or a halt the new comment repeats counts as the held story building on the other | S7c3 | LWY-421.1 |
| | | A has not passed | S7d | LWY-421.1 |
| | | A is a story this session plans, or the comment in force already has a line that names B and A | S7d (accepted), S7e (refused: neither) | LWY-421.1 |
| | | all four hold (accepted) | S6 | LWY-421.1 |
| A planning order is found and posted | PI, "Planning order", first paragraph (built here) | more than one story | S4 | LWY-421.1 |
| | | each counted is a story this session plans, not `cancelled`, not the Plan record | S2b | LWY-421.1 |
| | | every story passed step 1 or is held there | S2 | LWY-421.1 |
| | | each that passed has its `# Interview closed`, or its list posted and its first round asked | S3 | LWY-421.1 |
| | | (not a condition) the round's answers | S3b | LWY-421.1 |
| A wait in force holds a story in a session | PI, "Planning order", second paragraph; "On resume" (built here) | the latest comment on the story's project's Plan record names it as waiting | S32, S25e | LWY-421.1 |
| | | the story waited on has not passed | S17 | LWY-421.1 |
| | | and has not left the project | S34 | LWY-421.1 |
| | | the waiting story is still in that project | S35 | LWY-421.1 |
| A story waits on an open answer | PI, "Find what each story builds on" (built here) | an option of an open question would have a story define a thing it reads or changes | S38 | LWY-421.1 |
| | | the option and the thing can each be named in one line | S38b | LWY-421.1 |
| | | (refused) the options change no wait | S38c | LWY-421.1 |
| A new `# Planning order` comment is posted | PI, "Post it, and say it" (built here) | the set of stories changed | S15a, S25c | LWY-421.1 |
| | | or the `## Names` table names a different writer or reader | S15b | LWY-421.1 |
| | | or an answer added, removed or settled a wait | S15c, S25d | LWY-421.1 |
| A line is kept in a new comment | PI, "Post it, and say it" (built here) | the story it names as waited on has not passed and has not left the project | S33b | LWY-421.1 |
| | | whichever session posted it, whether or not this session plans its stories | S33 | LWY-421.1 |
| A line is left out of a new comment | PI, "Post it, and say it" (built here) | the story it waits on or is halted for has passed | S33b | LWY-421.1 |
| | | or a story it names has left the project | S33b | LWY-421.1 |
| | | or it waited on an answer that is in, and this session plans the story it holds | S33d, S33g | LWY-421.1 |
| | | or the answer or `## Names` change behind the comment shows it no longer meets the four conditions, and this session plans the story it holds | S33e, S33f, S33g | LWY-421.1 |
| | | (refused) this session does not plan one of its stories | S33 | LWY-421.1 |
| A session of one story posts a comment | PI, "On resume" (built here) | the comment in force has a line for its story | S25e | LWY-421.1 |
| | | that line waits on an answer that is in, or an answer or a `## Names` change shows it no longer meets the four conditions, whatever the dates | S25f, S25f2 | LWY-421.1 |
| A session of several stories finds a line again | PI, "On resume" (built here) | the line holds a story of this session | S25f | LWY-421.1 |
| | | its answer is in, or an answer or a `## Names` change shows it no longer meets the four conditions | S25f, S25f2 | LWY-421.1 |
| | | (not a condition) the answer is newer than the latest comment | S25f: "whatever the dates" | LWY-421.1 |
| | | (refused) a wait for another story | S25g | LWY-421.1 |
| A story may start step 3 | PI, "Who may start" (built here) | every story it waits on has passed or has left the project | S17, S34 | LWY-421.1 |
| | | the latest comment gives it no line that waits on an answer | S39 | LWY-421.1 |
| | | the shared contract, where there is one, has passed | S16, S14 | LWY-421.1 |
| | | the wait is read from the latest `# Planning order` comment | S15a ("in force"), S25b | LWY-421.1 |
| | | (not the order's) the story's own interview is closed and its departures settled: step 3's guard, LWY-418 | S30 says it still holds; the guard itself is unchanged (`departures.test.mjs`, unedited) | LWY-421.1 for S30; the guard is LWY-418.2's |
| A story waited on has passed | PI, "Who may start" (built here) | its type writes a design doc, and its design has passed by LWY-420's table | S17 | LWY-421.1 |
| | | or it is past the plan step | S18 | LWY-421.1 |
| | | as a story whose type writes no design doc is, with technical criteria or without | S18b | LWY-421.1 |
| | | as a story that reached its plan gate before design reviews is | S18c | LWY-421.1 |
| A story waited on keeps its dependents waiting | PI, "Who may start" (built here) | its latest design review reads RETURN, in its automatic rounds | S19a | LWY-421.1 |
| | | or its design is out of rounds and the question is open | S19b | LWY-421.1 |
| | | or the answer was *Stop planning it* and nobody asked to plan it again | S19c | LWY-421.1 |
| | | or it is held at step 1 | S37 | LWY-421.1 |
| | | (released) *Review the design once more*, then a pass in the new window | S19d | LWY-421.1 |
| The order holds a story | PI, "Who may start" (built here) | it has not started step 3 | S23 | LWY-421.1 |
| | | or it is halted | H1 | LWY-421.3 |
| A story is halted | PI, "Who may start" (built here) | it has started step 3 | H3 | LWY-421.3 |
| | | an answer of the interview shows it reads or changes a thing another story defines, by the four conditions | H3b | LWY-421.3 |
| | | it is not at its plan gate or past it | H4 | LWY-421.3 |
| A halted story is read again by "The shared contract" | PI, "Who may start" (built here) | it has gone on: on a change, on a PASS and after a correction alike | H13 | LWY-421.3 |
| | | or the thing corrected is a `TC-n` of it that a contract review returned | H13b | LWY-421.3 |
| A returning review of a halted story | PI, "Who may start" (built here) | posted: it was delegated before the halt | H12 | LWY-421.3 |
| | | applied: the story has gone on | H12 | LWY-421.3 |
| A halted story goes on | PI, "Who may start" (built here) | the story it is halted for has passed | H9, with H7 for returned, out of rounds and stopped | LWY-421.3 |
| | | or has left the project | H9 | LWY-421.3 |
| | | (not a condition) what happens to that story after its pass | H9c | LWY-421.3 |
| A reopened line's answer is written while its story is held or halted | PI, "Wait, then read" and "Who may start" (built here) | a person reopened the line and has answered it | W4f | LWY-421.3 |
| | | the story is not halted | H12b | LWY-421.3 |
| A held story is brought in line | PI, "Wait, then read" (built here) | no open question holds it | W4e | LWY-421.3 |
| | | no halt holds it | W4e | LWY-421.3 |
| An open question holds a story | PI, "Wait, then read" (built here) | its escalation is on that story | W3a | LWY-421.3 |
| | | or it is on the Plan record or a sibling and names that story | W3b | LWY-421.3 |
| | | or a `Held on` of that story names it | W3b | LWY-421.3 |
| | | or that story waits on the story it is on, or on its answer (the order's hold, not this rule's) | S31, S17, S39 | LWY-421.3 |
| A story is worked on while a question is open | PI, "Wait, then read" (built here) | no open question holds it | W4 | LWY-421.3 |
| | | it may start, by "Who may start" | W5a | LWY-421.3 |
| | | every wait of the round is running | W2 | LWY-421.3 |
| | | a design review's questions are such a round too | W2b | LWY-421.3 |
| | | (not a story's work) the planning order and the shared contract are done first | W5c | LWY-421.3 |
| | | (not a condition) which round the question is of | W9, W9b | LWY-421.3 |
| A story carries on after an answer | PI, "Wait, then read" (built here) | every escalation that holds it is answered | W12c | LWY-421.3 |
| | | a shared question counts for each story it names | W12b | LWY-421.3 |
| | | (not a condition) what is still open for another story | W12c, W12 | LWY-421.3 |
| | | (the order) each answer is taken as it comes | W12d | LWY-421.3 |
| Delegations are made in one turn | PI, "Reviews due together run together" (built here) | more than one is due at the same time | T1 | LWY-421.2 |
| | | `HARNESS.md` says delegations made together run side by side | T2 | LWY-421.2 |
| | | `HARNESS.md` does not say `governed-marker: required` | T3 | LWY-421.2 |
| | | (the order) all that needs no review is written first | T4c | LWY-421.2 |
| The harness sentence is written | `plugin/HARNESS.md` (built here) | the probe ran | T9 (skipped by name where it could not) | LWY-421.2 |
| | | it showed both ran before either came back | T9, T7 | LWY-421.2 |

"The design has passed" and "the review in force" are compound rules of LWY-420 and LWY-416. They are read here
through those stories' sections and are tabled in their design docs.

## Resume: a session that ended between two writes

| The session ended after | And before | What Leeway holds | Read by | Pin |
|---|---|---|---|---|
| the first round went out | the `# Planning order` comment | more than one story, each with `# Interview closed` or its questions asked, no such comment | step 0's sentence, then "On resume": find the order and post it now | S26, S25a |
| the Plan record did not exist yet | the comment | no Plan record | "Post it, and say it": run step 5.1 and step 5.2 now | S11 |
| the `# Planning order` comment | the shared contract's review | the comment, no review in force | "Who may start", third condition; LWY-416's own resume rows | S16 |
| a design review that passed | its dependents' design docs | the comment, the `# Design review:` comments | "On resume", with one comment | S25b, S17 |
| a story was added or came back from shaping | a new comment | a story the latest comment does not name | "On resume": post a new one | S25c |
| the third RETURN of a story others wait on | the question on how to go on | a design out of rounds with no escalation on its latest review | LWY-420's "Out of rounds", "Where it stands, on a re-invoke": it is asked now. Here: its dependents wait | S19b |
| that question was asked | its answer | the escalation open | LWY-420's text: wait on it. Here: its dependents wait | S19b |
| the answer *Stop planning it* | anything else | the escalation answered so | LWY-420's text: say so and write nothing. Here: its dependents wait, and the session says which | S19c, S19e |
| the answer *Review the design once more* | the new window's pass | `# Re-plan requested` after the answer, or only the answer | LWY-420's text reopens the window. Here: the dependents start in the pass after the new review passes | S19d, S17, S21 |
| a story others wait on was `cancelled` | a new comment | a `cancelled` story named in the latest comment | "Who may start": it has left the project, so its waits are released; "Post it, and say it": the set of stories changed, so a new comment is posted | S34, S15a |
| a session named a wait of B on A | a later session that plans B alone | the comment, A not passed | step 0's sentence, then "On resume", with one story: B is held | S26, S25e, S32 |
| the same | a later session that plans B and C | the comment, A not passed, C not named | "On resume": a new comment for C, which repeats B's wait on A | S25c, S33 |
| an interview question was answered | the order was found again | an escalation of the interview with `answeredAt` later than the latest comment | "On resume", last sentence: find the order again, post a new comment where a wait changed | S25d |
| the same, and the answer makes a started story build on another | the new comment with its halt line | the same, and a story with a design doc | the same, then "A story halted on an answer": the new comment carries the halt line, and nothing more is written for that story | S25d, H3 |
| a session posted `B waits on the answer to <ref> eN` and ended | a later session that plans B alone, the answer in | the comment with that line; eN answered | "On resume", with one story: find B's lines again and post a new comment; B then starts, or waits on A | S25f, S25g |
| an answer removed or reversed a dependency a wait rests on | the new comment | the comment with the wait; an answer newer than it | "On resume": the order is found again, and the new comment leaves the line out | S25d, S33e, S33f |
| a session that does not plan B posted a newer comment that repeats `B waits on the answer to <ref> eN`, eN already answered | a later session that plans B, alone or with others | that line in the latest comment; eN answered, before the comment | "On resume", "With one story or several": the dates are not read; B's lines are found again and a new comment posted | S25f |
| a design review of a story was delegated | the answer that halts it was acted on | the halt line; no review posted yet, or one posted with nothing applied | "A story halted on an answer": a returning review is posted and nothing of it applied; one lost with its session is delegated again when the story goes on, by LWY-420's table | H12 |
| a halt was posted | the story it is halted for passed | the latest comment with the halt line; that story's latest design review not a pass | "Who may start", the halt paragraphs: write nothing for the halted story, and say so | H5, H7, H8 |
| the story a halt names passed | the halted story was brought in line | the latest comment with the halt line; that story's design passed | "A halted story goes on": read it against the contract's row and bring it in line; doing so twice changes nothing | H9, H10 |
| the halted story was brought in line | its design review or its tasks | the same, and a design doc in line | "A halted story goes on", then LWY-420's table: no design review in the window, delegate; one that passed, tasks | H11 |
| a question was raised on one story and its wait started | the other stories' work was done | the escalation open; the other stories partway | step 0 reads each story on its own: the open one's row waits at once, the others' rows carry on. "Wait, then read", the new paragraph | W2, W5a |
| an answer arrived while another story was being written | the answer was acted on | the escalation answered, nothing applied | step 0's row for that story (an answer not applied), as today; the other story's row carries on | W6 |
| one of two stories' questions, raised together, was answered | the other's answer | one escalation answered, one open, on different stories | the interview's table, per story: the answered story reads "The next round" or closes; the other waits | W12, W12c |
| the work was done on a harness that cannot wait | the turn's end | open escalations, no wait | a re-invoke: step 0, then the same paragraph: nothing is left to work on, so it acts as for exit 2 | W8 |
| a question of the first round was raised on one story | its answer | a `# Planning order` comment, that story with no `# Interview closed`, the others with theirs | the interview's table holds that story; "Who may start" lets the others start | W9, S30 |
| the shared contract changed while a story was held, and the question was answered | the story was brought in line | a PASS with the file's fingerprint, the story's design doc or tasks, no open question on it | "Wait, then read", the new paragraph, and "After the pass the contract is cited, never restated": read it against the file; a story in line is left as it is | W4e |
| a reopened line of a held story was answered | its answer was written | the answered escalation, no reply newer than it, another question open | step 0's second row, then "On resume" of step 8, "The QUESTIONs": write it and post the one reply or the other | W4f |
| a reopened line of a halted story was answered | the story went on | the answered escalation, the halt line, that story not passed | step 0's table passes the answered line over; the row takes it once the story goes on | H12b |
| a halted story went on | the story it was halted for went back to the plan step | the halt line in the latest comment, a pass of that story newer than the comment | "A halted story goes on": the halt has ended for good | H9c |

A plan in flight when a repo takes the release has no `# Planning order`: "On resume" posts one before anything
more of step 3, and its stories that already have a design doc are not held (S23). A story returned at its plan
gate is not held again and holds no story that already started (S23); a story that had not started still waits
for its design review in the new window (S17).

## Sweeps

### Read paths

Everything that reads the planning order or what it rests on, with its criterion and its test.

| Reader | What it reads | Change | Criterion | Test |
|---|---|---|---|---|
| PI "Planning order", "Who may start" | the latest `# Planning order` comment on the Plan record: its wait lines, its lines that wait on an answer, its halt lines | built by LWY-421.1; the halt lines by LWY-421.3 | AC-1, TC-1, TC-3 | S15a, S17, S39, H2 |
| PI step 0, item 4 (`:66`) | where the planning order stands, in a session of one story too | one sentence | TC-1 | S26 |
| PI "Planning order", "On resume" | the comment, each story's `# Design review:` comments, and the `answeredAt` of the interview's escalations against the comment's `createdAt` | built by LWY-421.1 | TC-1 | S25a to S25e |
| PI "Who may start" | `# Design review: …` (written by LWY-420), through "The design review" | read, not edited | AC-2 rule 2 | S17 |
| PI "Who may start" | `issue.step`, `issue.status` and `project.id` of the story waited on (written by step 8, by a person's cancel or move) | read, not edited | AC-1 rule 2, TC-1 | S18, S18b, S34 |
| PI "Who may start" | `# Shared contract review: …` and the review in force (written by LWY-416), through "The shared contract" | read, not edited | AC-1 rule 2 | S16, S14 |
| PI "Who may start" | a design out of rounds, its escalation and its answer (LWY-420 e2), through step 3, "Out of rounds" | read, not edited | AC-1 rule 3, AC-2 rule 2, TC-1 | S19b to S19d, H7 |
| PI "Who may start", the halt | the shared contract's row for a name (LWY-416); where "The design review" finds the story (LWY-420) | read, not edited | TC-3 | H10, H11 |
| PI step 3's guard (LWY-418, then LWY-416) | the story's `# Interview closed`, its departures, the shared contract's review | no edit: "Who may start" says it still holds | TC-1 | S30; `departures.test.mjs` unedited |
| PI "The shared contract" (LWY-416), "When" | the stories this session plans, their `# Interview closed` or their first round asked, the Plan record | its first sentence changed and three added, by LWY-421.1; it still does not read `# Planning order` | TC-3 | the edited S3a; S14c, S40; S3b to S3d unedited |
| PI "The shared contract", the delegation in mode `contract`, and DR "Mode contract" | the refs of the plan's stories, some with an interview still open | no edit: DR takes the refs its prompt gives | TC-3 | `shared-contract-reviewer.test.mjs` unedited; S27 for DR |
| PI "The shared contract", "A change is made in the file first" and "The verdict decides" | a name an answer adds after the first review | no edit: it is a change, and the file is reviewed again | TC-3 | S40; `shared-contract.test.mjs`, its pins on those paragraphs unedited |
| PI "Find what each story builds on" | the shared contract file's `## Names` table, columns *Written by* and *Read by* (LWY-416) | read, not edited | AC-1 rule 1 | S10, S15b |
| PI step 0's count of coverage reports (`:67-81`) and its start table | a story's `# Plan coverage:` comments, step and status | no edit: the comment is on the Plan record and opens `# Planning order` | AC-3 rule 3, TC-3 | S11, S36; `plan-ends-at-planned.test.mjs` unedited |
| PI "The developer interview", its table (`:224-231`) | a story's question comments and `# Interview closed` | no edit | TC-3 | S36; `developer-interview.test.mjs`: its table pins green, none edited |
| PI "The first round", the `"meanwhile"` line (`developer-interview.test.mjs:249`) | what goes on while the question is open | no edit: it speaks of its own story; the session says which other stories go on | TC-3 | W13; that pin unedited |
| PI "Wait, then read", the new paragraph | each story's open escalations, the Plan record's and a `Held on`; "Who may start" | LWY-421.3 writes it | AC-2, TC-3 | W1 to W13 |
| PI "Wait, then read", exit 0's row and "A partly answered round is still open" | "the round" | no edit: the new paragraph says they are read story by story | AC-2, TC-3 | W12, W12b, W12c; W11 |
| Every site of PI that says "wait" by pointing to "Wait, then read": step 0's rows (`:55`, `:62`), step 1 (`:167`), the interview's table (`:228`), "The next round" (`:316`), step 5's floor questions (`:503`), "The QUESTIONs" (`:685`, `:712`), "Three RETURNs" (`:735`), and the sites LWY-418, LWY-420 and LWY-422 add ("The departures", "Out of rounds", a reopened line) | the wait rule | no edit: each waits "as "Wait, then read" says", so each gets the new paragraph with it, and each is per story | AC-2 | W1; `skills-wait.test.mjs` unedited |
| `developer-interview.test.mjs:252` | the end of the wait sentence | one pattern edited | TC-3 | the edited pin; W10 |
| `skills-wait.test.mjs`, its `inRound` entries | the start of the wait sentence | no edit: the start is unchanged | TC-3 | that file green, unedited |
| `plugin/PROCESS.md`, "Then wait for the answer" and "Escalations go out in rounds" | what a wait holds; what a round is | no edit: the first already holds only "the work that depends on the answer" and leaves to each skill where an answer takes it | TC-3 | `run-waits.test.mjs`, `parallel-waits.test.mjs` unedited |
| PI "Reviews due together run together" | `plugin/HARNESS.md`, "Delegating to a named agent", and its `governed-marker:` line | LWY-421.2 writes the sentence | TC-2 | T2, T3, T7 |
| `hand-over.test.mjs` | `plugin/HARNESS.md` against `docs/targets/claude.md` | the new sentence sits in the earlier section | TC-2 | `hand-over.test.mjs` unedited; T9 |
| RUN (`:1092-1105`) | a story's coverage report, QUESTION comments and blocking relations | no edit: it reads none of the order | TC-1, the story's Out of scope | S24, S27 |
| DR, every mode | the items it is given | no edit: no mode is given the comment | TC-1 | S27 |
| PROCESS, the `plan` row and "Records", read by every skill as the contract | what the plan step does | one sentence and one row | AC-1 | S29 |
| The person | the comment on the Plan record and the same lines in the session; which stories go on, wait or are halted | built by LWY-421.1 and LWY-421.3 | AC-1 rule 3 | S12, S13, S19e, W13, H8 |

### Blast radius

- `developer-interview.test.mjs` pins the interview's sentences, its six resume rows, and the anchors
  `## 3. Write the design doc`, `### The technical criteria`, `4. **Floor questions, per story` and
  `5. **The tasks**`: those are unaffected, because the new section comes after "### Close it" and before
  `## 3.`, and edits none of them. Its part "Close it" now runs to the new section's first `###` heading; it has
  no pin that refuses text there. One pattern of it is edited, at `:252`, for the wait sentence (design 5):
  `git diff` of the file shows that line and no other, and every other test of it is green.
- `shared-contract.test.mjs`: one entry of it is edited, S3a, for the first sentence of "When" (design 7): `git
  diff` of the file shows that entry and no other. Its other pins on "When" (S3b, S3c, S3d) are whole sentences
  that stay; they are met by a paragraph that holds them, whatever stands between them. It reads `## The shared
  contract` from its heading to `## 3.`: the new section stands before that heading. Its pin that the section
  holds no `### ` heading stays met.
- LWY-416's design doc says its section's sentences are pinned and its test file is its own. After LWY-421.1 the
  S3a sentence is this story's wording: the shared contract's row on the wait rule says so, so that no later
  reader takes "unedited" for that file past LWY-421.1.
- `skills-wait.test.mjs`: unaffected, because neither the section nor the new paragraph holds a "raise" in any
  wording it matches, and the texts' one sentence that ends a turn names `wait: stop` and an exit. Run, unedited.
- `moves-when-asked.test.mjs`: unaffected, no `--step` or `--status` in the new text. Run.
- `self-check.test.mjs` scans "Trace it yourself first" only: unaffected. The planning order is a list of
  stories and names, not the criterion-to-task mapping.
- `round-trip.test.mjs`, `round-trip-strength.test.mjs`: step 1 and the hand-over are not edited, and no row is
  added to step 0's start table; a held story is only named in the comment. Run.
- `plan-ends-at-main.test.mjs` pins the Plan record's states and step 5: step 5 is not edited. Run.
- `hand-over.test.mjs`: LWY-421.2 adds one sentence inside "Delegating to a named agent". Run.
- `harness-opencode.test.mjs` and `scripts/build-targets.test.mjs` compare the generated harness files with
  `docs/targets/*` and with a build: `scripts/targets.mjs` is not edited, so the other agents' files do not
  change; LWY-421.2 regenerates and runs both.
- `skill-descriptions.test.mjs`: no description changes.
- `parallel-waits.test.mjs` pins the waits of a round, not delegations. Its phrase "start one background wait
  per open escalation of the round, all together" stays in PI, and the new texts hold no wording its
  `WAIT_SERIAL` pattern refuses. Run, unedited.
- `run-waits.test.mjs` and RUN `:168` ("do no other work of this run while it waits"): `run` is not edited.
- The generated copy `targets/agents/skills/plan-implementation/SKILL.md` holds the old wait sentence (`:291`)
  and the old "When" paragraph: LWY-421.1 and LWY-421.3 each regenerate it.
- The sentence "doing no other work of this plan" stands in no other skill, test, script or doc of the repo but
  the two named (a search of `plugin/`, `scripts/`, `docs/targets/` and `targets/`). The sentence "has its
  `# Interview closed`." of "When" stands in PI, its generated copy and S3a, and nowhere else (the same search).
- The test files the six earlier stories add (named in their design docs): each task runs them with the lanes.
  LWY-420's section is read, and one clause of it is removed, with its pin T45b in `design-review.test.mjs`
  (LWY-421.3). `design-review.test.mjs` also pins LWY-420's two
  sentences in step 0, item 4: this story's sentence follows the second and edits neither. `departures.test.mjs`
  and `design-review.test.mjs` each pin a sentence of "Done when": this story's sentence follows LWY-418's and
  edits neither.
- A test that cuts a `### ` subsection of the new section must end the cut at the next line opening `## ` as
  well as `### `: "On resume" is followed by `## The shared contract`, not by a `### ` heading. LWY-421.1's
  `section` helper does so.
- The generated copy of PI and of PROCESS: each task regenerates. `plugin/HARNESS.md` is Claude Code's own
  harness and is not copied; the other agents' harness files are generated from `scripts/targets.mjs`, which is
  not edited.
- A plan in flight when a repo takes the release, and a story returned at its plan gate: "Resume", above (owner:
  LWY-421.1).
- A project planned before the release, into which one story is now planned alone: its Plan record has no
  `# Planning order` comment, so the story is planned as before (owner: LWY-421.1, pin S25e).
- A repo on another agent: reviews run one after another, by PI's fallback (owner: LWY-421.2, pins T2, T3, T8).
  On an agent that cannot wait (`wait: stop`), the stories no question holds are worked on before the turn ends
  (owner: LWY-421.3, pin W8).
- The scratch plan branch the live proof pushes to a real remote: deleted, and named in the proof (owner:
  LWY-421.2).
- No migration, no cap or rate limit in the touched text.

### Completeness

- No screen, so no phone frame.
- No migration.
- `run` keeps the plan branch current, merging the integration branch into it before the run starts, and reads
  "blocked by" as merged into the plan branch, not as a person's step.
