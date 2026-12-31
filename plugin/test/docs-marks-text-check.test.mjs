import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-494.1: the reviewer marks the serious findings that are only about the docs, and checks a corrected text alone.
// Each test names the wrong text it catches. Tests marked "guard" already hold before the change.
// A test asks that a rule is stated, and judges that statement. A sentence elsewhere that takes a rule back passes here
// and is left to the reviewer of the code round, who reads it.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (path) => readFileSync(join(plugin, path), 'utf8').replace(/\r\n/g, '\n');
const REVIEWER = load('agents/sdlc-reviewer.md');
const VERDICT = load('skills/run/templates/VERDICT.md');

// The text from the first heading line that matches `head` to the next heading of its level or higher.
function section(text, head) {
  const lines = text.split('\n');
  const start = lines.findIndex((line) => head.test(line));
  assert.ok(start >= 0, `no heading like ${head}`);
  const level = /^#+/.exec(lines[start])[0].length;
  let end = lines.length;
  let fenced = false;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) { fenced = !fenced; continue; }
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
const sentences = (text) => units(text).flatMap(split);
// Each sentence with the ones that follow it, `size` in all.
const windows = (text, size) => sentences(text).map((_, i, all) => all.slice(i, i + size).join(' '));
// A lead-in ending in ":" with all its list items as one passage.
function lists(text) {
  const out = [];
  let open = false;
  for (const raw of text.split(/\n\s*\n|\n(?=\s*(?:- |\d+\. ))/)) {
    if (open && /^\n*\s*(?:- |\d+\. )/.test(raw)) out[out.length - 1] += ` ${norm(raw)}`;
    else if ((open = norm(raw).endsWith(':'))) out.push(norm(raw));
  }
  return out;
}
// Every place one rule can be stated: a unit, a whole list, or `size` neighbouring sentences.
const passages = (text, size = 2) => [...units(text), ...lists(text), ...windows(text, size)];
const has = (list, what, passes) => assert.ok(list.some(passes), what);
const all = (s, ...patterns) => patterns.every((p) => p.test(s));
const clauses = (s) => s.split(/;|,? \b(?:but|while|whereas)\b/i);

