import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-478.3: planning, running and shaping read only what a step uses.
// Design: docs/archive/lwy-478-the-plugin-uses-leeway-s-small-reads-and.md, section 4.
// Each test names the wrong text it catches. Tests marked "guard" already hold before the change.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (name) => readFileSync(join(plugin, 'skills', name, 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
const SKILLS = Object.fromEntries(['plan-implementation', 'run', 'shape-feature', 'sdlc-tune', 'sync-repo'].map((n) => [n, load(n)]));
const PLAN = SKILLS['plan-implementation'];
const RUN = SKILLS.run;

const norm = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
const blocks = (text) => text.split(/\n\s*\n|\n(?=\s*(?:- |\d+\. ))/).map(norm).filter(Boolean);
const sentences = (text) => blocks(text).flatMap((b) => b.split(/(?<=[.!?])\s+/));

// The text from a heading line to the next heading of the same or a higher level.
function section(text, heading) {
  const level = /^#+/.exec(heading)[0].length;
  const lines = text.split('\n');
  const start = lines.findIndex((line) => line === heading);
  assert.ok(start >= 0, `no heading "${heading}"`);
  let end = lines.length;
  let fenced = false;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) { fenced = !fenced; continue; }
    const m = !fenced && /^(#+) /.exec(lines[i]);
    if (m && m[1].length <= level) { end = i; break; }
  }
  return lines.slice(start, end).join('\n');
}

// The text from one of today's sentences up to another, or to the end.
function span(text, from, to) {
  const start = text.indexOf(from);
  const end = to ? text.indexOf(to, start) : text.length;
  assert.ok(start >= 0 && end > start, `no span from "${from}"`);
  return text.slice(start, end);
}
const afterAnswer = () => span(PLAN, '**On an answer, and on resume**', '**Check the round before raising it**');
const waitStep = () => span(section(RUN, '## Wait, then carry on'), '5. **On an answer');
const asked = () => section(PLAN, '### What is asked');
const taskOrder = () => section(RUN, '### The task order');
const behind = () => section(RUN, '### Reading the answers behind');

