import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-478.2: the rule on small reads in PROCESS.md, and what the three reading agents are told.
// Design: docs/archive/lwy-478-the-plugin-uses-leeway-s-small-reads-and.md, sections 1 and 4.
// Each test names the wrong text it catches. Tests marked "guard" already hold before the change.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (...path) => readFileSync(join(plugin, ...path), 'utf8').replace(/\r\n/g, '\n');
const processText = load('PROCESS.md');
const DR = load('agents', 'sdlc-divergence-reviewer.md');
const IMPL = load('agents', 'sdlc-implementer.md');
const REV = load('agents', 'sdlc-reviewer.md');

// The text from a heading line to the next heading of the same or a higher level; '' when there is no such heading.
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

const norm = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
// Paragraphs and list items; sentences within one; clauses also split at ";" and at table rows.
const blocks = (text) => text.split(/\n\s*\n|\n(?=\s*(?:- |\d+\. ))/).map(norm).filter(Boolean);
const sentences = (text) => blocks(text).flatMap((b) => b.split(/(?<=[.!?])\s+/));
const clauses = (text) => text.split(/\n\s*\n|\n(?=\s*(?:- |\d+\. |\|))/).map(norm)
  .flatMap((b) => b.split(/;\s+|(?<=[.!?])\s+/));

// Some one unit matches every pattern in `all` and none in `none`.
function has(units, all, what, none = []) {
  assert.ok(units.some((u) => all.every((r) => r.test(u)) && !none.some((r) => r.test(u))), `missing: ${what}`);
}

// ---------------------------------------------------------------- PROCESS.md

const rule = () => {
  const text = section(processText, '## How the plugin reaches Leeway');
  assert.ok(text, 'PROCESS.md has no section "How the plugin reaches Leeway"');
  return text;
};
const R = 'red-test-TC-3: PROCESS.md has no rule on small reads';

// Catches: the two commands offered as extra reads, with nothing saying to read less.
test('the rule: read only what the step uses', { skip: R }, () => {
  has(sentences(rule()), [/\bonly what (the|a|each|that) step (uses|needs)\b/i], 'read only what the step uses');
});

