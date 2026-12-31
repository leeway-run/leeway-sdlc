import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-507: a departure a person's earlier answer already decided is written, not asked again; one in doubt is still
// asked, and the reviewer checks the write against the answer itself.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const read = (...parts) => readFileSync(join(plugin, ...parts), 'utf8').replace(/\r\n/g, '\n');
const skill = read('skills', 'plan-implementation', 'SKILL.md');
const reviewer = read('agents', 'sdlc-divergence-reviewer.md');

function between(text, from, to, where) {
  const start = text.indexOf(from);
  assert.ok(start >= 0, `${where}: missing ${from}`);
  const end = text.indexOf(to, start + from.length);
  assert.ok(end > start, `${where}: missing ${to} after ${from}`);
  return norm(text.slice(start, end));
}
const decided = () => between(skill, '**A line a person already decided is written, not asked.**', '**Each other departure is a question', 'PI "The departures"');
const check = () => between(reviewer, '- **Departures a person already decided.**', '\n- **', 'DR step 6');
const says = (text, phrase) => assert.ok(text.includes(phrase), `does not say: ${phrase}`);

test('a person is never asked to confirm the sentence that follows from their own answer', () => {
  says(decided(), 'Never ask a person to confirm the sentence that follows from their own answer.');
});

test('a line is decided only when all four conditions hold', () => {
  says(decided(), 'is **decided** when all four hold: - An answered escalation asked the point the clause states.');
  says(decided(), '- A person answered it:');
  says(decided(), '- The option picked and its note settle the point one way, and nothing a person said later says otherwise.');
  says(decided(), '- The proposed wording says what that option and its note say, and nothing more. The option is its label and its argument;');
});

test("an agent's own answer never decides a line", () => {
  says(decided(), "An agent's own answer never decides a line.");
});

test('a line in doubt is asked', () => {
  says(decided(), 'Where one of the four is in doubt, the line is not decided, and it is asked as below.');
});

test('no other rule sends a decided line out as a question or waits on it', () => {
  says(decided(), 'no rule on a line in force with no question reaches it, it goes out in no round, and nothing waits on a person for it.');
});

test('the write shows the answer and both clauses, as the agent', () => {
  says(decided(), "as `<alias>/agent`, opening `# Departure decided`, holding the answer's `<ref> eN`, the option picked and its note, both quoted, the `AC-n`, and the old clause and the new, both quoted.");
  says(decided(), 'The line is settled once that comment stands.');
});

test('a person who objects is asked', () => {
  says(decided(), '**A person who objects to a decided line is asked.**');
});

test('the reviewer judges a decided departure from the escalation, not from the comment', () => {
  says(check(), 'Judge it from the escalation itself, never from what the comment says of it.');
});

test('the reviewer returns a decided departure its answer does not back', () => {
  says(check(), 'It is a BLOCKER when it names no escalation, or one with no answer or none a person gave ("When an answer is a person\'s").');
  says(check(), 'It is a BLOCKER when that escalation did not ask the point the clause states, or when its answer can be read two ways on it, or a later answer of a person says otherwise.');
  says(check(), 'It is a BLOCKER when the new wording says anything the option picked (its label and its argument) and its note do not say:');
  says(check(), 'One in force whose new wording is not in the body is a BLOCKER.');
});

test('a person who has since answered on the new wording ends the check', () => {
  says(check(), 'later than it and answered by a person, ends it too:');
});