// The fenced blocks of a text, and the inline code spans outside them.
function code(text) {
  const found = [];
  const rest = text.replace(/^\s*```[^\n]*\n([\s\S]*?)^\s*```/gm, (_, body) => {
    found.push(body.replace(/\\\n\s*/g, ' '));
    return '\n';
  });
  for (const m of rest.matchAll(/`([^`]+)`/g)) found.push(m[1]);
  return found;
}
// Every command: an inline span, or a line of a fenced block.
const commands = (text) => code(text).flatMap((c) => c.split('\n')).map(norm);
const partsOf = (command) => (/--parts[ =]([A-Za-z,]+)/.exec(command)?.[1].split(',') ?? []).sort().join(',');
const reads = (text) => commands(text).filter((c) => /\bissue read (?!--help)[-<"'$]/.test(c));
// The read takes several refs: a list of them, or a placeholder for one, not one ref.
const severalRefs = (command) => /,|refs|children|tasks|issues/i.test(command.split(/\bissue read /)[1]?.split(/ --| \|/)[0] ?? '');
const PROJECT_FORM = /--productKey <KEY>.*--projectId <(id|projectId|project)>|--projectId <(id|projectId|project)>.*--productKey <KEY>/;

// The first `issue read … | node -e '…'` of a text, as the shell gets it from the pipe on: the quoted script and
// whatever follows it on its line. null when there is none.
function filterOf(text) {
  for (const block of code(text)) {
    const from = block.search(/\bissue read\b/);
    if (from < 0) continue;
    const m = /\|\s*node\s+-e\s+(["'])/.exec(block.slice(from));
    if (!m) continue;
    const quote = m[1];
    const open = from + m.index + m[0].length - 1;
    let close = open + 1;
    while (close < block.length && block[close] !== quote) close += quote === '"' && block[close] === '\\' ? 2 : 1;
    if (close >= block.length) continue;
    const lineEnd = block.indexOf('\n', close);
    return `-e ${block.slice(open, lineEnd < 0 ? block.length : lineEnd)}`;
  }
  return null;
}

// Runs a printed filter through bash on a made-up answer. The CLI's part of the line is replaced by `cat`, and PATH
// and HOME hold no Leeway CLI and no token of one.
function run(filter, answer) {
  const dir = mkdtempSync(join(tmpdir(), 'small-reads-'));
  try {
    const file = join(dir, 'answer.json');
    writeFileSync(file, JSON.stringify(answer));
    const r = spawnSync('/usr/bin/env', ['bash', '-c', `cat "$ANSWER" | "$NODE" ${filter}`], {
      encoding: 'utf8', timeout: 20_000, cwd: dir, maxBuffer: 20_000_000,
      env: { PATH: '/usr/bin:/bin', HOME: dir, ANSWER: file, NODE: process.execPath },
    });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// An entry as issue_get gives it: a status of open, decided, done, wont_do or discarded, never "answered", and dates
// as numbers. A label makes it answered; open and discarded entries have no answer.
const who = { userId: 'u', userName: 'N', actor: null };
const entry = (ref, number, question, label, { status = label ? 'decided' : 'open', note = `note-of-${label}` } = {}) => ({
  ref, number, type: 'clarification', question, context: 'c', tradeoff: 't', advice: 'a',
  options: [{ label: 'one', by: null, argument: 'x', suggested: true, noAction: false }], meanwhile: 'm', comment: 'c3',
  by: who, createdAt: 1767225600000, status,
  answer: label ? { label, note, by: who, answeredAt: 1767312000000 } : null,
  outcome: ['open', 'decided'].includes(status) ? null : { status, by: who, at: 1767398400000, reason: '' },
  clarificationState: 'none', waitingOn: 'you', seenAt: null, unseen: false, clarifications: [],
});
// The shape CLI 0.3.0 prints.
const item = (ref, escalations, more = {}) => ({ ref, fingerprint: 'f', changed: true, issue: { ref, title: `title of ${ref}`, ...more }, escalations });
const answerOf = (items, end = {}) => ({ items, notFound: [], unknownParts: [], rest: [], next: null, ...end });
// An entry's texts at a real size, about 500 characters each: entries printed whole do not fit either.
const long = 'long text '.repeat(50);
const fullEntry = (...args) => ({
  ...entry(...args), context: long, tradeoff: long, advice: long,
  options: [{ label: 'one', argument: long, suggested: true }, { label: 'two', argument: long }],
});
const fifty = () => Array.from({ length: 50 }, (_, i) => item(`LWY-${i + 1}`, [fullEntry(`LWY-${i + 1}`, 1, `question ${i + 1}`, `label-${i + 1}`)],
  { description: `${i} ${'long description '.repeat(600)}` }));
// A whole ref: LWY-7 is not found in LWY-7.1 or LWY-70.
const whole = (ref) => new RegExp(`(?<![\\w-])${ref.replaceAll('.', '\\.')}(?!\\d|\\.\\d)`);
// An escalation's number, as 7 or e7, and not part of a ref or a date.
const numbered = (n) => new RegExp(`(?<![\\d.-])${n}(?!\\d)`);

// What an output shows together: a line (with the last line above it that names a ref, when it names none), or a JSON
// object in it.
function records(out) {
  const found = [];
  let head = '';
  for (const line of out.split('\n')) {
    const named = /\b[A-Z]+-\d+/.test(line);
    found.push(named ? line : `${head}\n${line}`);
    if (named) head = line;
  }
  for (let i = out.indexOf('{'); i >= 0; i = out.indexOf('{', i + 1)) {
    for (let j = out.indexOf('}', i); j >= 0; j = out.indexOf('}', j + 1)) {
      try { found.push(JSON.stringify(JSON.parse(out.slice(i, j + 1)))); break; } catch { /* not the end of the object */ }
    }
  }
  return found;
}

// Each entry's text is shown with its ref and no other, and, where a number is given, with that number and no other
// entry's text.
function assertTied(out, entries) {
  const shown = records(out);
  for (const { ref, number, text } of entries) {
    const others = entries.filter((e) => e.ref !== ref).map((e) => whole(e.ref));
    assert.ok(shown.some((r) => r.includes(text) && whole(ref).test(r) && !others.some((o) => o.test(r))),
      `${text} is not shown with its ref ${ref} in: ${out}`);
    if (number === undefined) continue;
    assert.ok(shown.some((r) => r.includes(text) && numbered(number).test(r) && !entries.some((e) => e.text !== text && r.includes(e.text))),
      `${text} is not shown with its number ${number} in: ${out}`);
  }
}

// An option's label and an answer's note at Leeway's longest, 60 and 1,000 characters, with their ends marked.
const longLabel = 'label-long '.padEnd(52, 'x') + ' ENDLABEL';
const longNote = 'note '.repeat(198) + 'ENDNOTE';
// Claude Code shows about 30,000 characters of a command's output.
const SHOWN = 30_000;

const planFilter = () => {
  const filter = filterOf(asked());
  assert.ok(filter, 'no `issue read … | node -e` in "What is asked"');
  return filter;
};
const runFilter = () => {
  const filter = filterOf(behind());
  assert.ok(filter, 'no `issue read … | node -e` in "Reading the answers behind"');
  return filter;
};

const AC2 = 'red-test-AC-2: planning and running do not read by part yet';
const AC3 = 'red-test-AC-3: the skill does not point to the rule that holds the fallback yet';
const TC3 = 'red-test-TC-3: the skills print no small read yet';

// How a sentence may say it, and how it says the opposite.
const NEXT = /`next`|<next>/;
const GOES_ON = /--after\b|(?<!\bas )\bfollow(?!-ups?\b)|\buntil\b|\bread(s|ing)? on\b|\bgo(es|ing)? on\b|\bto (its|the) (end|last)\b|\bwhile `next`|\bevery further page\b/i;
const STOPS = /\b(not|never|without|no need to) (to )?(be )?(follow|go(es|ing)? on\b|read(s|ing)? on\b|((read|fetch)(ing)? )?every further page|(pass(ed|ing)? )?`?--after)|--after`? is not (needed|used)/i;
const NOT_ESCALATION_GET = /\b(never|not|don't|rather than|instead of)( (use|run|call|with|read( it| one| the answer| one answer)? with))?\s+`?(<cli> (--server <server> )?(--json )?)?escalation get\b/i;
const FEW = /\b(few|handful)( of)?( (them|the refs|refs|children|tasks|sub-issues))?( at a time| a call| per call| each call| in each call| to a call| to each call| in one call| enough)\b|\b(groups|batches) of (only )?(a )?(few|handful)\b|\bsmall (groups|batches|number of)\b/i;
const NOT_FEW = /\b(never|not|no need (to|for)|rather than|instead of)( (to )?(read|reading|pass|passing|go|going|split|splitting)( them| the refs)?)?( only| just)?( in)?( groups of| batches of)?( a)? (few|handful|small)\b/i;
// The issues whose refs the follow-ups' titles hold, not the follow-ups themselves.
const NAMED = new RegExp([
  String.raw`\b(issues?|refs?)\b[^.:;]{0,40}\bfollow-ups?('s?)?( titles?)? (names?|carry|carries)\b`,
  String.raw`\bfollow-ups?('s?)?( titles?)? (names?|carry|carries) (the |an? |its |one )?(issues?|refs?)\b`,
  String.raw`\b(issues?|refs?)\b[^.:;]{0,40}\b(in|from) (the|their|those|each)( open)?( follow-ups?('s?)?)? titles?\b`,
  String.raw`\b(issues?|refs?)\b[^.:;]{0,40}\btitles? (name|carry)\b`,
  String.raw`\b(issues?|refs?)( that are)? named\b|\bnamed (issues?|refs?)\b|\bnamed (in|by) [^.]{0,30}\b(titles?|follow-ups?)\b`,
].join('|'), 'i');
const NOT_NAMED = /\b(not|never|rather than|instead of) (read(ing)? )?(the )?(issues?|refs?) (that )?((the )?(open )?follow-ups? name|named|in (the|their) titles?)/i;
const AT_MOST_50 = /(?<!\b(at least|more than|no) )(\b(at most|up to|no more than|maximum( of)?|takes|limit( of| is)?|(groups|batches|chunks) of( at most| up to)?) (50|fifty)\b|\b(50|fifty)( refs?| issues| of them)?( at most| a call| per call| each call| a time| at a time| to a call| in (one|a|each) call| or fewer| or less)\b)|\b(more than|past|over|beyond|above) (50|fifty)\b[^.]{0,40}\b(second|another|further|next|more) (call|read)\b/i;

