// LWY-473.4: an answer given in the session counts when the record quotes the person, and the divergence reviewer has
// one rule for whose answer it is (docs/archive/lwy-473-escalations-are-written-for-a-person-who.md, "5. The overview,
// and answers in the session"). The overview is in overview-in-session.test.mjs.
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

const ANSWER = 'An answer given in the session';
const PERSONS = "When an answer is a person's";

// Recording it, in PROCESS. Each sentence is pinned whole; the subsection is not, so that a later task may add a line.

const process_ = () => read('PROCESS.md');
const answer = () => section(section(process_(), '## Questions to the human are escalations'), `### ${ANSWER}`);
const says = (sentence) => holds(answer(), sentence, `"${ANSWER}"`);

const IS_ANSWER = "A person's reply in the session that clearly picks an option of an open question is their answer to it.";
const RECORDS = 'The orchestrator records it, never a subagent, as `<alias>/agent`, with the note in a file:';
const COMMAND = "<cli> --server <server> escalation answer <ref> <eN> --as <alias>/agent --option '<label>' --stdin note < <file>";
const QUOTED = "Keep the label inside those single quotes and write each apostrophe in it as `'\\''`: the shell then passes it " +
  'on as it is and runs nothing in it.';
const REFUSED = '**A write the CLI refuses records nothing:** tell the person so, with what the CLI printed.';
const NOTE = 'The note opens `In the person\'s words, in the session on <YYYY-MM-DD>: "<their words>"` and ends ' +
  '`Recorded by the agent.`';
const LIMIT = 'A note holds at most 1,000 characters, its fixed opening and end included: of a reply that does not fit beside ' +
  'them, quote the part that picks the option and every condition on it, as written.';
const SEVERAL = 'A yes to several questions at once is recorded on each one it clearly picks an option of, with the same ' +
  'quote.';
const UNCLEAR = '**Not clear which option:** ask in the session what they meant, and record nothing until a reply picks one.';
const ONE_THING = 'This is the one exception to "No agent asks the human a question in the terminal": the question is already ' +
  'in Leeway.';
const SECRET = '**A secret in the reply** is never quoted: quote the words around it and put `[left out]` where it stood.';
const NEVER = '**Never record** an answer the person did not give or a guess, and never put your own words in the quote.';
const STANDING = 'A standing instruction, such as "do what you think best", is never recorded as a pick.';

test('a reply that clearly picks an option is the answer, recorded by the orchestrator on the question', () => {
  says(IS_ANSWER);
  says(RECORDS);
});

// The person's words are not the agent's to put through a shell.
test('the record is the CLI\'s answer, its note read from a file and never a command line', () => {
  const fenced = [...answer().matchAll(/^ *```sh\n([\s\S]*?)\n *```$/gm)].map((m) => m[1].trim());
  assert.deepEqual(fenced, [COMMAND]);
});

// A label can hold quotes, a backtick or `$(...)`, since it may come from a block drawn from code.
test('a label reaches the CLI as it is, whatever it holds', () => {
  says(QUOTED);
});

test('a write the CLI refuses is told to the person', () => {
  says(REFUSED);
});

test("the note opens with the fixed words and the person's quote, and ends with who recorded it", () => {
  says(NOTE);
});

test('a reply too long for a note is quoted in the part that picks the option, with its conditions',() => {
  says(LIMIT);
});

test('a yes to several questions is recorded on each', () => {
  says(SEVERAL);
});

test('an unclear reply records nothing, and the person is asked what they meant', () => {
  says(UNCLEAR);
  says(ONE_THING);
});

test('a secret in the reply is left out of the quote', () => {
  says(SECRET);
});

test("an answer the person did not give is never recorded, nor the agent's words in the quote", () => {
  says(NEVER);
});

test('a standing instruction is not a pick', () => {
  says(STANDING);
});

// The skills' own "never answer" and "never ask" rules: each exception follows its rule, in the same paragraph.

const OWN = 'Recording the reply a person gave in the session is not answering your own escalation (`PROCESS.md`, ' +
  `"${ANSWER}").`;
const ASK_MEANT = `The one exception is to ask what an unclear reply meant (\`PROCESS.md\`, "${ANSWER}").`;
const SETTLED = 'A reply the person gives to it in the session that clearly picks an option is recorded, and recording it ' +
  'is not answering it yourself ' +
  `(\`PROCESS.md\`, "${ANSWER}").`;

const follows = (path, rule, sentence) => {
  const block = blocks(read(path)).find((b) => b.includes(rule));
  assert.ok(block, `${path} no longer says: ${rule}`);
  holds(block.slice(block.indexOf(rule)), sentence, `${path}, after "${rule}"`);
};

test("recording a person's reply is not answering, and asking what it meant is not forbidden", () => {
  follows('skills/run/SKILL.md', 'You never answer your own escalation', OWN);
  follows('skills/run/SKILL.md', 'Nowhere in this skill do you ask the user.', ASK_MEANT);
  follows('skills/plan-implementation/SKILL.md', 'you do not answer one yourself.', SETTLED);
});

// Install, invoked again with its interview still open.

