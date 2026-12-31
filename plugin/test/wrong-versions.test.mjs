import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { judge as gitGuard } from '../hooks/git-guard.mjs';
import { judge as leewayGuard } from '../hooks/leeway-guard.mjs';

// LWY-491.1: in round 0 with `review: adversarial` the builder looks for wrong versions its tests would let through,
// and the session checks that it did. Each test names the wrong text it catches. Tests marked "guard" already hold.
// A test asks that a rule is stated, and judges that statement alone: a sentence, a table row or a list item with its
// lead-in. A sentence elsewhere that takes a rule back passes here and is left to the reviewer of the code round.
// The printed commands are run; their placeholders are <worktree>, <copy> and <patch>.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (path) => readFileSync(join(plugin, path), 'utf8').replace(/\r\n/g, '\n');
const IMPL = load('agents/sdlc-implementer.md');
const BRIEF = load('skills/run/templates/BRIEF.md');
const RUN = load('skills/run/SKILL.md');
const PROCESS = load('PROCESS.md');

// The text from the first heading line that matches `head` to the next heading of its level or higher.
function section(text, head) {
  const lines = text.split('\n');
  const start = lines.findIndex((line) => head.test(line));
  assert.ok(start >= 0, `no heading like ${head}`);
  const level = /^#+/.exec(lines[start])[0].length;
  let end = lines.length;
  let fenced = false;
  for (let i = start + 1; i < lines.length; i++) {
    // A fence, not a code span that starts a line with three backticks.
    if (/^\s*```+[^`]*$/.test(lines[i])) { fenced = !fenced; continue; }
    const m = !fenced && /^(#+) /.exec(lines[i]);
    if (m && m[1].length <= level) { end = i; break; }
  }
  return lines.slice(start, end).join('\n');
}

