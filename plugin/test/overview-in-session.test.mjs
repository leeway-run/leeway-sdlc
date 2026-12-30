// LWY-473.4: an overview of the open questions in the session, and every skill that raises citing PROCESS instead of
// describing a field (docs/archive/lwy-473-escalations-are-written-for-a-person-who.md, "5. The overview, and answers
// in the session"). The answers are in answer-in-session.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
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
// The lines from a heading to the next heading of the same or a higher level. A line inside a ``` fence is never a
// heading.
const section = (text, heading) => {
  const level = heading.indexOf(' ');
  const lines = text.split('\n');
  const start = lines.indexOf(heading);
  assert.notEqual(start, -1, `heading not found: ${heading}`);
  let fenced = false;
  let end = start + 1;
  for (; end < lines.length; end++) {
    if (/^\s*```/.test(lines[end])) fenced = !fenced;
    else if (!fenced && /^#+ /.test(lines[end]) && lines[end].indexOf(' ') <= level) break;
  }
  return lines.slice(start, end).join('\n');
};
const markdown = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === 'node_modules' ? [] : markdown(join(dir, e.name))) : e.name.endsWith('.md') ? [join(dir, e.name)] : [],
  );
const docs = () => markdown(plugin).map((path) => [relative(plugin, path), read(relative(plugin, path))]);

const WRITTEN = 'Written for the person, then read by a fresh reader';
const OVERVIEW = 'The overview in the session';
const ANSWER = 'An answer given in the session';

const escalations = () => section(read('PROCESS.md'), '## Questions to the human are escalations');
const overview = () => section(escalations(), `### ${OVERVIEW}`);
const says = (sentence) => holds(overview(), sentence, `"${OVERVIEW}"`);

// The overview. Each sentence is pinned whole, since each is the only place its rule stands. The subsection is not
// pinned whole, so that a later task may add a line.

const WHEN = 'After a round of questions is raised, and whenever the session stops, waits or finishes with a question ' +
  'open, show one table of the open questions, without being asked.';
const UNCHANGED = 'Show it at every such moment, also when nothing changed since the last one.';
const COLUMNS = 'The table has four columns: the ref and `eN`, the question, the suggested answer and the catch.';
const NO_PICK = 'Where a question has no suggested answer, its row says so.';
const ORDER = 'First come the questions that hold up work, marked so, then the ones that matter most, marked so too.';
const WHERE = 'Under the table, say that the person can answer in Leeway or right there in the session.';
const NONE = 'With no question open, show no table.';
const FROM = 'Read the questions from Leeway each time, with `<cli> --server <server> escalation list <KEY> --projectId ' +
  '<project.id> --json`, so that one from an earlier run is in it, and keep those of the issue, story or project the ' +
  'session works on.';
const SHARED = "Those of a story include its tasks' questions, every shared question that names it, though that one is " +
  'filed on the plan or the Plan record, and every question a `Held on` of it names.';
const FIND = "The list does not say which stories a shared question names: a plan's question has them in `covers` " +
  '(`project get`), and one on a Plan record has them in its comment.';

// The answer rules answer-in-session.test.mjs pins that a skill could copy.
const ANSWER_RULES = [
  "A person's reply in the session that clearly picks an option of an open question is their answer to it.",
  '**Not clear which option:** ask in the session what they meant, and record nothing until a reply picks one.',
  '**A secret in the reply** is never quoted: quote the words around it and put `[left out]` where it stood.',
  'A standing instruction, such as "do what you think best", is never recorded as a pick.',
];

test('PROCESS has the two subsections after the steps before a raise, inside the escalations section', { skip: 'red-test-TC-1: the two subsections are not written' }, () => {
  const lines = escalations().split('\n');
  const at = [WRITTEN, OVERVIEW, ANSWER].map((title) => lines.indexOf(`### ${title}`));
  assert.ok(at.every((i) => i >= 0), `headings missing: ${at}`);
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
});

test('the overview is shown after a round, and at every stop, wait and finish with a question open', { skip: 'red-test-AC-5: no overview yet' }, () => {
  says(WHEN);
});

test('it is shown again when nothing changed', { skip: 'red-test-AC-5: no overview yet' }, () => {
  says(UNCHANGED);
});

test('it has four columns, and says where a question has no suggested answer', { skip: 'red-test-AC-5: no overview yet' }, () => {
  says(COLUMNS);
  says(NO_PICK);
});

test('what holds up work comes first, then what matters most', { skip: 'red-test-AC-5: no overview yet' }, () => {
  says(ORDER);
});

test('it says the person can answer in Leeway or right there', { skip: 'red-test-AC-6: no overview yet' }, () => {
  says(WHERE);
});

test('with no question open, no table is shown', { skip: 'red-test-AC-5: no overview yet' }, () => {
  says(NONE);
});

test('it is read from Leeway, so a question of an earlier run is in it', { skip: 'red-test-AC-5: no overview yet' }, () => {
  says(FROM);
});

test("a story's overview holds its tasks' questions and every shared question that names it", { skip: 'red-test-AC-5: a shared question can drop out' }, () => {
  says(SHARED);
  says(FIND);
});

// The skills that raise (skills-wait.test.mjs holds this list against the folder).

const SKILLS = ['run', 'plan-implementation', 'shape-feature', 'sync-repo', 'sdlc-install', 'sdlc-tune'];
const skill = (name) => read(`skills/${name}/SKILL.md`);
const cite = (title) => `\`PROCESS.md\`, "${title}"`;
// A citation where the skill does the thing: in a paragraph or list item that speaks of it.
const cites = (name, title, about) => {
  assert.ok(
    blocks(skill(name)).some((b) => b.includes(cite(title)) && about.test(b)),
    `${name} does not cite "${title}" in a paragraph that matches ${about}`,
  );
};
const RAISE = /\brais(e|es|ed|ing)\b/i;
const HALT = /\b(wait|waits|waiting|stop|stops)\b/i;

for (const name of SKILLS) {
  test(`${name} cites the steps before a raise, the overview and answers in the session`, { skip: 'red-test-TC-1: the skill does not cite all three' }, () => {
    cites(name, WRITTEN, RAISE);
    cites(name, OVERVIEW, HALT);
    cites(name, ANSWER, HALT);
    for (const sentence of [WHEN, UNCHANGED, COLUMNS, ORDER, NONE, ...ANSWER_RULES]) {
      assert.ok(!norm(skill(name)).includes(sentence), `${name} restates a rule of PROCESS: ${sentence}`);
    }
  });
}

// What a field holds, said in general: today's words, then patterns for the same said another way.
const GENERAL = [
  /specific thing/i,
  /what each way costs/i,
  /your pick and why, or no pick and why/i,
  /QUESTION itself and the findings/i,
  /the QUESTION and the findings it rests on/i,
  /decides? it from the escalation alone/i,
  /never (only )?(a ref|a reference|"see cN"|its `cN`|the comment's `cN`)/i,
  /\bAdvice says (there is no pick and why|why)\b/,
  /`"advice"` (saying|your pick)/,
  /`"tradeoff"` (what|where)/,
  /what exists today in that area and what is unclear/i,
  /argument(,)? (at most 1,000 and )?saying what is written if it is picked/i,
  /argument \(what is set up if it is picked/i,
  /`"meanwhile"` saying what stays blocked and what does not/i,
];

// What one particular raise must hold stays (the design's section 5).
const KEPT = {
  run: [
    'each outstanding finding, blocker or line in one plain line',
    'The context says what the round did',
    'its context the finding and what leaving it costs',
    'the lines (each with its task and round) in the question\'s context comment and in `"context"`',
    // The round-0 cap, the round cap and the issue run's stop.
    'what it says and its `cN`, and names the owner',
    'what it says and its `cN`, and whose options',
    "context the status comment's *Stopped on* in plain lines",
  ],
  'plan-implementation': [
    'the clause and the proposed wording quoted in full in `"context"`',
    'its argument repeats the proposed wording, word for word',
    'one line per open BLOCKER of that review',
    'what the rounds could not trace',
    'each gap in a line of its own',
    "named as the planner's",
    'say in Advice that the reviewer gave none',
  ],
  'shape-feature': ['`"advice"` says why and `"tradeoff"` carries its catch.'],
  'sync-repo': ['what differs, each change with the lines it touches', 'your guess at who made it'],
  'sdlc-install': ['what you found that the pre-filled answer comes from (the file, the remote, the product it matched)'],
  'sdlc-tune': ['the before and after'],
};

for (const name of SKILLS) {
  test(`${name} describes no field in general, and keeps what its own raises must hold`, { skip: 'red-test-TC-1: the skill still describes fields' }, () => {
    const text = norm(skill(name));
    assert.deepEqual(GENERAL.filter((re) => re.test(text)).map(String), []);
    assert.deepEqual(KEPT[name].filter((words) => !text.includes(words)), []);
  });
}

// A fields file a skill writes out with placeholders or a sample, its pick marked. run's copy of a block, whose values
// are the block's own lines, has "<Trade-off>" and is left out.
// A json fence with no "options" is not a fields file.
const examples = () =>
  SKILLS.flatMap((name) =>
    [...skill(name).matchAll(/^( *)```json\n([\s\S]*?)\n\1```$/gm)]
      .filter((m) => m[2].includes('"options"'))
      .map((m) => [name, JSON.parse(m[2])])
      .filter(([, f]) => f.tradeoff !== '<Trade-off>'),
  );

test("every example of a fields file in a skill is in the short form: the catch in the trade-off and in each option", { skip: 'red-test-TC-1: the examples are in the old form' }, () => {
  const found = examples();
  assert.deepEqual(found.map(([name]) => name).sort(), ['plan-implementation', 'run', 'shape-feature']);
  for (const [name, f] of found) {
    assert.match(f.tradeoff, /^The catch: /, `${name}: "tradeoff"`);
    for (const o of f.options) assert.match(o.argument, /The catch: /, `${name}: an "argument"`);
  }
});