test('sdlc-install, invoked again, names both places a person can answer', () => {
  const block = blocks(read('skills/sdlc-install/SKILL.md')).find((b) => b.includes('**A re-invoke does not resume yet**'));
  assert.ok(block, 'sdlc-install no longer says what a re-invoke does');
  assert.ok(
    block.includes('the open escalations, says they can be answered in Leeway or right there in the session, and stops.'),
    'the sentence does not name both places',
  );
});

// Whose answer it is, in the divergence reviewer.

const reviewer = () => read('agents/sdlc-divergence-reviewer.md');
const persons = () => section(reviewer(), `## ${PERSONS}`);
const rules = (sentence) => holds(persons(), sentence, `"${PERSONS}"`);

const TWO = 'A person answered a question in one of two cases, and in no other:';
const NO_AGENT = '- Its answer has no agent on it: `answer.by.actor` is null.';
const OPENING = "- Its answer has an agent on it, and its note opens `In the person's words, in the session on `.";
const OTHER = "Any other answer by an agent is not a person's: one with no note, or with a note that opens otherwise.";
const BOTH = "To judge it, read the answer's `by.actor` and its note, in both checks that rest on an answer.";
const SOURCE = '`issue get` gives them, and so does `project get`, in `plan.questions[]`.';
const NAME_ONLY = '`escalation list` gives the answerer as a name alone, which does not show whether an agent answered: ' +
  'judge no answer from it.';

// The four cases of the design's "When an answer is a person's".

test("an answer with no agent on it is a person's", () => {
  rules(TWO);
  rules(NO_AGENT);
});

test("an agent's answer with the opening is a person's", () => {
  rules(TWO);
  rules(OPENING);
});

test("an agent's answer without the opening is not a person's, with another note", () => {
  rules(TWO);
  rules(OTHER);
});

test("an agent's answer without the opening is not a person's, with no note", () => {
  assert.match(OTHER, /one with no note/);
  rules(OTHER);
});

test('the list of who counts holds those two cases and no third', () => {
  assert.deepEqual(blocks(persons()).filter((b) => b.startsWith('- ')), [NO_AGENT, OPENING]);
  rules(BOTH);
});

// `escalation list` has `by` as one name, so an agent's answer read there would show no agent.
test('an answer is judged only where the read shows whether an agent gave it', () => {
  rules(SOURCE);
  rules(NAME_ONLY);
});

const design = () => section(reviewer(), "## Mode design: one story's design, before its tasks");

test('the design review cites that rule and states none of its own', () => {
  const paragraph = blocks(design()).find((b) => b.includes('and a person answered it.'));
  assert.ok(paragraph, 'the design review no longer asks that a person answered');
  holds(paragraph, `Who counts as a person is in "${PERSONS}".`, "the design review's check 3");
  const outside = norm(reviewer().replace(persons(), ''));
  for (const own of [/no agent on it/i, /\bby\.actor\b/, /In the person's words/, /answer(ed)? by an agent/i, /\ban agent answered\b/i]) {
    assert.doesNotMatch(outside, own, 'the rule is stated outside its section');
  }
});

test('a `# Departure written` whose escalation no person answered is a BLOCKER, in force or not', () => {
  const bullet = blocks(reviewer()).find((b) => b.startsWith('- **Departures.**'));
  holds(bullet, `A \`# Departure written\` whose escalation no person answered is a BLOCKER, in force or not ("${PERSONS}").`, 'the "Departures" bullet');
});

// One place for the opening: PROCESS writes it and the reviewer reads it.

test("the note's opening stands in PROCESS and in the reviewer's rule, and nowhere else", () => {
  const found = docs().filter(([, text]) => norm(text).includes("In the person's words, in the session on")).map(([path]) => path);
  assert.deepEqual(found.sort(), ['PROCESS.md', 'agents/sdlc-divergence-reviewer.md']);
});

// Install and tune still wait on the escalation at the terminal, and record a reply there.

for (const name of ['sdlc-install', 'sdlc-tune']) {
  test(`${name} waits with the person at the terminal, and points to the rule for their reply`, () => {
    assert.match(norm(read(`skills/${name}/SKILL.md`)), /wait even (when|with) the person (is )?at the terminal[\s\S]{0,200}?`PROCESS\.md`, "An answer given in the session"/i);
  });
}

// Each way of saying a reply in the session does not count: today's two, then rewordings.
const NOT_AN_ANSWER = [
  /only the escalation's answer is one/i,
  /\b(reply|replies)\b[^.]*\b(is|are)(n't| not| never)( (an )?answers?\b| one\b)/i,
  /\b(terminal|session)\b[^.]*\b(not|never) (an )?answer\b/i,
  /\b(terminal|session)\b[^.]*\bdoes not count\b/i,
];

test('no text under plugin/ still says a reply in the session is not an answer', () => {
  const found = docs().flatMap(([path, text]) =>
    blocks(text)
      .flatMap((b) => b.split(/(?<=[.?!](?:\*\*)?) /))
      .filter((s) => NOT_AN_ANSWER.some((re) => re.test(s)))
      .map((s) => `${path}: ${s}`),
  );
  assert.deepEqual(found, []);
});