// ---------------------------------------------------------------- plan-implementation

// Catches: one call per story kept; refs instead of the project; plain output, which the filter cannot parse.
test('plan-implementation, "What is asked": one issue read of the project\'s escalations, piped into a filter', { skip: AC2 }, () => {
  const found = reads(asked()).filter((c) => PROJECT_FORM.test(c) && partsOf(c) === 'escalations'
    && /--server <server>/.test(c) && /--json\b/.test(c) && /\| ?node -e /.test(c));
  assert.ok(found.length, 'no `<cli> --server <server> issue read --productKey <KEY> --projectId <id> --parts escalations --json | node -e …`');
});

// Catches: the first 50 issues taken for the project.
test('plan-implementation, "What is asked": follows next to the last page', { skip: TC3 }, () => {
  assert.ok(sentences(asked()).some((s) => NEXT.test(s) && GOES_ON.test(s) && !STOPS.test(s)), 'no sentence says to follow `next`');
});

// Catches: a filter that keeps a story's sub-issues' questions, whose numbers collide; that drops an open one, or an
// answered one that is done or wont_do, or one with no note; that cuts a question, a label or a note short; that
// shows an answer apart from its question or its ref, or an open question without its number (`Held on <ref> eN`);
// that shows a discarded question as if it were open.
test('plan-implementation filter: each story\'s own entries, open and answered, and none of a sub-issue', { skip: AC2 }, () => {
  const openQuestion = `OPEN-SEVEN ${'and why '.repeat(60)}ENDQUESTION`;
  const out = run(planFilter(), answerOf([
    item('LWY-7', [
      entry('LWY-7', 41, 'OWN-SEVEN', 'label-seven'),
      entry('LWY-7.1', 41, 'SUB-IN-STORY', 'label-sub-in-story'),
      entry('LWY-7', 37, openQuestion),
      entry('LWY-7', 47, 'DONE-SEVEN', longLabel, { status: 'done', note: longNote }),
      entry('LWY-7', 59, 'GONE-SEVEN', null, { status: 'discarded' }),
    ]),
    item('LWY-7.1', [entry('LWY-7.1', 1, 'SUB-ITEM', 'label-sub-item')]),
    item('LWY-8', [
      entry('LWY-8', 43, 'OWN-EIGHT', 'label-eight', { note: '' }),
      entry('LWY-8', 53, 'WONT-EIGHT', 'label-wont', { status: 'wont_do' }),
    ]),
    item('LWY-9', []),
  ]));
  for (const wanted of ['ENDQUESTION', 'note-of-label-seven', 'ENDNOTE', 'note-of-label-wont']) {
    assert.ok(out.includes(wanted), `${wanted} is not in: ${out}`);
  }
  assertTied(out, [
    { ref: 'LWY-7', text: 'label-seven' },
    { ref: 'LWY-7', text: 'OPEN-SEVEN', number: 37 },
    { ref: 'LWY-7', text: longLabel },
    { ref: 'LWY-8', text: 'label-eight' },
    { ref: 'LWY-8', text: 'label-wont' },
  ]);
  const shown = records(out);
  for (const [question, label] of [['OWN-SEVEN', 'label-seven'], ['DONE-SEVEN', longLabel], ['OWN-EIGHT', 'label-eight'], ['WONT-EIGHT', 'label-wont']]) {
    assert.ok(shown.some((r) => r.includes(question) && r.includes(label)), `${question} is not shown with its answer in: ${out}`);
  }
  assert.ok(!out.includes('GONE-SEVEN') || shown.some((r) => r.includes('GONE-SEVEN') && /discarded/i.test(r) && !r.includes('OPEN-SEVEN')),
    `a discarded question looks open in: ${out}`);
  for (const unwanted of ['SUB-IN-STORY', 'label-sub-in-story', 'SUB-ITEM', 'label-sub-item']) {
    assert.ok(!out.includes(unwanted), `a sub-issue's ${unwanted} is in: ${out}`);
  }
});

