# The gap checklist

The questions a story must answer before anyone plans it. `shape-feature` walks them with the PO;
`plan-implementation` step 0 checks a story against them. Both also read *The product check* below, which names the gaps
a story can have. One source, two readers: edit it here.

**Not every row applies to every story.** First decide which rows apply, from what the story is —
a list, a form, a single setting, an API change, a background job — using *Applies when*. Only
those rows are asked, and only those are checked. **A row that does not apply is skipped**: nobody
asks it, and the body says nothing about it, not even `n/a`. When you cannot tell whether a row
applies, that is the one question to ask: *"can this list get long enough to page?"*

Of the rows that apply, one the story already answers needs nothing; one it leaves open is a gap.
An answer that leaves something new unclear is a new gap, asked the same way. When no gap is left, `shape-feature`
writes the body without asking again.

The rows are questions, not headings. An answer lands as a rule under the acceptance criterion it
belongs to — the empty state under the criterion for the list it empties.

| Area | Applies when | The question the story must answer |
|---|---|---|
| Data scope | it shows or acts on records | Which records — and is there an "all", and who may see it? |
| Roles and permissions | not everyone may see it or do it | Who can see it, who can act on it, and what does everyone else see? |
| Other roles | more than one role can open it | For each role that can open it, what do they see and what can they do? |
| Placement | it adds something a user sees or calls | Where does it live in the UI or API, and what does it sit next to? |
| Availability | the surrounding feature is on only for some — a toggle, a setting, a licence, a location | Where is it offered, and where is it not? Does it follow the same switch as the feature it extends? |
| Checks and limits | the user sends, uploads or enters data | Which checks and limits will they hit — size, format, a scan, a quota, a duplicate — and what do they see when they do? |
| Default on load | a view or control has a starting state | What is shown or selected before the user does anything? |
| Before and after | its main state has a start or an end: something is set up, published or started, or it expires, closes or completes | What shows before the main state exists, and after it has ended? |
| Empty state | a view can have nothing to show | What does the user see when there is nothing? |
| Error state | it can fail where the user sees it | What does the user see when it fails? |
| Something it depends on is gone | it needs another record, setting or allowance that can be deleted, archived or at its limit | What happens when that thing was deleted, archived or is at its limit? |
| Loading state | the user waits for data | What does the user see while it is fetching? |
| Reset / clear | the user can change a selection, filter or setting | How does the user get back to the default? |
| Coming back | it takes more than one step, or can be done more than once | What does a person find who leaves half-way and returns, or does it a second time? |
| Pagination and sort | a list can grow | How many, in what order, and can the user change either? |
| Search and filter semantics | it has search or filters | Live or on submit? Several filters combined with AND or OR? |
| Fallback | part of it may not be built in this story | What the user gets if part of this is not built in this story |

## What must not happen

A story that touches **data scope, roles, permissions or isolation** names at least one thing that
must be refused, hidden or absent: who does *not* see the records, which action is *not* offered.
A story with only things that must appear is half a specification there, and the divergence
reviewer will find its tasks prove nothing about the other half. A story that touches none of these
does not need one.

A story that **moves, copies, deletes or replaces** the user's data names what must never be lost:
the original after a failed or rejected step, the file a cleanup removes, the record an overwrite
replaces. "Copy or move?" left `OPEN:` is not that rule; it is the question that decides it.

## Hidden scope

The capabilities the story assumes exist and do not: a screen, a setting, a kind of record, an
integration. Check the code for each. A capability nobody noticed was missing is how a three-task
story becomes a seven-task story halfway through.

A story that removes or replaces a capability names every entry point to it, in a criterion or under *Out of scope*: the callers, routes, controls that open it, commands and links the code has. One the body leaves out is hidden scope.

Hidden scope is a product question only when it needs a **scope decision**: build it in this story
(a criterion), give the user something else for now (a fallback), or leave it out (*Out of scope*,
with where it went instead). Whether an endpoint, a column or an event exists, and how to build it,
is the developer's question — it goes under *Open questions for dev*, and planning answers it.

**The test for *Open questions for dev*: would the user see the answer?** Then it is a product
question, asked now, however technical it sounds. "Should the queue remember which case a file came
from?" decides whether the user gets a link back to the case: product. "How do we detect the same
file?" changes nothing the user sees: the developer's.

## The product check

The seven kinds of gap a story can have.

| Gap | What it looks like |
|---|---|
| **missing** | no numbered acceptance criteria; a heading of the PO's part that is absent or empty. `n/a: <why>` is an answer |
| **hollow** | "TBD", "standard error handling", "as usual", the title restated as a criterion |
| **open** | any `OPEN:` line |
| **no negative** | a story the checklist's *What must not happen* applies to — data scope, roles, permissions or isolation; or data it moves, copies, deletes or replaces — without the rule it requires |
| **stale** | a criterion that contradicts the intent doc, or what the code does today. If the Status line has a date, `git log --since=<date>` on the intent doc shows what changed since shaping; a criterion that changes an intent-doc rule and says the intent doc is updated with the story's work is a decided change, not stale |
| **hidden scope** | a capability the story assumes and the code shows is not there, **when it needs a scope decision**: build it here, a fallback, or out of scope. One the criterion obviously needs and you just build is a task, not a gap. Also an entry point to a removed or replaced capability that the body does not name, in a criterion or under *Out of scope* |
| **too big** | the story should be two. Name the split you would suggest; the PO decides it |

A checklist row the story leaves open is **missing** only when it applies, by its *Applies when*. **Not gaps:**
*Open questions for dev*, which are your input for the interview and step 3, and a missing Status line.

**Four rows are newer than some stories.** *Other roles*, *Before and after*, *Something it depends on is gone*
and *Coming back* came with the release of 2026-12-26. `plan-implementation` counts one of them as **missing**
on a story whose Status line gives a shaping date on or after that day. The shaping date is the one after
`shaped by`, never the one after `planned by`. A story with no shaping date is held to the four rows too. A story
shaped before that day is not sent back for them. `shape-feature` asks them whenever it shapes a story, a story
it shapes again included, and the Status line then carries the new date.
