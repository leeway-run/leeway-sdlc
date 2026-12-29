// LWY-473.1: the question reader, a fourth agent that reads drafted questions with none of the background
// (docs/archive/lwy-473-escalations-are-written-for-a-person-who.md, "1. The fresh reader").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TARGETS } from '../../scripts/targets.mjs';

const plugin = join(dirname(fileURLToPath(import.meta.url)), '..');
const kit = join(plugin, '..', 'targets', 'agents', 'skills', 'sdlc-install', 'kit');
const NAME = 'sdlc-question-reader';
const AGENT = join(plugin, 'agents', `${NAME}.md`);

const lf = (s) => s.replace(/\r\n/g, '\n');
const read = (path) => lf(readFileSync(join(plugin, path), 'utf8'));
// One line, straight apostrophes: a sentence wrapped across lines still matches.
const norm = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim();
// Paragraphs, each on one line; a fenced block keeps its lines.
const blocks = (text) => text.split(/\n\s*\n/).map((b) => (b.trim().startsWith('```') ? b.trim() : norm(b))).filter(Boolean);
// The lines from a heading to the next heading of the same or a higher level.
const section = (text, heading) => {
  const level = heading.indexOf(' ');
  const lines = text.split('\n');
  const start = lines.indexOf(heading);
  assert.notEqual(start, -1, `heading not found: ${heading}`);
  const next = lines.findIndex((l, i) => i > start && /^#+ /.test(l) && l.indexOf(' ') <= level);
  return lines.slice(start, next === -1 ? lines.length : next).join('\n');
};

const agentText = () => {
  assert.ok(existsSync(AGENT), `plugin/agents/${NAME}.md is missing`);
  return lf(readFileSync(AGENT, 'utf8'));
};
const parse = (text) => {
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  assert.ok(m, `${NAME}.md has no frontmatter`);
  const lines = m[1].split('\n');
  const keys = lines.map((l) => l.slice(0, l.indexOf(':')).trim());
  const front = Object.fromEntries(lines.map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]));
  return { keys, front, body: m[2] };
};
const agent = () => parse(agentText());

const DESCRIPTION = 'Reads numbered draft questions with none of the background and says, for each, what is being ' +
  'decided and what it did not understand. Give it the drafts and nothing else, with no ref, path or reason. It gives ' +
  'no opinion on the options.';
const ANSWER = [
  'Question <n>: CLEAR | UNCLEAR',
  'Being decided: <one sentence, in your own words>',
  'If I pick <label>: <one sentence per option>',
  'I did not understand: <words or sentences, or "nothing">',
];
const GIVEN = 'You are given numbered questions that a person has to answer. You are given nothing else: open no file ' +
  'and no link, run nothing and look nothing up, even where a question names one. You change nothing, and you never ' +
  '*write* to Leeway.';
const UNKNOWN = 'Read each question as someone who has seen none of the work behind it. A term the question does not ' +
  'explain is one you do not know, wherever else you may have met it.';
const SHAPE = 'For each question, answer with these lines and nothing else. Write the `If I pick` line once for each option.';
const UNCLEAR = 'Answer `UNCLEAR` when you cannot say what is being decided, or cannot tell two options apart, or meet ' +
  'a word you would have to look up. Otherwise answer `CLEAR`.';
const NO_OPINION = 'Give no opinion on which option is right. Say what you understood, never what you would choose.';
const BODY = ['# Question reader', GIVEN, UNKNOWN, SHAPE, ['```', ...ANSWER, '```'].join('\n'), UNCLEAR, NO_OPINION];

const paragraph = (sentence) => assert.ok(blocks(agent().body).includes(sentence), `${NAME}.md has no paragraph: ${sentence}`);

test('its frontmatter names it and its model, and holds no other key', { skip: 'red-test-TC-2: the agent does not exist yet' }, () => {
  const { keys, front } = agent();
  assert.deepEqual([...keys].sort(), ['description', 'model', 'name', 'omitClaudeMd', 'tools']);
  assert.equal(front.name, NAME);
  assert.equal(front.model, 'haiku');
});

test('its description asks for the drafts alone and gives no opinion', { skip: 'red-test-TC-2: the agent does not exist yet' }, () => {
  assert.equal(agent().front.description, DESCRIPTION);
});

test('its tools line is Read alone: no Bash, Edit or Write', { skip: 'red-test-TC-2: the agent does not exist yet' }, () => {
  assert.equal(agent().front.tools, 'Read');
});

test("omitClaudeMd: true keeps the project's instructions from it", { skip: 'red-test-TC-2: the agent does not exist yet' }, () => {
  assert.equal(agent().front.omitClaudeMd, 'true');
});

test('its body is at most 2,500 characters', { skip: 'red-test-AC-3: the agent does not exist yet' }, () => {
  const { length } = agent().body;
  assert.ok(length <= 2500, `the body is ${length} characters`);
});