// Catches: an unfinished read that looks finished.
for (const [name, value] of [['next', 'LWY-473.3'], ['rest', ['LWY-901']], ['notFound', ['LWY-902']], ['unknownParts', ['nopart']]]) {
  test(`plan-implementation filter: shows ${name}`, { skip: TC3 }, () => {
    const out = run(planFilter(), answerOf([item('LWY-1', [entry('LWY-1', 1, 'q', 'l')])], { [name]: value }));
    for (const wanted of [value].flat()) assert.ok(out.includes(wanted), `${wanted} is not in: ${out}`);
  });
}

// Catches: the items or their entries printed whole, so that the harness cuts the answer.
test('plan-implementation filter: 50 items with long descriptions and entries give a small output', { skip: TC3 }, () => {
  const out = run(planFilter(), answerOf(fifty()));
  for (let n = 1; n <= 50; n++) assert.ok(out.includes(`label-${n}`), `the answer of LWY-${n} is not shown`);
  assert.ok(out.length < SHOWN, `${out.length} characters`);
});

// Catches: the whole issue read again for one answer.
test('plan-implementation, after an answer: one answer is read with escalation get', { skip: AC2 }, () => {
  const text = afterAnswer();
  assert.ok(commands(text).some((c) => /\bescalation get <ref> (<\w+>|e<\w+>|eN\b)/.test(c)), 'no `escalation get <ref> <eN>`');
  for (const s of sentences(text)) assert.doesNotMatch(s, NOT_ESCALATION_GET);
});

