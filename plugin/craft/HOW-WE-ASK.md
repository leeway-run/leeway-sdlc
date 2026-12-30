# How we ask

Write every question for someone who has seen neither the code, the reviews nor the earlier rounds. They decide from
the question alone, often between other work. Put what they would notice, or what it would cost them, before any
technical detail.

## The form

| Part | Field |
|---|---|
| one plain question, no term of the process | `"question"` |
| what is there today and what they would notice, then why it is asked; a few lines | `"context"` |
| `The catch: ` and what the suggested answer costs | `"tradeoff"` |
| the suggested answer's reason, one or two sentences | `"advice"` |
| what happens if it is picked, then `The catch: ` and its cost | each option's `"argument"` |
| the technical detail, and the first wording where it was changed | the linked comment |

With no suggestion, invent none: `"tradeoff"` says what the choice costs either way, and `"advice"` says there is none and why.
`"meanwhile"` says what goes on while the question is open. `PROCESS.md`, "Questions to the human are escalations",
has the types, the limits and the steps before a question is raised.

## Writing it

- Use short sentences, one idea each. Say "you" to the person who answers.
- Name a thing by what it does for them. A file or function name belongs in the linked comment.
- Name each option by what the person gets, so the labels alone tell them apart.
- The question says what is being decided, so the person knows what they would be agreeing to.
- Every option answers the question, and the question does not lean towards the suggested one: a "how" does not become
  a "should we" about that option.
- A label a skill names is used word for word, since the skill reads the answer back by it. Explain it in the argument.
- The words a skill says a question begins with stay as they are, since it finds the question by them.
- When the choice clearly changes what people experience when using the product, each option says what they would see,
  do or wait for. That is what the person can compare. Quote the exact words a screen or a script would show.
- Leave out these words, or explain each one where you use it: seam review, coverage, gate, held, halted, round, frozen test, `AC-n`, `TC-n`, `cN`, `eN`, rung.
  They are how agents talk about their own work, and tell the person nothing.
- A ref may follow a sentence, never carry it: the sentence reads the same with the ref left out, and such a ref needs no explaining.

Read your draft once as the person. Could you answer it having read nothing else?

Put the text of a reworded question beside its first wording before the reader gets it: the same decision, the same
choices, nothing lost that the person needs to choose. The reader never sees the first wording, so its `CLEAR` does not
settle this.

## Example: LWY-421.3 e1

Asked before planning changed how it treats a waiting story: "today" below means the day it was asked.

**Before** (shortened):

- Question: May planning correct a technical criterion of a story that is waiting on your answer, when the review of the
  shared names returns it?
- Context: LWY-421 says nothing is written for a story while a question on it is open. (...)
- Options: `Correct the TC-n` (suggested); `Write nothing until answered`.

**After:**

- Question: While a story waits for your answer, may planning still fix one wrong line in it so other stories can go on?
- Context: Today one open question can stop every story in the plan.
  Why: the stories use some of the same names, and a check compares them all. It can find a wrong technical line in the
  waiting story, and while that line stays wrong no story can go on. The rule today is to write nothing for a story with
  an open question.
- Trade-off: The catch: planning changes a story you have not answered on yet, and your answer may change it again.
- Advice: Allow the fix: a question should stop only the work it touches. Planning already does this for a story it had
  to pause partway through planning.
- `Fix the one wrong line` (suggested): Planning fixes that line, and you see the other stories move on while you
  decide. The catch: you may have to see that line changed a second time.
- `Change nothing until I answer`: The waiting story stays untouched. The catch: you may see the whole plan stand still
  until you answer.
- Meanwhile: Planning went ahead with the fix. If you pick it, nothing more is needed. The other choice is saved as
  later work.

## Example: LWY-459 e1

From a rehearsal story, run to try the process out.

**Before** (shortened):

- Question: What should the two scripts print around the date?
- Context: The design of LWY-459 has scratch/open-day.mjs print "Day opened: 2026-12-26" (...) No acceptance criterion
  words them: AC-1 asks only for (...) The design review asks it because only a criterion or an answered escalation counts
  as a decision (...)
- Options: `Keep "Day opened:" and "Day closed:"` (suggested); `Print the date alone`; `Use other wording you give`.

**After:**

- Question: What should your start-of-day and end-of-day scripts print along with the date?
- Context: Each script prints one line. The plan has them print `Day opened: 2026-12-26` and `Day closed: 2026-12-26`.
  You asked only for one line with the date. These words are what you would read, so please confirm or change them.
- Trade-off: The catch: each line is longer than the date alone.
- Advice: Keep these words. They are short and say which end of the day a line is for.
- `Keep "Day opened:" and "Day closed:"` (suggested): You see the two lines above and can tell them apart in a log. The
  catch: each line is longer.
- `Print only the date`: You see `2026-12-26` from both. The catch: a log no longer shows which script wrote a line.
- `Use words I give you`: Write them in your note. Both scripts print them with the date. The catch: you have to think
  of the words.
- Meanwhile: The tasks for this story are written once you answer. Planning of the other stories goes on.
