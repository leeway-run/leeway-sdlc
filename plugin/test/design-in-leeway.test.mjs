// LWY-506.3: planning writes a story's design as its plan in Leeway, and only where the story needs one. S1 to S19 are
// the pins of the task's negative case; a letter splits one into its conditions. A rule is found by what it must name,
// in plan-implementation (PI) and for S19 in PROCESS.md, as a sentence, a list item or a table row. The prompt lines,
// the line forms, the comment's opening and the server's sentence are word for word.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (...path) => readFileSync(join(plugin, ...path), 'utf8').replace(/\r\n/g, '\n');
const skill = load('skills', 'plan-implementation', 'SKILL.md');
const processDoc = load('PROCESS.md');

// One line, straight apostrophes, no bold markers.
const plain = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
const blocks = (text) => text.split(/\n\s*\n|\n(?=\s*(?:- |\d+\. |\|))/).map(plain).filter(Boolean);
const split = (block) => block.replace(/^(?:- |\d+\. )/, '').split(/(?<=[.!?]["*]{0,2})\s+/);
const sentences = (text) => blocks(text).flatMap(split);
const cells = (block) => block.split('|').slice(1, -1).map((c) => c.trim());

// The text from a heading line to the next heading of the same or a higher level. A missing heading fails the pin.
function section(text, heading) {
  const level = /^#+/.exec(heading)[0].length;
  const lines = text.split('\n');
  const start = lines.indexOf(heading);
  assert.ok(start >= 0, `heading not found: ${heading}`);
  let end = lines.length;
  let fenced = false;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) { fenced = !fenced; continue; }
    const m = !fenced && /^(#+) /.exec(lines[i]);
    if (m && m[1].length <= level) { end = i; break; }
  }
  return lines.slice(start, end).join('\n');
}

const step0 = () => section(skill, '## 0. Orient: the binding, the process, the type');
const designReview = () => section(skill, '### The design review');
const planGate = () => section(skill, '### Delegate to the divergence reviewer with ids, not a story');
const step5 = () => section(skill, '## 5. Create the hierarchy');
const step6 = () => section(skill, '## 6. What a task description contains');
const whoStarts = () => section(skill, '### Who may start');

// What gives a rule an exception, a second condition or a hedge.
const EXCEPT = /\b(unless|except|until|as long as|apart from|other than)\b|(?<![-\w])only\b(?! then\b)/i;
const HEDGE = /\b(usually|normally|preferably|ideally|where possible|where there is (room|time)|if (there is|you have) (room|time)|if asked|when asked|where asked)\b/i;
// A condition no rule here has.
const NARROW = /\b(for|on|in) (a |the )?(types?|stor(y|ies)|projects?) (with|that has|that have) (a |the )?plan gate\b|\bfor (a )?(features?|large (story|stories|design))\b/i;
const takenBack = (s) => [EXCEPT, HEDGE, NARROW].some((p) => p.test(s));

// Whether a unit states the rule: every pattern of `yes`, and no exception, hedge or pattern of `no`. A pattern of
// `allow` is an honest condition of this rule, taken out before the exceptions are looked for.
function fits(unit, yes, no, allow) {
  const rest = allow.reduce((s, p) => s.replace(p, ' '), unit);
  return yes.every((p) => p.test(unit)) && ![EXCEPT, HEDGE, NARROW, ...no].some((p) => p.test(rest));
}
function among(units, what, yes, no = [], allow = []) {
  assert.ok(units.some((u) => fits(u, yes, no, allow)), `nothing says ${what}`);
}
const stated = (text, what, yes, no, allow) => among(sentences(text), what, yes, no, allow);
// No sentence matches, so that a later sentence does not take the rule back.
function unsaid(text, ...patterns) {
  for (const s of sentences(text)) {
    for (const p of patterns) assert.ok(!p.test(s), `the rule is taken back: ${s}`);
  }
}
function quoted(text, form) {
  assert.ok(plain(text).includes(form), `does not write: ${form}`);
}
// The blocks that hold `anchor`, each with the `after` blocks that follow it.
function near(text, anchor, after = 0) {
  const all = blocks(text);
  const found = all.flatMap((b, i) => (anchor.test(b) ? all.slice(i, i + after + 1) : []));
  assert.ok(found.length > 0, `nothing holds ${anchor}`);
  return [...new Set(found)].join('\n\n');
}

// ---------------------------------------------------------------------------------------------------------------
// S1, S2: where the design is kept, and the server.

const AT_START = /\b(at the start of (every|each) invocation|(every|each) invocation (starts|opens|begins)|as every invocation starts)\b/i;
const AGAIN = /\bbefore (a|the|that|its|each|any) design is written\b|\bdesign\b[^.]*\bbefore it is written\b|\bbefore (it|you|planning|step 3) writes? (a|the|that|its|each|any) design\b|\bbefore writing (a|the|that|its|each|any) design\b/i;

test('S1 · the place of a design is read at the start and again just before it is written', { skip: 'red-test-TC-1' }, () => {
  assert.match(plain(step0()), /"Where a design is kept"/, 'step 0 does not cite the rule');
  stated(step0(), 'step 0 reads it at the start of every invocation', [AT_START], [/\bnot\b|\bnever\b/i]);
  stated(skill, 'it is read again before a design is written', [/\bagain\b/i, AGAIN], [/\bnot\b|\bnever\b/i]);
});

const HELP = /\bplan write --help\b/;
// The paragraph of step 0 that runs the check, with its list.
function check() {
  const all = blocks(step0());
  const at = all.findIndex((b) => HELP.test(b));
  assert.ok(at >= 0, 'step 0 does not run `plan write --help`');
  return all.slice(at, at + 6).join('\n\n');
}
const TO_LEEWAY = /\b(where|when|if) (a |the )?(new )?designs? (of (the|this|that) project )?((go(es)?|is|are) (kept )?(to|in) Leeway)/i;
const FILES_SKIP = /\b(not run|does not run|never runs|run no check|no check is run|is skipped|not checked)\b[^.]*\bfiles\b|\bfiles\b[^.]*\b(not run|does not run|run no check|no check|is skipped|not checked)\b/i;

test('S2a · the server check is not run where new designs are files', { skip: 'red-test-TC-2' }, () => {
  const text = check();
  const own = /\b(plan gate|designDoc)\b|\b(for|of) (a |the )?type\b|\basks for\b|\b(every|any) project\b(?! (whose|where))|\balways\b/i;
  assert.ok(
    sentences(text).some((s) => fits(s, [TO_LEEWAY, HELP], [own], []) || fits(s, [FILES_SKIP], [own], [])),
    'nothing says the check is not run where new designs are files',
  );
  for (const s of sentences(text).filter((x) => HELP.test(x))) assert.ok(!own.test(s) && !takenBack(s), `the check is narrowed or widened: ${s}`);
  for (const s of sentences(text).filter((x) => FILES_SKIP.test(x))) assert.ok(!takenBack(s), `the check has an exception: ${s}`);
  unsaid(text, /\b(also|even) (where|when|if|in a project)\b[^.]*\bfiles\b/i, /\b(run|runs) (it )?(in (every|any) project|whatever)\b/i);
});

test('S2b · exit 0 goes on', { skip: 'red-test-TC-2' }, () => {
  stated(check(), 'exit 0 goes on', [/\bexit(s| code| status)?( with)? 0\b[^.]*\b(go(es)? on|carr(y|ies) on|continues?|proceeds?)\b/i], [/\bstop/i]);
});

test('S2c · a failure without `unknown command` is a failed call, not an old server', { skip: 'red-test-TC-2' }, () => {
  const text = check();
  stated(text, 'the stop is for an error that holds `unknown command`', [/`unknown command`/, /\bstops?\b/i]);
  stated(
    text,
    'any other failure is a failed call',
    [/\b(any|every) other (failure|error|non-zero exit)\b|\b(without|lacks|does not hold) `unknown command`/i, /\bfailed (Leeway )?(call|command)\b/i],
    [/(?<!\bnot )\ban old server\b/i],
  );
  unsaid(text, /\b(any|every) (other )?(failure|error|non-zero exit)\b[^.]*(\bwrite nothing\b|\bstop\b|(?<!\bnot )\ban old server\b)/i);
});

test('S2d · the check runs before the first write, the step move included', { skip: 'red-test-TC-2' }, () => {
  const text = check();
  stated(text, 'it runs before the first write', [/\bbefore ((the|its|your|any|planning's) (first )?write|anything is written|(it|planning) writes anything|the first (step )?move)\b/i], [/\bafter\b/i]);
  stated(
    text,
    'the step move included',
    [/\b(step move|move of (the |a )?step|moves? (a|any|the) (story's )?step)\b|`--step`/i, /\bbefore\b|\bincluded\b/i],
    [/\bafter\b|\bnot included\b|\bexcluded\b/i],
  );
  unsaid(text, /\b(run|runs|comes) (it )?after (the )?(first )?(write|step move)\b/i);
});

const OLD_SERVER = '"This Leeway server (`<server>`) cannot hold a story\'s plan. Update the server, then run this again. Nothing was created."';

test('S2e · its sentence word for word, with "Nothing was created."', { skip: 'red-test-AC-5' }, () => {
  quoted(check(), OLD_SERVER);
  stated(check(), 'nothing is written, planning stops and says it', [/\bwrites? nothing\b|\bnothing is written\b/i, /\bstops?\b/i, /\bsays?\b/i]);
});

// ---------------------------------------------------------------------------------------------------------------
// S3: what Leeway cannot hold goes nowhere else.

test('S3a · a design is never posted as a comment, whole or in parts', { skip: 'red-test-AC-1' }, () => {
  stated(
    skill,
    'a design is never posted as a comment, whole or in parts',
    [/\bdesign\b/i, /\b(never|not)\b/i, /\bcomments?\b/i, /\bwhole\b/i, /\bparts?\b/i],
  );
  unsaid(skill, /\b(too long|too large|over the limit|refused)\b(?:(?!\b(never|not|nothing|no)\b)[^.])*\b(as|in|to|into) (a |two |several )?comments?\b[^.]*\bdesign\b/i);
});

test('S3b · a refused write stops planning at the plan step, and nothing goes to a file, a comment or a second part', { skip: 'red-test-AC-5' }, () => {
  const text = near(skill, /`invalid_plan`/, 2);
  const long = [/\bor a command line that\b[^.,;]*/i];
  stated(text, 'planning stops', [/\bplanning stops\b|\bstops? planning\b|\bstops?\b/i], [/\bnot stop/i], long);
  stated(text, 'the story stays at the plan step', [/\b(stays?|leaves?|left|keeps?|remains?)\b[^.]{0,40}\b(at|in) (the|its) plan step\b/i], [], long);
  stated(
    text,
    'it goes to no file, no comment and no second part',
    [/\b(never|nothing|not)\b/i, /\bfile\b/i, /\bcomment\b/i, /\b(two parts|second part|in(to)? parts|split)\b/i],
    [],
    long,
  );
});

test('S3c · where the design is in Leeway no Markdown file is made', { skip: 'red-test-AC-1' }, () => {
  const made = /\bno (Markdown )?file( of it| for it)? (is )?(made|created|written)\b|\b(makes?|creates?|writes?) no (Markdown )?file\b|\bno Markdown file\b|\b(never|not) (make|create|write)s? (a |any )?(Markdown )?file\b/i;
  const here = blocks(skill).filter((b) => /\bdesign\b/i.test(b) && /\bin Leeway\b/i.test(b)).flatMap(split);
  among(here, 'no Markdown file is made for a design in Leeway', [made], [/\bcontract\b|\bplan gate\b|\bfor a type (with|whose|that)\b/i]);
});

// ---------------------------------------------------------------------------------------------------------------
// S4: who gets a design.

const units = () => sentences(skill);
const rowsOf = () => blocks(skill).filter((b) => b.startsWith('|'));
const FILES = /\bdesigns? (is|are) (a )?files?\b|\bfile designs?\b|\bdesigns? (kept )?as files\b|\bkeeps? [^.|]*\bfiles\b/i;

test('S4a · a story whose designs are files gets one exactly when its type asks', { skip: 'red-test-AC-3' }, () => {
  among(
    units(),
    'with designs as files, exactly when the type asks',
    [
      FILES,
      /\b(type )?asks for (one|a design)\b|`(params\.)?designDoc(: true)?`/i,
      /\b(exactly|just) (when|where|if)\b|\bwhen,? and only when\b|\bif and only if\b|\bas (today|before)\b/i,
    ],
    [/\b(or|and) (when|where|if)\b|\bat least\b|\b(left to say|empty|tasks|plan gate)\b/i],
    [/\bwhen,? and only when\b|\bif and only if\b/i],
  );
  unsaid(skill, /\b(designs? (are|is) files|file designs?)\b[^.]*\b(left to say|list is empty)\b/i);
});

const NOTHING = /\b(list is empty|empty list|list is not empty|nothing (is )?(left )?to say|nothing left|says nothing (new|more|else))\b/i;
const ANY_TYPE = /\bwhatever (the|its|a|the story's) type( asks)?\b|\bwhatever `designDoc`( says| is)?|\b(of|for) (any|every) type\b|\bwhatever type\b/i;

test('S4b · with nothing left to say none is written, whatever the type', { skip: 'red-test-AC-2' }, () => {
  stated(
    skill,
    'the list is what the design would say that the story, its criteria and the project plan do not',
    [/\bstory\b/i, /\bcriteria\b/i, /\bproject's plan\b/i, /\b(not|nowhere|neither)\b[^.]*\b(say|said|states?|stated)\b|\balready\b/i, /\bdesign\b/i],
  );
  const sentence = units().some((s) =>
    fits(s, [NOTHING, /\b(no|none|not)\b/i, ANY_TYPE], [/\basks for (one|a design)\b|\bplan gate\b/i], []));
  const row = rowsOf().some((r) => {
    const [head, then] = cells(r);
    return /^`?true`?$/.test(head || '') && /\bwritten\b/i.test(then) &&
      fits(then, [NOTHING], [/\band\b|\bplan gate\b/i], [/\bunless (that|the) list is empty\b/i]);
  });
  assert.ok(sentence || row, 'nothing says that with nothing left to say none is written, whatever the type');
});

test('S4c · a type that asks for none still gets one when its tasks would share something no other place says', { skip: 'red-test-AC-2' }, () => {
  const asks = /`false`|\basks for (none|no design)\b|`designDoc` (is )?(false|not `true`|absent)|\bwhatever\b/i;
  among(
    [...units(), ...rowsOf()],
    'a design for a type that asks for none, where the tasks share something said nowhere else',
    [asks, /\btasks\b/i, /\bshare\b/i, /\bno other place (says|states)\b|\b(said|stated|written) nowhere else\b|\bnowhere else\b/i],
    [/\bplan gate\b|\bfeature\b|\b(may|might|can) (still )?(be written|write|get)\b|\bcontract\b/i],
    [/\bunless (its|the) tasks\b/i],
  );
});

// ---------------------------------------------------------------------------------------------------------------
// S5: the three states.

const stateRow = (name) => rowsOf().filter((r) => new RegExp(`^["\`]?${name}["\`]?$`, 'i').test(cells(r)[0] || ''));

test('S5a · a design makes a story "written"', { skip: 'red-test-TC-1' }, () => {
  const shows = [/\b(a )?plan in Leeway\b/i, /\bor\b/i, /\bfile\b/i];
  const no = [/\band\b|\breview(ed)?\b|\bcomment\b|\bplan gate\b/i];
  const row = stateRow('written').some((r) => fits(cells(r)[1], shows, no, []));
  const sentence = units().some((s) => fits(s, [/"written"|\b(story|it) is written\b/i, ...shows], no, []));
  assert.ok(row || sentence, 'nothing says a design, a plan in Leeway or a file, makes a story "written"');
  stated(
    skill,
    'a design written later takes over from the comment',
    [/\bcomment\b/i, /\bwhile there is no design\b|\bdesign\b[^.]*\b(takes over|wins)\b|\bno longer holds once (a|the) design\b/i],
    [],
    [/\b(holds )?only while there is no design\b/i],
  );
});

test('S5b · neither a design nor the comment makes it "not decided yet"', { skip: 'red-test-TC-1' }, () => {
  const neither = /\bneither\b|\bno design (and|,? and) no\b|\bwithout a design (and|and without)\b|\bno design and (no|without)\b/i;
  const row = stateRow('not decided yet').some((r) => /^neither\b/i.test(cells(r)[1]) || (neither.test(cells(r)[1]) && /comment|`# No written plan`/i.test(cells(r)[1])));
  const sentence = units().some((s) => fits(s, [/\bnot decided yet\b/i, neither, /\bcomment\b|`# No written plan`/i], [/\bor no\b/i, FILES], []));
  assert.ok(row || sentence, 'nothing says that neither a design nor the comment is "not decided yet"');
});

const posting = () => blocks(skill).filter((b) => b.includes('`# No written plan`') && /\bpost(s|ed)?\b/i.test(b));
const IN_LEEWAY_ONLY = /\bonly (where|when|if) (the |a )?(new )?designs? [^.]*\bLeeway\b/i;

test('S5c · the comment comes before the first task, for every type, and says why and where the approach is', { skip: 'red-test-AC-2' }, () => {
  const here = posting().join('\n\n');
  assert.ok(here, 'no paragraph posts a comment opening `# No written plan`');
  const said = sentences(here).filter((s) => /`# No written plan`|\bcomment\b|\bposted\b|\bit (is|comes|says|names)\b/i.test(s));
  const need = (what, yes) => among(said, what, yes, [/\bplan gate\b|`designDoc: true`|\bfor a type (with|whose|that)\b|\bafter (the|its) (first )?tasks?\b/i], [IN_LEEWAY_ONLY]);
  need('it is posted where no design is written', [/\b(where|when|if)\b[^.]*\b(none is written|no (written )?(design|plan)( doc)?( is written)?)\b|\bgets no (written )?(design|plan)\b|\bneeds none\b/i]);
  need('for every type', [ANY_TYPE, /`# No written plan`|\bcomment\b/i]);
  need('it says why', [/\b(says|saying|with|and) why\b|\bwhy (in a sentence|none)\b/i]);
  need('it names where the approach is', [/\bwhere the approach (is|stands)\b/i]);
  need('before the first task', [/\bbefore (the|its|any) (first )?task\b/i]);
  for (const s of said) assert.ok(!EXCEPT.test(s.replace(IN_LEEWAY_ONLY, '')) && !HEDGE.test(s), `the comment has an exception: ${s}`);
});

test('S5d · a story past its plan step is not asked again', { skip: 'red-test-TC-1' }, () => {
  const past = units().some((s) =>
    fits(s, [/\bpast (its|the) plan step\b/i, /\b(not|never)\b[^.]*\b(asked|decided)\b|\b(asked|decided)\b[^.]*\b(not|never)\b/i], [], []));
  const row = stateRow('not decided yet').some((r) => /\bat or before (its|the) plan step\b/i.test(cells(r)[1]));
  const sentence = units().some((s) => fits(s, [/\bnot decided yet\b/i, /\bat or before (its|the) plan step\b/i], [], []));
  assert.ok(past || row || sentence, 'nothing says a story past its plan step is not asked again');
  for (const s of units().filter((x) => /\bpast (its|the) plan step\b[^.]*\b(asked|decided) again\b/i.test(x))) {
    assert.ok(!takenBack(s), `the rule has an exception: ${s}`);
  }
  unsaid(
    skill,
    /\bpast (its|the) plan step\b(?!.*\b(not|never|no)\b).*\b(asked|decided) again\b/i,
    /^(?=.*\b(unless|except)\b).*\bpast (its|the) plan step\b.*\b(asked|decided)\b/i,
  );
});

test('S5e · "not decided yet" lets no task, no review and no waiting story start', { skip: 'red-test-TC-1' }, () => {
  const here = blocks(skill).filter((b) => /\bnot decided yet\b/i.test(b));
  const lets = [
    ['no task', /\bno task\b/i],
    ['no review', /\bno (design )?review\b/i],
    ['no waiting story', /\bno (story (that |which )?waits( on it)?|waiting story|story waiting on it)\b|\bnor (does )?(a|any) story that waits\b/i],
  ];
  assert.ok(
    here.some((b) => lets.every(([, p]) => split(b).some((s) => fits(s, [p], [], [])))),
    'no paragraph or row of "not decided yet" lets no task, no review and no waiting story start',
  );
  assert.match(plain(whoStarts()), /\bnot decided yet\b|\bnone needed\b|`# No written plan`/i, '"Who may start" does not decide on the states');
});

test('S5f · with file designs, a type that asks for none needs no comment and is "none needed"', { skip: 'red-test-AC-3' }, () => {
  among(
    [...units(), ...rowsOf()],
    'with designs as files, a type that asks for none needs no comment and is "none needed"',
    [
      FILES,
      /\btype (that )?asks for (none|no design)\b|`designDoc` (is )?(false|not `true`|absent)/i,
      /\b(needs? )?no (`# No written plan` )?comment\b|\bwithout (a|the) (`# No written plan` )?comment\b/i,
      /\bnone needed\b/i,
    ],
    [/\bneeds? (a|the) comment\b/i],
  );
});

// ---------------------------------------------------------------------------------------------------------------
// S6, S7: a write of a plan.

test("S6 · a person's words may be changed where a finding or an answer needs it, and the session names them", { skip: 'red-test-TC-3' }, () => {
  stated(
    skill,
    "a person's words in a story's plan may be changed for a finding or an answer",
    [/\bperson('s)?\b/i, /\bstory's plan\b/i, /\b(may|can)\b[^.]*\bchange|\bchanged\b|\bchanges\b/i, /\bfinding\b/i, /\banswer\b/i, /\bneeds?\b|\bcalls? for\b|\basks? for\b|\brequires?\b|\bnecessary\b/i],
  );
  stated(
    skill,
    'the session names the old line, the new one and why',
    [/\bsession\b/i, /\b(names?|says?)\b/i, /\bold (line|one)\b/i, /\bnew (line|one)\b/i, /\bwhy\b/i],
  );
  unsaid(skill, /\bstory's plan\b[^.]*\b(are|is) never (changed|reworded)\b/i);
});

// The parts of the skill, heading to heading, that give the command every write of a story's plan goes by.
function way() {
  const parts = [];
  let fenced = false;
  let part = [];
  for (const line of skill.split('\n')) {
    if (/^\s*```/.test(line)) fenced = !fenced;
    if (!fenced && /^#+ /.test(line)) { parts.push(part.join('\n')); part = []; }
    part.push(line);
  }
  parts.push(part.join('\n'));
  const found = parts.filter((p) => plain(p).includes('plan write <story> --stdin body'));
  assert.ok(found.length > 0, 'the skill does not give `plan write <story> --stdin body`');
  return found.join('\n\n');
}

test('S7a · a write starts from the newest version', { skip: 'red-test-TC-3' }, () => {
  const text = way();
  stated(text, 'the newest version is read just before', [/\bnewest version\b|`plan get`/i, /\b(just|immediately|right) before\b/i]);
  stated(text, 'that text is changed, never a copy kept from before', [/\b(never|not)\b[^.]*\bcopy\b/i]);
});

const PLUS_ONE = /\bread (plus|\+) ?(one|1)\b|\bone (more|higher|above|after) (than )?the (one|version)( that was| you| just)? read\b/i;

test('S7b · a version that is not the one read plus one means a save in between', { skip: 'red-test-TC-3' }, () => {
  const text = way();
  const first = [/\(or 1,? where there was no plan\)/i, /\bother than\b/i];
  stated(
    text,
    'a version other than the one read plus one is a save in between',
    [/\bversion\b/i, /\b(not|other than|differs from)\b/i, PLUS_ONE, /\b(someone|somebody) (else )?(saved|wrote)\b|\ba save (was made )?in between\b/i],
    [],
    first,
  );
  stated(text, 'the session says so', [/\b(the session says|says? so)\b/i, /\bin between\b|\bsaved\b|\bsave\b|\bthat version\b/i], [/\bnot say\b/i], first);
  stated(text, 'a first text answers version 1', [/\bno plan\b/i, /\b(1|one)\b/i], [], first);
});

test('S7c · that version is read and its change brought in', { skip: 'red-test-TC-3' }, () => {
  const text = way();
  const between = /\b(version|one) (in between|saved in between)\b|\bthat version\b|\bthe one in between\b/i;
  stated(
    text,
    'the version in between is read and its change brought in',
    [between, /\bread\b/i, /\b(bring|brought|take|taken|carr\w+|merg\w+|put)\b/i, /\bchanges?\b/i],
    [/\b(dropped|overwrit\w+|discarded|left out)\b/i],
    [/\(or 1,? where there was no plan\)/i],
  );
  stated(text, 'the text is written once more', [/\b(written|writes?)\b[^.]*\b(once more|again)\b/i], [/\bnot (written|write)\b/i]);
});

const ROUND = /\b(go(es)? back to (step )?1|go(es)? back to the (first step|read)|back to step 1|start(s)? (again|over)|from step 1|go(es)? round|round again|do(es)? it (all )?again)\b/i;
const DIFFERS = /\bdiffer(s|ence|ent)?\b|\bnot (the (text|one)|what was) (sent|written)\b/i;

test('S7d · a read-back that differs sends the write round again', { skip: 'red-test-TC-3' }, () => {
  const text = way();
  stated(text, 'the plan is read back and compared', [/\bread(s)? (it |the plan |the text )?back\b/i, /\bcompare|\bdiffer/i]);
  stated(text, 'a difference sends it round again', [DIFFERS, ROUND], [], [/\buntil (it|they|the two) match(es)?\b/i]);
});

test('S7e · once and not twice', { skip: 'red-test-TC-3' }, () => {
  const text = way();
  stated(text, 'it goes round once', [ROUND, /\bonce\b(?! every)|\bone time\b|\bnot twice\b/i]);
  stated(
    text,
    'a second difference is said and left',
    [/\b(second (one|difference|time|read-back)|differs? again|again differs|a second)\b[^.]*\b(said|says?|left|leaves?|next planning)\b|\b(say|leave)s?\b[^.]*\b(second (one|difference)|differs? again)\b/i],
    [/\b(second (one|difference|time|read-back)|a second)\b[^.]*\b(go(es)?|start|back to)\b/i],
  );
});

// ---------------------------------------------------------------------------------------------------------------
// S8: a type that asks for a design and has no plan gate.

const NO_GATE = /\b(no|without a) plan gate\b/i;
const ASKS = /\basks for a design\b|`(params\.)?designDoc: true`/i;
const COMMENT_STORY = /\bstory\b[^.]*`# No written plan`|`# No written plan`[^.]*\bstory\b/i;
// The paragraph that has such a story reviewed in mode `full`.
function noGate() {
  const found = blocks(skill).filter((b) => /`full`/.test(b) && (NO_GATE.test(b) || b.includes('`# No written plan`')));
  assert.equal(found.length > 0, true, 'nothing has a story with no written plan reviewed in mode `full`');
  return found.join('\n\n');
}
function condition(what, yes, widened) {
  const text = noGate();
  among(sentences(text), what, [yes], [/\bfor a feature\b/i]);
  among(sentences(text), 'it is reviewed in mode `full`', [/`full`/, /\breview/i], [/\bnot reviewed\b|\b(may|can) be reviewed\b/i]);
  unsaid(text, widened);
  for (const s of sentences(text).filter((x) => /`full`|`# No written plan`/.test(x))) {
    assert.ok(!EXCEPT.test(s) && !HEDGE.test(s), `the review has an exception: ${s}`);
  }
}

test('S8a · only a type that asks for a design', { skip: 'red-test-AC-2' }, () => {
  condition(
    'the type asks for a design',
    ASKS,
    /\basks for a design or (not|none)\b|\bwhatever (the|its) type asks\b|\basks for no design\b[^.]*\b(too|also|as well|reviewed)\b/i,
  );
});

test('S8b · only a type with no plan gate', { skip: 'red-test-AC-2' }, () => {
  condition('the type has no plan gate', NO_GATE, /\bwith or without a plan gate\b|\b(with|has) a plan gate\b[^.]*\b(too|also|as well)\b/i);
});

test('S8c · only a story with the comment', { skip: 'red-test-AC-2' }, () => {
  condition('the story has the comment', COMMENT_STORY, /\bwith or without (a |the )?(`# No written plan` )?comment\b|\b(every|each|any) story of (it|that type)\b/i);
});

test('S8d · what follows a PASS WITH DECISIONS and a RETURN', { skip: 'red-test-AC-2' }, () => {
  const text = near(skill, /(?=.*`full`)(?=.*(plan gate|# No written plan))/, 3);
  stated(text, 'it is reviewed before it moves', [/\bbefore (it (is )?moved?s?|the story (moves|is moved)|`--status ready`|`ready`)/i]);
  stated(text, 'it moves on a PASS', [/\bmoves?\b[^.]*\bon a PASS\b|\bon a PASS\b[^.]*\bmoves?\b/i], [/\bnot move/i]);
  stated(
    text,
    'the QUESTIONs of a PASS WITH DECISIONS are handled as at the plan gate',
    [/\bPASS WITH DECISIONS\b/, /\bQUESTIONs?\b/, /\bas (at|on|with) the plan gate\b|\bas the plan gate('s)?\b|"The QUESTIONs"/i],
  );
  stated(text, 'it moves once they are applied', [/\bmoves?\b|\bmoved\b/i, /\b(once|after|when)\b[^.]*\bapplied\b/i], [/\bbefore (they are|it is) applied\b/i]);
  stated(
    text,
    'on a RETURN it stays at its plan step and planning goes on',
    [/\bRETURN\b/, /\b(is still|stays?|is left|remains?)\b[^.]*\b(at|in) (its |the )?plan step\b/i],
    [/\bplan gate\b/i],
  );
  stated(text, 'planning goes on', [/\bplanning (goes|carries) on\b|\bplanning (fixes|continues)\b|\b(go|carry) on planning\b/i]);
});

// ---------------------------------------------------------------------------------------------------------------
// S9 to S12, S16: what points at a design, the sweeps, and the states after a review.

const LINES = ['`- <ref>: in its Plan tab`', '`- <ref>: no written plan`', '`- <ref>: <path>`', '`- <ref>: not written yet`'];

test('S9 · the four forms of a line under `## Design docs`, and a description that links files only', { skip: 'red-test-AC-1' }, () => {
  for (const form of LINES) quoted(step5(), form);
  stated(
    step5(),
    "a project's description links design docs only when they are files",
    [/\bdescription\b/i, /\blinks?\b/i, /\bdesign docs?\b/i, /\bfiles?\b/i, /\bonly\b/i],
    [/\bor (a |the )?plans?\b|\balso\b/i],
    [/\bonly (when|where|if) (they are|it is|the design (is|docs are)) (a )?files?\b|\bonly (the )?design docs? that (are|is) (a )?files?\b|\blinks? only\b/i],
  );
  unsaid(step5(), /\bThe description links the design doc,/i);
});

test('S10 · with no written design, `## Hazards` is in the `# Sweeps` comment', { skip: 'red-test-AC-2' }, () => {
  const text = near(skill, /`## Hazards`/);
  const none = /\bwith none\b|\bwhere there is none\b|\bno (written )?(design|plan)\b|\bwithout a (written )?design\b|`# No written plan`|\bnone is written\b/i;
  assert.ok(sentences(text).some((s) => none.test(s)), 'does not say it is for a story with no written design');
  const inIt = /`# Sweeps`/.test(text) ? /`# Sweeps`|\bthat comment\b/i : /`# Sweeps`/;
  stated(text, 'it is a section of the `# Sweeps` comment', [/`## Hazards`/, inIt], [/\bplan step writes no design doc\b|`designDoc|\bplan gate\b|\bwith a written design\b|\b(never|not) (in|holds?|has|gains?|a section)\b/i]);
  unsaid(text, /\b(every|each) story\b[^.]*`## Hazards`/i);
});

const WRITTEN_BLOCKER = /"needs a written design"/;
const blocker = () => near(skill, WRITTEN_BLOCKER, 1);
// In the paragraphs that name the BLOCKER, no sentence on what follows it has an exception.
function whole(about) {
  for (const s of sentences(near(skill, WRITTEN_BLOCKER)).filter((x) => about.test(x))) {
    assert.ok(!takenBack(s.replace(/\bonly while there is no design\b/i, ' ')), `the rule has an exception: ${s}`);
  }
}

test('S11 · a RETURN on "needs a written design" is no wording fix', { skip: 'red-test-AC-2' }, () => {
  const text = blocker();
  stated(text, 'it is no wording fix', [/\b(never|not|no) (a )?wording fix\b/i]);
  stated(text, 'the story stays at the plan gate', [/\b(stays?|stops?|remains?|is left)\b[^.]*\bat the plan gate\b/i], [/\bnot stay\b/i]);
  whole(/\bwording fix\b|\bat the plan gate\b/i);
  unsaid(text, /(?<!\b(never|not|no) (a )?)\bis a wording fix\b/i, /(?<!\b(never|not) (listed in (a )?)?)`# BLOCKERs fixed` reply lists it/i);
});

test('S16a · after it the comment no longer holds', { skip: 'red-test-AC-2' }, () => {
  const text = blocker();
  const not = [/\bplan gate\b[^.]*\btype\b/i];
  stated(text, 'the comment no longer holds', [/`# No written plan`|\bcomment\b|^It\b/i, /\b(no longer holds|stops holding|does not hold|holds no longer)\b/i], not);
  stated(text, 'the story is "not decided yet"', [/\bnot decided yet\b/i], not);
  whole(/\bholds?\b|\bnot decided yet\b/i);
});

test('S16b · the next planning writes the design, and it is reviewed, before a task is changed', { skip: 'red-test-AC-2' }, () => {
  const text = blocker();
  const ordered = /\bwrit(es?|ten|ing)\b[^.]*\breview\w*\b[^.]*\btasks?\b|\bbefore [^.,]*\btasks?\b[^.]*\bwrit(es?|ten|ing)\b[^.]*\breview/i;
  stated(text, 'the design is written and reviewed, and then the tasks', [/\b(design|plan)\b/i, ordered], [/\bafter\b[^.]*\btasks?\b|\bnot reviewed\b/i]);
  whole(/\bnext (planning|plan-implementation)\b|\breviewed\b/i);
});

test('S12 · a written design is reviewed before any task, whatever its type', { skip: 'red-test-AC-1' }, () => {
  stated(
    designReview(),
    'a written design is reviewed, whatever the type',
    [/\bwritten design\b|\bdesign (that |which )?is written\b|\b(story|design) (that |which )?is "?written"?\b|\bwritten (story|state)\b/i, /\breview/i, ANY_TYPE],
    [/\bnot reviewed\b|\bno design review\b|\bplan gate\b/i],
  );
  stated(designReview(), 'no task before the pass', [/\bno task\b|\bbefore (any|a|its first) task\b/i, /\bpass(ed)?\b|\breview/i], [], [/\bat the plan step\b/i]);
  unsaid(
    designReview(),
    /\bOnly where the type's `plan` step has `params\.designDoc: true`/,
    /\btype whose plan step writes no design doc gets no design review\b/i,
    /\breviewed after (the|its) tasks\b/i,
  );
});

// ---------------------------------------------------------------------------------------------------------------
// S13, S14, S17: what a reviewer is given.

const DESIGN_FORMS = ['`design: <path>`', '`design: the plan of <ref>, version <n>`', '`design: none`'];

// A section passes the `design:` line: in its three forms, or for the plan gate as "The design review" gives them.
function passes(text, mayCite) {
  const cited = mayCite && sentences(text).some((s) => /`design:/.test(s) && /"The design review"/.test(s));
  if (!cited) for (const form of DESIGN_FORMS) quoted(text, form);
  stated(text, 'the `design:` line is passed', [/`design:/, /\b(pass|passes|passed|gets?|given)\b|^Pass:|\bline\b/i], [/\b(never|not) (pass|passed|given)\b/i]);
  stated(text, 'with the version', [/\bversion\b/i, /`design:|\bdesign\b/i], [/\bwithout (a |the |its )?version\b/i]);
}

test('S13a · the design review passes `design:` in its three forms, with the version', { skip: 'red-test-AC-1' }, () => {
  passes(designReview(), false);
});

test('S13b · and so does the plan gate', { skip: 'red-test-AC-1' }, () => {
  passes(planGate(), true);
});

// The design pasted whole, where the reviewer cannot reach Leeway.
function pastes(text) {
  const here = blocks(text).filter((b) => /\bcannot (reach|read) (it|Leeway)\b|\bcan(not|'t) (reach|read) Leeway\b|\bif it cannot\b/i.test(b)).flatMap(split);
  among(
    here,
    'the design is pasted whole for a reviewer that cannot reach Leeway',
    [/\bpaste/i, /\bdesign\b(?! review)/i, /\bwhole\b|\bin full\b|\bword for word\b/i],
    [/\b(summary|account|headings|too long|when it fits|if it fits)\b/i],
  );
}

test('S14a · the design review pastes the design whole where the reviewer cannot reach Leeway', { skip: 'red-test-AC-1' }, () => {
  pastes(designReview());
});

test('S14b · and so does the plan gate', { skip: 'red-test-AC-1' }, () => {
  pastes(planGate());
});

test('S17 · the read log of a design review is checked for the version', { skip: 'red-test-AC-1' }, () => {
  stated(
    designReview(),
    'the read log takes the version',
    [/\bversion\b/i, /\bread log\b|\b(in place|instead) of the (design doc's )?path\b|\bwhere it (takes|has) the path\b/i],
    [/\b(not|never) (checked|taken|compared|named)\b|\bwithout (a |the |its )?version\b/i],
    [/\bother than\b/i],
  );
});

// ---------------------------------------------------------------------------------------------------------------
// S15, S18, S19.

test("S15a · step 5.2's write of the project's plan goes the one way, version check and read-back included", { skip: 'red-test-TC-3' }, () => {
  const text = way();
  stated(text, "the project's plan goes the same way, with `plan edit`", [/\bproject's plan\b/i, /\bplan edit\b/i]);
  const titles = text.split('\n').filter((l) => /^#+ /.test(l)).map((l) => plain(l.replace(/^#+ /, '')));
  const cites = (s) => /\bone way\b|\bevery write of a plan\b|\bsame way as (a|every) (story's )?plan\b/i.test(s) ||
    titles.some((t) => s.includes(`"${t}"`));
  assert.ok(
    sentences(step5()).some((s) => cites(s) && /\b(plan|body|write|it)\b/i.test(s) && fits(s, [], [/\bwithout\b|\bnot\b/i], [])),
    'step 5.2 does not write by the one way',
  );
  unsaid(
    step5(),
    /\bbuild again from the read-back and write once more\b/i,
    /\bsecond read-back differs too\b/i,
    /\bwithout (the )?(version check|read-back|reading it back)\b|\b(no|skip the) (version check|read-back)\b/i,
  );
});

test("S15b · so does every write of a story's plan", { skip: 'red-test-TC-3' }, () => {
  // A list stays with the line that leads it in.
  const joined = way().replace(/:\n\n?(?=\s*- )/g, ': ').replace(/\n\s*- /g, '; ').split(/\n\s*\n|\n(?=\s*\|)/).map(plain).flatMap(split);
  among(
    joined,
    'a fix, an answer, the hazards, the compound rules, the sweeps and a re-plan go the same way',
    [/\b(same|every|each|all|one way)\b/i, /\bBLOCKERs?\b|\bfix(es)?\b/i, /\banswers?\b/i, /\bhazard/i, /\bcompound rules?\b/i, /\bsweeps\b/i, /\bre-?plan\b/i],
    [/\bbut not\b|\bnot (for|the)\b/i],
  );
  stated(way(), 'the first text too', [/\bplan write <story> --stdin body\b/, /\bfirst (text|one|write)\b|\bevery write\b/i], [/\bnot the first\b|\bafter the first\b/i]);
});

test("S18 · a task cites `<ref>'s plan, \"<heading>\"`, or the file", { skip: 'red-test-AC-1' }, () => {
  stated(step6(), 'how a task cites the design', [/<ref>'s plan, "<heading>"/, /\bcites?\b/i, /\bor\b[^.]*\bfile\b/i], [/\b(never|not) cite/i], [/\bonly (where|when) (the design|it) is a file\b/i]);
});

// S19: PROCESS says a design is in Leeway or a file, and where the rule is, at three places.
function either(text, what) {
  assert.ok(
    blocks(text).some((b) => /\bdesign\b/i.test(b) && /\bin Leeway or a file\b/.test(b) && split(b).every((s) => !/in Leeway or a file/.test(s) || fits(s, [], [], [/\bonly\b(?=[^.]*\bdesign review\b)/i]))),
    `${what} does not say a design is in Leeway or a file`,
  );
}

test('S19 · PROCESS\'s table of kinds, its cast and "The plan gate" say "in Leeway or a file" and point at the section', { skip: 'red-test-AC-3' }, () => {
  const kind = section(processDoc, '## The process, read at runtime').split('\n').find((l) => l.startsWith('| `plan` |'));
  assert.ok(kind, 'no `plan` row in the table of kinds');
  const places = [
    ['the table of kinds', kind],
    ['the cast', section(processDoc, '## The cast')],
    ['"The plan gate"', section(processDoc, '## The plan gate')],
  ];
  for (const [what, text] of places) {
    either(text, what);
    assert.match(plain(text), /"Where a design is kept"/, `${what} does not point at the section`);
  }
});