// ---------------------------------------------------------------- run

// Catches: the same, in run's wait.
test('run, "Wait, then carry on" step 5: one answer is read with escalation get', { skip: AC2 }, () => {
  const text = waitStep();
  assert.ok(commands(text).some((c) => /\bescalation get <ref> (<\w+>|e<\w+>|eN\b)/.test(c)), 'no `escalation get <ref> <eN>`');
  for (const s of sentences(text)) assert.doesNotMatch(s, NOT_ESCALATION_GET);
});

// Catches: one call per child; a part left out (no fields: no blockedBy); plain output, which leaves blockedBy out.
test('run, the story\'s children: one issue read of the refs with fields, description and escalations', { skip: AC2 }, () => {
  const found = reads(taskOrder()).filter((c) => partsOf(c) === 'description,escalations,fields' && !/--productKey/.test(c) && /--json\b/.test(c)
    && severalRefs(c));
  assert.ok(found.length, 'no `issue read <refs> --parts fields,description,escalations --json`');
});

// Catches: every child in one call, so that the answer is cut.
test('run, the story\'s children: a few refs at a time', { skip: TC3 }, () => {
  assert.ok(sentences(taskOrder()).some((s) => FEW.test(s) && !NOT_FEW.test(s)), 'nothing says a few refs at a time');
});

// Catches: one call per follow-up kept; a project read; plain output, which the filter cannot parse.
test('run, the answers left open: one issue read of the named issues\' escalations, piped into a filter', { skip: AC2 }, () => {
  const found = reads(behind()).filter((c) => partsOf(c) === 'escalations' && !/--productKey/.test(c) && severalRefs(c)
    && /--server <server>/.test(c) && /--json\b/.test(c) && /\| ?node -e /.test(c));
  assert.ok(found.length, 'no `<cli> --server <server> issue read <refs> --parts escalations --json | node -e …`');
});

// Catches: the follow-ups themselves read, which carry no escalation, so that no answer is found.
test('run, the answers left open: reads the issues the follow-ups name', { skip: AC2 }, () => {
  assert.ok(blocks(behind()).some((b) => /\bissue read\b|\b50 refs\b/i.test(b) && NAMED.test(b) && !NOT_NAMED.test(b)),
    'nothing says the issues the follow-ups name');
});

