// LWY-473.3: shaping suggests an answer, with its catch, and the choice stays the product owner's (LWY-473 AC-4,
// docs/archive/lwy-473-escalations-are-written-for-a-person-who.md, "4. Shaping suggests an answer").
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
// Every example of a fields file: a ```json fence that holds a question.
const examples = (text) =>
  [...text.matchAll(/^( *)```json\n([\s\S]*?)\n\1```$/gm)].map((m) => JSON.parse(m[2])).filter((f) => 'question' in f);

const SKILL = 'skills/shape-feature/SKILL.md';
const shape = () => read(SKILL);
const stepTwo = () => {
  const found = shape().split(/\n(?=## )/).find((chunk) => chunk.startsWith('## 2. '));
  assert.ok(found, 'shape-feature has no step 2');
  return found;
};

test('shape-feature puts its pick first, marked suggested, with why in advice and its catch in the trade-off', { skip: 'red-test-AC-4: shaping gives no suggestion yet' }, () => {
  holds(shape(), '**Your pick comes first and is marked `"suggested": true`**, `"advice"` says why and `"tradeoff"` carries its catch.', 'shape-feature');
  // The older order, beside "your pick comes first", would give two first places.
  assert.doesNotMatch(norm(shape()), /likeliest[^.]*first/i, 'shape-feature still puts the likeliest answer first');
});

test("shape-feature's example of a fields file shows the suggested option, its advice and its catch", { skip: 'red-test-AC-4: the example shows no suggestion yet' }, () => {
  const found = examples(shape());
  assert.equal(found.length, 1, 'shape-feature has not exactly one example that parses');
  const [f] = found;
  assert.deepEqual(f.options.map((o) => o.suggested === true), f.options.map((_, i) => i === 0), 'only the first option is marked "suggested": true');
  assert.doesNotMatch(f.options[0].label, /leave it open/i);
  assert.ok(typeof f.advice === 'string' && f.advice.trim(), 'the example has no "advice"');
  assert.match(f.tradeoff, /^The catch: \S/);
});

test('the question about a rule of the intent doc gets a suggestion too', { skip: 'red-test-AC-4: step 2 still says no advice and no suggested option' }, () => {
  holds(stepTwo(), 'The rule for your pick holds for this question too.', 'shape-feature step 2');
  assert.doesNotMatch(norm(stepTwo()), /no advice|no suggested option/i);
});

test("a suggestion is never taken as the PO's answer", { skip: 'red-test-AC-4: shaping does not say a suggestion is not an answer' }, () => {
  holds(shape(), "A suggestion is never taken as the PO's answer.", 'shape-feature');
});

test('no answer is written into a body because the agent suggested it', { skip: 'red-test-AC-4: shaping does not keep a suggestion out of the body' }, () => {
  holds(shape(), 'No answer is written into a body because you suggested it.', 'shape-feature');
});

test('a gap the PO has not answered stays OPEN, whatever was suggested', { skip: 'red-test-AC-4: shaping does not say a suggestion leaves a gap open' }, () => {
  holds(shape(), 'An unanswered gap stays `OPEN:`, whatever you suggested.', 'shape-feature');
});

test('Leave it OPEN stays an option and is never the suggested one, in the text and in every example', { skip: 'red-test-AC-4: shaping does not say Leave it OPEN is never suggested' }, () => {
  holds(shape(), '*Leave it OPEN* stays an option and is never the suggested one.', 'shape-feature');
  for (const [path, text] of docs()) {
    for (const f of examples(text)) {
      for (const o of f.options) if (/leave it open/i.test(o.label)) assert.ok(!o.suggested, `${path}: "${o.label}" is suggested`);
    }
    assert.doesNotMatch(norm(text), /leave it open[`*"]* \(suggested\)/i, path);
  }
});

test('with no pick, shaping points at HOW-WE-ASK and does not restate it', { skip: 'red-test-AC-4: shaping does not point at HOW-WE-ASK for no pick yet' }, () => {
  holds(shape(), 'Where you truly have no pick, write what `craft/HOW-WE-ASK.md` says for that.', 'shape-feature');
  for (const words of ['invent none', 'says there is none and why', 'what the choice costs either way']) {
    assert.ok(!norm(shape()).includes(words), `shape-feature restates HOW-WE-ASK: ${words}`);
  }
});

// Each way of saying that shaping recommends nothing: today's words, then rewordings of them.
const NOTHING = [
  /\*\*No pick:\*\*/,
  /\bno advice\b/i,
  /\bno `"advice"`/,
  /\bno suggest(ed|ion)/i,
  /\bmarks? no option\b/i,
  /\bno option (is )?(marked )?`?"?suggested/i,
  // The lookahead lets through "never suggest *Leave it OPEN*", a rule about that one option.
  /\b(does not|do not|doesn't|don't|never) (recommends?|suggests?|advises?)\b(?![^.]{0,10}Leave it OPEN)/i,
  /\b(recommends?|suggests?|advises?) (nothing|neither|no )/i,
  /\b(gives?|offers?|raises?) no (advice|suggestion|recommendation|pick)\b/i,
  /\bwithout (a |any )?(suggestion|advice|recommendation)\b/i,
];

test('no text under plugin/ still says shaping recommends nothing', { skip: 'red-test-AC-4: shape-feature and PROCESS still say shaping gives no suggestion' }, () => {
  const found = docs().flatMap(([path, text]) =>
    blocks(text)
      .flatMap((b) => b.split(/(?<=[.?!](?:\*\*)?) /))
      // Every sentence of the skill's own files, and any sentence elsewhere that speaks of shaping. Another skill's
      // "no option is suggested" for a question with no pick stays.
      .filter((s) => path.startsWith('skills/shape-feature/') || /\bshap(e-feature|ing)\b/i.test(s))
      .filter((s) => NOTHING.some((re) => re.test(s)))
      .map((s) => `${path}: ${s}`),
  );
  assert.deepEqual(found, []);
  holds(read('PROCESS.md'), "`shape-feature` suggests an answer like every other skill, and never takes its suggestion as the PO's answer.", 'PROCESS');
});