// Catches: only one of the two commands; the project form left out; no way to name parts.
test('the rule: names both small reads, with the parts and the project form', { skip: R }, () => {
  const text = norm(rule());
  for (const [pattern, what] of [
    [/escalation get <ref>/, 'escalation get <ref> <escalation>'],
    [/issue read <ref>/, 'issue read <ref>[,<ref>…]'],
    [/issue read[^`]*--productKey <KEY> --projectId <id>/, 'issue read --productKey <KEY> --projectId <id>'],
    [/--parts/, '--parts'],
  ]) assert.match(text, pattern, `the rule does not name ${what}`);
});

// Catches: no help check, a version number compared, or a check before every read.
test('the rule: asks the command\'s help, once a session', { skip: R }, () => {
  has(blocks(rule()), [/--help\b/, /\bonce (a|per|each|every|in a) session\b/i], 'the help check, once a session');
  has(blocks(rule()), [/--help\b/, /\bissue read\b|\b(both|each|either) (commands?|reads?)\b|\bsmall reads?\b/i], 'what the help check is for');
});

// Catches: no fallback for an issue.
test('the rule: where the small reads are missing, an issue is read with issue get', { skip: R }, () => {
  has(sentences(rule()), [/\b(without|missing|lacks?|not there|older|unavailable|does not have|neither)\b/i, /\bissue get\b/],
    'the fallback for an issue');
});

// Catches: the plan's address sent to issue get, or project get with no place to look for the question.
test('the rule: where they are missing, a plan\'s address is read with project get, never issue get', { skip: R }, () => {
  has(blocks(rule()), [/\bplan's address\b|\bplan address\b|\baddress of a plan\b/i, /\bproject get\b/, /plan\.questions\[\]/],
    'a plan\'s address is read with project get, plan.questions[]');
  has(sentences(rule()), [/\bissue get\b/, /\bnot_found\b|\bnever\b|\bnot\b/i, /\baddress\b|\bthere\b/i],
    'issue get is not for that address');
  for (const s of sentences(rule())) {
    if (/\bplan('s)? address\b|\baddress of a plan\b/i.test(s) && /\bissue get\b/.test(s)) {
      assert.match(s, /\bnot_found\b|\bnever\b|\bnot\b/i, `sends a plan's address to issue get: ${s}`);
    }
  }
});

// Catches: the rule covering only the two new call sites; the issue get sentences rewritten or called dead.
test('the rule: wherever a skill reads a field with issue get, the small read takes its place and the sentence is the fallback', { skip: R }, () => {
  has(blocks(rule()), [
    /\b(wherever|anywhere|every (sentence|place)|each (sentence|place))\b/i,
    /issue get <ref>/,
    /\b(small read|issue read)\b[^.]*\b(takes (its|the) place|replaces|in its place|instead)\b|\b(use|read) (the small read|`?issue read`?)[^.]*\b(instead|in its place)\b/i,
    /\bfallback\b/i,
  ], 'the small read takes the place of issue get <ref>, and the sentence stays as the fallback');
});

// Catches: a reader looking for issue.status at the top level of the small read.
test('the rule: a part has the same path in both, inside items[] in the small read', { skip: R }, () => {
  has(blocks(rule()), [/\bsame (path|key|name and path)\b/i, /items\[\]/], 'the same path, inside items[]');
});

// Catches: a field put in the wrong part, so the agent asks for a part that does not hold it.
for (const [field, part] of [['issue.branch', 'fields'], ['issue.status', 'fields'], ['issue.description', 'description'], ['escalations[].answer', 'escalations']]) {
  test(`the rule: ${field} is in the part ${part}`, { skip: R }, () => {
    const holding = clauses(rule()).filter((c) => c.includes(`\`${field}\``));
    assert.ok(holding.length, `the rule does not place ${field}`);
    assert.ok(holding.some((c) => c.includes(`\`${part}\``)), `${field} is not said to be in \`${part}\`: ${holding.join(' / ')}`);
    const others = ['fields', 'description', 'comments'].filter((p) => p !== part && p !== 'comments');
    for (const c of holding) {
      for (const other of others) assert.ok(!c.includes(`\`${other}\``), `${field} is put in \`${other}\`: ${c}`);
    }
  });
}

// Catches: one answer read with the whole escalations part and no mention of escalation get.
test('the rule: one answer may be read with escalation get', { skip: R }, () => {
  has(clauses(rule()), [/escalations\[\]\.answer/, /escalation get/], 'escalation get for one answer');
});

// Catches: iterations, totals, comments or thread left out, or put under fields.
for (const name of ['iterations', 'totals', 'comments', 'thread']) {
  test(`the rule: ${name} is in the part of its own name`, { skip: R }, () => {
    const field = new RegExp(`\`${name}(\\[\\])?\``, 'g');
    const own = /\b(own name|same name|of that name|their names?|named (after|like))\b/i;
    const holding = clauses(rule()).filter((c) => c.match(field));
    assert.ok(holding.some((c) => own.test(c) || c.match(field).length >= 2),
      `the rule does not say ${name} is in the part \`${name}\`: ${holding.join(' / ') || 'not named'}`);
    for (const c of holding) assert.doesNotMatch(c, /`fields`/, `${name} is put in \`fields\``);
  });
}

// Catches: a skill's first read of its issue turned into many small reads.
test('the rule: a skill\'s first read of its own issue stays on issue get', { skip: R }, () => {
  has(sentences(rule()), [/\bfirst read\b/i, /\bissue get\b/, /\b(stays?|remains?|keeps?|is still)\b/i], 'the first read stays on issue get',
    [/\b(does|do) not (stay|remain)\b|\bno longer\b/i]);
});

// Catches: a jq or node filter given the small read's JSON, which has items[] at the top.
test('the rule: a command piped into a filter stays on issue get, unless the skill prints a small-read form', { skip: R }, () => {
  has(blocks(rule()), [/\bpip(e|es|ed)\b[^.]*\bfilter\b/i, /\bissue get\b/, /\b(stays?|remains?|keeps?|so does)\b/i, /\bunless\b/i],
    'the piped command stays on issue get', [/\b(does|do) not (stay|remain)\b|\bno longer\b/i]);
});

// Catches: a page or a left-over ref dropped, and the half answer taken for all of it.
test('the rule: says when a small read is not complete, and what then', { skip: R }, () => {
  has(blocks(rule()), [/`notFound`/, /`unknownParts`/, /`rest`/, /`next`/, /\bnot (null|`null`)/i,
    /\bnot complete\b|\bincomplete\b/i, /\bgo(es)? on\b|\bfollow|\bread(s)? (the rest|on)\b/i, /\bstops?\b/i],
  'notFound, unknownParts, rest and a next that is not null mean the read is not complete');
});

// ---------------------------------------------------------------- the agents

// Every command of a text: its inline code spans and the lines of its fenced blocks.
function commands(text) {
  const found = [];
  const rest = text.replace(/^\s*```[^\n]*\n([\s\S]*?)^\s*```/gm, (_, body) => {
    found.push(...body.replace(/\\\n/g, ' ').split('\n'));
    return '\n';
  });
  for (const m of rest.matchAll(/`([^`]+)`/g)) found.push(m[1]);
  return found.map(norm);
}
const partsOf = (command) => (/--parts[ =]([A-Za-z,]+)/.exec(command)?.[1].split(',') ?? []).sort().join(',');
const readWith = (text, parts, more = []) => commands(text).some(
  (c) => /\bissue read\b/.test(c) && partsOf(c) === [...parts].sort().join(',') && more.every((r) => r.test(c)));

const D = 'red-test-AC-2: the divergence reviewer does not use the small reads';

// Catches: parts missing or added; a plain (summary) output, which leaves fields out.
test('divergence reviewer: reads a plan\'s stories and tasks by project, with fields and description, as JSON', { skip: D }, () => {
  assert.ok(readWith(DR, ['fields', 'description'], [/--productKey <KEY>/, /--projectId <id>/, /--json\b/]),
    'no `issue read --productKey <KEY> --projectId <id> --parts fields,description --json`');
});

// Catches: the first 50 issues taken for the whole project.
test('divergence reviewer: follows next to the end of the project, which comes in pages of 50', { skip: D }, () => {
  has(sentences(DR), [/`next`/, /--after\b|\bfollow|\buntil\b|\bto (its|the) end\b/i], 'follow next', [/\b(not|never|no need to|need not|not have to) follow/i]);
  has(blocks(DR), [/\b50\b/, /\bpages?\b/i, /\bto (its|the) end\b|\buntil\b[^.]*\bnull\b|\bevery page\b|\ball (the |its )?pages\b/i],
    'pages of 50, read to the end');
});

// Catches: comments and escalations read with every whole issue, or not read; thread forgotten.
test('divergence reviewer: reads a story\'s comments and escalations by their parts, and thread where a step needs it', { skip: D }, () => {
  has(blocks(DR), [/--parts[ =](comments,escalations|escalations,comments)\b/, /\bstor(y|y's|ies)\b/i, /`thread`/],
    '--parts comments,escalations for a story, and thread where needed');
});

// Catches: a verdict given on half a project.
test('divergence reviewer: gives no verdict on a read that is not complete', { skip: 'red-test-TC-3: the text does not say when a read is not complete' }, () => {
  has(blocks(DR), [/`next`/, /`rest`/, /`unknownParts`/, /`notFound`/,
    /\bnot (null|empty|`null`)|\bnon-empty\b|\bnot followed\b|\bdid not follow\b/i,
    /\bno verdict\b|\b(do not|don't|never|must not) (give|return) (a |any )?verdict\b|\bstops? (you )?(as|like) (for )?an item\b/i],
  'no verdict with next, rest, unknownParts or notFound left');
});

// Catches: Leeway's fingerprint copied into the read log.
test('divergence reviewer: its fingerprint is its own hash, never Leeway\'s fingerprint', { skip: 'red-test-TC-3: the text does not tell the two fingerprints apart' }, () => {
  has(sentences(DR), [/`fingerprint`|\bfingerprint\b/i, /\bLeeway's\b|\bthe item's\b|\bof an item\b/, /\bnever\b|\bnot\b/i],
    'never Leeway\'s fingerprint');
});

const fingerprintPart = () => {
  const from = DR.indexOf('**Fingerprint command**');
  const to = DR.indexOf('\n## Re-review');
  assert.ok(from >= 0 && to > from, 'no "Fingerprint command" before "Re-review"');
  return DR.slice(from, to);
};

// Catches: the hash still taken by reading each whole issue again.
test('divergence reviewer: the fingerprint command takes items[].issue.description from the issue read already made', { skip: D }, () => {
  has(blocks(fingerprintPart()), [/items\[\](\.issue\.description)?/, /\bissue read\b/, /\balready\b|\b(read|answer)`? (that )?you (made|have)\b|\bmade above\b|\bsame (read|answer)\b/i],
    'the fingerprint is computed from the issue read already made');
  assert.match(norm(fingerprintPart()), /issue\.description/);
});