// Catches: more refs than one call takes.
test('run, the answers left open: at most 50 refs a call', { skip: TC3 }, () => {
  assert.ok(blocks(behind()).some((b) => AT_MOST_50.test(b) && /\brefs?\b|\bissue read\b/i.test(b)), 'no bound of 50 refs');
});

// Catches: a filter that drops a sub-issue's answer (a follow-up often names a task), or one that is done or wont_do,
// or one with no note; that stops on a discarded entry, which has no answer; that prints no ref or no number
// (`Follow-up: <ref> eN`), so that the wrong answer is taken; that gives a sub-issue's answer the story's ref; that
// cuts a label, which is matched against the pick, or a note, which is quoted.
test('run filter: shows the answers of stories and sub-issues, each with its ref', { skip: AC2 }, () => {
  const out = run(runFilter(), answerOf([
    item('LWY-71.4', [entry('LWY-71.4', 37, 'q sub', 'label-of-sub')]),
    item('LWY-82', [
      entry('LWY-82', 41, 'q story', longLabel, { status: 'done', note: longNote }),
      entry('LWY-82', 43, 'q wont', 'label-wont', { status: 'wont_do', note: '' }),
      entry('LWY-82', 47, 'q open'),
      entry('LWY-82', 53, 'q gone', null, { status: 'discarded' }),
      entry('LWY-82.3', 37, 'q task', 'label-of-task'),
    ]),
  ]));
  for (const wanted of ['note-of-label-of-sub', 'ENDNOTE']) assert.ok(out.includes(wanted), `${wanted} is not in: ${out}`);
  const answers = [
    { ref: 'LWY-71.4', number: 37, text: 'label-of-sub' },
    { ref: 'LWY-82', number: 41, text: longLabel },
    { ref: 'LWY-82', number: 43, text: 'label-wont' },
  ];
  // The story's rollup of its task's entry may be left out: the task is read by its own ref. Shown, it keeps that ref.
  if (out.includes('label-of-task')) answers.push({ ref: 'LWY-82.3', number: 37, text: 'label-of-task' });
  assertTied(out, answers);
});

// Catches: a ref left out and taken for unanswered or read.
for (const [name, value] of [['rest', ['LWY-901']], ['notFound', ['LWY-902']], ['unknownParts', ['nopart']]]) {
  test(`run filter: shows ${name}`, { skip: TC3 }, () => {
    const out = run(runFilter(), answerOf([item('LWY-1', [entry('LWY-1', 1, 'q', 'l')])], { [name]: value }));
    for (const wanted of value) assert.ok(out.includes(wanted), `${wanted} is not in: ${out}`);
  });
}

// Catches: the items or their entries printed whole.
test('run filter: 50 items with long descriptions and entries give a small output', { skip: TC3 }, () => {
  const out = run(runFilter(), answerOf(fifty()));
  for (let n = 1; n <= 50; n++) assert.ok(out.includes(`label-${n}`), `the answer of LWY-${n} is not shown`);
  assert.ok(out.length < SHOWN, `${out.length} characters`);
});

// ---------------------------------------------------------------- all the skills

const PARTS = ['fields', 'description', 'comments', 'escalations', 'iterations', 'totals', 'thread'];

// Catches: a part that does not exist; a read with no parts, or a project's read printed to the session.
test('the skills\' small reads name the design\'s parts, and a project\'s read goes through a filter', { skip: TC3 }, () => {
  const all = Object.values(SKILLS).flatMap(reads);
  assert.ok(all.length >= 3, `${all.length} issue read commands in the skills, 3 places need one`);
  for (const c of all) {
    assert.match(c, /--parts[ =]/, `reads whole issues: ${c}`);
    if (/--productKey/.test(c)) assert.match(c, /\| ?node -e /, `a project's read with no filter: ${c}`);
  }
  for (const text of Object.values(SKILLS)) {
    for (const m of text.matchAll(/--parts[ =]([A-Za-z,]+)/g)) {
      for (const part of m[1].split(',').filter(Boolean)) assert.ok(PARTS.includes(part), `no such part in the design: ${part}`);
    }
  }
});

