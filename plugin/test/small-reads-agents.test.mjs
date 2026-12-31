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
// Paragraphs and list items; sentences within one; clauses also split at ";", at table rows and before the next
// part name that starts a statement of its own (", `description` holds").
const blocks = (text) => text.split(/\n\s*\n|\n(?=\s*(?:- |\d+\. ))/).map(norm).filter(Boolean);
// Paragraphs with their lists: a list stays with the line that introduces it.
const paragraphs = (text) => text.replace(/:[ \t]*\n\s*\n(?=\s*(?:- |\d+\. ))/g, ':\n').split(/\n\s*\n/).map(norm).filter(Boolean);
const sentencesOf = (unit) => unit.split(/(?<=[.!?])\s+/);
const sentences = (text) => blocks(text).flatMap(sentencesOf);
const NEXT_PART = /,\s+(?:and\s+|while\s+)?(?=`(?:fields|description|comments|escalations|iterations|totals|thread)` (?:holds?|has|carries|gives|contains|covers)\b)/;
const clauses = (text) => text.split(/\n\s*\n|\n(?=\s*(?:- |\d+\. |\|))/).map(norm)
  .flatMap((b) => b.split(/;\s+|(?<=[.!?])\s+/)).flatMap((c) => c.split(NEXT_PART));

// Some one unit matches every pattern in `all` and none in `none`. A pattern is anything with `test`.
function has(units, all, what, none = []) {
  assert.ok(units.some((u) => all.every((r) => r.test(u)) && !none.some((r) => r.test(u))), `missing: ${what}`);
}
// A pattern built from a test of each sentence of a unit.
const someSentence = (match) => ({ test: (unit) => sentencesOf(unit).some(match) });

// The words that turn an instruction round.
const NO = "(?:never|not|don't|doesn't|need not|no need to|nor)";
// A sentence that says not to run `command`, with no condition that limits it.
const forbids = (command) => {
  const order = new RegExp(`\\b${NO}\\s+(?:to\\s+)?(?:use|run|call|read)\\b[^.,:;]{0,60}(?:${command})`, 'i');
  return someSentence((s) => order.test(s) && !/\b(where|when|if|without|unless|for|before)\b/i.test(s));
};

// How a text says that a read is not there.
const NO_SMALL_READ = /\b(without|missing|lacks?|not there|older|unavailable|not available|does not have|does not list|no such command|unknown command|fails?|not (exit )?0|exits? (with )?(2|non-zero)|fallback|otherwise|where (it|there) is no)\b/i;
const FORBIDS_GET = [
  new RegExp(`\\b${NO}\\s+(?:to\\s+)?(?:use|read|run|call|fall(?:ing)? back)\\b[^.,:;]{0,40}\\bissue get\\b`, 'i'),
  /\b(never|not|no|nor)\s+(with |by |to )?`?(<cli> [^`]*)?issue get\b/i,
  /\bissue get\b`?[^.,:;]{0,20}\b(is|are|be)\s+(not|never|no)\b/i,
  /\bwithout\b[^.,:;]{0,10}\bissue get\b/i,
];
// A sentence that takes the fallback away. Not one that keeps `issue get` off a plan's address, or off a CLI that
// has the small read.
const forbidsGet = someSentence((s) => FORBIDS_GET.some((r) => r.test(s))
  && !/\b(address|is there|exists|works|succeeds|exits 0)\b/i.test(s)
  && (NO_SMALL_READ.test(s) || !/\bissue read\b/.test(s)));
const NOT_FAILING = /\b(not|never) fails?\b/i;

// ---------------------------------------------------------------- PROCESS.md

const rule = () => {
  const text = section(processText, '## How the plugin reaches Leeway');
  assert.ok(text, 'PROCESS.md has no section "How the plugin reaches Leeway"');
  return text;
};
const R = 'red-test-TC-3: PROCESS.md has no rule on small reads';

// Catches: the two commands offered as extra reads, with nothing saying to read less.
test('the rule: read only what the step uses', { skip: R }, () => {
  has(sentences(rule()), [/\bonly\b[^.]{0,40}\bstep\b[^.]{0,20}\b(uses|needs)\b|\bwhat (the|a|that|each|this) step (uses|needs)\b[^.]{0,20}\b(nothing|no) (more|else)\b/i],
    'read only what the step uses', [new RegExp(`\\b${NO}\\b[^.,:;]{0,25}\\bonly\\b`, 'i'), /\bmore than only\b/i]);
});

// Catches: only one of the two commands; the project form left out; no way to name parts; a command ruled out.
test('the rule: names both small reads, with the parts and the project form', { skip: R }, () => {
  const text = norm(rule());
  for (const [pattern, what] of [
    [/escalation get <ref>/, 'escalation get <ref> <escalation>'],
    [/issue read <ref>/, 'issue read <ref>[,<ref>…]'],
    [/issue read[^`]*--productKey <KEY> --projectId <(id|projectId)>/, 'issue read --productKey <KEY> --projectId <id>'],
    [/--parts/, '--parts'],
  ]) assert.match(text, pattern, `the rule does not name ${what}`);
  for (const s of sentences(rule())) {
    assert.ok(!forbids('\\bissue read\\b|\\bescalation get\\b').test(s), `rules a small read out: ${s}`);
  }
});