const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 12);
const DESCRIPTIONS = ['## What to build\nA "quoted" $line, `ticks` and é.\n', 'second\n\n- it\'s two\n'];
// The shape CLI 0.3.0 prints; Leeway's own fingerprint is a value that must not come out.
const answer = {
  items: DESCRIPTIONS.map((description, i) => ({
    ref: `LWY-${i + 1}`, fingerprint: `leeway-own-${i}`, changed: true,
    issue: { ref: `LWY-${i + 1}`, title: 't', description },
  })),
  notFound: [], unknownParts: [], rest: [], next: null,
};
// The single-quoted script of each `node -e` in the fingerprint part.
const scripts = () => [...fingerprintPart().matchAll(/node -e '([^']+)'/g)].map((m) => m[1]);
const node = (script, args, input = '') => spawnSync(process.execPath, ['-e', script, ...args], { input, encoding: 'utf8', timeout: 10_000 });

// Catches: a command that hashes the first item only, adds a newline, or hashes the JSON string or Leeway's value.
// The command is run with the `issue read` answer on stdin and the item's ref as its one argument, which it may ignore.
test('divergence reviewer: run on an issue read answer, the fingerprint command gives each description\'s own hash', { skip: D }, () => {
  const reading = scripts().filter((s) => /\bitems\b/.test(s));
  assert.ok(reading.length, 'no `node -e \'…\'` in the fingerprint part reads `items` of an issue read answer');
  for (const script of reading) {
    for (const [i, description] of DESCRIPTIONS.entries()) {
      const r = node(script, [`LWY-${i + 1}`], JSON.stringify(answer));
      assert.equal(r.status, 0, r.stderr);
      assert.ok(r.stdout.includes(sha(description)), `LWY-${i + 1}: ${sha(description)} is not in: ${r.stdout}`);
      assert.ok(!r.stdout.includes('leeway-own'), `prints Leeway's fingerprint: ${r.stdout}`);
    }
  }
});

