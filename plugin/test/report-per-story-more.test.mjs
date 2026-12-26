// LWY-265.1 pins beyond the frozen plugin/test/report-per-story.test.mjs, on plan-implementation/SKILL.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = readFileSync(join(plugin, 'skills/plan-implementation/SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
const norm = (s) => s.replace(/\s+/g, ' ').trim();

// The text from `lead` up to `until`, on one line; a missing marker fails the pin.
function span(lead, until) {
  const at = skill.indexOf(lead);
  assert.ok(at >= 0, `no "${lead}"`);
  const end = skill.indexOf(until, at + lead.length);
  assert.ok(end >= 0, `no "${until}" after "${lead}"`);
  return norm(skill.slice(at, end));
}
const post = () => span('### Post the full report, then stop at the gate', '### The QUESTIONs');
const questions = () => span('### The QUESTIONs', '**Three RETURNs mean');
const count = () => span('Count its coverage reports', 'step 8, "Three RETURNs".');
const threeReturns = () => span('**Three RETURNs mean', '**What is lost.**');
const doneWhen = () => norm(skill.slice(skill.indexOf('## Done when')));

const pin = (name, part, sentence) => test(name, () => {
  assert.ok(part().includes(sentence), `not said: ${sentence}`);
});

// Which story a row or line names.
pin('a row names a story by its Story column', post, 'A row names a story by its `Story` column or,');
pin('a row of a table with no Story column names one by its item', post, 'in a table with none, by the item it is about.');
pin('a line names a story by the ref that opens it', post, 'A line or paragraph names one by the ref that opens it,');
pin('a QUESTION names its finding\'s story', post, 'and a QUESTION by its finding\'s story.');
pin('a task\'s ref counts as its story\'s', post, 'A task\'s ref counts as its story\'s.');
pin('a ref elsewhere in the text does not count', post, 'A ref elsewhere in the text does not count.');
pin('a held story counts as no story', post, 'A held story gets no comment and counts as none.');
pin('what names no story of the plan is on every comment, the title line apart', post,
  'Apart from the title line, whatever names no story of the plan is shared and goes on every story\'s comment.');

// A QUESTION two stories share.
pin('a shared QUESTION is posted and raised on the story of its lowest number', questions,
  'One that stands for numbers of more than one story is posted and raised on the story of its lowest number,');
pin('its opening names that story\'s own report', questions, '`c<report>` there being that story\'s own report,');
pin('its comment names the other stories and their numbers', questions, 'and its comment names the other stories and their numbers.');
pin('it is not posted or raised on the other stories', questions, 'It is not posted or raised on those.');
pin('each other story gets a Held on comment', questions,
  'Each of them gets instead a comment, as `<alias>/planner`, opening `# Held on <ref> eN for c<report>`, its own report, and naming its numbers.');
pin('the escalation counts as the other story\'s own, answer included', questions,
  'For that story `<ref> eN` counts as one of its report\'s QUESTIONs, though it sits on another issue, and its answer is that story\'s too:');
pin('it is open until answered, then not applied until the other story\'s own reply', questions,
  'open until it is answered, then answered and not applied until that story\'s own `# QUESTIONs applied` reply says what the answer settled.');
pin('the other story is not moved before its reply', questions, 'Until that reply the story is not moved.');
pin('a QUESTION a Held on comment names is not raised as a held one', questions, 'A QUESTION a `# Held on` comment names is not held.');
pin('a missing Held on comment is found before a held QUESTION is raised', questions,
  'Before a held one is raised, the QUESTION comments on the plan\'s other stories are read: where one stands for it, its story gets the missing `# Held on` comment instead.');
pin('"Done when" allows the Held on comment in place of a QUESTION comment', doneWhen,
  'A story whose QUESTION is asked on another story has its `# Held on` comment in place of that QUESTION\'s own.');

// The counts.
pin('a window to plan afresh holds no report of any verdict', count,
  'The next case is a window with no report of any verdict. None in the window: plan it afresh;');
pin('Three RETURNs counts only what step 0 counts', threeReturns, 'Here and below, only the reports step 0 counts are meant.');