// Catches: no help check, a version number compared, or a check before every read.
test('the rule: asks the command\'s help, once a session', { skip: R }, () => {
  const againstIt = [
    someSentence((s) => new RegExp(`\\b${NO}\\b[^.,:;]{0,30}(\\bonce\\b|--help)`, 'i').test(s) && !/\bmore than once\b/i.test(s)),
    /(?<!\b(not|never) )\bbefore (every|each) (small )?(read|call)\b/i,
  ];
  has(blocks(rule()), [/--help\b/, /\bonce\b[^.]{0,40}\bsession\b/i], 'the help check, once a session', againstIt);
  has(blocks(rule()), [/--help\b/, /\bissue read\b|\b(both|each|either) (commands?|reads?)\b|\bsmall reads?\b/i], 'what the help check is for', againstIt);
});

// Catches: no fallback for an issue, or one that is ruled out.
test('the rule: where the small reads are missing, an issue is read with issue get', { skip: R }, () => {
  has(sentences(rule()), [NO_SMALL_READ, /\bissue get\b/], 'the fallback for an issue', [forbidsGet, NOT_FAILING]);
});

// Not for that address: the negation belongs to `issue get`.
const NOT_GET = /\b(never|not|rather than|instead of)\s+(with |use |by )?`?(<cli> [^`]*)?issue get\b|\bissue get\b`?[^.,;]{0,30}\b(not_found|never|cannot|can't|does not|is not|fails|no)\b/i;
const GET_FINDS_IT = /\b(does not|doesn't|never) (answer|return|say)s?\b[^.,;]{0,10}not_found/i;

// Catches: the plan's address sent to issue get, or project get with no place to look for the question.
test('the rule: where they are missing, a plan\'s address is read with project get, never issue get', { skip: R }, () => {
  has(blocks(rule()), [/\bplan's address\b|\bplan address\b|\baddress of a plan\b/i, /\bproject get\b/, /plan\.questions\[\]/],
    'a plan\'s address is read with project get, plan.questions[]',
    [new RegExp(`\\b${NO}\\b[^.,:;]{0,20}\\bproject get\\b`, 'i')]);
  has(sentences(rule()), [/\bissue get\b/, NOT_GET, /\baddress\b|\bthere\b/i], 'issue get is not for that address', [GET_FINDS_IT]);
  for (const s of sentences(rule())) {
    if (/\bplan('s)? address\b|\baddress of a plan\b/i.test(s) && /\bissue get\b/.test(s)) {
      assert.match(s, NOT_GET, `sends a plan's address to issue get: ${s}`);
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
  ], 'the small read takes the place of issue get <ref>, and the sentence stays as the fallback', [
    /\b(never|no longer|does not|doesn't) (takes?|replaces?)\b/i,
    /\b(not|never|no longer|no)\b[^.,:;]{0,20}\bfallback\b/i,
    forbids('\\bissue read\\b|\\bsmall read\\b'),
  ]);
});

// Catches: a reader looking for issue.status at the top level of the small read.
test('the rule: a part has the same path in both, inside items[] in the small read', { skip: R }, () => {
  has(blocks(rule()), [/\bsame (paths?|keys?|place|names?|name and path)\b|\bown keys\b/i, /items\[\]/], 'the same path, inside items[]',
    [/\b(not|never|no)\b[^.,:;]{0,20}\b(same|own keys)\b/i]);
});

