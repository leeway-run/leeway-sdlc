// LWY-506.1: PROCESS.md says in one place where a story's design, and the shared contract, are kept, and sdlc-install
// writes the setting a team changes to keep files. D1a to D11 are the pins of LWY-506.1's negative case; a letter
// splits one into its conditions. D0 holds that section's place, its reading and that no other file states the rule.
// A table row is found by its condition, and its place is held against the rows it must come before and after.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (...path) => readFileSync(join(plugin, ...path), 'utf8').replace(/\r\n/g, '\n');
const processDoc = load('PROCESS.md');
const binding = load('skills', 'sdlc-install', 'scaffold', 'leeway.md.tmpl');
const config = load('skills', 'sdlc-install', 'scaffold', 'CONFIG.md.tmpl');
const install = load('skills', 'sdlc-install', 'SKILL.md');
const detection = load('skills', 'sdlc-install', 'references', 'detection.md');

// One line, straight apostrophes, no bold markers.
const plain = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
const blocks = (text) => text.split(/\n\s*\n|\n(?=\s*(?:- |\d+\. |\|))/).map(plain).filter(Boolean);
const sentences = (text) =>
  blocks(text).flatMap((b) => b.replace(/^(?:- |\d+\. )/, '').split(/(?<=[.!?]["*]{0,2})\s+/));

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

const HEADING = '## Where a design is kept';
const rule = () => section(processDoc, HEADING);

// A sentence of `text` that holds every pattern of `yes` and none of `no`.
function stated(text, what, yes, no = []) {
  assert.ok(
    sentences(text).some((s) => yes.every((p) => p.test(s)) && !no.some((p) => p.test(s))),
    `no sentence says ${what}`,
  );
}
// No sentence of `text` matches, so that a later sentence does not take the rule back.
function unsaid(text, ...patterns) {
  for (const s of sentences(text)) {
    for (const p of patterns) assert.ok(!p.test(s), `the rule is taken back: ${s}`);
  }
}
function quoted(text, sentence) {
  assert.ok(plain(text).includes(`"${sentence}"`), `does not quote: ${sentence}`);
}

// The table's rows as [condition, outcome], the header and the rule line left out.
function rows() {
  return rule()
    .split('\n')
    .filter((line) => line.startsWith('|'))
    .slice(2)
    .map((line) => line.split('|').slice(1, -1).map(plain));
}
const NO_RECORD = /\b(no|without an?|not have an?) Plan record\b/i;
const ROWS = {
  leeway: (c) => /text in Leeway/i.test(c),
  file: (c) => /\b(file already|already a file)\b/i.test(c),
  record: (c) => /Plan record/.test(c) && !NO_RECORD.test(c) && !ROWS.leeway(c) && !ROWS.file(c),
  files: (c) => /design-docs: files/.test(c),
  default: (c) => /design-docs: leeway|\babsent\b/.test(c),
};
const HEDGE = /\b(unless|except|may|might|usually|normally|preferably|ideally|where possible)\b/i;
// A sentence or a cell with one of these gives its rule an exception or a second condition.
const EXCEPT = /\b(unless|except|until|as long as|apart from|only (if|when|where|while))\b/i;
const NARROW = /\b(unless|except|until|only|if|when|while)\b/i;
// The one row of that kind, after every row of an earlier kind and before every row of a later one.
function row(kind) {
  const table = rows();
  const at = (k) => table.flatMap(([c], i) => (ROWS[k](c) ? [i] : []));
  const found = at(kind);
  assert.equal(found.length, 1, `rows for "${kind}": ${found.length}`);
  const kinds = Object.keys(ROWS);
  for (const other of kinds) {
    if (other === kind) continue;
    for (const i of at(other)) {
      const earlier = kinds.indexOf(other) < kinds.indexOf(kind);
      assert.ok(earlier ? i < found[0] : i > found[0], `the "${kind}" row is on the wrong side of the "${other}" row`);
    }
  }
  const [condition, outcome] = table[found[0]];
  assert.ok(!HEDGE.test(condition) && !HEDGE.test(outcome), `the row is hedged: ${condition} | ${outcome}`);
  return { condition, outcome };
}

// A text in Leeway comes first. These say the opposite.
// A sentence about a Plan record or the setting is left to D1a or D1b, so that each fails alone.
const FILE_WINS = [
  /^(?!.*(Plan record|keeps files|design-docs)).*\bfile (wins|comes first|is the design|decides(?! nothing))\b/i,
  /\btext in Leeway is (ignored|not (the design|read|used))\b/i,
];
function leewayText() {
  const found = row('leeway');
  assert.match(found.outcome, /\b(that|the) text\b|\bin Leeway\b/i);
  assert.doesNotMatch(found.outcome, /\bfile\b/i);
  unsaid(rule(), ...FILE_WINS);
  return found;
}

// ---------------------------------------------------------------------------------------------------------------

test('D0 · the section stands once after the plan section, is read at every invocation, and alone states the rule', { skip: 'red-test-TC-1' }, () => {
  const headings = processDoc.split('\n').filter((line) => line.startsWith('## '));
  const at = headings.indexOf(HEADING);
  assert.ok(at >= 0, `heading not found: ${HEADING}`);
  assert.equal(headings.filter((h) => h === HEADING).length, 1);
  assert.equal(headings[at - 1], "## A project's plan, or its Plan record");
  assert.equal(headings[at + 1], '## Records');
  assert.equal(rows().length, 5, 'the table has five rows');
  stated(rule(), 'the first row that fits decides', [/\bfirst row that (fits|matches|applies)\b/i], [HEDGE, EXCEPT]);
  stated(rule(), 'it is read at the start of every invocation', [/\b(at the start of|as) every invocation\b/i], [/\bnot\b/i, HEDGE, EXCEPT]);
  stated(rule(), 'it is read again before a design is written', [/\bagain\b/i, /\bbefore (it|that design|a design) is written\b/i], [/\bnot\b/i, HEDGE, EXCEPT]);

  const may = [
    'PROCESS.md',
    'skills/sdlc-install/SKILL.md',
    'skills/sdlc-install/references/detection.md',
    'skills/sdlc-install/scaffold/leeway.md.tmpl',
    'skills/sdlc-install/scaffold/CONFIG.md.tmpl',
  ];
  for (const entry of readdirSync(plugin, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !/\.(md|tmpl)$/.test(entry.name)) continue;
    const path = relative(plugin, join(entry.parentPath, entry.name)).split(sep).join('/');
    if (path.startsWith('test/')) continue;
    let text = load(path);
    if (path === 'PROCESS.md') text = text.replace(rule(), '');
    else if (may.includes(path)) {
      assert.doesNotMatch(plain(text), /first row that fits|text in Leeway (wins|comes first)|It takes `leeway` or `files`/i, path);
      continue;
    }
    assert.doesNotMatch(
      plain(text),
      /design-docs:|Leeway wins|It takes `leeway` or `files`|design is a file already when/i,
      `${path} states the rule`,
    );
  }
});

test('D1a · a story with a plan in Leeway is in Leeway, in a project with a Plan record too', { skip: 'red-test-TC-6' }, () => {
  const { condition, outcome } = leewayText();
  assert.match(condition, /\bstory has a plan\b/i);
  assert.doesNotMatch(condition, /Plan record|design-docs|keeps files|comment\b|\b(no file|without|older|newer|that (passed|was))\b/i);
  assert.doesNotMatch(condition, NARROW);
  assert.doesNotMatch(outcome, NARROW);
  assert.match(outcome, /\b(any|every|all) projects?\b|\bwith a Plan record (too|or not|or without)\b|\bwith or without a Plan record\b/i);
  unsaid(rule(), /\bproject (with|that has) a Plan record\b.*\b(the file (wins|is the design|stays the design)|stays? files? even)\b/i);
});

test('D1b · and in a repo set to files', { skip: 'red-test-AC-4' }, () => {
  const { outcome } = leewayText();
  assert.match(
    outcome,
    /\b(whatever|regardless of|no matter what) (the |its )?(repo's )?(setting|`\.sdlc\/leeway\.md` (holds|says))|\b(also|even) (in|where) [^,;]*(keeps files|design-docs: files)/i,
  );
  unsaid(rule(), /\b(keeps files|design-docs: files)\b.*\bthe file (wins|is the design|stays the design)\b/i);
});

test("D1c · a project's plan with the section `## Shared contract` makes that section the contract", { skip: 'red-test-TC-6' }, () => {
  const { condition } = leewayText();
  assert.match(condition, /shared contract\b.*\bproject's plan has a `## Shared contract` section/i);
  assert.doesNotMatch(condition, /\b(no|not|without) [^,]*`## Shared contract`/i);
});

test('D2 · the file of such a design is left as it is, unread, and the session says so once', { skip: 'red-test-AC-3' }, () => {
  const text = rule();
  const no = [HEDGE, EXCEPT];
  stated(text, 'the file is left as it is', [/\bfile\b/i, /\bleft as it is\b/i], [/\bnot left\b/i, ...no]);
  stated(
    text,
    'nobody reads or updates it',
    [/\b(nobody|no one) reads (it )?or updates it\b|\b(is )?(neither read nor updated|(not|never) read or updated)\b/i],
    no,
  );
  stated(text, 'nothing is carried over from it', [/\bnothing\b[^,;:]*\bcarried over from it\b/i], no);
  stated(text, 'planning makes no such copy', [/\bplanning\b[^,;]*\bnever (makes|writes|copies)\b/i], no);
  stated(text, 'the session says it once, when it first finds both', [/\bsession says\b/i, /\bonce\b/i, /\bfirst (time it )?finds both\b/i], [/\bnot\b/i, ...no]);
  quoted(text, 'The design of `<ref>` is its plan in Leeway. The file `<path>` is no longer used.');
  unsaid(
    text,
    /\b(file|it) is (still|also) (read|updated|revised|kept up to date)\b/i,
    /^(?!.*\bnothing\b[^,;:]*\bcarried over\b).*\b(is|are) (compared|carried over) (with|from|into) (it|the file|the text)\b/i,
    /\bsays (it|so) (every|each) time\b/i,
    /^(?=.*\b(unless|except)\b).*\b(reads?|updates?|updated|carried over|left as it is|is the design)\b/i,
    /\b(reads?|updates?|updated|carried over|left as it is|is the design)\b[^.]*\b(until(?! (the|its|that) (whole )?project is done)|as long as|only (if|when|where|while))\b/i,
  );
});

test('D3 · with no text in Leeway, a design that is a file already stays that file and is revised there', { skip: 'red-test-AC-4' }, () => {
  const { condition, outcome } = row('file');
  assert.doesNotMatch(condition, /Plan record|design-docs|keeps files|director|\b(and|where|in (a|an|the)|with|for|whose|that)\b/i);
  assert.doesNotMatch(condition, NARROW);
  assert.doesNotMatch(outcome, NARROW);
  assert.match(outcome, /\bthat (same )?file\b/i);
  assert.match(outcome, /\brevised (there|in it|in that file)\b/i);
  assert.doesNotMatch(outcome, /\bin Leeway\b|\b(not|never)\b/i);
  stated(rule(), 'no existing file is moved, changed or deleted', [/\bno (existing file|file that exists) is (ever )?moved, changed,? or deleted\b/i], [HEDGE, EXCEPT]);
});

test('D4 · with neither, a project with a Plan record gets a file', { skip: 'red-test-TC-6' }, () => {
  const { condition, outcome } = row('record');
  assert.match(condition, /\bproject that has a Plan record\b|\bproject with a Plan record\b/i);
  assert.match(outcome, /^a file\b/i);
  assert.doesNotMatch(outcome, /\bin Leeway\b/i);
  assert.match(outcome, /\buntil (the|that|its) (whole )?project is done\b/i);
  assert.doesNotMatch(outcome, /\b(where|only|unless|except|if|when)\b|design-docs|keeps files/i);
  assert.doesNotMatch(condition, /\b(where|and)\b|design-docs|keeps files|director/i);
  assert.doesNotMatch(condition, NARROW);
});

test('D5a · with neither and no Plan record, `design-docs: files` gets a file', { skip: 'red-test-AC-3' }, () => {
  const { condition, outcome } = row('files');
  assert.match(condition, /`\.sdlc\/leeway\.md`|\brepo\b/i);
  const rest = condition.replace(NO_RECORD, '').replace(/\bnot (yet )?created( yet)?\b/i, '');
  assert.doesNotMatch(rest, /\b(not|no|absent|and|or(?! one not)|director\w*)\b/i);
  assert.doesNotMatch(condition, /\b(unless|except|until|only|if|when|while|whose)\b/i);
  assert.doesNotMatch(outcome, /\b(unless|except|until|only|if|when|while)\b|\bwhere\b(?!.*Plans directory)/i);
  assert.match(outcome, /^a file\b/i);
  assert.doesNotMatch(outcome, /\bin Leeway\b/i);
});

function inLeeway() {
  const found = row('default');
  assert.match(found.outcome, /^in Leeway\b/i);
  assert.doesNotMatch(found.outcome, /\bfile\b/i);
  assert.doesNotMatch(found.outcome, /\b(where|unless|except|until|only|if|when|while)\b/i);
  assert.doesNotMatch(found.condition, /\b(unless|except|until|only|while)\b|\band (the|no|it|its|there)\b|director/i);
  return found;
}

test('D5b · the line absent means Leeway, a project not created yet included', { skip: 'red-test-AC-3' }, () => {
  const { condition } = inLeeway();
  assert.match(condition, /\bline is (absent|missing)\b|\b(absent|missing) line\b|\bno `design-docs:` line\b|\bhas no (such )?line\b/i);
  assert.match(condition, /\bnot (yet )?created\b/i);
  unsaid(rule(), /\babsent\b(?:(?!\b(not|no|never)\b).)*\b(a file|files)\b(?!.*\bLeeway\b)/i);
});

test('D5c · `design-docs: leeway` means Leeway', { skip: 'red-test-AC-3' }, () => {
  const { condition } = inLeeway();
  assert.match(condition, /`design-docs: leeway`/);
});

test('D5d · any other value stops before the first write, in a project with no Plan record', { skip: 'red-test-TC-1' }, () => {
  const text = rule();
  stated(
    text,
    'any other value stops before the first write',
    [/\b(any other|an unknown) value\b/i, /\bstop/i, /\bbefore ((the|its|any) (first )?write|anything is written|planning writes anything)\b/i],
    [HEDGE, EXCEPT, /\bnot a stop\b|\bdoes not stop\b/i, /\bfirst write (of|for)\b|\bfirst write to (a|the) design\b/i],
  );
  quoted(text, '`.sdlc/leeway.md` has `design-docs: <value>`. It takes `leeway` or `files`.');
  stated(
    text,
    'with a Plan record the line is not read',
    [/\bPlan record\b/, /\b(line (decides nothing|is not read)|not read there)\b/i],
    [HEDGE, EXCEPT, /\bit is (still )?read there\b/i],
  );
  unsaid(text, /\b(other|unknown) value\b(?:(?!\b(not|never|no)\b).)*\b(warn\w*|carr(y|ies) on|goes on|continues?|is read as|means(?! a stop))\b/i);
});

// The sentence that says when a design is a file already.
function already() {
  const found = sentences(rule()).find((s) => /\bdesign is (a file already|already a file) (when|if)\b/i.test(s));
  assert.ok(found, 'no sentence says when a design is a file already');
  assert.doesNotMatch(found, /\bnever\b|\bnot\b|Plan record|design-docs|keeps files/i);
  assert.doesNotMatch(found, HEDGE);
  assert.doesNotMatch(found, EXCEPT);
  return found;
}

test("D6a · a file named in the story's description", { skip: 'red-test-AC-4' }, () => {
  assert.match(already(), /\bstory's description\b|\bdescription of (the|that) story\b/i);
});

test("D6b · a file named in the project's description", { skip: 'red-test-AC-4' }, () => {
  assert.match(already(), /\bproject's description\b|\bdescription of (the|that) project\b/i);
});

test('D6c · a file named on a line under `## Design docs`', { skip: 'red-test-AC-4' }, () => {
  assert.match(already(), /\bline (under|in|of) `## Design docs`/i);
});

test('D6d · a file that lies in the *Plans directory* on the plan branch', { skip: 'red-test-AC-4' }, () => {
  assert.doesNotMatch(already(), /(\band|,) (only )?when\b/i);
  assert.doesNotMatch(already(), /(?<!\bno )\b(story|other|any|another|task) branch\b|\bor (on )?`?main\b/i);
  assert.match(already(), /\bPlans directory\b[^.;]*\bplan branch\b|\bplan branch\b[^.;]*\bPlans directory\b/i);
  unsaid(
    rule(),
    /\b(any|every|each|another) (other )?branch(es)? (is|are) (searched|looked at|read)\b/i,
    /\b(story|task) branch(es)?\b[^.]*\b(too|also|as well)\b/i,
  );
});

test('D6e · the name is that of the story or of the contract, and any other `.md` path decides nothing', { skip: 'red-test-AC-4' }, () => {
  const text = rule();
  assert.match(already(), /`\/<ref lower>-<slug>\.md` for (that|the) story/);
  stated(
    text,
    "the shared contract's file name",
    [/\bshared contract\b/i, /`<first 8 hex of the project id>-shared-contract\.md`/],
  );
  stated(
    text,
    'any other path decides nothing',
    [/\b((any|every) other `\.md` (path|file)|other `\.md` (paths|files))\b/i, /\b((decides?|counts? for) nothing|(does|do) not (count|decide))\b/i],
    [HEDGE, EXCEPT],
  );
});

test('D7 · the scaffold has the line, and the install asks nothing about it and keeps the one that is there', { skip: 'red-test-AC-3' }, () => {
  assert.ok(binding.includes('\nfiling-work: {{FILING_WORK}}\ndesign-docs: leeway\n'), 'no line after filing-work:');
  const about = blocks(binding).filter((b) => b.startsWith('`design-docs:`'));
  assert.equal(about.length, 1, 'one paragraph on the line');
  assert.match(about[0], /`leeway`/);
  assert.match(about[0], /`files`/);
  unsaid(
    about[0],
    /\b(absent|missing|no line)\b[^.;,]{0,20}\b(means|is|as|keeps)\b[^.;,]{0,20}\bfiles\b/i,
    /\bfiles\b`?[^.;]{0,20}\b(is the default|when (the line is )?(absent|missing))\b/i,
  );

  const said = [...blocks(install), ...blocks(section(detection, '## Plans directory'))]
    .filter((b) => b.includes('design-docs'))
    .join('\n\n');
  stated(
    said,
    'the install writes the line, as leeway',
    [/\bwrites?\b/i, /`design-docs: leeway`/],
    [/\b(never|not) writes?\b|\bwrites? (no|nothing)\b/i, /\b(unless|except)\b[^.]*\b(found|director(y|ies)|design docs?|files)\b/i],
  );
  stated(said, 'it asks nothing about it', [/\basks? nothing\b|\bno question\b|\bwithout asking\b|\bnever asks?\b|\bnot asked\b/i], [EXCEPT]);
  stated(
    said,
    'a second run keeps the line that is there',
    [/\b(again|re-run|second run|already there|existing line)\b/i, /\bkeeps? (the|that|an existing) line\b|\b(existing line|line (that is |already )?there) is kept\b/i],
    [/\b(not|never) keeps?\b/i, EXCEPT],
  );
  unsaid(
    said,
    /(?<!\b(never|not) )\basks? (the person |the human )?(whether|which|for)\b/i,
    /(?<!\b(never|not) )\boverwrit\w+ (the|that) line\b/i,
  );
  // The install never chooses files; a team writing the line itself is not the install.
  const theirs = /\b(team|person)( (that|who) [^,.]*?)? (writes|can write)\b/i;
  for (const s of sentences(`${install}\n\n${section(detection, '## Plans directory')}`)) {
    if (theirs.test(s)) continue;
    assert.doesNotMatch(s, /(?<!\b(never|not) )\b(writes?|written|sets?|puts?|changes?)\b((?!\b(never|not)\b)[^.])*(design-docs: files|`files`|\bfiles\b[^.]*\binstead\b)/i, `the install chooses files: ${s}`);
  }
  assert.ok(!section(install, '## Step 4 — the interview').includes('design-docs'), 'the interview asks about it');
});

test('D8 · the *Plans directory* row alone never makes a design a file', { skip: 'red-test-TC-1' }, () => {
  const text = rule();
  stated(text, 'the row is read only for files', [/\*Plans directory\* row\b/, /\bread only for files\b/i], [HEDGE, EXCEPT]);
  stated(text, 'it says where, never whether', [/\bwhere\b.*\b(never|not) whether\b/i], [HEDGE, EXCEPT]);
  for (const [condition] of rows()) assert.doesNotMatch(condition, /Plans directory/i, 'the row decides a table row');
  unsaid(text, /\bPlans directory\b(?:(?!\b(never|not|nor)\b).)*\b(chooses|means|makes (a|the) design a file)\b(?!.*\bnever\b)/i);

  const FOR_FILES = /\b(keeps? [^.|]*\bfiles\b|design-docs: files|designs? (is|that is|are|that are) (a )?files?\b)/i;
  const cells = config.split('\n').find((line) => line.startsWith('| Plans directory |'));
  assert.ok(cells, 'no Plans directory row');
  assert.match(cells, FOR_FILES, 'the CONFIG row does not say when');
  assert.match(cells, /\b(when|where|if|for)\b/i);
  const where = section(detection, '## Plans directory');
  stated(where, 'the directory is for a team that keeps files', [FOR_FILES], [HEDGE, EXCEPT]);
  for (const s of sentences(where)) {
    if (/\bwrites?\b.*\bdesign doc/i.test(s)) assert.match(s, FOR_FILES, `says files are written: ${s}`);
  }
});

test('D9 · `design-docs` is in none of sync-repo, shape-feature, sdlc-tune and update', { skip: 'red-test-AC-3' }, () => {
  // Red until the setting exists; the rest guards that no other skill takes it up.
  assert.match(binding, /^design-docs: leeway$/m);
  for (const skill of ['sync-repo', 'shape-feature', 'sdlc-tune', 'update']) {
    for (const entry of readdirSync(join(plugin, 'skills', skill), { recursive: true, withFileTypes: true })) {
      if (!entry.isFile()) continue;
      assert.ok(!readFileSync(join(entry.parentPath, entry.name), 'utf8').includes('design-docs'), `${skill}/${entry.name}`);
    }
  }
});

test("D10 · running no plan command for a project with a Plan record is about the project's plan, not a story's", { skip: 'red-test-TC-6' }, () => {
  const text = rule();
  stated(text, "a story's plan is not the project's", [/\bstory's plan is not the project's\b/i], [HEDGE, EXCEPT]);
  stated(
    text,
    "the ban is about the project's plan",
    [/\bno plan command\b/i, /\bPlan record\b/, /\babout the project's plan\b/i],
    [/\bnot about the project's plan\b/i, HEDGE, EXCEPT],
  );
  stated(
    text,
    "a story's plan is read and written there too",
    [/`plan get`/, /`plan write`/, /\bstory\b/i, /\b(are|is) (also )?run (there|in (such|that|a) [^,.]*project)\b/i, /\b(too|also)\b/i],
    [HEDGE, EXCEPT, /\b(not|never)\b/i],
  );
});

test('D11 · the repo planning runs in decides, for every story of the project', { skip: 'red-test-TC-1' }, () => {
  stated(
    rule(),
    'the repo planning runs in decides for every story',
    [/\brepo (that |which )?planning runs in decides\b/i, /\b(every|each|all) stor(y|ies) of the project\b/i],
    [HEDGE, EXCEPT],
  );
  unsaid(rule(), /\b(each|every) story's (own )?repo(sitory)? decides\b/i);
});
