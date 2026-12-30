// LWY-473.4: what follows a recorded answer, and the gaps around it. The rest of the two PROCESS subsections is in
// answer-in-session.test.mjs and overview-in-session.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(plugin, path), 'utf8').replace(/\r\n/g, '\n');
// One line, straight apostrophes: a sentence wrapped across lines still matches.
const norm = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim();
// Paragraphs and list items, each on one line.
const blocks = (text) => text.split(/\n\s*\n|\n(?=[ \t]*(?:- |\d+\. ))/).map(norm).filter(Boolean);
// The sentence stands whole: it starts a paragraph or list item, or follows the end of another sentence.
const holds = (text, sentence, where) => {
  const found = blocks(text).some((b) => {
    for (let at = b.indexOf(sentence); at >= 0; at = b.indexOf(sentence, at + 1)) {
      if (at === 0 || /(^(-|\d+\.)|[.?!:](\*\*)?["`)]?) $/.test(b.slice(0, at))) return true;
    }
    return false;
  });
  assert.ok(found, `${where} has no sentence: ${sentence}`);
};
// From a heading to the next one of level 3 or higher.
const part = (path, heading) => {
  const text = read(path);
  const start = text.indexOf(`\n${heading}\n`);
  assert.notEqual(start, -1, `heading not found: ${heading}`);
  const rest = text.slice(start + heading.length + 2);
  const end = rest.search(/^#{2,3} /m);
  return end < 0 ? rest : rest.slice(0, end);
};

const answer = () => part('PROCESS.md', '### An answer given in the session');
const says = (sentence) => holds(answer(), sentence, '"An answer given in the session"');

test('once an answer is recorded, only a session that raised or waited on the question carries on', () => {
  says('**Once it is recorded, only a session that raised the question or waited on it carries on.**');
});

test('any other session records the answer only, and says where it is taken from there', () => {
  says('Any other session does nothing more about it: it says which skill, run on which ref, takes it from there.');
});

test('the one that carries on does what a wait\'s exit 0 leads to, without waiting for one', () => {
  says('One that carries on does what the skill that raised the question does when a wait for it exits 0, without ' +
    'waiting for a wait to report it.');
});

test('it does so with a wait running, ended or never started, and a later exit is already handled', () => {
  says('That holds whether a wait for the question is still running, has ended or never started, and whatever a ' +
    'running one exits with later needs nothing more.');
});

test('a question still open with no wait is treated as a re-invoke would', () => {
  says('Another question of the round that is still open, with no wait running for it, is treated as a re-invoke of ' +
    'that skill would treat it.');
});

test('a question raised without a wait is still read where its skill says', () => {
  says('A question raised without a wait, a debt proposal for one, is not acted on now: it is read where the skill says.');
});

test('a rule to write nothing does not hold the record back', () => {
  says('It is recorded also where a rule says to write nothing while the question is open, or before its answer.');
});

test('shape-feature and sdlc-install leave room for the record where they say to write nothing', () => {
  holds(read('skills/shape-feature/SKILL.md'), '**Wait, then carry on.**', 'shape-feature');
  assert.ok(norm(read('skills/shape-feature/SKILL.md'))
    .includes('and write nothing while one is open but a reply recorded as its answer.'));
  assert.ok(norm(read('skills/sdlc-install/SKILL.md'))
    .includes('and writes nothing but a reply recorded as its answer: it names'));
});

test('the reviewer does not judge a person\'s an answer shown without its `by.actor`', () => {
  holds(part('agents/sdlc-divergence-reviewer.md', "## When an answer is a person's"),
    "An answer shown without its `by.actor` field is not judged a person's: say so in your report.", 'the rule');
});

test('the reviewer\'s reading list says it reads who gave a departure\'s answer', () => {
  holds(read('agents/sdlc-divergence-reviewer.md'),
    'Of each of those answers you also read who gave it ("When an answer is a person\'s").', 'the reading list');
});

test('both paste lists of plan-implementation ask for the answer with its `by.actor` and note', () => {
  const skill = read('skills/plan-implementation/SKILL.md');
  holds(skill, 'Paste each of those answers as read, with its `by.actor` and its note, never a name alone.',
    'the design review\'s list');
  holds(skill, 'Each such answer is pasted as read, with its `by.actor` and its note, never a name alone.',
    'the coverage review\'s list');
});

test('a settled question\'s paragraph says what to tell the person before how a reply is recorded', () => {
  const block = blocks(read('skills/plan-implementation/SKILL.md')).find((b) => b.includes('you do not answer one yourself.'));
  assert.ok(block.includes('and keep waiting. A reply the person gives to it in the session'));
  assert.ok(block.endsWith('and that any other stays open.'));
});

test('sdlc-tune\'s context holds the before and after', () => {
  assert.ok(norm(read('skills/sdlc-tune/SKILL.md')).includes('and in the context the before and after, as many as fit.'));
});

test('a row with no catch written says so, and none is made up', () => {
  holds(part('PROCESS.md', '### The overview in the session'),
    'Where no catch is written for it, the row says that too: never make one up.', '"The overview in the session"');
});