const PARTS = ['fields', 'description', 'comments', 'escalations', 'iterations', 'totals', 'thread'];
// "not in `fields`" says where a field is not: it places it nowhere.
const placed = (clause) => clause.replace(new RegExp(`\\b(?:not|never)(?: in| under)?(?: the)?(?: part)? \`(?:${PARTS.join('|')})\``, 'g'), '');
const deniedIn = (part) => new RegExp(`\\b(?:not|never)(?: in| under)?(?: the)?(?: part)? \`${part}\`|\`${part}\`[^,:;]{0,10}\\b(?:not|never)\\b`, 'i');

// Catches: a field put in the wrong part, so the agent asks for a part that does not hold it.
for (const [field, part] of [['issue.branch', 'fields'], ['issue.status', 'fields'], ['issue.description', 'description'], ['escalations[].answer', 'escalations']]) {
  test(`the rule: ${field} is in the part ${part}`, { skip: R }, () => {
    const holding = clauses(rule()).filter((c) => c.includes(`\`${field}\``));
    assert.ok(holding.length, `the rule does not place ${field}`);
    assert.ok(holding.some((c) => c.includes(`\`${part}\``) && !deniedIn(part).test(c)),
      `${field} is not said to be in \`${part}\`: ${holding.join(' / ')}`);
    const others = ['fields', 'description'].filter((p) => p !== part);
    for (const c of holding) {
      for (const other of others) assert.ok(!placed(c).includes(`\`${other}\``), `${field} is put in \`${other}\`: ${c}`);
    }
  });
}

