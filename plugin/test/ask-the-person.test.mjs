// LWY-473.2: every question is written for the person and read by a fresh reader before it is raised
// (docs/archive/lwy-473-escalations-are-written-for-a-person-who.md, "2. The short form" and "3. Rewritten, then read,
// then raised"). The script's own check of "reader" is in raise.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = join(dirname(fileURLToPath(import.meta.url)), '..');

const read = (path) => {
  assert.ok(existsSync(join(plugin, path)), `plugin/${path} is missing`);
  return readFileSync(join(plugin, path), 'utf8').replace(/\r\n/g, '\n');
};
// One line, straight apostrophes: a sentence wrapped across lines still matches.
const norm = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim();
// Paragraphs and list items, each on one line.
const blocks = (text) => text.split(/\n\s*\n|\n(?=[ \t]*(?:- |\d+\. ))/).map(norm).filter(Boolean);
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
// The sentence stands whole: it starts a paragraph or list item, or follows the end of another sentence.
const holds = (text, sentence, where) => {
  const found = blocks(text).some((b) => {
    for (let at = b.indexOf(sentence); at >= 0; at = b.indexOf(sentence, at + 1)) {
      if (at === 0 || /(^(-|\d+\.)|[.?!](\*\*)?["`)]?) $/.test(b.slice(0, at))) return true;
    }
    return false;
  });
  assert.ok(found, `${where} has no sentence: ${sentence}`);
};

const markdown = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === 'node_modules' ? [] : markdown(join(dir, e.name))) : e.name.endsWith('.md') ? [join(dir, e.name)] : [],
  );
const docs = () => markdown(plugin).map((path) => [relative(plugin, path), read(relative(plugin, path))]);

const SECTION = 'Written for the person, then read by a fresh reader';
const CITE = `(\`PROCESS.md\`, "${SECTION}")`;
const AS_GIVEN = 'its decision, options, order and pick as given, its words made readable';

// The craft file.

const craft = () => read('craft/HOW-WE-ASK.md');

test('HOW-WE-ASK is at most 6,000 characters', { skip: 'red-test-TC-1: plugin/craft/HOW-WE-ASK.md is not written yet' }, () => {
  const { length } = craft();
  assert.ok(length <= 6000, `it is ${length} characters`);
});

test('it says who reads a question', { skip: 'red-test-AC-1: plugin/craft/HOW-WE-ASK.md is not written yet' }, () => {
  holds(craft(), 'Write every question for someone who has seen neither the code, the reviews nor the earlier rounds.', 'HOW-WE-ASK');
});

test('it puts what the person would notice or pay before the technical detail', { skip: 'red-test-AC-1: plugin/craft/HOW-WE-ASK.md is not written yet' }, () => {
  holds(craft(), 'Put what they would notice, or what it would cost them, before any technical detail.', 'HOW-WE-ASK');
});

const FORM = [
  '| Part | Field |',
  '|---|---|',
  '| one plain question, no term of the process | `"question"` |',
  '| what is there today and what they would notice, then why it is asked; a few lines | `"context"` |',
  '| `The catch: ` and what the suggested answer costs | `"tradeoff"` |',
  "| the suggested answer's reason, one or two sentences | `\"advice\"` |",
  '| what happens if it is picked, then `The catch: ` and its cost | each option\'s `"argument"` |',
  '| the technical detail, and the first wording where it was changed | the linked comment |',
];

test("its table gives each part of the short form and the part's field", { skip: 'red-test-AC-2: plugin/craft/HOW-WE-ASK.md is not written yet' }, () => {
  const lines = craft().split('\n');
  const start = lines.indexOf(FORM[0]);
  assert.notEqual(start, -1, `no table headed ${FORM[0]}`);
  const end = lines.findIndex((l, i) => i > start && !l.startsWith('|'));
  assert.deepEqual(lines.slice(start, end === -1 ? lines.length : end), FORM);
});

test('with no suggestion, it says so and why, and invents none', { skip: 'red-test-AC-2: plugin/craft/HOW-WE-ASK.md is not written yet' }, () => {
  holds(craft(), 'With no suggestion, invent none: `"tradeoff"` says what the choice costs either way, and `"advice"` says there is none and why.', 'HOW-WE-ASK');
});

test('it says how each option would feel to use, where that clearly changes', { skip: 'red-test-AC-2: plugin/craft/HOW-WE-ASK.md is not written yet' }, () => {
  holds(craft(), 'When the choice clearly changes what people experience when using the product, each option says what they would see, do or wait for.', 'HOW-WE-ASK');
});

test('it names every word of the process to leave out or explain', { skip: 'red-test-AC-1: plugin/craft/HOW-WE-ASK.md is not written yet' }, () => {
  holds(craft(), 'Leave out these words, or explain each one where you use it: seam review, coverage, gate, held, halted, round, frozen test, `AC-n`, `TC-n`, `cN`, `eN`, rung.', 'HOW-WE-ASK');
});

test('a ref follows a sentence and never carries it', { skip: 'red-test-AC-1: plugin/craft/HOW-WE-ASK.md is not written yet' }, () => {
  holds(craft(), 'A ref may follow a sentence, never carry it: the sentence reads the same with the ref left out, and such a ref needs no explaining.', 'HOW-WE-ASK');
});

test('it shows two real questions, each before and after', { skip: 'red-test-AC-2: plugin/craft/HOW-WE-ASK.md is not written yet' }, () => {
  const text = craft();
  for (const ref of ['LWY-421.3 e1', 'LWY-459 e1']) {
    const heading = text.split('\n').find((l) => /^#{2,3} /.test(l) && l.includes(ref));
    assert.ok(heading, `no heading names ${ref}`);
    const example = section(text, heading);
    const parts = /\n\*\*Before\b[^\n]*([\s\S]*?)\n\*\*After\b[^\n]*([\s\S]*)$/.exec(example);
    assert.ok(parts, `${ref}: no line starting **Before and, after it, one starting **After`);
    assert.ok(parts[1].trim(), `${ref}: nothing before`);
    assert.ok(parts[2].split('The catch: ').length > 2, `${ref}: the after does not give the catch of the answer and of an option`);
  }
  assert.equal(text.match(/^\*\*Before\b/gm).length, 2);
  assert.equal(text.match(/^\*\*After\b/gm).length, 2);
});

// The steps, in PROCESS.

const process_ = () => read('PROCESS.md');
const escalations = () => section(process_(), '## Questions to the human are escalations');
const subsection = () => section(escalations(), `### ${SECTION}`);

const INTRO = 'Every question any skill raises goes through these steps, a `debt` or `nit` proposal included. Read ' +
  '`craft/HOW-WE-ASK.md` before the first raise of a session: it says how a question is written.';
const DRAFT = '1. **Draft** every question of the round in the short form of `craft/HOW-WE-ASK.md`.';
const READ = '2. **Read:** start one `sdlc-question-reader`, fresh, for the whole round, and give it only the drafts, ' +
  'numbered: no ref, no path and no reason. Delegate it as `HARNESS.md` says, with the marker around it where that is required.';
const COMPARE = '3. **Compare** what it says is being decided with what the first wording asks. Where it answers `CLEAR` ' +
  'and names the same decision, the question is ready to raise. Otherwise rewrite it, and have one fresh reader read ' +
  'the rewritten questions of the round.';
const LIMIT = '4. **At most two rewrites** of a question. One that still does not pass step 3 after the second is raised ' +
  'all the same, and its context ends with the line `A fresh reader could not tell: <what>`.';
const RAISE = '5. **Raise** it with `"reader"` in the fields file: `"clear"`, `"unclear: <what>"` or `"not read: <why>"`. ' +
  'The script refuses a file without one of these, and one with `unclear:` or `not read:` whose context lacks the ' +
  'line that goes with it. It never sends the key to Leeway.';
const NEVER_HELD = '**The reader never holds a question back.** Where the harness cannot start it, or it fails once, ' +
  'raise the question with `"reader": "not read: <why>"`, end its context with the line `Not checked by a fresh reader: ' +
  '<why>`, and say so in the session. No question is dropped or answered because it was hard to rewrite.';
const LENGTH = 'The context stays within its 1,000 characters with either line in it.';
const UNTOUCHED = '**What a rewrite may not touch**, whoever wrote the question: what is being decided, what each option ' +
  'does and what it costs, how many options there are, their order, and which one is suggested. A subagent\'s question ' +
  "and a review's QUESTION are reworded for the person and are otherwise passed on as given.";
const QUOTED = '**Wording quoted from a story is never reworded.** A departure question quotes a clause and its proposed ' +
  'wording, and one of its options repeats the proposed wording: quoted wording stays word for word, and the plain ' +
  'words go around it.';
const FIRST = '**The first wording stays one click away.** Where what is raised differs from the first wording, the ' +
  'first wording is whole under `## As first written` in the comment the escalation is tied to, or in a reply to it. ' +
  'Whole means its question, context, trade-off, advice and every option with its argument and the pick. The one ' +
  'exception is a comment that already holds all of that: a brief with its `## Question` block, and `# Decided and ' +
  'continued`, which keeps the block as written. No other comment holds it all, so every other one gets the section.';
const POSTED = '- **A comment posted for the question** (a `# QUESTION`, first or reopened, an interview, floor or ' +
  'departure question, a gap list, a proposal) is posted once the wording is settled, with the section at its end. In a ' +
  "`# QUESTION`, the section holds the report's question, options, pick and advice.";
const THERE = '- **A comment that is there already, or that is posted for another reason** (a finding, whose ' +
  '`Escalates:` block is in the verdict): the section goes in a reply to it.';
const PLAN = '- **The plan form** (`--plan`) takes no comment: the section goes in its `"body"`.';
const NONE = "- **Any other raise tied to no comment** (`sdlc-install`'s questions, a verdict's question about the round " +
  'as a whole), where the wording changed: post a comment holding the section first, and tie the escalation to it.';

const BLOCKS = [`### ${SECTION}`, INTRO, DRAFT, READ, COMPARE, LIMIT, RAISE, NEVER_HELD, LENGTH, UNTOUCHED, QUOTED, FIRST, POSTED, THERE, PLAN, NONE];

const inSubsection = (...wanted) => {
  const got = blocks(subsection());
  for (const b of wanted) assert.ok(got.includes(b), `"${SECTION}" has no paragraph: ${b}`);
};

test('the subsection says these things and nothing else', { skip: 'red-test-TC-1: PROCESS has no subsection on written-then-read yet' }, () => {
  assert.deepEqual(blocks(subsection()), BLOCKS);
});

test('every skill follows it, and reads HOW-WE-ASK before the first raise', { skip: 'red-test-TC-1: PROCESS has no subsection on written-then-read yet' }, () => {
  inSubsection(INTRO);
});

test('a question is drafted, read, compared and raised, in that order', { skip: 'red-test-AC-3: PROCESS has no subsection on written-then-read yet' }, () => {
  inSubsection(DRAFT, READ, COMPARE, RAISE);
  const got = blocks(subsection());
  assert.deepEqual([DRAFT, READ, COMPARE, LIMIT, RAISE].map((b) => got.indexOf(b) - got.indexOf(DRAFT)), [0, 1, 2, 3, 4]);
});

test('one fresh reader reads a whole round, given only the drafts', { skip: 'red-test-TC-3: PROCESS has no subsection on written-then-read yet' }, () => {
  inSubsection(READ);
});

test('at most two rewrites, and then it is raised with what was unclear', { skip: 'red-test-TC-3: PROCESS has no subsection on written-then-read yet' }, () => {
  inSubsection(COMPARE, LIMIT, LENGTH);
});

test('where the reader cannot run, the question goes out, says it was not checked, and the session says so', { skip: 'red-test-TC-3: PROCESS has no subsection on written-then-read yet' }, () => {
  inSubsection(NEVER_HELD);
});

test('a rewrite may not touch the decision, the options, their order or the pick', { skip: 'red-test-TC-5: PROCESS has no subsection on written-then-read yet' }, () => {
  inSubsection(UNTOUCHED);
});

test('wording quoted from a story is never reworded', { skip: 'red-test-TC-5: PROCESS has no subsection on written-then-read yet' }, () => {
  inSubsection(QUOTED);
});

test('the first wording is whole in the linked comment, or in a reply to it', { skip: 'red-test-TC-5: PROCESS has no subsection on written-then-read yet' }, () => {
  inSubsection(FIRST, POSTED, THERE);
});

test('a raise with no comment posts one first, and the plan form holds the first wording in "body"', { skip: 'red-test-TC-5: PROCESS has no subsection on written-then-read yet' }, () => {
  inSubsection(PLAN, NONE);
});

test('the field list leaves what each text says to HOW-WE-ASK, and requires "reader"', { skip: 'red-test-TC-1: the field list still says what each text holds' }, () => {
  const all = escalations();
  const at = all.indexOf(`### ${SECTION}`);
  const list = at === -1 ? all : all.slice(0, at);
  holds(list, '**What each text says** is in `craft/HOW-WE-ASK.md`.', 'the field list');
  holds(list, '`"type"`, `"question"`, `"context"`, `"options"`, `"meanwhile"` and `"reader"` always; `"tradeoff"`, `"advice"` and `"comment"` where the asker has them.', 'the field list');
  for (const old of ['the specific thing behind the question, in plain lines', 'what the choice costs either way, where the asker can say it', 'which option the asker picks and why, in a sentence or two']) {
    assert.ok(!norm(list).includes(old), `the field list still says: ${old}`);
  }
});

test("the raise script's header documents \"reader\"", { skip: 'red-test-TC-4: the script does not know "reader" yet' }, () => {
  const header = norm(read('scripts/raise.mjs').split('\nimport ')[0].replace(/^\/\/ ?/gm, ''));
  for (const words of ['"reader"', '"clear"', '"unclear: <what>"', '"not read: <why>"', 'A fresh reader could not tell:', 'Not checked by a fresh reader:', 'never sent to Leeway']) {
    assert.ok(header.includes(words), `the header does not say: ${words}`);
  }
});

test('every example of a fields file under plugin/ has a "reader"', { skip: 'red-test-TC-4: no example has a "reader" yet' }, () => {
  const examples = docs().flatMap(([path, text]) =>
    [...text.matchAll(/^( *)```json\n([\s\S]*?)\n\1```$/gm)].map((m) => [path, JSON.parse(m[2])]).filter(([, f]) => 'question' in f),
  );
  assert.ok(examples.length >= 6, `only ${examples.length} examples found`);
  // "clear", or a placeholder that names all three forms.
  const good = (v) => v === 'clear' || (/^<.*>$/.test(v ?? '') && ['clear', 'unclear:', 'not read:'].every((w) => v.includes(w)));
  assert.deepEqual(examples.filter(([, f]) => !good(f.reader)).map(([path, f]) => `${path}: ${f.reader}`), []);
});

// The sentences that had a question copied as it stands.

const OLD = [
  'passes its fields through unchanged',
  'Always raised, unedited',
  'does not paraphrase it',
  "the block's own `Type:` line, unedited",
  'do not decide unedited',
  'copied into its field of the file as written',
  'fields unedited, its own type',
  'its fields unedited except',
  '**unedited**, as the implementer',
  'copied into the fields file as written',
  'Each line of the block goes to its field, unedited',
  'raises this, unedited',
  'goes to its own field of the escalation, unchanged',
  'goes into a fields file as written',
  'raises it as an escalation, unchanged',
  "the options, the pick and the advice are the report's, as written",
  "the report's options, pick and advice as written",
  // Not in the design's table: BRIEF and VERDICT told a block's author that the lines are copied as they stand.
  'copies each line into a file',
  'arrives as you wrote it',
];

test("no sentence of the design's table is left under plugin/", { skip: 'red-test-TC-5: the sentences still copy a question as it stands' }, () => {
  const found = docs().flatMap(([path, text]) => OLD.filter((old) => norm(text).includes(old)).map((old) => `${path}: ${old}`));
  assert.deepEqual(found, []);
});

test('PROCESS passes a block on as given and readable, at all three places', { skip: 'red-test-TC-5: PROCESS still passes a block on unedited' }, () => {
  for (const sentence of [
    'An orchestrator raising an implementer\'s `## Question` or a reviewer\'s `Escalates` block first does the triage (`run`, "Before raising a block: do the criteria decide it?") and, for what it does not decide, raises the block with ' +
      `${AS_GIVEN} ("${SECTION}").`,
    `A block is always raised, with ${AS_GIVEN} ("${SECTION}"), where one of these holds: the criteria allow more than one answer; a product or scope choice; a new op or whether something is an op; removing or renaming a response field; the schema; auth; an ownership boundary; a rule in the intent doc.`,
    `Where the orchestrator raises that section, it goes with ${AS_GIVEN} ("${SECTION}").`,
  ]) holds(process_(), sentence, 'PROCESS');
});

const run = () => read('skills/run/SKILL.md');
const says = (text, sentence, where) => assert.ok(norm(text).includes(sentence), `${where} does not say: ${sentence}`);

test("run keeps the block's type as given", { skip: `red-test-TC-5: run still copies a block's lines unedited` }, () => {
  says(run(), "| a `BLOCKED` brief's `## Question` or a reviewer's `Escalates:` block that is a stop, after the triage (\"Before raising a block: do the criteria decide it?\") | the block's own `Type:` line, as given |", 'the table of types');
});

test('run raises a block as given and readable, at each place', { skip: `red-test-TC-5: run still copies a block's lines unedited` }, () => {
  for (const sentence of [
    "After the triage, an implementer's `## Question` and a reviewer's `Escalates:` block already carry their fields: raise one the criteria do not decide with " +
      `${AS_GIVEN} ${CITE}, each line in its own field, except a reviewer's *Test* line, which is not copied into the fields file.`,
    `- **A block is always raised**, with ${AS_GIVEN} ${CITE}, however the criteria read, where one of these holds:`,
    `A stop is raised, with ${AS_GIVEN} ${CITE} and under its own type, and is waited on; it is hard stop 11.`,
    `3. **Raise the escalation**, tied to that comment, as the role of the block (implementer or reviewer). The block goes with ${AS_GIVEN} ${CITE}. Two fields are not the block's:`,
    `a stop raises its \`## Question\` block as the implementer, tied to the brief, with ${AS_GIVEN} ${CITE}. Each line goes to its field (*Type*, *Question*, *Context*, *Trade-off*, *Advice* and *Meanwhile*), \`"suggested": true\` goes on the option the block marks, and \`"comment"\` is the brief's \`cN\``,
    `Each line of the block goes to its field. The block goes with ${AS_GIVEN} ${CITE}: \`"suggested": true\` is on the option it marks, or on none where its Advice says there is no pick.`,
  ]) says(run(), sentence, 'run');
});

test("run sends a reviewer's first wording to a reply to the finding", { skip: 'red-test-TC-5: run does not point to the first-wording rule' }, () => {
  const step = section(run(), '### 4. Gate again, record, act');
  holds(step, `For a stop tied to a finding's comment, where the wording raised differs from the block's, the block's wording goes under \`## As first written\` in a reply to that comment ${CITE}.`, 'run, "Gate again, record, act"');
});

test("run no longer leaves a reworded question about the whole round with no comment", { skip: 'red-test-TC-5: run omits the comment whatever the wording' }, () => {
  const step = section(run(), '### 4. Gate again, record, act');
  holds(step, "A stop about the round as a whole omits it where it is raised in the block's own words.", 'run, "Gate again, record, act"');
  holds(step, `Where the wording raised differs from the block's, post a comment first, holding the block's wording under \`## As first written\`, and tie the escalation to it ${CITE}.`, 'run, "Gate again, record, act"');
  assert.ok(!norm(step).includes('A question about the round as a whole omits it.'));
  assert.ok(!norm(read('skills/run/templates/VERDICT.md')).includes('a question about the whole round is tied to none.'), 'VERDICT still says such a question is never tied to a comment');
});

test('the brief, the verdict and the implementer say a block is raised as given and readable', { skip: 'red-test-TC-5: the templates still say a block is raised unedited' }, () => {
  const brief = read('skills/run/templates/BRIEF.md');
  const verdict = read('skills/run/templates/VERDICT.md');
  says(brief, `The orchestrator raises this block as a Leeway escalation, with ${AS_GIVEN} ${CITE}. Write it as the human will read it:`, 'BRIEF');
  says(brief, 'Each line goes to its own field of the escalation.', 'BRIEF');
  for (const [name, text, word] of [['BRIEF', brief, 'brief'], ['VERDICT', verdict, 'verdict']]) {
    says(text, `Quote code as you would anywhere in the ${word}: no line passes through a shell, so a backtick, a \`$\` or an apostrophe is safe to quote.`, name);
  }
  says(verdict, `each line of the block goes into a fields file (its *Test* line is not copied into it). The block goes with ${AS_GIVEN} ${CITE}, and \`"comment"\` is \`c6\`:`, 'VERDICT');
  says(read('agents/sdlc-implementer.md'), `The orchestrator raises the block as an escalation, with ${AS_GIVEN} ${CITE}.`, 'sdlc-implementer');
});

const plan = () => read('skills/plan-implementation/SKILL.md');
const HELD = "the report's question, options, pick and advice";

test("a QUESTION is raised as given and readable, and its comment holds the report's own words", { skip: 'red-test-TC-5: plan-implementation raises the report as written' }, () => {
  const s = section(plan(), '### The QUESTIONs');
  says(s, `(the report's QUESTION goes with ${AS_GIVEN} ${CITE}: an independent reviewer asks this about your plan, so you do not choose for it`, 'the QUESTIONs');
  holds(s, `The comment is posted once the wording is settled, and where the wording raised differs from the report's, it ends with \`## As first written\`: ${HELD} ${CITE}.`, 'the QUESTIONs');
});

test('a reopened QUESTION follows the same', { skip: 'red-test-TC-5: plan-implementation raises a reopened line as written' }, () => {
  const s = section(plan(), '### The QUESTIONs');
  says(s, `Raise its escalation with \`"comment"\` set to that comment's \`cN\`. The report's QUESTION goes with ${AS_GIVEN} ${CITE}.`, 'reopening');
  holds(s, `That comment too is posted once the wording is settled, and where the wording raised differs from the report's, it ends with \`## As first written\`: ${HELD} ${CITE}.`, 'reopening');
});
