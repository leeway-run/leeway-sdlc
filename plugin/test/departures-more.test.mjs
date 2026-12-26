import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-418.2: three sentences added from its round 0 review, beside the design doc's texts.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (...parts) => readFileSync(join(plugin, ...parts), 'utf8').replace(/\r\n/g, '\n');
const skill = read('skills', 'plan-implementation', 'SKILL.md');
const process_ = read('PROCESS.md');

// The text from a heading line to the next heading of the same or a higher level; '' when there is no such heading.
// A line inside a ``` fence is never a heading.
function section(text, heading) {
  const level = /^#+/.exec(heading)[0].length;
  const lines = text.split('\n');
  const start = lines.findIndex((line) => line === heading);
  if (start < 0) return '';
  let end = lines.length;
  let fenced = false;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) { fenced = !fenced; continue; }
    const m = !fenced && /^(#+) /.exec(lines[i]);
    if (m && m[1].length <= level) { end = i; break; }
  }
  return lines.slice(start, end).join('\n');
}

// One line, straight apostrophes: a phrase wrapped across lines still matches.
const norm = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim();
// A section as paragraphs and list items.
const blocks = (text) => text.split(/\n\n|\n(?=- |\d+\. )/).map(norm).filter(Boolean);
// Whole sentences, none running over a paragraph or list item and none ending inside a code span. A closing "**"
// stays with its sentence.
const sentences = (text) => blocks(text).flatMap((block) => {
  const out = [];
  let held = '';
  for (const piece of block.split(/(?<=[.!?](?:\*\*)?)\s+/)) {
    held = held ? `${held} ${piece}` : piece;
    if (held.split('`').length % 2 === 1) { out.push(held); held = ''; }
  }
  if (held) out.push(held);
  return out;
});

// A part that is missing or renamed must fail the pin.
function present(text, name) {
  assert.ok(text, `${name} is missing`);
  return text;
}

test('a departure question is never merged, shared or left out, said before "On the answers"', () => {
  const all = blocks(present(section(skill, '### The departures'), 'PI "The departures"'));
  const at = all.indexOf('A departure question is never merged, shared or left out because another answer settles it: each line in force has its own comment and escalation on its own story.');
  assert.ok(at >= 0, 'the paragraph is missing');
  assert.ok((all[at + 1] || '').startsWith('**On the answers,**'), 'it is not directly before "On the answers"');
});

test('a technical finding against a clause is a departure, and another is a step 1 gap', () => {
  const step3 = present(section(skill, '## 3. Write the design doc, then the technical criteria'), 'PI step 3');
  const bullet = blocks(step3).find((b) => b.startsWith('- **A `TC-n` never changes what the user gets.**'));
  assert.ok(sentences(present(bullet, 'the `TC-n` bullet')).includes('If a technical finding does, it is a departure where a clause says otherwise ("The departures"), and else a step 1 gap with your proposed wording, not a TC.'), 'the sentence is missing');
});

test('PROCESS "The cast" gives an accepted wording the agent role', () => {
  const all = sentences(present(section(process_, '## The cast'), 'PROCESS "The cast"'));
  const at = all.indexOf("An accepted departure's wording and its `# Departure written` comment are written as `<alias>/agent` too.");
  assert.ok(at >= 0, 'the sentence is missing');
  assert.ok(all[at - 1].includes('(planning as `<alias>/planner`'), 'it does not follow the sentence on who writes in which role');
});