// The same value as from an issue get answer: the command given today, on `.issue.description`.
test('divergence reviewer: the command that takes the text as $1 gives the hash of issue.description (guard)', { skip: 'red-test-AC-2: guard, holds today' }, () => {
  const script = scripts().find((s) => s.includes('process.argv[1]') && s.includes('update(process.argv[1])'));
  assert.ok(script, 'the command that hashes $1 is gone');
  for (const description of DESCRIPTIONS) {
    const got = JSON.parse(JSON.stringify({ issue: { description } })).issue.description;
    assert.equal(node(script, [got]).stdout.trim(), sha(description));
  }
});

const NO_SMALL_READ = /\b(without|missing|lacks?|not there|older|unavailable|does not have|unknown command|fails|exits? (2|non-zero)|fallback|otherwise|where (it|there) is no)\b/i;
// The unit must be about the small read's absence, not any sentence that says `issue get`.
const namesFallback = (text) => has(blocks(text), [/\bissue read\b/, /\bissue get\b/, /--help\b/, NO_SMALL_READ],
  'its own fallback: check `issue read --help`, and use `issue get` where that read is missing');

// Catches: the agent, which does not read PROCESS.md, left with a command an older CLI does not have.
test('divergence reviewer: names its own fallback', { skip: 'red-test-AC-3: the agent names no fallback for issue read' }, () => {
  namesFallback(DR);
});

for (const [name, text, id] of [['implementer', IMPL, 'implementer'], ['reviewer', REV, 'reviewer']]) {
  // Catches: a part left out (no comments: no technical criteria; no iterations: no earlier rounds), or plain output.
  test(`${id}: reads its task with the five parts, as JSON`, { skip: `red-test-AC-2: the ${name} does not use the small read` }, () => {
    assert.ok(readWith(text, ['fields', 'description', 'comments', 'escalations', 'iterations'], [/--server <server>/, /--json\b/]),
      'no `issue read <ref> --parts fields,description,comments,escalations,iterations` with --server and --json');
    has(blocks(text), [/\b(your|the) task\b/i, /\bissue read\b|--parts\b/], 'that read is for the task');
  });

  test(`${id}: names its own fallback`, { skip: 'red-test-AC-3: the agent names no fallback for issue read' }, () => {
    namesFallback(text);
  });

  // Catches: the issue get read reworded away, so that an older CLI has none.
  test(`${id}: still prints the issue get read (guard)`, { skip: 'red-test-AC-3: guard, holds today' }, () => {
    assert.ok(commands(text).includes('<cli> --server <server> issue get <ref> --json'));
  });
}