const textCheck = () => section(REVIEWER, /^#{2,4} .*text[- ]check/i);
const template = () => VERDICT.slice(0, VERDICT.indexOf('\n## Worked example'));
const example = () => VERDICT.slice(VERDICT.indexOf('\n## Worked example'));

// The bullet that opens with `name`, up to the next bullet at the margin or the next heading.
function bullet(text, name) {
  const m = new RegExp(`^ {0,4}(- )?[*_]*${name}\\b.*(\\n(?!- |#|\\n|\\s*(- )?[*_]*Only the docs\\b).*)*`, 'm').exec(text);
  assert.ok(m, `no "${name}" line`);
  return { at: m.index, text: norm(m[0]) };
}

const PLAIN = /docs: plain/i;
const SAFETY = /docs: safety/i;
const DOUBT = /\bin doubt\b|\bunsure\b|\b(cannot|can't) (tell|say|decide|judge)\b|\bunclear\b|\bnot (sure|clear|certain)\b|\bdoubtful\b/i;
const NEGATED = /\b(not|never|no|neither|nor|none|without)\b/i;

// --- the reviewer: the marks ---------------------------------------------------------------------------------------

// Catches: a skill, an agent's definition, a prompt or a template (or code, a comment, a test, a configuration) taken
// for a document, and a doubtful file taken for one.
test('the reviewer says what a document is and what is not, and that in doubt it is not one', { skip: 'red-test-TC-1' }, () => {
  has(passages(REVIEWER), 'no passage says what a document is', (p) =>
    /\bdoc(ument)?s?\b/i.test(p) && /\bREADME\b|\brelease notes\b|\bpeople\b[^.]{0,30}\bread|\bread by (people|a person|humans)\b/i.test(p));
  has(passages(REVIEWER, 3), 'no passage says which files are not documents', (p) =>
    all(p, /\b(not|never|no|none)\b[^.;:]{0,30}\bdocuments?\b|\bdocuments?\b[^.;:]{0,30}\b(not|never)\b/i,
      /\bcode\b/i, /\bcomments?\b/i, /\btests?\b/i, /\bconfiguration/i, /\bskills?\b/i, /\bagent('s)? definitions?\b|\bdefinitions? of an agent\b/i,
      /\bprompts?\b/i, /\btemplates?\b/i) &&
    !split(p).some((s) => /\b(skill|definition|prompt|template)/i.test(s) && /\b(is|are|counts? as) (also )?(a )?documents?\b/i.test(s) && !NEGATED.test(s)));
  has(sentences(REVIEWER), 'no sentence says that in doubt it is not a document', (s) =>
    DOUBT.test(s) && /\b(not|never)\b/i.test(s) && /\bdocument|\bit is not\b|\bnot one\b/i.test(s) && !/\bplain\b|\bsafety\b|\bmark/i.test(s));
});

// Catches: the marks on a MAJOR only, left to choice, or put anywhere but after the severity in the cell and heading.
test('every BLOCKER and MAJOR about a document carries a mark, after the severity, in the table and the heading', { skip: 'red-test-TC-2' }, () => {
  has(passages(REVIEWER, 3), 'no passage gives every serious docs finding one of the two marks', (p) =>
    all(p, /\bBLOCKERs?\b.*\bMAJORs?\b|\bMAJORs?\b.*\bBLOCKERs?\b|\bserious findings?\b/i, /\bdoc(ument)?s?\b/i, PLAIN, SAFETY,
      /\b(mark|carr|get|take|bear|tag|label)\w*/i) &&
    !/\b(may|can|might|optionally)\b[^.;]{0,15}\b(be )?(mark|carr|get|take|bear|tag|label)\w*/i.test(p));
  has(passages(REVIEWER, 3), 'no passage puts the mark after the severity, in the Severity cell and the heading', (p) =>
    all(p, /\bmark|docs: /i, /\bSeverity\b[^.;]{0,20}\b(cell|column)\b|\b(cell|column)\b[^.;]{0,20}\bSeverity\b|\btables?\b/i, /\bheading\b/i,
      /\b(after|behind|follow\w*)\b[^.;]{0,30}\bseverity\b|\bseverity\b[^.;]{0,25}\b(first|then|followed by|comes before)\b|(BLOCKER|MAJOR|severity>)\W{1,4}docs:/i));
});

// Catches: a rule on access or data safety marked plain, and doubt resolved to plain.
test('a sentence on who may see or change data, or on data safety, is docs: safety, and so is a doubtful one', { skip: 'red-test-AC-3' }, () => {
  has(passages(REVIEWER, 3), 'no passage marks a sentence on access or data safety docs: safety', (p) =>
    all(p, SAFETY, /\bwho\b[^.;]{0,30}\b(see|sees|read|reads|change|changes|access)\b|\baccess\b/i,
      /\bdata\b[^.;]{0,20}\b(safe|protect|secur)|\bsafety of( the)? data\b|\b(protect|secur)\w*\b[^.;]{0,20}\bdata\b|\bdata\b[^.;]{0,30}\b(loss|lost|leaks?)\b/i) &&
    !split(p).some((s) => /\bwho (may|can)\b/i.test(s) && PLAIN.test(s) && !NEGATED.test(s)));
  has(units(REVIEWER), 'no statement resolves doubt to docs: safety', (u) =>
    split(u).some((s, i, list) => {
      if (!DOUBT.test(s) || (/\bplain\b/i.test(s) && !/\b(not|never|rather than|instead of)\b/i.test(s))) return false;
      if (/\bsafety\b/i.test(s)) return true;
      const before = list.slice(0, i + 1).join(' ');
      return /\b(this|that|the second|the latter) (one|mark)?\b/i.test(s) && before.lastIndexOf('docs: safety') > before.lastIndexOf('docs: plain');
    }));
});

// Catches: a finding that also needs a change in code or a test marked plain, so that the quick way drops that change.
test('a finding that also needs a change outside the documents gets no mark', { skip: 'red-test-TC-2' }, () => {
  has(passages(REVIEWER), 'no passage leaves such a finding unmarked', (p) =>
    split(p).some((s, i, list) => {
      const said = `${s} ${list[i + 1] ?? ''}`;
      return /\boutside (of )?(the |a )?(docs|documents?)\b|\b(beyond|more than|other than|further than) (the |a )?(docs|documents?)\b|\b(code|tests?|configuration)\b[^.;]{0,30}\b(too|as well)\b|\balso\b[^.;]{0,30}\b(code|tests?)\b|\bnot a document\b/i.test(s) &&
        /\bno (such )?mark\b|\bneither mark\b|\bunmarked\b|\bnot (a docs finding|docs findings|marked)\b|\b(never|not)\b[^.;]{0,20}\b(mark|carr|get|take|bear|tag|label)\w*|\bwithout (a |either )?mark\b|\b(gets?|carr\w+) none\b/i.test(said);
    }));
});

// Catches: no line, a line that reads yes on a PASS, a red test or one unmarked serious finding, or yes on any one of them.
test('the verdict line Only the docs is yes only on a FAIL with green tests and every serious finding plain', { skip: 'red-test-TC-2' }, () => {
  assert.ok(norm(REVIEWER).includes('Only the docs: yes | no'), 'the line is not given as "Only the docs: yes | no"');
  has(passages(REVIEWER, 3), 'no passage says when the line is yes', (p) =>
    all(p, /\byes\b/i, /\bFAIL/, PLAIN, /\bBLOCKER|\bserious\b/i,
      /\b(tests?|lanes?)\b[^.;]{0,40}\b(green|pass\w*)\b|\b(green|passing)\b[^.;]{0,20}\b(tests?|lanes?)\b|\bno (red|failing) (test|lane)\b|\bno (test|lane)\b[^.;]{0,30}\b(failed|fails|red)\b/i,
      /\b(every|each|all)\b[^.;]{0,30}\b(BLOCKER|MAJOR|serious)|\b(BLOCKERs?|MAJORs?)\b[^.;]{0,20}\ball\b|\bno (BLOCKER|MAJOR|serious)\b[^.;]{0,40}\b(without|other than|unmarked|lacks)\b/i) &&
    !/\b(any|one|either) of (these|those|the following|them)\b/i.test(p));
});

// --- the reviewer: the text check ----------------------------------------------------------------------------------

// Catches: no section of its own, a check that expects a brief, or one that reads the sentences without the code.
test('the text check has its own section: what it receives, and that it reads the corrected sentences and their code', { skip: 'red-test-AC-2' }, () => {
  const text = textCheck();
  assert.ok(norm(text).includes('review: text check'), 'the section does not name the prompt line review: text check');
  assert.ok(all(norm(text), /\bfindings?\b/i, /\bdiff\b/i), 'the section does not say that it receives the findings and the diff');
  has(sentences(text), 'no sentence says that there is no brief', (s) =>
    /\bno (implementer's )?brief\b|\bwithout (a |the )?brief\b|\bbrief\b[^.;]{0,20}\b(is none|does not exist|is not (given|there|pasted))\b/i.test(s));
  has(passages(text), 'no passage reads the corrected sentences and the code they speak of', (p) =>
    all(p, /\bread\w*|\bopens?\b|\bchecks?\b/i,
      /\b(corrected|new|changed|rewritten) (sentence|text|statement|passage|wording|line)s?\b|\bcorrections?\b|\b(sentence|text|statement)s?\b[^.;]{0,20}\bcorrected\b/i,
      /\bcode\b[^.;]{0,40}\b(speak|spoke|describ|about|refer|say|name|concern|mean|cover)|\b(speak|describ|about|refer|say|name|concern|cover)\w*\b[^.;]{0,30}\bcode\b|\bagainst the code\b/i));
});

// Catches: a correction judged by reading alone, and the same wrong statement left in another document.
test('the text check runs what a sentence says the code does, and looks for the same statement elsewhere', { skip: 'red-test-AC-2' }, () => {
  const text = textCheck();
  has(passages(text), 'no passage runs what a sentence says the code does', (p) =>
    /\b(what|how)\b[^.;]{0,25}\bcode\b[^.;]{0,25}\b(does|do|behaves|returns)\b|\bbehaviou?r\b|\bclaims? (about|on) the code\b/i.test(p) &&
    split(p).flatMap(clauses).some((c) => /\b(run|runs|ran|running|executes?|executing)\b/i.test(c) && !/\b(lanes?|full run)\b/i.test(c) &&
      !/\b(not|never|without|no need to)\b[^.;,]{0,15}\b(run|execut)/i.test(c)));
  has(passages(text), 'no passage looks for the same wrong statement in other documents', (p) =>
    split(p).some((s) => all(s, /\b(look|search|read|check|grep|find|hunt|scan)\w*/i,
      /\belsewhere\b|\bother (documents?|docs|places?|files?)\b|\brest of the (docs|documents)\b|\brepeat\w*/i) &&
      !/\b(not|never|need not)\b[^.;,]{0,15}\b(look|search|read|check|grep|find|hunt|scan)/i.test(s)));
});

// Catches: a text check that runs every lane, breaks tests or applies the personas, or reads as if it had.
test('the text check runs no lane, breaks no test, applies no persona, and names these under Not examined', { skip: 'red-test-AC-2' }, () => {
  const text = textCheck();
  const said = sentences(text).map((s) => s.replace(/\bnot examined\b/gi, 'NE'));
  const out = /\b(not|never|no|neither|nor|without|skips?|leaves? out|left out|omits?|drops?)\b/i;
  for (const [what, pattern] of [['lanes', /\blanes?\b/i], ['breaking tests', /\b(un)?br(eak|oke)\w*|\bmutat\w*/i], ['the personas', /\bpersonas?\b/i]]) {
    has(said, `no sentence leaves out ${what}`, (s) => pattern.test(s) && out.test(s));
  }
  assert.match(norm(text), /\bNot examined\b/i, 'nothing is named under Not examined');
});

// Catches: the check stopping for want of a brief, or running every test first; or the old rules dropped everywhere.
test('the text check names the three rules it replaces, for this review only', { skip: 'red-test-AC-2' }, () => {
  has(passages(textCheck(), 4), 'no passage replaces the three rules for this review', (p) =>
    all(p, /\breplac\w*|\b(do|does) not (apply|hold|bind)\b|\bset(s)? aside\b|\boverrid\w*|\binstead of\b|\bsuspend\w*|\bnot (in force|followed)\b|\bgives? way\b/i,
      /\bthis review\b|\btext check\b|\bhere\b/i, /\bbrief\b/i,
      /\btests?\b[^.;,]{0,20}\bfirst\b|\bfirst\b[^.;,]{0,20}\btests?\b|\bstep 1\b/i, /\bfull[- ]run\b/i) &&
    !/\bstill (apply|applies|hold|holds)\b/i.test(p));
});

// Catches: code, a comment in code or a test passed as part of a text correction.
test('the text check makes anything but documents in the diff a BLOCKER', { skip: 'red-test-AC-2' }, () => {
  has(passages(textCheck()), 'no passage makes a diff with more than documents a BLOCKER', (p) =>
    all(p, /\bBLOCKER\b/, /\bdoc(ument)?s?\b/i, /\bdiff\b|\bchange\w*|\bcommit\b|\bholds?\b|\bcontains?\b|\btouch\w*/i) &&
    !/\b(not|never) (a )?BLOCKER\b/i.test(p));
});

// Catches: a serious bug seen in the code let through because only the text is under check.
test('a serious bug the text check meets in the code fails it', { skip: 'red-test-AC-2' }, () => {
  has(passages(textCheck()), 'no passage fails the check on a serious bug', (p) =>
    split(p).some((s, i, list) => {
      const said = `${s} ${list[i + 1] ?? ''}`;
      return /\b(bug|defect)s?\b/i.test(s) && /\bfail(s|ed)?\b|\bFAIL\b/i.test(said) &&
        !/\b(not|never)\b[^.;,]{0,15}\b(fail|a finding)|\bfollow-up only\b/i.test(said);
    }));
});

// Catches: the check's own runs leaving files in the worktree, which spoils the full run made beside it.
test('the text check runs code outside the worktree or read-only, and leaves nothing in it', { skip: 'red-test-AC-2' }, () => {
  has(passages(textCheck()), 'no passage keeps the worktree as it was', (p) =>
    all(p, /\boutside (of )?the worktree\b|\bread[- ]only\b/i, /\bworktree\b/i,
      /\bnothing\b|\bno (new )?files?\b|\b(clean|unchanged|untouched)\b|\bas (it )?(was|found it)\b/i));
});

// Catches: a check whose verdict cannot be recorded, or is recorded so that it reads as a full review.
test('the text check gives a usual verdict, with Review depth reading text check', { skip: 'red-test-AC-2' }, () => {
  const text = textCheck();
  has(passages(text), 'no passage says that the verdict opens and closes as any other', (p) =>
    /\bverdict\b/i.test(p) && /\b(as|like) (any|every) other\b|\busual\b|\bsame\b|\bas in (any|every)\b|\bas always\b|\bordinary\b|\bledger\b/i.test(p) &&
    /\bledger\b|\bas (any|every) other\b|\blike (any|every) other\b|\bopens?\b.*\bclos\w+/i.test(p));
  has(passages(text), 'no passage sets Review depth to text check', (p) =>
    split(p).some((s) => all(s, /\breview depth\b/i, /\btext check\b/i) && !/\b(not|never)\b/i.test(s)));
});

// --- the verdict template ------------------------------------------------------------------------------------------

// Catches: a reviewer told to mark and a template with no place for the mark in a table or in the heading.
test('the verdict template has the marks in both Severity cells and in the body heading', { skip: 'red-test-TC-2' }, () => {
  for (const head of [/^### Test quality findings/, /^### Code review findings/]) {
    const rows = section(template(), head).split('\n').filter((l) => l.startsWith('|')).map((l) => l.split(/(?<!\\)\|/).map(norm));
    const at = rows[0].indexOf('Severity');
    assert.ok(at > 0, `no Severity column under ${head}`);
    has(rows.slice(2), `no mark in the Severity cell under ${head}`, (r) => /docs: ?\W?plain/i.test(r[at]) && /\bsafety\b/i.test(r[at]));
  }
  has(template().split('\n').map(norm), 'no mark after the severity in the body heading', (l) =>
    /^### F\d+\b.*severity.*docs: ?\W?(plain|safety)/i.test(l));
});

// Catches: the line missing, in another place, or in another form, so that the run cannot read it.
test('the verdict template has the line Only the docs under Review depth', { skip: 'red-test-TC-2' }, () => {
  const line = /^ {0,4}(- )?\*\*Only the docs:\*\* `?yes \| no\b/m.exec(template());
  assert.ok(line, 'no line "**Only the docs:** yes | no"');
  assert.ok(line.index > bullet(template(), 'Review depth').at && line.index < bullet(template(), 'Lanes run').at, 'the line is not under Review depth');
});

// Catches: a text check that has to name one of the three depths, and so reads as a full review.
test('the verdict template takes text check as a value of Review depth', { skip: 'red-test-AC-2' }, () => {
  assert.match(bullet(template(), 'Review depth').text, /\btext check\b/);
});

// Catches: the template changed and the worked example left without the line, or saying yes beside a code finding.
test('the worked example says Only the docs: no', { skip: 'red-test-TC-2' }, () => {
  const line = /^ {0,4}(- )?\*\*Only the docs:\*\* `?no\b/m.exec(example());
  assert.ok(line, 'no line "**Only the docs:** no" in the worked example');
  assert.ok(line.index > bullet(example(), 'Review depth').at && line.index < bullet(example(), 'Lanes run').at, 'the line is not under Review depth');
});

// --- what stays ----------------------------------------------------------------------------------------------------

// Guard: holds today. Catches: the text check written in as a fourth depth, or a depth lost.
test('guard: the depth table has the three depths of the process and no other', () => {
  const header = section(REVIEWER, /^## Review depth/).split('\n').find((l) => l.startsWith('|')) ?? '';
  assert.deepEqual(header.split('|').map(norm).filter(Boolean), ['light', 'standard', 'adversarial']);
});

// Guard: holds today. Catches: the severities or the verdict rules changed to fit the marks.
test('guard: any BLOCKER or MAJOR still fails, only MINORs pass, and an unclear severity is the more severe one', () => {
  const rules = sentences(section(REVIEWER, /^## Verdict rules/));
  has(rules, 'FAIL on a BLOCKER or MAJOR', (s) => all(s, /\bFAIL\b/, /\bBLOCKER\b/, /\bMAJOR\b/) && !NEGATED.test(s));
  has(rules, 'PASS on MINORs only', (s) => all(s, /\bPASS\b/, /\bonly\b/i, /\bMINOR/));
  has(rules, 'unclear severity', (s) => all(s, /\bseverity\b/i, /\bunclear\b|\bdoubt\b/i, /\bmore severe\b|\bhigher\b/i));
});

// Guard: holds today. Catches: the stop without a brief dropped from every review to make room for the text check.
test('guard: a review with no brief in its prompt still stops', () => {
  has(sentences(REVIEWER), 'no sentence stops a review without a brief', (s) =>
    all(s, /\bbrief\b/i, /\bmissing\b|\bwithout\b|\bno brief\b/i, /\bstops?\b/i) && !/\b(not|never) stops?\b|\bcarry on\b/i.test(s));
});