const norm = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/[*`]/g, '').replace(/\s+/g, ' ').trim();

// Paragraphs, list items and table rows. A list item carries the lead-in ending in ":" that it stands under.
function units(text) {
  const out = [];
  const leads = [];
  for (const raw of text.split(/\n\s*\n|\n(?=\s*(?:- |\d+\. |\|))/)) {
    const item = /^\n*( *)(?:- |\d+\. )/.exec(raw);
    const indent = item ? item[1].length : -1;
    let body = norm(raw);
    if (!body) continue;
    while (leads.length && leads.at(-1).indent >= indent) leads.pop();
    if (item && leads.length) body = `${leads.at(-1).body} ${body}`;
    if (body.endsWith(':')) leads.push({ indent, body });
    out.push(body);
  }
  return out;
}
const split = (unit) => unit.split(/(?<=[.!?])\s+/);
// Sentences, and table rows and list items whole.
const statements = (text) => [...units(text).flatMap(split), ...units(text).filter((u) => /^\||(^|: )(- |\d+\. )/.test(u))];
// Also a lead-in ending in ":" with all its list items.
function stated(text) {
  const out = [];
  let open = false;
  for (const raw of text.split(/\n\s*\n|\n(?=\s*(?:- |\d+\. ))/)) {
    if (open && /^\n*\s*(?:- |\d+\. )/.test(raw)) out[out.length - 1] += ` ${norm(raw)}`;
    else if ((open = norm(raw).endsWith(':'))) out.push(norm(raw));
  }
  return [...statements(text), ...out];
}
const has = (list, what, passes) => assert.ok(list.some(passes), what);
// Every pattern in `yes` and none in `no`.
const fits = (s, yes, no = []) => yes.every((p) => p.test(s)) && !no.some((p) => p.test(s));

// A way out of a rule that has none: a note instead of the deed, or "where it can".
// "No list, or say which part is missing" is what the reviewer is told, not a way out.
const OR_SAY = /(?!(?<=\bno list,? )or says? which part is missing\b)\bor (else )?((the (row|brief)|it|you) )?(says?|said|gives?|given|writes?|written|records?|recorded|notes?|noted|reports?|reported|explains?|explained|flags?|flagged)\b/i;
const IF_ABLE = /\b(where|when|if|as far as) (you can|it can|possible|practical)\b|\b(ideally|preferably|usually)\b/i;
const WAY_OUT = [OR_SAY, IF_ABLE];
// A "never" or a "must" taken back.
const TAKEN_BACK = /\bneed not\b|\bneedn't\b|\bunless\b|\bexcept\b/i;

const builder = () => statements(section(IMPL, /^## Tests are a deliverable$/));
const builderSays = (what, yes, no = [], wayOut = WAY_OUT) => has(builder(), what, (s) => fits(s, yes, [...no, ...wayOut]));
const brief = () => section(BRIEF, /^## Checked for gaps$/);
const briefSays = (what, yes, no = []) => has(statements(brief()), what, (s) => fits(s, yes, [...no, IF_ABLE]));
const prompted = () => statements(`${section(RUN, /^### Round 0: red tests first$/)}\n\n${section(RUN, /^### 1\. Delegate to the implementer$/)}`);
const gate = () => statements([/^### Round 0: red tests first$/, /^### 1\. Delegate to the implementer$/, /^### 2\. Gate, commit/, /^### 3\. Delegate to the reviewer$/, /^### 4\. Gate again/]
  .map((head) => section(RUN, head)).join('\n\n'));
const gateSays = (what, yes, no = [], wayOut = WAY_OUT) => has(gate(), what, (s) => fits(s, yes, [...no, ...wayOut]));
const runSays = (what, yes, no = []) => has(statements(RUN), what, (s) => fits(s, yes, [...no, ...WAY_OUT]));

const ROUND0 = /\bround[- ]0\b/i;
const ADVERSARIAL = /review: adversarial\b|\badversarial\b|\bstrictest review\b/i;
// Another depth let in beside adversarial, or the depth made to open nothing.
const OTHER_DEPTH = [/\b(light|standard)\b,? (or|and) (with )?(review: )?adversarial/i, /adversarial\b,? (or|and) (review: )?(light|standard)\b/i,
  /\b(any|every) (review )?depth\b|\badversarial (included|too|or not)\b|\b(especially|even without)\b|\bunless\b[^.;]{0,30}adversarial|\bor no (such )?line[^.;]{0,30}adversarial/i,
  /adversarial\b[^.;:]{0,30}\b(or|and)( also)? (with |on |under |in |for )(a )?(review: )?(light|standard)\b(?![^.;]{0,40}\b(nothing|no check|today)\b)/i];
// What the depth opens, denied.
const NOT_DONE = /\badversarial\b[^.;]{0,40}\b(((do|does|is) not|never|need not|cannot)( be)? (do|done|run|hold|appl|check|read|sent|send|give|carr|try|tries|look)\w*|no (check|copy)\b|skips?\b)|\b(do not|does not|never|need not|cannot) (do|run|check|give|try) (the|this|any) (check|section|copy's path|wrong versions?)\b/i;
const OPTIONAL = /\b(may|can|could) (do|run|make|also|skip|check|do without)\b|\boptional(ly)?\b|\bif (you|there is) time\b|\bconsider\b/i;
// A code round let into the check.
const CODE_TOO = [/\bcode rounds?\b[^.;:]{0,30}\b(too|also|as well)\b|\b(also|even)\b[^.;:]{0,20}\b(a )?code rounds?\b/i,
  /\b(every|any|each) round\b|\bround[- ]0,? or\b|\bor (in )?(a )?round[- ]0\b|\b(and|or) (in )?(a )?code rounds?\b|\bround[- ]0,? (unless|except)\b|\bnot only\b/i,
  // A code round kept out only at some depths.
  /\bcode rounds?\b[^.;]{0,40}\b(?<!\b(and|or) )(with|whose|of|at|on|for|under|in an?|reviewed|that (has|carries|says|is|gets)|when|where|if)\b[^.;]{0,25}\b(lighter|light|standard)\b/i,
  /\bcode rounds?,? (either |even )?\(?(light|standard|lighter)\b/i,
  /\b(lighter|light)[- ](review )?code round\b|\b(lighter|light|standard)\b[^.;]{0,15}\b(in|on|of) a code round\b/i];

// --- when the check holds (the builder) ------------------------------------------------------------------------------

// Catches: a check in any round 0, whatever the depth, or one that a lighter review gets too.
test('builder: the check holds only with review: adversarial', { skip: 'red-test-TC-1' }, () => {
  has(builder(), 'no statement ties the check to the depth', (s) =>
    fits(s, [ADVERSARIAL, /\b(only|when|with|in|if|where)\b/i], [...OTHER_DEPTH, NOT_DONE, OPTIONAL, IF_ABLE, /\bnot only\b/i,
      /\b(does not|never|need not|cannot) (hold|apply|run)\b(?![^.;]{0,20}\b(unless|except|without|other than)\b)[^.;]{0,20}\badversarial\b/i]) ||
    fits(s, [/\bholds for\b/i, /\bstrictest review\b/i], [...OTHER_DEPTH, NOT_DONE, /\bnot\b|\blighter\b/i]) ||
    fits(s, [/\blighter review\b/i, /\bas (it does )?today\b/i], [/\bnot\b|\bunless\b|\bexcept\b/i]) ||
    fits(s, [/\b(light|standard)\b|\banother depth\b/i, /\bno (such )?line\b/i, /\bas (it does )?today\b|\bwhat (it|they) (does|do) today\b|\bnothing\b[^.;]{0,30}\bchanges\b|\b(no|without) (check|copy)\b/i],
      [/\bnot as\b|\bunless\b|\bexcept\b/i]));
});

// Catches: a code round with review: adversarial that does the check and makes a copy.
test('builder: the check holds only in round 0', { skip: 'red-test-TC-1' }, () => {
  // TC-1 keeps a code round out in a sentence that leans on the one before it.
  has([...builder(), ...units(section(IMPL, /^## Tests are a deliverable$/))], 'no statement keeps a code round out', (s) =>
    /\bas today\. So does a code round\b/i.test(s) ||
    fits(s, [ROUND0, /\bcheck(s|ed)?\b|wrong versions?|adversarial/i], CODE_TOO) &&
      fits(s, [/\bonly\b[^.;]{0,60}\bround[- ]0\b|\bround[- ]0 only\b|\bround[- ]0\b[^.;]{0,80}adversarial|adversarial\b[^.;]{0,30}\bround[- ]0\b/i], [OPTIONAL, NOT_DONE]) ||
    fits(s, [/\bno code round\b|\bcode rounds?\b[^.;]{0,50}?\b(never (does|gets|has|runs|makes)|does not (do|get|run|make)|gets no|has no|makes no)\b|\b(never|not) (in|on) a code round\b/i,
      /\bcheck\b|\bcopy\b|\bwrong version/i], [...CODE_TOO, OPTIONAL, TAKEN_BACK, /\bdo(es)? without\b|\bno code round\b[^.;]{0,30}\b(skips?|goes without)\b/i]));
});

// --- the check -------------------------------------------------------------------------------------------------------

// Catches: tests checked one by one, with no list of what the task asks.
test('builder: it lists each condition', { skip: 'red-test-AC-1' }, () => {
  builderSays('no statement asks for the list',
    [/\b(lists?|writes? down) (each|every|all|the)( of the| the)? conditions?\b|\b(each|every) condition (is )?listed\b|\blist of (all |every )?(the )?conditions\b/i],
    [/\b(main|important|key|some|most|risky) conditions\b|\bplan lists\b/i, OPTIONAL]);
});

// Catches: a list of conditions with no test against each.
test('builder: each condition stands with the test that fails without it', { skip: 'red-test-AC-1' }, () => {
  builderSays('no statement pairs a condition with its test',
    [/\b(each|every|per) condition\b[^.;]{0,40}\b(with its test|and its test|the test that)\b|\bper condition\b,? the test\b|\btest (that fails without|for) (it|each condition|every condition)\b[^.;]{0,60}\bcondition|\bfor (each|every) condition\b[^.;]{0,30}\b(test that fails|name its test)\b/i],
    [OPTIONAL]);
});

// Catches: a builder that waits for the plan to name the statuses.
test('builder: it finds the statuses and situations itself', { skip: 'red-test-AC-1' }, () => {
  builderSays('no statement has the builder find them',
    [/\bfinds? (them|these|the (statuses|conditions|situations)( and (the )?(statuses|situations))?) (itself|yourself)\b|\b(yourself|itself)\b[^.;]{0,20}\bfinds? (them|the (statuses|conditions))\b/i],
    [/\bplan (lists|names) them\b/i]);
});

// Catches: one wrong version for the whole task, or one per test.
test('builder: one wrong version per condition', { skip: 'red-test-AC-2' }, () => {
  builderSays('no statement asks for one per condition',
    [/\b(one|a) wrong version (per|for each|for every) condition\b|\bfor (each|every) condition\b[^.;]{0,40}\b(one|a) wrong version\b/i],
    [/\b(main|important|risky|some|most) conditions?\b|\bwhere (you|it) (can|likes)\b/i, OPTIONAL], [IF_ABLE]);
});

// Catches: a wrong version that breaks several things, so that its failure proves nothing.
test('builder: a wrong version breaks that one condition alone', { skip: 'red-test-AC-2' }, () => {
  builderSays('no statement breaks the condition alone',
    [/\b(that|its) condition alone\b|\bonly (that|its) condition( is)? broken\b|\bbreaks? (only|just) (that|its|one) (one )?condition\b|\bbreaks? (that|its) (one )?condition (alone|only|and (no|nothing) (other|else))\b|\bnever breaks? more than (its|that)( one)? condition\b/i],
    [/\b(where possible|ideally|preferably|usually|if possible)\b|\b(may|can) (also )?break/i]);
});

// Catches: a gap noted in the brief and handed over.
test('builder: when no test fails it closes the gap', { skip: 'red-test-AC-2' }, () => {
  builderSays('no statement closes the gap',
    [/\b(no test fails|none fails)\b[^.;]{0,30}\b(closes?|changes?|adds?|tightens?|fix(es)?)\b|\b(closes?|changes?|adds?|tightens?|fix(es)?)\b[^.;]{0,40}\b(when|where|if) (no test fails|none fails)\b/i],
    [/\b(may|can)\b[^.;]{0,20}\b(close|change|add|leave)|\bnot close\b/i, /\bor (the row )?(says?|gives?|writes?|records?|notes?|reports?|explains?|flags?|leaves?|marks?|hands?)\b|\bunless\b/i]);
});

// Catches: a test changed and never tried against the wrong version again.
test('builder: after closing a gap it runs the row again', { skip: 'red-test-AC-2' }, () => {
  builderSays('no statement runs the row again',
    [/\b(runs?|makes?|tries|try) the row again\b|\bthe row is (run|made|tried) again\b/i, /\bno test fails\b|\bnone fails\b|\bgap\b/i], [OPTIONAL]);
});

// Catches: a condition with no wrong version left without a word.
test('builder: where no wrong version can be made it says why', { skip: 'red-test-AC-2' }, () => {
  builderSays('no statement asks why',
    [/\bsays? why where (none|one|it) (can|could)(not| not)? be made\b|\b(where|when|if) (a wrong version|none|one) (cannot|can not|could not) be made\b[^.;]{0,30}\b(says? why|gives? (the|a) reason)\b|\b(says? why|gives? (the|a) reason)\b[^.;]{0,30}\b(where|when|if) (no wrong version|none|one|a wrong version) (can|cannot|could not)\b/i],
    [/\b(may|can) (say|give) why\b|\bneed not\b/i], [IF_ABLE]);
});

// Catches: a syntax error or a missing import counted as a caught wrong version.
test('builder: a failure counts only when it is about the condition, not a crash', { skip: 'red-test-AC-2' }, () => {
  builderSays('no statement rules a crash out',
    [/\bcondition\b/i, /\b(not|never)( (on|with|from|by|because of|through))? (a |the |some )?crash\b|\bcrash\b[^.;]{0,25}\b((does|do) not|never|doesn't) count|\bcrash\b[^.;]{0,20}\bis (not|no) (a )?(failure|catch|proof)\b|\bcrash (counts for|proves) nothing\b|\bno crash counts\b/i],
    [/\b(also|even) counts\b|\bcrash\b[^.;]{0,20}\b(counts too|also counts|is enough)\b/i, TAKEN_BACK]);
});

// Catches: the next wrong version written on top of the last, so that a failure may be the earlier one's.
test('builder: between rows the copy goes back to the passing stand-in', { skip: 'red-test-AC-2' }, () => {
  builderSays('no statement takes the copy back',
    [/\bbetween (two )?(rows|wrong versions)\b|\bbefore the next (row|wrong version)\b|\bafter (each|every) (row|wrong version)\b/i,
      /\b(goes|go|puts? (it|the copy)|brings? (it|the copy)) back\b|\bback to\b[^.;]{0,20}\bstand-in\b|\btakes? (it|the patch|the wrong version) back\b|\b(is )?taken back\b|\brestores?\b[^.;]{0,20}\bstand-in\b|\bapply -R\b/i],
    [OPTIONAL, TAKEN_BACK, /\b(not|never)\b[^.;]{0,10}\b(go|goes|put|take|taken|apply|restore)/i]);
});

const QUESTIONS = [
  'Is every status and value covered, with none always zero or the same',
  'Is every way in covered, where a rule applies in several places',
  'What if things happen in another order',
  'Does it hold at real size, and on the real database',
  'Is what must stay the same tested too',
  'Are the tests too strict or too loose',
];
// Catches: five questions, or one reworded into something else.
test("builder: the six questions, in the story's words", { skip: 'red-test-AC-1' }, () => {
  const text = norm(section(IMPL, /^## Tests are a deliverable$/)).toLowerCase();
  for (const q of QUESTIONS) assert.ok(text.includes(q.toLowerCase()), `missing: ${q}`);
});

const ANSWER = /\banswer\w*|\bquestions?\b/i;
// Catches: an answer that gives a verdict and not what was looked at.
test('builder: each answer says what it looked at', { skip: 'red-test-AC-1' }, () => {
  builderSays('no statement asks what it looked at', [ANSWER, /\bwhat (it|you) looked at\b/i],
    [/\blooked at,? or\b|\bor what (it|you) looked at\b|\b(may|can) (say|add)\b/i]);
});

// Catches: an answer that lists what was looked at and draws nothing from it.
test('builder: each answer says what it found', { skip: 'red-test-AC-1' }, () => {
  builderSays('no statement asks what it found', [ANSWER, /\bwhat (it|you) looked at\b[^.;]{0,20}\bwhat (it|you) found\b|\bwhat (it|you) found\b[^.;]{0,20}\bwhat (it|you) looked at\b/i],
    [/\bfound,? if (any|anything)\b|\b(may|can) (say|add)\b|\blooked at,? or\b/i]);
});

// Catches: six times "yes".
test('builder: no question is answered with only yes', { skip: 'red-test-AC-1' }, () => {
  builderSays('no statement refuses a bare yes',
    [/\b(never|not)\b[^.;]{0,30}\b(only|just|a bare|a plain) "?yes\b|\b(never|not)\b[^.;]{0,30}\byes"? (alone|only|on its own)\b|\byes"? (alone |on its own )?is (never|not|no) (an )?answer\b|\bnone of (which )?is only "?yes\b/i],
    [/\bnot only\b[^.;]{0,10}yes[^.;]{0,30}\bfine\b/i, TAKEN_BACK]);
});

// --- the order, the stand-in and the staged tests --------------------------------------------------------------------

// Catches: staging before the check, or the copy made before the tests are written.
test('builder: tests in the worktree, then the copy, then the check, then stage', { skip: 'red-test-TC-2' }, () => {
  // The order may take a paragraph of several sentences.
  const text = section(IMPL, /^## Tests are a deliverable$/);
  has([...stated(text), ...units(text)], 'no statement gives the order', (s) => {
    const m = /\bworktree\b.*?(?<!un-)\bskipped\b.*?\bcopy\b.*?\bcheck\b/i.exec(s);
    if (!m || /\bstag(e|es|ing)\b/i.test(s.slice(0, s.search(/\bcopy\b/i)))) return false;
    return /\bstag(e|es|ing)\b/i.test(s.slice(m.index + m[0].length)) || /\bstages? (them )?(only )?(after|once) (the )?check\b/i.test(s);
  });
});

// Catches: the stand-in written in the worktree as today, and copied over.
test('builder: the stand-in of this check is written in the copy', { skip: 'red-test-TC-2' }, () => {
  builderSays('no statement puts the stand-in in the copy',
    [/\bstand-in\b/i, /\bstand-in\b[^.;]{0,40}\b(written|made|goes|is) (there\b|in the copy\b)|\bwrites? (the|a|your) stand-in (there\b|in the copy\b)|\bin the copy\b[^.;]{0,50}\bstand-in\b|\bcopy,? with\b[^.;]{0,50}\bstand-in\b/i],
    [OPTIONAL]);
});

// Catches: the stand-in written in the worktree and deleted before staging.
test('builder: the stand-in of this check is never in the worktree', { skip: 'red-test-TC-2' }, () => {
  builderSays('no statement keeps it out of the worktree',
    [/\bstand-in\b|\bin this check it is\b/i, /\b(never|not)\b( (is|ever|written|put|left))*( in)? (the )?worktree\b/i], [OPTIONAL, TAKEN_BACK]);
});

// Catches: a wrong version tried in the worktree and reverted.
test('builder: a wrong version is never in the worktree', { skip: 'red-test-AC-2' }, () => {
  builderSays('no statement keeps it out of the worktree',
    [/\bwrong versions?\b/i, /\b(never|not)\b( (is|ever|made|written|put|left))*( in)? (the )?worktree\b|\b(never|not) leaves? (a|the) (wrong version|stand-in) in the worktree\b|\bonly in the copy\b|\bnever part of the work\b/i],
    [/\btest\w* (is|are)? ?only in the copy\b/i, OPTIONAL, TAKEN_BACK]);
});

// Catches: a wrong version that ends in the commit.
test('builder: a wrong version is never staged', { skip: 'red-test-AC-2' }, () => {
  builderSays('no statement keeps it from being staged',
    [/\bwrong versions?\b/i, /\b(never|not)( be)? (staged|stage (it|one|them))\b|\b(never|not) part of the work\b/i], [OPTIONAL, TAKEN_BACK]);
});

const CHANGED = /\b(chang\w+|added)\b/i;
// Catches: a gap closed in the copy only, so that the staged test still lets the wrong version through.
test('builder: a test changed to close a gap is changed in the worktree', { skip: 'red-test-TC-2' }, () => {
  builderSays('no statement changes it in the worktree',
    [/\btests?\b[^.;]{0,60}\bchanged in the worktree\b|\bchanges? (it|the tests?|that test) in the worktree\b|\bclosed only in the copy is not closed\b/i],
    [/\bchanged in the (copy|worktree or)\b|\bor in the copy\b/i]);
});

// Catches: the copy left with the old test.
test('builder: the changed test is copied again', { skip: 'red-test-TC-2' }, () => {
  builderSays('no statement copies it again',
    [/\bcopied( across)? again\b|\bcop(y|ies) (it|them|the (changed )?tests?) (across )?again\b/i, CHANGED], [/\bneed not\b/i, OPTIONAL]);
});

for (const [what, pattern] of [['failing run', /\bfailing run\b/i], ['passing run', /\bpassing run\b/i], ['typecheck', /\btype-?check\b/i]]) {
  // Catches: a changed test that skips this step.
  test(`builder: the changed test gets its ${what} like any other`, { skip: 'red-test-TC-2' }, () => {
    builderSays(`no statement gives the changed test its ${what}`, [CHANGED, pattern, /\btest\b/i],
      [/\b(need not|needs? no|without (its|a|the)|no new)\b/i, OPTIONAL]);
  });
}

// --- after a rejected round 0 ----------------------------------------------------------------------------------------

// Catches: the findings answered one by one and nothing more.
test('builder, after a rejection: other gaps of the kind each finding names', { skip: 'red-test-AC-4' }, () => {
  builderSays('no statement looks for the kind',
    [/\bother gaps? of the (same )?kind\b|\bgaps? of the kind\b[^.;]{0,20}\bfinding\b|\bnever answers? only the findings\b/i, /\breject\w*|\bfinding/i],
    [/\b(may|can)\b[^.;]{0,20}\b(look|search)|\bif (there is )?time\b/i]);
});

// Catches: the kind looked for only in the test a finding names.
test('builder, after a rejection: it looks in all its tests', { skip: 'red-test-AC-4' }, () => {
  builderSays('no statement looks through all the tests',
    [/\b(in|across|through) (all( of)?|every one of) (its|your|the) tests\b|\bin every test\b|\ball( of)? (its|your) tests\b/i, /\bkind\b|\bgaps?\b/i],
    [/\bnot (in )?all\b/i, OPTIONAL]);
});

// Catches: gaps closed and nothing said about where the builder searched.
test('builder, after a rejection: it says what it looked for', { skip: 'red-test-AC-4' }, () => {
  builderSays('no statement asks what it looked for', [/\b(says?|writes?|reports?|names?)\b[^.;]{0,30}\bwhat (it|you) looked for\b/i],
    [/\b(may|can) (say|write|report)\b|\bneed not\b/i]);
});

// Catches: what was searched, without the result.
test('builder, after a rejection: it says what it found', { skip: 'red-test-AC-4' }, () => {
  builderSays('no statement asks what it found', [/\bwhat (it|you) looked for\b[^.;]{0,20}\bwhat (it|you) found\b/i],
    [/\bfound,? if (any|anything)\b|\b(may|can) (say|write|report)\b/i]);
});

// Catches: every row carried over, the changed ones with a result of the old test.
test('builder, after a rejection: rows of changed tests are made again', { skip: 'red-test-AC-4' }, () => {
  builderSays('no statement makes them again',
    [/\brows? (of|for) (the )?tests? (it |you )?(has |have )?chang\w+[^.;]{0,30}\b(made|run)( and run)? again\b|\b(makes?|runs?) the rows of (the )?tests (it |you )?changed again\b|\b(make|run|make and run) again the rows of (the )?tests (it |you )?changed\b/i],
    [OPTIONAL, /\bnot (made|run)\b/i]);
});

const CARRIED = /\bcarr(y|ies|ied)\b/i;
const LAST_COPY = /\b(last|previous) (round's |attempt's )?copy\b/i;
// Catches: the other rows copied over as text, with no patch in the new copy.
test('builder, after a rejection: carried rows take their patches from the last copy', { skip: 'red-test-TC-2' }, () => {
  builderSays('no statement takes the patches along', [CARRIED, /\bpatch(es)?\b/i, LAST_COPY],
    [OPTIONAL, /\bwithout (their |the )?patch|\bneeds? no patch\b|\bpatch(es)?\b[^.;]{0,30}\bstays? in\b/i]);
});

// Catches: a new stand-in written for carried rows, on which their patches were not made.
test('builder, after a rejection: the stand-in comes from the last copy', { skip: 'red-test-TC-2' }, () => {
  builderSays('no statement takes the stand-in along', [CARRIED, /\bstand-in\b/i, LAST_COPY], [OPTIONAL, /\bnew stand-in\b/i]);
});

// Catches: a row nobody ran again shown as fresh.
test('builder, after a rejection: a carried row is marked carried', { skip: 'red-test-AC-4' }, () => {
  builderSays('no statement marks it', [/\bmarked carried\b|\bmarks? (it|them|each|the row|such a row) carried\b/i], [OPTIONAL]);
});

// Catches: a patch that does not apply, carried all the same.
test('builder, after a rejection: a patch that no longer applies means the row is made again', { skip: 'red-test-TC-2' }, () => {
  builderSays('no statement makes it again',
    [/\bpatch\b[^.;]{0,30}\b(no longer|does not|doesn't|will not) appl(y|ies)\b/i, /\b(made|run|make|makes) (the row )?again\b/i], [OPTIONAL, /\bor (is )?(carried|kept|left|dropped)\b/i]);
});

// Catches: rows of a removed copy carried with patches nobody has.
test('builder, after a rejection: a copy that is gone means the row is made again', { skip: 'red-test-TC-2' }, () => {
  builderSays('no statement makes it again',
    [/\bcopy (that )?is (gone|missing)\b|\bcopy (that )?no longer exists\b/i, /\b(made|run|make|makes) (the row )?again\b/i], [OPTIONAL, /\bor (is )?(carried|kept|left|dropped)\b/i]);
});

// Catches: a carried row the reviewer cannot rerun.
test('builder: every row with a wrong version has its patch in the new copy', { skip: 'red-test-TC-2' }, () => {
  builderSays('no statement asks for the patch',
    [/\b(every|each) row (of the list )?(that has|with|that names) a wrong version\b[^.;]{0,20}\bpatch\b[^.;]{0,20}\b(new copy|in it)\b|\bcarried row\b[^.;]{0,40}\bnever without its patch in the new copy\b/i],
    [OPTIONAL, /\b(not carried|except (the )?carried)\b/i]);
});

// Catches: a row with a good reason thrown out, or asked for a patch it cannot have.
test('builder: a row that says why none could be made needs no patch and is carried with its reason', { skip: 'red-test-TC-2' }, () => {
  builderSays('no statement carries the reason',
    [/\brow (that says why( none could be made)?|with a reason)\b/i, /\bcarried( over)? with (its|the) reason\b|\bhas no patch\b|\bnever asked for (a patch|one)\b|\bneeds no patch\b|\bcould be made has none\b/i],
    [OPTIONAL, /\b(made again|dropped)\b/i]);
});

// --- the copy --------------------------------------------------------------------------------------------------------

// Catches: a copy wherever the builder likes, which the session cannot find or remove.
test('builder: the copy is at the path the prompt gives', { skip: 'red-test-TC-2' }, () => {
  builderSays('no statement names the path',
    [/\bcopy\b|<ref>-r<N>-wrong/i, /\bpath (that )?(the|your) prompt gives\b|\bprompt gives the path\b/i], [OPTIONAL, /\bor (in )?(any|another|a) /i]);
});

// Catches: a second copy, which nobody removes.
test('builder: the builder makes no other copy', { skip: 'red-test-TC-2' }, () => {
  builderSays('no statement bounds the copies',
    [/\bmakes? no other( copy)?\b|\bone copy per round[- ]0\b|\b(only|exactly) one copy\b/i], [OPTIONAL]);
});

// Catches: git in the copy before it is a repository, which then acts on the main checkout.
test('builder: git init runs in the copy before any other git there', { skip: 'red-test-TC-2' }, () => {
  builderSays('no statement puts git init first',
    [/\bgit (-C <copy> )?init( there)? first\b|\bfirst\b[^.;]{0,20}\bgit (-C <copy> )?init\b|\bnever runs? git in the copy before git init\b|\bgit (-C <copy> )?init\b[^.;]{0,30}\bbefore any (other )?git\b|\bbefore any other git\b[^.;]{0,20}\bgit (-C <copy> )?init\b/i],
    [OPTIONAL]);
});

// Catches: the folder copied whole, so that git there writes to the worktree's repository.
test("builder: the worktree's .git is never copied", { skip: 'red-test-TC-2' }, () => {
  builderSays('no statement leaves .git out',
    [/\b(never|not)\b( copies| copy)?( of)? the worktree's \.git\b|\bworktree's \.git\b[^.;]{0,20}\b(never|not) copied\b|\bwithout (the worktree's )?\.git\b|\bleaves? out the worktree's \.git\b/i],
    [OPTIONAL, TAKEN_BACK, /\b(never|not)\b[^.;]{0,15}\b(without|leaves? out)\b/i]);
});

// Catches: tests in the copy that differ from those committed.
test('builder: the tests in the copy are the staged ones, but for the skip markers', { skip: 'red-test-TC-2' }, () => {
  builderSays('no statement holds them equal',
    [/\bcopy\b|\btests in it\b/i, /\bthe staged tests,? un-skipped\b|\btests (in (the copy|it) )?are the staged (ones|tests)\b|\bstaged tests\b[^.;]{0,30}\bskip markers?\b/i],
    [OPTIONAL, /\bnot (be )?the staged\b/i]);
});

// Catches: one patch with several wrong versions in it, or none kept.
test('builder: one patch per wrong version', { skip: 'red-test-TC-2' }, () => {
  builderSays('no statement asks for the patches',
    [/\b(one|a) patch (per|for each|for every) wrong version\b|\b(each|every) wrong version\b[^.;]{0,30}\b(its own|a) patch\b/i], [OPTIONAL]);
});

// Catches: add -A with no word on when, so that a patch is made against something else and holds the stand-in.
test('builder: add -A notes the stand-in once it passes', { skip: 'red-test-TC-2' }, () => {
  builderSays('no statement says when',
    [/\badd -A\b|\bnotes? the passing stand-in\b/i, /\b(once|after|when|with) (the|your|a) stand-in (has )?pass(es|ed)\b|\b(notes?|takes? in|stages?|adds?|records?) (the|your) passing stand-in\b|\badd -A\b[^.;]{0,30}\bpassing stand-in\b/i],
    [OPTIONAL, /\bbefore\b[^.;]{0,30}\b(stand-in|it passes)\b|\b(do not|does not|never|need not) (run|note|add)\b/i]);
});

// Catches: the old sentence left as it is, which forbids the copy, or the copy named without the exception.
test('builder: the copy is excepted from what it may write outside its worktree', { skip: 'red-test-TC-2' }, () => {
  has(statements(section(IMPL, /^## The full run, and its log$/)), 'no statement excepts the copy', (s) =>
    fits(s, [/\bcopy\b/i, /\boutside (your|the) worktree\b|\bexception\b/i], [/\b(never|not) (write )?the copy\b/i]));
});

const opening = () => IMPL.slice(IMPL.indexOf('# Implementer'), IMPL.indexOf('**Read Leeway'));
// Catches: "git add is the whole of your git write access" left as it is, which forbids git in the copy.
test('builder: the copy is excepted from "git add is the whole of your git write access"', { skip: 'red-test-TC-2' }, () => {
  has(statements(opening()), 'no statement excepts the copy', (s) =>
    fits(s, [/\bcopy\b/i, /\bwrite access\b|\bexcept\w*|\bapart from\b|\bbesides\b|\balso\b|\bgit (add|init|apply)\b/i],
      [/\b(never|not)\b[^.;]{0,20}\bin the copy\b/i]));
});

// Guard: holds today. Catches: the sentence dropped instead of getting its exception.
test('guard: git add stays the whole of the write access to git in the worktree', () => {
  assert.match(norm(opening()), /git -C <worktree> add <paths>; that is the whole of your git write access/);
});

// --- the printed commands --------------------------------------------------------------------------------------------

// Lines of sh fences, and code spans, that are commands.
function printed(text) {
  const fence = /^[ \t]*```(\w*)[ \t]*\n([\s\S]*?)^[ \t]*```/gm;
  const lines = [...text.matchAll(fence)].filter((m) => /^(sh|bash)$/.test(m[1])).flatMap((m) => m[2].split('\n'));
  // A span closes with as many backticks as opened it, inside its own paragraph, list item or table row.
  const spans = text.replace(fence, '').split(/\n[ \t]*\n|\n(?=[ \t]*(?:- |\d+\. |\||#))/)
    .flatMap((block) => [...block.matchAll(/(?<!`)(`+)(?!`)([\s\S]*?)(?<!`)\1(?!`)/g)].map((m) => m[2].replace(/\s+/g, ' ')));
  return [...lines, ...spans].map((c) => c.trim()).filter((c) => /^(node|git|rm|cp|mkdir|cd|bash)\s/.test(c));
}
const COPY = /<[^<>]*copy[^<>]*>/;
const names = (command) => [...command.matchAll(/<([^<>]+)>/g)].map((m) => m[1]);
const copyCommand = () => {
  const found = printed(IMPL).find((c) => c.startsWith('node ') && COPY.test(c) && /<(task )?worktree>/.test(c) &&
    names(c).every((n) => /^((task )?worktree|copy( path)?)$/.test(n)));
  assert.ok(found, "the builder's text prints no node command that makes the copy from <worktree> at <copy>");
  return found;
};
// The paths may be quoted, as in the node commands.
const IN_COPY = `^git -C ["']?<copy( path)?>["']? `;
const PATCH = `["']?<[^<>]*patch[^<>]*>["']?$`;
const gitIn = (verb, rest = '') => {
  const found = printed(IMPL).find((c) => new RegExp(`${IN_COPY}${verb}(?![\\w-])${rest}`).test(c));
  assert.ok(found, `the builder's text prints no "git -C <copy> ${verb}" like /${rest}/`);
  return found;
};
const gitCommands = () => ({
  init: gitIn('init', '$'),
  add: gitIn('add', ' -A$'),
  diff: gitIn('diff', ` --output=${PATCH}`),
  apply: gitIn('apply', ` ${PATCH}`),
  takeBack: gitIn('apply', ` -R ${PATCH}`),
});

// A main checkout, a run folder inside it, and a worktree whose .git is a file, as a linked worktree's is.
// Nothing is committed, and the PATH holds no Leeway CLI.
function withScratch(body) {
  // The space catches a node command that leaves a placeholder unquoted.
  const dir = mkdtempSync(join(tmpdir(), 'wrong versions-'));
  try {
    mkdirSync(join(dir, 'bin'));
    symlinkSync(process.execPath, join(dir, 'bin', 'node'));
    const env = { PATH: `${join(dir, 'bin')}:/usr/bin:/bin`, HOME: dir, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
    const git = (at, ...args) => execFileSync('git', ['-C', at, ...args], { env, encoding: 'utf8' }).trim();
    const main = join(dir, 'main');
    const wt = join(dir, 'wt');
    const run = join(main, '.worktrees', '.run');
    const copy = join(run, 'X-1-r1-wrong');
    const put = (root, path, text) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); };
    mkdirSync(run, { recursive: true });
    mkdirSync(wt);
    git(main, 'init', '-q');
    put(main, '.gitignore', '.worktrees/\n');
    git(main, 'add', '-A');
    git(wt, 'init', '-q', `--separate-git-dir=${join(dir, 'real.git')}`);
    put(wt, 'src/code.js', 'committed\n');
    put(wt, 'src/staged.js', 'one\n');
    put(wt, '.gitignore', 'node_modules/\n');
    put(wt, '.github/ci.yml', 'ci\n');
    git(wt, 'add', '-A');
    put(wt, 'src/code.js', 'changed\n');
    put(wt, 'test/new one.test.js', 'skipped\n');
    const sh = (command) => {
      const filled = command.replace(/(["']?)<([^<>]+)>\1/g, (all, quote, name) => {
        const value = /patch/.test(name) ? join(copy, 'row-1.patch') : /worktree/.test(name) ? wt : /copy/.test(name) ? copy : null;
        assert.ok(value, `a placeholder this does not know: ${all} in ${command}`);
        // The git forms are printed bare; who runs one quotes a path with a space.
        const mark = quote || (command.startsWith('git ') ? "'" : '');
        return `${mark}${value}${mark}`;
      });
      assert.equal(gitGuard(filled).block, false, `the git guard refuses: ${filled}`);
      assert.equal(leewayGuard(filled).block, false, `the Leeway guard refuses: ${filled}`);
      const r = spawnSync('/usr/bin/env', ['bash', '-c', filled], { env, cwd: dir, encoding: 'utf8', timeout: 20_000 });
      assert.equal(r.status, 0, `${filled}\n${r.stdout}${r.stderr}`);
    };
    const read = (root, path) => readFileSync(join(root, path), 'utf8');
    body({ main, wt, run, copy, git, put, read, sh });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// Catches: a copy with .git in it, one without the new tests, the uncommitted changes or the tracked dot files, one that
// moves them, or one that cannot run again over a copy holding patches.
test("the printed copy command copies the worktree's files and new tests, never its .git", { skip: 'red-test-TC-2' }, () => {
  const command = copyCommand();
  withScratch(({ wt, copy, git, put, read, sh }) => {
    const before = git(wt, 'status', '--porcelain', '--untracked-files=all');
    sh(command);
    assert.equal(read(copy, 'src/code.js'), 'changed\n');
    assert.equal(read(copy, 'src/staged.js'), 'one\n');
    assert.equal(read(copy, 'test/new one.test.js'), 'skipped\n');
    assert.ok(!existsSync(join(copy, '.git')), 'the copy holds .git');
    assert.equal(read(copy, '.gitignore'), 'node_modules/\n');
    assert.equal(read(copy, '.github/ci.yml'), 'ci\n');
    assert.equal(git(wt, 'status', '--porcelain', '--untracked-files=all'), before, 'the worktree changed');
    put(copy, 'patches/row-1.patch', 'patch\n');
    put(wt, 'test/new one.test.js', 'closed\n');
    sh(command);
    assert.equal(read(copy, 'test/new one.test.js'), 'closed\n');
    assert.equal(read(copy, 'patches/row-1.patch'), 'patch\n');
  });
});

// Catches: a form that needs a commit, a patch against the wrong base, one that cannot be taken back, or git that acts
// on the main checkout.
test('the printed git commands make the copy a repository, write a patch, apply it and take it back', { skip: 'red-test-TC-2' }, () => {
  const make = copyCommand();
  const c = gitCommands();
  for (const command of printed(IMPL).filter((p) => new RegExp(IN_COPY).test(p))) {
    // A placeholder with a space in it would hide the verb from the guard.
    assert.equal(gitGuard(command.replace(/<[^<>]*>/g, 'x')).block, false, `the git guard refuses: ${command}`);
  }
  withScratch(({ main, wt, copy, git, put, read, sh }) => {
    const state = () => [git(main, 'status', '--porcelain'), git(wt, 'status', '--porcelain', '--untracked-files=all')];
    const before = state();
    sh(make);
    sh(c.init);
    assert.equal(git(copy, 'rev-parse', '--show-toplevel'), realpathSync(copy), 'git there acts on the main checkout');
    put(copy, 'src/code.js', 'stand-in\n');
    sh(c.add);
    put(copy, 'src/code.js', 'wrong\n');
    sh(c.diff);
    sh(c.takeBack);
    assert.equal(read(copy, 'src/code.js'), 'stand-in\n');
    sh(c.apply);
    assert.equal(read(copy, 'src/code.js'), 'wrong\n');
    sh(c.takeBack);
    assert.equal(read(copy, 'src/code.js'), 'stand-in\n');
    sh(make); // a changed test copied again leaves the copy's repository as it was
    assert.equal(git(copy, 'rev-parse', '--show-toplevel'), realpathSync(copy));
    assert.equal(git(copy, 'show', ':src/code.js'), 'stand-in');
    assert.deepEqual(state(), before, 'the main checkout or the worktree changed');
  });
});

// --- BRIEF.md --------------------------------------------------------------------------------------------------------

// Catches: a section under the worked example, which no prompt carries.
test('BRIEF: "Checked for gaps" is in the part that is pasted', { skip: 'red-test-TC-3' }, () => {
  brief();
  assert.ok(BRIEF.indexOf('\n## Checked for gaps\n') < BRIEF.indexOf('\n## Worked example'), 'it is below the worked example');
});

// Catches: a list in prose, or a table that leaves out the test, the wrong version or the failure.
test('BRIEF: a table with the condition, the test, the wrong version, and the failure or why none', { skip: 'red-test-TC-3' }, () => {
  const head = norm(/^\|.*\|[ \t]*\n\|[-:| \t]+\|/m.exec(brief())?.[0].split('\n')[0] ?? '');
  for (const column of [/\bcondition\b/i, /\btest\b/i, /\bwrong version\b/i, /\bfail\w*/i, /\bwhy\b[^|]{0,20}\bnone\b|\bor why\b/i]) {
    assert.match(head, column);
  }
});

// Catches: a paragraph per condition.
test('BRIEF: one line per condition', { skip: 'red-test-TC-3' }, () => {
  briefSays('no statement asks a line per condition', [/\b(line|row) (per|for each|for every) condition\b|\b(each|every) condition\b[^.;]{0,10}\b(one|a) (line|row)\b/i]);
});

// Catches: the questions left out of the report, or answered at length.
test('BRIEF: the six questions, one line each', { skip: 'red-test-TC-3' }, () => {
  const rows = units(brief()).filter((u) => /^\||(^|: )(- |\d+\. )/.test(u) && QUESTIONS.some((q) => u.toLowerCase().includes(q.toLowerCase())));
  if (rows.length === QUESTIONS.length) return;
  briefSays('no statement asks a line per question',
    [/\bsix (questions|answers)\b[^.;]{0,30}\b(one line each|a line each|one line per question)\b|\b(one |a )?line (per|for each|for every) (of the six )?questions?\b/i]);
});

// Catches: no place for what was looked for after a rejection, or one that drops the kind or the result.
test('BRIEF: after a rejection, a line per finding with the kind, where it looked and what it found', { skip: 'red-test-AC-4' }, () => {
  briefSays('no statement asks a line per finding', [/\breject\w*/i, /\bline (per|for each|for every) finding\b/i, /\bkind\b/i, /\blooked\b/i, /\bfound\b/i]);
});

const NOT_HELD = /\bdoes not (hold|apply)\b|\botherwise\b|\b(every|any) other (round|case)\b|\bunless (this is |it is )?(a )?round[- ]0 with review: adversarial\b/i;
// "none" refused, or kept for round 0.
const NOT_NONE = /\b(never|not)\b[^.,;:]{0,10}\b(write|writes|say|says|put|puts|use|give)\b[^.;]{0,10}\bnone\b|\bnone\b[^.,;]{0,15}\b(is (never|not)|only in round[- ]0|in round[- ]0 only)\b/i;
// Catches: a code round left to fill the section.
test('BRIEF: none in a code round', { skip: 'red-test-TC-1' }, () => {
  has(statements(brief()), 'no statement says none', (s) =>
    fits(s, [/\bnone\b/i], [NOT_NONE]) &&
      (NOT_HELD.test(s) || (/\bcode rounds?\b|\bonly in round[- ]0\b|\bin round[- ]0 only\b/i.test(s) && !CODE_TOO.some((p) => p.test(s)))));
});

// Catches: a round 0 with a lighter review left to fill the section.
test('BRIEF: none with another depth', { skip: 'red-test-TC-1' }, () => {
  has(statements(brief()), 'no statement says none', (s) =>
    fits(s, [/\bnone\b/i], [NOT_NONE]) && (NOT_HELD.test(s) ||
      fits(s, [/\b(other than|unless|without|except)\b[^.;]{0,40}\badversarial\b|\badversarial\b[^.;]{0,30}\botherwise\b/i], OTHER_DEPTH.slice(0, 2)) ||
      fits(s, [/\b(light|standard)\b|\blighter review\b|\b(another|other) depths?\b/i], OTHER_DEPTH)));
});

// --- run: the prompt -------------------------------------------------------------------------------------------------

// Catches: the depth never passed on, or passed only when it is adversarial.
test('run: every round-0 prompt carries the depth, as the process sets it', { skip: 'red-test-TC-1' }, () => {
  has(prompted(), 'no statement puts the line in the round-0 prompt', (s) =>
    fits(s, [/review: <depth>|\bputs the line\b/i, /\bthe prompt carries review: <depth>|\bround[- ]0 prompt\b|\bround[- ]0\b[^.;]{0,30}\bprompt\b|\bprompt\b[^.;]{0,30}\bround[- ]0\b/i, /\bprocess\b[^.;]{0,20}\bsets\b|\bprocess's (review )?depth\b/i],
      [/^(with|when|if|only)\b[^,:]{0,40}\badversarial\b/i, /\bonly (with|when|if)\b[^.;]{0,20}adversarial[^.;]{0,20}review: <depth>/i, /\b(never|not) (carr(y|ies)|puts?)\b/i, /review: <depth>[^.;]{0,20}\bonly (with|when|if)\b[^.;]{0,20}\badversarial\b/i, OPTIONAL, ...WAY_OUT]));
});

// Catches: a copy with another name, or outside the run's folder.
test("run: the copy's path is <ref>-r<N>-wrong in the run's own folder", { skip: 'red-test-TC-2' }, () => {
  has(prompted(), 'no statement gives the path', (s) =>
    fits(s, [/<ref>-r<N>-wrong/, /\brun's own folder\b|\brun's folder\b|\.worktrees\/\.run\b|where run's own files go|\bfolder of "?Where run's\b/i], [OPTIONAL]));
});

// Catches: a path in every round-0 prompt, so that a lighter review gets a copy.
test('run: the path is given only with adversarial', { skip: 'red-test-TC-1' }, () => {
  has(prompted(), 'no statement ties the path to the depth', (s) =>
    fits(s, [ADVERSARIAL, /\bcopy's path\b|\bpath (of|for) the copy\b|<ref>-r<N>-wrong/i, /\b(with|when|only|if)\b/i],
      [...OTHER_DEPTH, ...CODE_TOO, NOT_DONE, /\b(always|whatever the depth)\b/i, OPTIONAL, IF_ABLE]));
});

// Catches: a second attempt that cannot find the patches of the first.
test("run: after a rejected round 0 the prompt gives the last copy's path too", { skip: 'red-test-TC-2' }, () => {
  has(prompted(), "no statement passes the last copy's path", (s) =>
    fits(s, [/\breject\w*|\bFAIL\b/i, /\b(last|previous) (round's |attempt's )?copy's path\b|\bpath of the (last|previous) copy\b/i], [OPTIONAL, /\bnot\b/i]));
});

// --- run: the gate ---------------------------------------------------------------------------------------------------

const SECTION = /Checked for gaps|\b(the|this) section\b|\bsen[dt]s?\b[^.;]{0,20}\bback\b|\bgate of section\b/i;
// Catches: a code round held up for a section it must not have.
test('run gate: round 0 only', { skip: 'red-test-TC-1' }, () => {
  const kept = [...CODE_TOO, TAKEN_BACK, /\b(may|can)\b[^.;]{0,20}\bsent back\b|\bsent back (twice|more than once|again)\b/i];
  has(gate(), 'no statement keeps the gate off other rounds', (s) =>
    fits(s, [SECTION, /\bin round[- ]0 only\b|\bonly in round[- ]0\b|\b(in )?no other round\b/i], kept) ||
    fits(s, [SECTION, /\bcode rounds?\b/i,
      /\b(never|nothing)( is| be)? sent back\b|\bnot( be)? sent back\b|\bno code round is (ever )?(sent back|checked)\b|\b(never|not) (checked|read)\b|\bgets no (check|gate)\b|\b(never|not) sends? (it|one|a code round|the brief) back\b|\bsends? no code round back\b/i], kept));
});

// Catches: every round 0 sent back for the section, a lighter review's too.
test('run gate: only with adversarial', { skip: 'red-test-TC-1' }, () => {
  gateSays('no statement ties the gate to the depth', [SECTION, ADVERSARIAL, /\b(only|when|with|in|if)\b/i], [...OTHER_DEPTH, NOT_DONE, OPTIONAL]);
});

// Catches: a gate that reads the section only where there is one.
test('run gate: the section is there', { skip: 'red-test-TC-1' }, () => {
  gateSays('no statement checks that it is there',
    [/(Checked for gaps|\b(the|this) section)( section)? (is|be) (there|present)\b|\bbrief without the section\b|\b(the|this) section is missing\b/i], [OPTIONAL]);
});

// Catches: a row with neither a failing test nor a reason let through.
test('run gate: each row has a failing test or a reason', { skip: 'red-test-AC-2' }, () => {
  gateSays('no statement checks the rows',
    [/\b(each|every) row\b[^.;]{0,30}\b(failing test|test that fails)\b[^.;]{0,20}\bor\b[^.;]{0,20}\b(reason|why)\b|\brow where no test fails\b[^.;]{0,40}\bnever\b[^.;]{0,30}\bwithout a reason\b/i],
    [OPTIONAL, TAKEN_BACK, /\bor (nothing|neither|a note|is marked)\b/i], [IF_ABLE]);
});

// Catches: answers never counted.
test('run gate: the six answers are there', { skip: 'red-test-AC-1' }, () => {
  gateSays('no statement checks the answers',
    [/\bsix (answers|questions)\b[^.;]{0,20}\b(are|be) (there|present|answered|given)\b|\bchecks?\b[^.;]{0,30}\bsix answers\b/i], [OPTIONAL, /\bnot checked\b/i]);
});

// Catches: a second attempt that answers only the findings and passes the gate.
test('run gate: after a rejection, the lines on it are there', { skip: 'red-test-AC-4' }, () => {
  gateSays('no statement checks those lines',
    [/\b(after a reject\w*|after a rejected round)\b[^.;]{0,40}\blines?\b[^.;]{0,40}\b(are|is|be) (there|present)\b|\blines? (on|per|for) (the|each|a) (rejection|finding)\b[^.;]{0,20}\b(are|is|be) (there|present)\b/i], [OPTIONAL]);
});

// Catches: a brief sent back again and again, so that a builder on an older text stops the run.
test('run gate: what is missing sends the brief back once', { skip: 'red-test-TC-1' }, () => {
  gateSays('no statement sends it back once',
    [/\b(sends?|sent)( the brief| it)? back once\b|\bnever sends? (a|the) brief back twice\b/i], [/\buntil\b|\bonce more\b|\bat least once\b|\bonce (for each|per|for every)\b/i]);
});

// Catches: the run stopped when the section is still missing.
test('run gate: still missing, the round goes on', { skip: 'red-test-TC-1' }, () => {
  gateSays('no statement lets the round go on',
    [/\b(still missing|then|after that|a second time)\b[^.;]{0,30}\bround goes on\b|\bback once,? (and )?then (it goes |goes |carries )?on\b|\bround goes on\b[^.;]{0,30}\bstill missing\b|\bstill missing\b[^.;]{0,30}\b(it goes on|go on with the round)\b/i],
    [/\bstops?\b|(\b(not|never|cannot|may|can)|n't)( \w+)? go(es)? on\b/i]);
});

// Catches: a reviewer that takes a missing list for a checked one.
test('run gate: the reviewer is told that the list, or a part, is missing', { skip: 'red-test-TC-1' }, () => {
  gateSays('no statement tells the reviewer',
    [/\breviewer('s prompt)?\b/i, /\b(there is no list|which part is missing)\b|\breviewer is told\b/i], [OPTIONAL, /\bnot told\b|\btold (nothing|of nothing)\b/i]);
});

// Guard: holds today. Catches: the check of what is staged dropped, which keeps a wrong version out of the commit.
test('guard: the staged set is still tests plus listed stubs and nothing else', () => {
  gateSays('the check is gone', [/\bstaged set is tests plus listed stubs and nothing else\b/i]);
});

// --- run: removing the copy ------------------------------------------------------------------------------------------

const REMOVE = /\b(remov\w+|delet\w+)\b/i;
// Catches: a rejected round's copy removed at once, with the patches the next attempt carries.
test('run: a rejected copy stays until the next brief has passed the gate', { skip: 'red-test-TC-2' }, () => {
  runSays('no statement keeps it', [/\bcopy\b/i,
    /\b(only )?(once|after|until) the next (round's |attempt's )?(brief|report) has passed (the gate|the session's check)\b|\bnever removed before the next brief has passed the gate\b/i],
    [/(?<!\b(not|never)\b[^.;:,]{0,30})\b(at once|immediately|on the FAIL)\b/i]);
});

const ROUND0_PASSED = /\b(when|once|after) round[- ]0 (has )?pass(es|ed)\b/i;
// Catches: the copy left behind, or removed at the gate, before the reviewer needs it.
test('run: the copy is removed when round 0 passes', { skip: 'red-test-TC-2' }, () => {
  runSays('no statement removes it then', [REMOVE, ROUND0_PASSED, /\bcop(y|ies)\b|\bremoves it\b/i],
    [/\b(never|not) (be )?(remov|delet)|\bpass(es|ed) or (fails|failed|is rejected)\b/i]);
});

// Catches: a stopped run that leaves its copies.
test('run: the copy is removed when the run stops', { skip: 'red-test-TC-2' }, () => {
  runSays('no statement removes it then', [REMOVE, /\brun stops\b/i, /\bcop(y|ies)\b|\bremoves it\b/i],
    [/\b(never|not) (be )?(remov|delet)|\b(keeps?|kept|leaves?) (every |the )?cop/i]);
});

// Catches: only the last copy removed.
test('run: every copy the session gave a path for on this task is removed', { skip: 'red-test-TC-2' }, () => {
  runSays('no statement removes them all', [REMOVE, /\b(when|once|after) round[- ]0 (has )?pass(es|ed)\b|\brun stops\b/i,
    /\b(every|each|all) (the )?cop(y|ies) (that )?(it|you|the session) (gave|has given|have given) (a path|paths)\b|\b(every|each|all) (the )?cop(y|ies) (it|you|the session) (named|gave)\b/i], [OPTIONAL]);
});

// Catches: the session deletes a folder that a report names.
test('run: the copy is removed only by the path the session gave', { skip: 'red-test-TC-2' }, () => {
  runSays('no statement holds it to its own path', [REMOVE,
    /\bonly by the path (the session|you|it) gave\b|\bby the path (it|you|the session) gave (itself|yourself)\b|\bby its own path\b|\bnever one (read )?from a (report|brief)\b|\bnever one (that )?(a|the) (report|brief) names\b|\bnever removes? a (folder|path) (it|you) did not (name|give)\b/i],
    [/\bor (the )?(one|path)\b[^.;]{0,25}\b(report|brief)\b|\b(never|not) by (its own|the) path\b/i, TAKEN_BACK]);
});

// Catches: no printed command, one that prompts or a hook refuses, or one that cannot remove a repository.
test("run: the printed command removes the copy and nothing else", { skip: 'red-test-TC-2' }, () => {
  const command = printed(RUN).find((c) => c.startsWith('node ') && COPY.test(c) && /\brm(Sync)?\b/.test(c));
  assert.ok(command, 'run prints no node command that removes <copy>');
  withScratch(({ main, wt, run, copy, git, put, sh }) => {
    put(copy, 'src/code.js', 'x\n');
    git(copy, 'init', '-q');
    git(copy, 'add', '-A');
    put(run, 'X-1-r1-full-run.log', 'log\n');
    // Another task's copy, and this task's next one.
    put(run, 'X-2-r1-wrong/src/code.js', 'other\n');
    put(run, 'X-1-r2-wrong/src/code.js', 'next\n');
    sh(command);
    assert.ok(!existsSync(copy), 'the copy is still there');
    for (const kept of [join(run, 'X-1-r1-full-run.log'), join(run, 'X-2-r1-wrong'), join(run, 'X-1-r2-wrong'), join(wt, 'src/code.js'), join(main, '.git')]) {
      assert.ok(existsSync(kept), kept);
    }
    sh(command); // a copy the builder never made is removed without an error
  });
});

// --- PROCESS.md ------------------------------------------------------------------------------------------------------

// Catches: the contract silent on it, or saying it of every round 0 or every round.
test('PROCESS "The loop": round 0 with adversarial, the builder tries wrong versions', { skip: 'red-test-TC-1' }, () => {
  const round0 = units(section(PROCESS, /^## The loop$/)).filter((u) => ROUND0.test(u)).flatMap(split);
  has(round0, 'no sentence of round 0 says it', (s) => fits(s, [/\bwrong versions?\b/i, ADVERSARIAL], [...OTHER_DEPTH, ...CODE_TOO, NOT_DONE, OPTIONAL, ...WAY_OUT]));
});