// Catches: one answer read with the whole escalations part and no mention of escalation get.
test('the rule: one answer may be read with escalation get', { skip: R }, () => {
  has(clauses(rule()), [/escalations\[\]\.answer/, /escalation get/], 'escalation get for one answer',
    [/\b(never|not|don't|cannot|no)\b[^,:]{0,30}escalation get\b|escalation get\b`?[^,:]{0,20}\b(not|never|cannot)\b/i]);
});

// Catches: iterations, totals, comments or thread left out, or put under fields.
for (const name of ['iterations', 'totals', 'comments', 'thread']) {
  test(`the rule: ${name} is in the part of its own name`, { skip: R }, () => {
    const field = new RegExp(`\`${name}(\\[\\])?\``, 'g');
    const own = /\b(own name|same name|of that name|their names?|named (after|like)|of (its|their) own)\b/i;
    const denied = new RegExp(`\\b(not|never|no)\\b[^,:]{0,20}\\b(own name|same name|of that name|of (its|their) own|part of)|\\b(not|never) in \`${name}\``, 'i');
    const holding = clauses(rule()).filter((c) => c.match(field));
    assert.ok(holding.some((c) => (own.test(c) || c.match(field).length >= 2) && !denied.test(c)),
      `the rule does not say ${name} is in the part \`${name}\`: ${holding.join(' / ') || 'not named'}`);
    for (const c of holding) assert.ok(!placed(c).includes('`fields`'), `${name} is put in \`fields\`: ${c}`);
  });
}

// An `issue read` that the sentence does not set aside.
const TAKES_READ = /(?<!\b(not|never|than|instead of) (an |a |the )?`?)\bissue read\b/;
const NOT_STAYING = /\b(does|do) not (stay|remain)\b|\bno longer\b|\bnever (stays?|remains?)\b|\bnot be\b/i;

// Catches: a skill's first read of its issue turned into many small reads.
test('the rule: a skill\'s first read of its own issue stays on issue get', { skip: R }, () => {
  has(clauses(rule()), [/\bfirst\b/i, /\bissue get\b/, /\b(stays?|remains?|keeps?|still|is|uses?|reads?|with)\b/i],
    'the first read stays on issue get', [NOT_STAYING, /\b(never|not)\b[^.]{0,10}\bissue get\b/i, TAKES_READ]);
});

// Catches: a jq or node filter given the small read's JSON, which has items[] at the top.
test('the rule: a command piped into a filter stays on issue get, unless the skill prints a small-read form', { skip: R }, () => {
  has(blocks(rule()), [/\bpip(e|es|ed|ing)\b[^.]*\bfilter\b/i, /\bissue get\b/, /\b(stays?|remains?|keeps?|so does|still|goes on)\b/i, /\bunless\b/i],
    'the piped command stays on issue get', [
      NOT_STAYING,
      /\b(never|not)\b[^.]{0,10}\bissue get\b/i,
      /\b(stays?|remains?|keeps?)\b[^.,]{0,15}\bissue read\b/i,
      /\bunless\b[^.]*\b(no|not)\b[^.,]{0,20}\b(small|form)/i,
    ]);
});

// Catches: a page or a left-over ref dropped, and the half answer taken for all of it.
test('the rule: says when a small read is not complete, and what then', { skip: R }, () => {
  has(blocks(rule()), [/`notFound`/, /`unknownParts`/, /`rest`/, /`next`/, /\bnot (null|`null`)|\bnon-null\b/i,
    /\bnot (a )?complete\b|\bincomplete\b/i, /\bgo(es)? on\b|\bfollow|\bread(s)? (the rest|on)\b/i, /\bstops?\b/i],
  'notFound, unknownParts, rest and a next that is not null mean the read is not complete', [
    /\bnot incomplete\b|\b(does not|doesn't|never) means?\b/i,
    new RegExp(`\\b${NO}\\s+(to\\s+)?(follow|stop)\\b`, 'i'),
  ]);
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
const keepsRead = (text) => {
  for (const s of sentences(text)) assert.ok(!forbids('\\bissue read\\b|--parts\\b').test(s), `rules the small read out: ${s}`);
};

const D = 'red-test-AC-2: the divergence reviewer does not use the small reads';

// Catches: parts missing or added; a plain (summary) output, which leaves fields out.
test('divergence reviewer: reads a plan\'s stories and tasks by project, with fields and description, as JSON', { skip: D }, () => {
  assert.ok(readWith(DR, ['fields', 'description'], [/--productKey <KEY>/, /--projectId <(id|projectId)>/, /--json\b/]),
    'no `issue read --productKey <KEY> --projectId <id> --parts fields,description --json`');
  keepsRead(DR);
});

// Catches: the first 50 issues taken for the whole project.
test('divergence reviewer: follows next to the end of the project, which comes in pages of 50', { skip: D }, () => {
  has(sentences(DR), [/`next`/, /--after\b|\bfollow|\buntil\b|\bto (its|the) end\b/i], 'follow next', [
    new RegExp(`\\b(?:${NO}|not have to)\\s+(?:to\\s+)?(?:follow|pass(?:ing)? \`?--after)`, 'i'),
    new RegExp(`\\b${NO}\\b[^.,:;]{0,15}\\bto (its|the) end\\b`, 'i'),
  ]);
  has(blocks(DR), [/\b50\b/, /\bpages?\b/i, /\bto (its|the) end\b|\buntil\b[^.]*\bnull\b|\bevery page\b|\ball (the |its )?pages\b/i],
    'pages of 50, read to the end', [
      new RegExp(`\\b${NO}\\s+(to\\s+)?(read|follow|fetch|go)\\b[^.,:;]{0,25}\\b(to (its|the) end|every page|all (the |its )?pages)\\b`, 'i'),
      /\bonly the first page\b/i,
    ]);
});

const storyParts = { test: (unit) => [...unit.matchAll(/--parts[ =]([A-Za-z,]+)/g)]
  .some((m) => ['comments', 'escalations'].every((p) => m[1].split(',').includes(p))) };