// The SubagentStart hook hands a matched agent the repo's required reading.
const opensNothing = (text) => assert.deepEqual(blocks(parse(text).body), BODY);

test('it is given the drafts and nothing else, and opens nothing', { skip: 'red-test-TC-2: the agent does not exist yet' }, () => {
  opensNothing(agentText());
  const { hooks } = JSON.parse(read('hooks/hooks.json'));
  const matched = hooks.SubagentStart.filter((h) => new RegExp(h.matcher ?? '').test(`leeway-sdlc:${NAME}`));
  assert.deepEqual(matched, []);
});

test('that check fails on a copy whose text tells it to read an issue', { skip: 'red-test-TC-2: the agent does not exist yet' }, () => {
  const text = agentText();
  assert.doesNotThrow(() => opensNothing(text));
  const tell = 'Read the issue the question names before you answer.';
  const added = `${text}\n${tell}\n`;
  const inside = text.replace('You are given nothing else', `${tell} You are given nothing else`);
  for (const copy of [added, inside]) {
    assert.notEqual(copy, text, 'the copy does not differ');
    assert.throws(() => opensNothing(copy), assert.AssertionError);
  }
});

test("the answer is the design's four lines, with one If I pick line for each option", { skip: 'red-test-AC-3: the agent does not exist yet' }, () => {
  const fences = [...agent().body.matchAll(/^```\n([\s\S]*?)\n```$/gm)].map((m) => m[1].split('\n'));
  assert.deepEqual(fences, [ANSWER]);
  paragraph(SHAPE);
});

test('a question is UNCLEAR for any of the three reasons, and CLEAR otherwise', { skip: 'red-test-AC-3: the agent does not exist yet' }, () => {
  paragraph(UNCLEAR);
});

test('it gives no opinion on which option is right', { skip: 'red-test-AC-3: the agent does not exist yet' }, () => {
  paragraph(NO_OPINION);
});

test('a term the question does not explain is one it does not know', { skip: 'red-test-AC-3: the agent does not exist yet' }, () => {
  paragraph(UNKNOWN);
});

// The design's words to leave out or explain ("2. The short form"), each with a use that must be caught. None is
// allowed in any sense.
const TERMS = [
  [/\bseam\b/i, 'the seam review'],
  [/\bcoverage\b/i, 'the coverage report'],
  [/\bgat(e|es|ed|ing)\b/i, 'at the plan gate'],
  [/\bheld\b/i, 'the story is held'],
  [/\bhalted\b/i, 'the story is halted'],
  [/\brounds?\b/i, 'the drafts of one round'],
  [/\bfrozen tests?\b/i, 'a frozen test'],
  [/\bAC-(n\b|\d)/, 'against AC-3'],
  [/\bTC-(n\b|\d)/, 'against TC-n'],
  [/\bc(N|\d+)\b/, 'see c12'],
  [/\be(N|\d+)\b/, 'answered in e8'],
  [/\brungs?\b/i, 'the rung it owes'],
];

test('its text names no term of the process', { skip: 'red-test-AC-3: the agent does not exist yet' }, () => {
  const { front, body } = agent();
  for (const [pattern, use] of TERMS) assert.match(use, pattern);
  assert.deepEqual(TERMS.filter(([pattern]) => pattern.test(`${front.description}\n${body}`)).map(([pattern]) => pattern.source), []);
});

// Where each harness of targets/agents keeps a subagent, and the read-only line the generator writes for it, if any.
const WIRED = {
  codex: [`.codex/agents/${NAME}.toml`],
  copilot: [`.github/agents/${NAME}.agent.md`],
  gemini: [`.gemini/agents/${NAME}.md`],
  cursor: [`.cursor/agents/${NAME}.md`, /^readonly: true$/m],
  opencode: [`.opencode/agents/${NAME}.md`, /^permission:\n  edit: deny$/m],
  grok: [`.grok/agents/${NAME}.md`],
};
const generated = (id) => {
  const path = join(kit, 'wiring', id, WIRED[id][0]);
  assert.ok(existsSync(path), `${id}: ${WIRED[id][0]} is not generated`);
  return lf(readFileSync(path, 'utf8'));
};

test('it is generated for every harness targets/agents wires', { skip: 'red-test-TC-2: the agent does not exist yet' }, () => {
  assert.deepEqual(TARGETS.map((t) => t.id).sort(), Object.keys(WIRED).sort());
  for (const { id } of TARGETS) {
    const text = generated(id);
    assert.ok(text.includes(agent().body.trim()), `${id}: not the plugin's body`);
  }
  assert.ok(existsSync(join(kit, 'agents', `${NAME}.md`)), `the kit has no agents/${NAME}.md`);
});

test('where the generator writes a read-only line, the reader has it', { skip: 'red-test-TC-2: the agent does not exist yet' }, () => {
  for (const [id, [, readOnly]] of Object.entries(WIRED)) {
    if (readOnly) assert.match(generated(id), readOnly, id);
  }
});