// Catches: a small read with nothing saying what an older CLI does.
for (const [name, skip] of [['sdlc-tune', AC3], ['sync-repo', AC3], ['shape-feature', false]]) {
  test(`${name}: points to the rule on reaching Leeway${skip ? '' : ' (guard)'}`, { skip }, () => {
    assert.match(norm(SKILLS[name]), /How the plugin reaches Leeway/);
  });
}

// Catches: a new small read in a skill that names no rule.
test('every skill that prints a small read names the rule (guard)', () => {
  for (const [name, text] of Object.entries(SKILLS)) {
    if (commands(text).some((c) => /\b(issue read|escalation get)\b/.test(c))) {
      assert.match(norm(text), /How the plugin reaches Leeway/, `${name} does not name the rule`);
    }
  }
});

// Catches: a fallback that sends a plan's address to issue get, which answers not_found there.
test('no skill gives issue get as the fallback for a plan\'s address (guard)', () => {
  for (const [name, text] of Object.entries(SKILLS)) {
    for (const s of sentences(text)) {
      if (!/\bplan('s)? address\b|\baddress of a plan\b/i.test(s) || !/\bissue get\b/.test(s)) continue;
      assert.match(s, /\bproject get\b|table says|\bnot_found\b|\b(never|not|cannot)\b[^.,:;]{0,20}\bissue get\b|\bissue get\b[^.,:;]{0,20}\b(never|not|cannot)\b/, `${name}: ${s}`);
      assert.doesNotMatch(s, /\b(not|never|rather than|instead of) `?(<cli> (--server <server> )?)?project get\b/, `${name}: ${s}`);
    }
  }
});

// Catches: a version number deciding which read to use, wrong as soon as only one side is new.
test('no skill names a version to choose a read (guard)', () => {
  for (const [name, text] of Object.entries(SKILLS)) {
    for (const s of sentences(text)) {
      if (!/\bissue read\b|\bescalation get\b|--parts\b|\bsmall reads?\b/i.test(s)) continue;
      assert.doesNotMatch(s, /\b\d+\.\d+\.\d+\b|\b(CLI|Leeway|server|version) v?\d+\.\d+/i, `${name}: ${s}`);
    }
  }
});

// The sentences at the places the small read is added, word for word: the fallback.
const TODAY = {
  'plan-implementation': [
    '**On an answer, and on resume**, read the answers with `issue get` (`escalations[].answer`) and the story\'s step and comments, and carry on from the first thing not done, writing nothing twice: the step that raised it says where its answer leads.',
    'Then read the project\'s questions: its open escalations (`escalation list <KEY> --projectId <id>`) and the answers on its other stories (`issue get` on each in `issue list`).',
    'That is one call a story, sub-issues skipped, and from each you keep only its own `escalations[]` (step 0), none of its comments.',
    'It has no cap: a story left unread is how one decision gets two answers.',
    '<cli> --server <server> issue get <ref> --json | node -e "const d=JSON.parse(require(\'fs\').readFileSync(0,\'utf8\'));console.log(JSON.stringify(d.escalations.filter(e=>e.ref===d.issue.ref)))"',
  ],
  run: [
    '5. **On an answer, carry on exactly as a re-invoke of `run` would.** Read the issue again (`leeway issue get <ref> --json`): `escalations[].answer` is the answer a re-invoke reads, and its `label` and `note` reach the work as that path\'s own resume says',
    'Read the story\'s children (`subIssues`, then `issue get` on each) and order them:',
    'Each is a read with one `issue list` of the project, one `issue get` per open follow-up and one per story read for debt proposals: no pagination, no polling and no wait.',
    'and one `issue get <ref>` each reads that escalation\'s answer.',
    'Read the answer of `eN` in the `escalations[]` of `issue get <ref>`:',
    'so one `issue get` on a story reads every `debt` escalation of its tasks.',
  ],
};

// Catches: today's sentence reworded to the small read, so that an older CLI has no way to read.
for (const [name, kept] of Object.entries(TODAY)) {
  test(`${name}: keeps today's sentences where a small read is added (guard)`, () => {
    const text = norm(SKILLS[name]);
    for (const sentence of kept) assert.ok(text.includes(norm(sentence)), `reworded or gone: ${sentence}`);
  });
}
