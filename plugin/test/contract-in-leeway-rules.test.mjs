// The shared contract in the project's plan: the rules contract-in-leeway.test.mjs does not hold. Each is pinned by its
// words, in the file that gives the rule.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (...path) => readFileSync(join(plugin, ...path), 'utf8').replace(/\s+/g, ' ');
const SKILL = load('skills', 'plan-implementation', 'SKILL.md');
const REVIEWER = load('agents', 'sdlc-divergence-reviewer.md');
const PROCESS = load('PROCESS.md');

const rules = {
  "a person's line, while the question is open": [
    [SKILL, 'That question is a shared question ("The developer interview") that names the stories that use the name, and holds them as one does.'],
  ],
  "a person's line, the answers": [
    [SKILL, 'Where the person takes the wording shown or gives another, it is written, by the one way of "A write of a plan".'],
    [SKILL, 'Where the person keeps the line, it stays as it stands, and what the finding names is brought in line with it: the planner\'s own lines of the contract, and the stories\' `TC-n`, designs and tasks as "A change is made in the contract first" says.'],
    [SKILL, 'Either way `### Changes` gets a line that cites the answer as `<ref> eN`, and the contract is reviewed again.'],
    [SKILL, 'Once a person answered, the same finding brings no second question.'],
  ],
  "a person's line, an answer that is not a person's": [
    [SKILL, 'Only a person\'s answer settles such a line, as for a departure ("The departures"): any other decides nothing, and the question is put again.'],
  ],
  'a kept line: an acceptance criterion that differs': [
    [SKILL, 'An `AC-n` that differs from it goes out as a departure on that story ("The departures").'],
  ],
  'a kept line is excused the product point alone': [
    [SKILL, "The answer excuses a finding of check 6 of the contract's review, the product point, and no other: a finding of checks 1 to 5 on a kept line stays a BLOCKER."],
    [REVIEWER, 'A finding of checks 1 to 5 stays a BLOCKER, whatever was answered.'],
  ],
  'a kept line that nothing else can mend': [
    [SKILL, 'Where only a change to that line would mend it (two writers, a wrong ref, a reader the row does not hold, an `AC-n` whose wording the person keeps), the contract, or at the plan gate the story, stays returned.'],
    [SKILL, 'The session names the line, the rule it breaks and the stories that wait, and they wait until a person changes the line.'],
  ],
  'no review of what nobody changed': [
    [SKILL, "No review runs again for it while the section and the stories' bodies are unchanged."],
  ],
  "a person's answer is read by the contract's review": [
    [REVIEWER, 'Where a line under `### Changes` cites an answer as `<ref> eN`, and that escalation asked the point of your finding and a person answered it ("When an answer is a person\'s"), a finding of check 6 that would change the line that answer kept or worded is a NOTE, never a BLOCKER.'],
    [REVIEWER, 'You may read that one escalation, and nothing else of that issue.'],
    [SKILL, 'Paste too each escalation `### Changes` cites: its question, options and answer, with its `by.actor` and its note.'],
  ],
  'a later change that would reword such a line': [
    [SKILL, 'A change that would reword or drop such a line is asked the same way.'],
  ],
  'who wrote a line, over all the versions': [
    [SKILL, "A line there is the planner's own where the first version that holds it was saved as a planner (`plan list <address>`, read to its last page with `--before <next>`, then `plan get <address> --number <n>`) and no person's answer worded or kept it, and a person's otherwise."],
    [SKILL, 'Whose a line of the contract\'s section is, "The shared contract" says.'],
  ],
  'a Plan record project reads the versions of its section': [
    [PROCESS, "The one exception is a section `## Shared contract` that the project's plan already has: it is read with `plan get` and `plan list`, and planning edits that section alone."],
  ],
  "at the plan gate the section's fingerprint counts": [
    [REVIEWER, 'For a contract in a plan it is the section\'s that counts, printed by the command "The `design:` and `contract:` lines" gives.'],
  ],
  'the first write, and every write': [
    [SKILL, 'The section is first written with step 5.2, run now, after step 5.1 where there is no project yet.'],
    [SKILL, 'Every write of the section goes the one way of "A write of a plan".'],
  ],
  "the section's fingerprint": [
    [SKILL, 'For a contract in a plan it is the first 12 hex characters of the SHA-256 of the section, line ends as `\\n` and white space at its end left out.'],
  ],
  "step 5.2 and a person's edit": [
    [SKILL, 'also when it is added to a body that has `## Plan branch` already.'],
    [SKILL, "A person's edit in it is kept, and is reviewed, since the fingerprint no longer matches."],
  ],
  "the reviewer's report and read log": [
    [REVIEWER, 'Where the path of a contract goes in the report, this one goes as `the plan of <address>`, but for the `**Contract:**` line.'],
    [REVIEWER, "For a contract in a plan, the read log's `Item` is `the plan of <address>`, and the fingerprint and the report's line are the ones \"The `design:` and `contract:` lines\" gives for a plan."],
  ],
  'a pasted section is hashed': [
    [REVIEWER, 'Where the section was pasted into your prompt, hash the pasted section the same way: from its heading, line ends as `\\n` and white space at its end left out.'],
  ],
  "the plan gate pastes the project's plan": [
    [SKILL, "For a project served by its plan, paste too the project's plan, whole and word for word: a contract's section in it is pasted once, there."],
  ],
};

for (const [name, pins] of Object.entries(rules)) {
  test(name, () => {
    for (const [text, words] of pins) assert.ok(text.includes(words), `does not say: ${words}`);
  });
}