// Catches: comments and escalations read with every whole issue, or not read; thread forgotten.
test('divergence reviewer: reads a story\'s comments and escalations by their parts, and thread where a step needs it', { skip: D }, () => {
  has(blocks(DR), [storyParts, /\bstor(y|y's|ies)\b/i, /`thread`|--parts[ =][A-Za-z,]*\bthread\b/],
    '--parts comments,escalations for a story, and thread where needed', [
      new RegExp(`\\b${NO}\\b[^.,:;]{0,40}--parts\\b`, 'i'),
      someSentence((s) => new RegExp(`\\b(${NO}|no)\\b[^.,:;]{0,20}\`thread\`|\`thread\`[^.,:;]{0,20}\\b(not|never)\\b`, 'i').test(s)
        && !/\b(unless|otherwise|only)\b/i.test(s)),
    ]);
});

const SOMETHING_LEFT = /\bnot (null|empty|`null`)|\bnon-empty\b|\bnon-null\b|\bnot followed\b|\bdid not follow\b/i;

// Catches: a verdict given on half a project.
test('divergence reviewer: gives no verdict on a read that is not complete', { skip: 'red-test-TC-3: the text does not say when a read is not complete' }, () => {
  has(paragraphs(DR), [/`next`/, /`rest`/, /`unknownParts`/, /`notFound`/, SOMETHING_LEFT,
    /\bno verdict\b|\b(do not|don't|never|must not) (give|return) (a |any )?verdict\b|\bstops? (you )?(as|like) (for )?an item\b/i],
  'no verdict with next, rest, unknownParts or notFound left', [
    /\b(may|can|still|should)\b[^.]{0,15}\bgive (a|your|the) verdict\b/i,
    /\b(not|never|n't) stops? you\b/i,
    /\b(need not|no need to|not necessary to)\b[^.,:;]{0,20}\b(stop|withhold)/i,
  ]);
});

const THEIRS = "(?:\\bLeeway's\\b|\\bitem's\\b|\\bof an item\\b|\\beach item\\b|\\bitems\\[\\]\\.fingerprint\\b)";
// Up to the end of the clause: a lone comma ends it, a pair of commas around an aside does not.
const SAME_CLAUSE = '(?:[^:;.,]|\\.(?!\\s)|,[^.,:;]*,)*';
const DENIES_THEIRS = new RegExp(`\\b(never|not)\\b${SAME_CLAUSE}${THEIRS}|${THEIRS}${SAME_CLAUSE}\\b(never|not|different)\\b`, 'i');
const USES_THEIRS = [
  new RegExp(`(^|[.:;,]\\s*|\\b(and|but|then)\\s+)(put|copy|use|record|take|write)\\b[^.:;]{0,40}${THEIRS}`, 'i'),
  new RegExp(`\\b(never|not)\\b[^.:;]*\\byour own\\b[^.:;]*\\b(instead of|rather than|but)\\b[^.:;]*${THEIRS}`, 'i'),
  /\b(not|never) your own\b/i,
];

// Catches: Leeway's fingerprint copied into the read log.
test('divergence reviewer: its fingerprint is its own hash, never Leeway\'s fingerprint', { skip: 'red-test-TC-3: the text does not tell the two fingerprints apart' }, () => {
  has(sentences(DR), [/\bfingerprint\b/i, DENIES_THEIRS], 'never Leeway\'s fingerprint', USES_THEIRS);
});

const fingerprintPart = () => {
  const from = DR.indexOf('**Fingerprint command**');
  const to = DR.indexOf('\n## Re-review');
  assert.ok(from >= 0 && to > from, 'no "Fingerprint command" before "Re-review"');
  return DR.slice(from, to);
};

// Catches: the hash still taken by reading each whole issue again.
test('divergence reviewer: the fingerprint command takes items[].issue.description from the issue read already made', { skip: D }, () => {
  has(blocks(fingerprintPart()), [/items\[\](\.issue\.description)?/, /\bissue read\b/,
    /\balready\b|\b(read|answer)`? (that )?you (made|have|ran)\b|\bmade above\b|\bsame (read|answer)\b|\bfrom that\b|\byou ran\b/i],
  'the fingerprint is computed from the issue read already made', [
    /\b(never|not|don't)\s+(take|use|reuse)\b(?:[^.:;]|\.(?!\s)){0,80}(issue read|\balready\b|\banswer\b)/i,
    /(?<!\b(not|never|don't|no need to|nor|without|than) )\bread(ing)? (each|every|the)\b[^.]{0,30}\b(again|anew|afresh)\b/i,
    /(?<!\b(not|never|no|than|without) (a |an )?)\b(new|fresh|second|another) (`?issue )?read\b/i,
  ]);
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

// The sentences of today's text that read with issue get or project get, word for word: the fallback.
const GET_SENTENCES = [
  'The story\'s `thread`, which `issue get` returns, is Leeway\'s record and not the planner\'s',
  '`leeway --json issue get <ref>`, and `leeway --json project get <KEY> <projectId>` for a project.',
  'you read from `<cli> --server <server> --json project get <KEY> <projectId>`, in `plan.updates[]`, newest first, by the same openings.',
  '`issue get` answers `not_found` to that address.',
  '`leeway --json issue get <ref>` returns it (`issue.description`)',
  'A plan\'s row is read with `leeway --server <server> project get <KEY> <project> --json`, and its text is `project.description`.',
  'by piping `leeway --server <server> issue get <ref> --json` through a `node -e` that reads `.issue.description` and hashes it',
  'Check them against the project (`project get`, `issue list`).',
  '`issue get` gives them, and so does `project get`, in `plan.questions[]`.',
];

// Catches: a sentence with issue get or project get reworded to the small read, so that an older CLI has none.
test('divergence reviewer: keeps its sentences that read with issue get and project get (guard)', { skip: 'red-test-AC-3: guard, holds today' }, () => {
  const text = norm(DR);
  for (const sentence of GET_SENTENCES) assert.ok(text.includes(sentence), `reworded or gone: ${sentence}`);
  assert.ok(commands(DR).includes('leeway --json issue get <ref>'), 'no `leeway --json issue get <ref>`');
  assert.ok(commands(DR).includes('leeway --json project get <KEY> <projectId>'), 'no `leeway --json project get <KEY> <projectId>`');
  assert.match(norm(fingerprintPart()), /issue get <ref> --json/, 'the fingerprint part has no by-pipe fallback');
});

// The unit must be about the small read's absence, not any sentence that says `issue get`.
const namesFallback = (text) => has(blocks(text), [/\bissue read\b/, /\bissue get\b/, /--help\b/, NO_SMALL_READ],
  'its own fallback: check `issue read --help`, and use `issue get` where that read is missing', [forbidsGet, NOT_FAILING]);

// Catches: the agent, which does not read PROCESS.md, left with a command an older CLI does not have.
test('divergence reviewer: names its own fallback', { skip: 'red-test-AC-3: the agent names no fallback for issue read' }, () => {
  namesFallback(DR);
});

// "anything in it": the condition is that the list holds something, however it is put.
const HOLDS_SOMETHING = /\bnot (be(en)? )?empty\b|\bnon-empty\b|\b(anything|something)\b|\b(holds?|lists?|names?|has|contains?) (a|an|any|one)\b|\b(a|an|any)\b[^.,]{0,15}\bin `(notFound|unknownParts|rest)`/i;

for (const [name, text, id] of [['implementer', IMPL, 'implementer'], ['reviewer', REV, 'reviewer']]) {
  // Catches: a part left out (no comments: no technical criteria; no iterations: no earlier rounds), or plain output.
  test(`${id}: reads its task with the five parts, as JSON`, { skip: `red-test-AC-2: the ${name} does not use the small read` }, () => {
    assert.ok(readWith(text, ['fields', 'description', 'comments', 'escalations', 'iterations'], [/--server <server>/, /--json\b/]),
      'no `issue read <ref> --parts fields,description,comments,escalations,iterations` with --server and --json');
    has(blocks(text), [/\b(your|the) (own )?task\b|\bthis task\b|\byour issue\b|\bthe issue you\b/i, /\bissue read\b|--parts\b/], 'that read is for the task');
    keepsRead(text);
  });

  test(`${id}: names its own fallback`, { skip: 'red-test-AC-3: the agent names no fallback for issue read' }, () => {
    namesFallback(text);
  });

  // Catches: a task read with something left out of it, and worked on as if it were whole.
  test(`${id}: takes a small read with notFound, unknownParts or rest for incomplete, and reads with issue get`, { skip: `red-test-TC-3: the ${name} does not say when its read is not complete` }, () => {
    has(paragraphs(text), [/`notFound`/, /`unknownParts`/, /`rest`/, HOLDS_SOMETHING,
      /\bnot (a |the )?(complete|whole|full)\b|\bincomplete\b|\bpartial\b|\bcut short\b/i, /\bissue get\b/],
    'something in notFound, unknownParts or rest: not complete, read the issue with issue get', [
      forbidsGet,
      /\bnot incomplete\b|\b(does not|doesn't|never) means?\b/i,
      /\b(is|are) empty\b/i,
      /\b(not|never)\s+(with |by )?`?issue get\b/i,
    ]);
  });

  // Catches: the issue get read reworded away, so that an older CLI has none.
  test(`${id}: still prints the issue get read (guard)`, { skip: 'red-test-AC-3: guard, holds today' }, () => {
    assert.ok(commands(text).includes('<cli> --server <server> issue get <ref> --json'));
  });
}
