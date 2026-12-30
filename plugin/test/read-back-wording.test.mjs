// LWY-473.2: a question is reworded for the person, so what a skill reads back from it has to stay, and a template of a
// fields file must not say it was read before anyone has read it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(plugin, path), 'utf8').replace(/\r\n/g, '\n');
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const says = (text, sentence, where) => assert.ok(norm(text).includes(sentence), `${where} does not say: ${sentence}`);

// The field list of "Questions to the human", which ends where the pinned subsection starts.
const fieldList = () => {
  const text = read('PROCESS.md');
  const start = text.indexOf('\n## Questions to the human are escalations\n');
  const end = text.indexOf('\n### Written for the person, then read by a fresh reader\n');
  assert.ok(start >= 0 && end > start, 'PROCESS.md has lost a heading');
  return text.slice(start, end);
};

test('HOW-WE-ASK keeps a label a skill names, and the words it says a question begins with', () => {
  const craft = read('craft/HOW-WE-ASK.md');
  says(craft, '- A label a skill names is used word for word, since the skill reads the answer back by it. Explain it in the argument.', 'HOW-WE-ASK');
  says(craft, '- The words a skill says a question begins with stay as they are, since it finds the question by them.', 'HOW-WE-ASK');
});

test('PROCESS says the same, and which label an answer is compared with', () => {
  const list = fieldList();
  says(list, 'A label a skill names is used word for word, because the skill reads the answer back by it, and the argument explains it.', 'PROCESS');
  says(list, 'So are the words a skill says a question begins with, since it finds the question by them.', 'PROCESS');
  says(list, 'Any other label may be reworded as the question is made readable: an answer is then compared with the label as it was raised, never with the one in a block or a report.', 'PROCESS');
});

test("run's follow-up names the pick by the label that was raised", () => {
  says(
    read('skills/run/SKILL.md'),
    "The pick's label in the description is written as it was raised, not as the block has it: an answer is compared with the raised one.",
    'run, "Stop, or decide and continue"',
  );
});

test('the first example says it was asked before the rule changed', () => {
  says(read('craft/HOW-WE-ASK.md'), 'Asked before planning changed how it treats a waiting story: "today" below means the day it was asked.', 'HOW-WE-ASK');
});

test('the question line says what would change or be chosen and does not lean towards the pick', () => {
  const craft = read('craft/HOW-WE-ASK.md');
  says(craft, '- The question says what would change or be chosen, so the person knows what they would be agreeing to.', 'HOW-WE-ASK');
  says(craft, '- Every option answers the question, and the question does not lean towards the suggested one: a "how" does not become a "should we" about that option.', 'HOW-WE-ASK');
});

test('the asker compares a reworded question with its first wording, whatever the reader answers', () => {
  const craft = read('craft/HOW-WE-ASK.md');
  says(craft, 'Put the text of a reworded question beside its first wording before the reader gets it: the same decision, the same choices, nothing lost that the person needs to choose.', 'HOW-WE-ASK');
  says(craft, 'The reader never sees the first wording, so its `CLEAR` does not settle this.', 'HOW-WE-ASK');
  const list = fieldList();
  says(list, '**The asker compares a reworded question with its first wording**, the text itself and before the reader gets it: the same decision, the same choices, nothing lost that the person needs to choose.', 'PROCESS');
  says(list, 'The reader never sees the first wording, so its `CLEAR` does not settle this.', 'PROCESS');
});

test('a fields file with a blank to fill in has one for "reader" too', () => {
  const templates = readdirSync(plugin, { recursive: true })
    .filter((path) => path.endsWith('.md') && !path.includes('node_modules'))
    .flatMap((path) => read(path).split('\n').map((line) => [path, line.trim()]))
    .filter(([, line]) => line.startsWith('{"type":') && /"<[^"]+>/.test(line.replace(/"reader":.*/, '')));
  assert.ok(templates.length >= 4, `only ${templates.length} templates found`);
  for (const [path, line] of templates) {
    assert.match(line, /"reader":"<clear, unclear: <what> or not read: <why>>"/, `${path} marks a template as read`);
  }
});

test('the stalled-round question is in plain words and each option has its catch', () => {
  const line = read('skills/run/SKILL.md').split('\n').find((l) => l.includes('"label":"Re-run the implementer"'));
  const fields = JSON.parse(line.trim());
  assert.equal(fields.question, 'The last attempt changed nothing on <branch>: how should the work go on?');
  for (const { label, argument } of fields.options) assert.match(argument, /\. The catch: /, `${label} has no catch`);
});