test('HARNESS names it among the agents to delegate to', { skip: 'red-test-TC-2: HARNESS names three agents' }, () => {
  assert.equal(norm(section(read('HARNESS.md'), '## Delegating to a named agent')),
    "## Delegating to a named agent Start a subagent with the Agent tool, `subagent_type` set to the agent's namespaced name: " +
    '`leeway-sdlc:sdlc-implementer`, `leeway-sdlc:sdlc-reviewer`, `leeway-sdlc:sdlc-divergence-reviewer` or ' +
    '`leeway-sdlc:sdlc-question-reader`. Every delegation starts a **fresh** agent. Its final message comes back to you. ' +
    'Delegations made in one message run side by side, and each comes back on its own.');
});

test('PROCESS "The cast" counts six roles and has a row for it', { skip: 'red-test-TC-2: the cast has no question reader' }, () => {
  const cast = section(read('PROCESS.md'), '## The cast');
  assert.ok(blocks(cast).includes('Six roles, four of them subagents:'), 'the count above the table is not six roles, four subagents');
  const rows = cast.split('\n').filter((l) => l.startsWith('|')).slice(2);
  assert.deepEqual(rows.map((r) => r.split('|')[1].trim()),
    ['Orchestrator', 'Planner', 'Divergence reviewer', 'Implementer', 'Reviewer', 'Question reader']);
  assert.equal(rows.at(-1),
    '| Question reader | `sdlc-question-reader` subagent | saying, for each drafted question it is given, what it ' +
    'understands is being decided and what it did not understand | open anything, say which option is right, edit ' +
    'anything, write to Leeway |');
});

test('PROCESS says the plugin holds four agents', { skip: 'red-test-TC-2: PROCESS says three agents' }, () => {
  const status = blocks(read('PROCESS.md')).find((b) => b.startsWith('**Status at this version.**'));
  assert.ok(status, 'no status paragraph');
  assert.equal(status.replace(/`\d+\.\d+\.\d+`/, '`V`'),
    '**Status at this version.** `V` holds everything this file names: the hooks (`git-guard`, `leeway-guard`, ' +
    '`version-notice`, and the adapters that run the guards in other agents), the four agents, the templates and the ' +
    'skills (`sdlc-install`, `sdlc-tune`, `shape-feature`, `plan-implementation`, `run`, `update`, `sync-repo`).');
});

test('README counts six roles', { skip: 'red-test-TC-2: README counts five roles' }, () => {
  const sentence = 'An agent SDLC for Claude Code, built on [Leeway](https://leeway.run): six roles, a plan gate, an ' +
    'adversarial implement-review loop, a verification gate, and a risk-based evidence ladder.';
  assert.ok(norm(read('../README.md')).includes(` ${sentence} `), `README.md has no sentence: ${sentence}`);
});

test('sdlc-install looks for an agent of its name among the collisions', { skip: 'red-test-TC-2: detection.md names three agents' }, () => {
  const text = norm(section(read('skills/sdlc-install/references/detection.md'), '## Collisions'));
  const sentence = 'Existing agent definitions named `sdlc-implementer`, `sdlc-reviewer`, `sdlc-divergence-reviewer` or ' +
    '`sdlc-question-reader` (in `.claude/agents`, `.codex/agents`, `.github/agents`, `.gemini/agents`, `.cursor/agents`, ' +
    '`.opencode/agents` or `.grok/agents`), existing hook files the wiring would merge into, or skills (`.claude/skills`, ' +
    '`.agents/skills`, `.github/skills`, `.gemini/skills`, `.opencode/skills`, `.grok/skills`) named `shape-feature`, ' +
    '`plan-implementation`, `run`, `update`, `sync-repo` or `sdlc-tune`: a repo-local definition and a plugin-provided ' +
    'one with the same name is a confusion worth naming before it happens.';
  assert.ok(text.includes(` ${sentence} `), `"Collisions" has no sentence: ${sentence}`);
});

const THREE_AGENTS = /\b(three|3) (of them )?(sub)?agents\b/i;
// Test files are left out: this one holds the phrase.
const shipped = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return path === join(plugin, 'test') ? [] : shipped(path);
    return e.name.endsWith('.test.mjs') ? [] : [path];
  });

test('nothing under plugin/ says there are three agents', { skip: 'red-test-TC-2: PROCESS still counts three' }, () => {
  for (const phrase of ['the three agents', 'three of them subagents', '3 subagents']) assert.match(phrase, THREE_AGENTS);
  const files = shipped(plugin);
  assert.ok(files.includes(join(plugin, 'PROCESS.md')), 'PROCESS.md was not scanned');
  const found = files.filter((f) => THREE_AGENTS.test(norm(readFileSync(f, 'utf8')))).map((f) => relative(plugin, f));
  assert.deepEqual(found, []);
});
