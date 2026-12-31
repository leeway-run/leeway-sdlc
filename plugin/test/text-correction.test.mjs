import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-494.2: a review that fails only on the docs is settled by a corrected text and a check of that text.
// Each test names the wrong text it catches. Tests marked "guard" already hold before the change.
// A test asks that a rule is stated, and judges that statement alone: a sentence, a table row or a list item with its
// lead-in. A sentence elsewhere that takes a rule back passes here and is left to the reviewer of the code round.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (path) => readFileSync(join(plugin, path), 'utf8').replace(/\r\n/g, '\n');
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
const clauses = (list) => list.flatMap((s) => s.split(/;|, and (?=with )/));
// Sentences, and table rows and list items whole.
const statements = (text) => [...sentences(text), ...units(text).filter((u) => /^\||(^|: )(- |\d+\. )/.test(u))];
// A sentence, or a lead-in ending in ":" with all its list items.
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
const all = (s, ...patterns) => patterns.every((p) => p.test(s));

const then = () => section(RUN, /^#### Then$/);
const correction = () => section(RUN, /^#### A text correction$/);
// "Then" and the new subsection, where the subsection exists.
const quick = () => (/^#### A text correction$/m.test(RUN) ? `${then()}\n\n${correction()}` : then());
// Without the two sentences of today that name a decided or continued block and roundCap.
const conditions = () => sentences(quick()).filter((s) => !/extra round|triage decided/i.test(s));

const PLAIN = /docs: plain/i;
const SERIOUS = /\b(each|every|all)\b[^.;]{0,25}(\bBLOCKERs?\b[^.;]{0,15}\bMAJORs?\b|\bMAJORs?\b[^.;]{0,15}\bBLOCKERs?\b|\bserious\b)/i;
const FULL = /\bfull way\b/i;
// A serious finding narrowed to documents or to the marked ones: the others pass unasked. A list item's lead-in is left
// out, because it may say when the quick way is for.
const NARROWED = /\b(BLOCKERs?|MAJORs?|findings?)( (that|which) (is|are))? (about|on|against|in) (a |an |the |any )?(documents?|docs)\b(?! or\b)|\b(each|every|all|no)( earlier| live)? ((docs?|documents?)[- ]|marked )(BLOCKERs?\b|MAJORs?\b|findings?\b|serious\b)|\b(that|which) (has|have|carry|carries) (a )?(docs:? )?mark\b|\bwith a (docs:? )?mark\b/i;
const narrowed = (s) => NARROWED.test(s.replace(/^.*: (?=(- |\d+\. ))/, ''));
const GATE = /\bevery staged (path|file)\b|\bonly documents (are )?staged\b|\bstaged (paths?|files?)\b[^.;]{0,20}\bdocuments only\b/i;
const LAND = /(?<!\b(not|never|nothing) )\bland (the task|it)\b/i;

// --- whether the quick way is taken --------------------------------------------------------------------------------

// Catches: a subsection nothing leads to.
test('"Then" leads a FAIL to the text correction', { skip: 'red-test-AC-1' }, () => {
  has(sentences(then()), '"Then" names no quick way', (s) => /\btext correction\b|\bquick way\b/i.test(s));
  correction();
});

// Catches: the quick way taken when one of the conditions holds, or most of them.
test('the quick way is taken only when all the conditions hold', { skip: 'red-test-TC-2' }, () => {
  has(conditions(), 'no statement asks for all of them', (s) =>
    /\b(all (of )?(these|them|seven|the following|(the |seven )?conditions)\b[^.;]{0,20}\bholds?|only (when|if|where)\b[^.;]{0,20}\b(all|every)\b|every (one|condition)\b[^.;]{0,30}\bholds?)/i.test(s) &&
    !/\bany (one )?of\b|(?<!every )\bone of\b|\bmost of\b|\bat least\b/i.test(s));
});

// Catches: the quick way in round 0.
test('condition 1: a code round, never round 0', { skip: 'red-test-TC-2' }, () => {
  has(conditions(), 'no statement keeps round 0 out', (s) =>
    /\bfull way: (- )?round[- ]0\b|\bnot (a |in |on )?round[- ]0\b|\bnever (in |on |a |after )?(a )?round[- ]0\b|\b(it is|only (in|on|after)) a code round\b|\bround[- ]0\b[^.;]{0,50}\b(full way|no quick way|not taken|never)\b/i.test(s) &&
    !/\b(also|even|including)\b[^.;]{0,15}round[- ]0|round[- ]0\b[^.;]{0,15}\b(too|also|as well)\b|code round (or|and) (a )?round[- ]0|\bround[- ]0\b,? (unless|except)\b|\bround[- ]0\b[^.;]{0,30}\b(may|can) (also )?(take|go|get|use|be skipped)\b/i.test(s));
});

// Catches: the quick way without the line, or a verdict of an older reviewer read as yes.
test('condition 2: the verdict says Only the docs: yes, and a verdict with no line is a no', { skip: 'red-test-TC-2' }, () => {
  has(conditions(), 'no statement asks for Only the docs: yes', (s) =>
    (/Only the docs: yes\b/.test(s) && !/yes,? or\b|\bneed not\b/i.test(s)) ||
    // The same rule told by what takes the full way.
    /\bfull way: (- |round[- ]0; )?no line Only the docs,? or (says )?no\b/i.test(s));
  has(conditions(), 'no statement says what a verdict with no line means', (s) =>
    /\b(no|without( a| the| that)?|lacks?( a| the| that)?|missing)\b[^.;]{0,25}\bline\b|\bline\b[^.;]{0,25}\b(missing|absent)\b/i.test(s) &&
    /\b(counts? as|is|reads? as|says|means|taken as) (a )?no\b|\bfull way\b|\bor (says )?no\b|\bno quick way\b/i.test(s) &&
    !/\b(as|is|means) (a )?yes\b/i.test(s));
});

// Catches: the line believed over the findings, so that an unmarked or safety finding takes the quick way.
test('condition 3: each BLOCKER and MAJOR is itself marked docs: plain', { skip: 'red-test-AC-3' }, () => {
  has(conditions(), 'no statement asks the mark of every serious finding', (s) =>
    (all(s, SERIOUS, PLAIN) && !narrowed(s) && !/\bearlier\b|\bat least one\b|\bor (has |carries )?(no mark|none|unmarked)\b|\bor (marked )?docs: safety\b/i.test(s)) ||
    // The same rule told by what takes the full way.
    (all(s, FULL, /\ba serious finding with no mark or marked docs: safety\b/i) &&
      !/\b(takes?|gets?) the quick way\b|\b(not|never|no|cannot) (need |needs |take |takes )?the full way\b|\b(unless|except)\b|\bfull way (only\b|if\b|when\b)|\b(may|can)\b[^.;]{0,30}\bfull way\b/i.test(s)));
});

// Catches: a live serious finding of an earlier round, on access or with no mark, forgotten.
test('condition 4: no earlier serious finding that is still live and not docs: plain', { skip: 'red-test-AC-3' }, () => {
  has(conditions(), 'no statement looks at the earlier live findings', (s) =>
    all(s, /\bearlier\b/i, /\b(live|open)\b/i, /BLOCKER|MAJOR|serious/, PLAIN, /\b(no|none|not|never|every|each|all)\b/i) &&
    !narrowed(s) && !/\b(does not count|ignored|set aside|is left out)\b/i.test(s));
});

// Catches: a question to a person, or a block that waits for its round, passed over.
test('condition 5: no Escalates: block, and no decided or continued block that waits', { skip: 'red-test-TC-2' }, () => {
  const out = /\b(no|not|nor|neither|none|without)\b|\bfull way\b/i;
  const back = /\b(also|even) (with|when)\b|\bstill taken\b|\bdoes not stop\b/i;
  has(conditions(), 'an Escalates: block does not stop the quick way', (s) =>
    /Escalates/.test(s) && out.test(s) && !back.test(s) && !/(?<!\banswered or )\bunanswered\b/i.test(s));
  has(conditions(), 'a decided or continued block does not stop the quick way', (s) =>
    /\b(decided|continued)\b/i.test(s) && out.test(s) && !back.test(s));
});

// Catches: a second quick try after a failed check, or the failure remembered for one round only.
test('condition 6: no text check has failed on this task before', { skip: 'red-test-AC-2' }, () => {
  has(conditions(), 'no statement keeps the quick way shut on the task', (s) =>
    all(s, /\btext check\b/i, /\bfail(ed|s)?\b/i, /\btask\b/i, /\b(no|not|never|none)\b|\bfull way\b.*\bearlier text check\b/i) &&
    !/\b(unless|except|twice|second time|(this|last|previous) round|round before)\b/i.test(s));
});

// Catches: the cap passed by a correction.
test('condition 7: another code round fits in roundCap, and if not the cap stop is raised', { skip: 'red-test-TC-3' }, () => {
  has(conditions(), 'no statement asks that a round fits', (s) =>
    all(s, /\broundCap\b|\bcap\b/, /\bfits?\b|\broom\b|\b(another|one more)( code)? round (is )?(still )?left\b/i) &&
    !/\bneed not\b|\bregardless\b|\bno (more |further |code )?round\b/i.test(s));
  has(conditions(), 'no statement raises the cap stop when none fits', (s) =>
    all(s, /\bstop\b/i, /\b7\b|seventh|\bfits?\b|no (more |further |code )?round\b/i, /\braise[sd]?\b|\bas today\b/i) && !FULL.test(s));
});

// Catches: a session bound to take the quick way, or one that takes the full way and says nothing.
test('the session may refuse the quick way, and says why', { skip: 'red-test-TC-2' }, () => {
  has(sentences(quick()), 'no statement lets the session refuse', (s) =>
    all(s, /\b(session|you)\b/i, /\b(may|can)\b[^.;]{0,20}\b(refuse|decline|turn down|take the full way)\b/i));
  has(sentences(quick()), 'no statement has the refusal say why', (s) =>
    all(s, /\brefus\w*|\bdeclin\w*|\bturn\w* down\b|\b(session|you)\b[^.;]{0,30}\b(may|can)\b[^.;]{0,30}\b(full|quick) way\b/i, /\b(says?|names?|records?|states?)\b[^.;]{0,20}\b(which|why|reason)\b/i));
});

// Catches: a mark turned into plain by the session.
test('the session never makes a mark looser', { skip: 'red-test-TC-2' }, () => {
  has(sentences(quick()), 'no statement forbids it', (s) =>
    /\bnever\b[^.;]{0,40}(\bmark\b[^.;]{0,30}(\bdocs: plain|\blooser\b)|\b(loosens?|softens?|weakens?|relaxes?) (a |any )?mark)|\b(only|never but) (be )?stricter\b|\bonly ever stricter\b/i.test(s) &&
    !/(?<!\bor )\bwithout\b|\b(unless|except)\b/i.test(s));
});

// Catches: a case outside the conditions left open.
test('every other case takes the full way', { skip: 'red-test-TC-2' }, () => {
  has(sentences(quick()), 'no statement sends the rest the full way', (s) =>
    all(s, /\b(every|any|all) other cases?\b|\botherwise\b|\bif (any|one) (of them )?(does not hold|fails)\b/i, /\bfull way\b|\bas (before|today)\b/i));
});

// --- the correction ------------------------------------------------------------------------------------------------

// Catches: code, a comment in the code or a test changed on the way.
test('the session corrects documents and nothing else', { skip: 'red-test-AC-1' }, () => {
  has(units(correction()), 'no statement limits the correction to documents', (u) =>
    all(u, /\bcorrects?\b|\bcorrection\b/i, /\bdocuments?\b/i,
      /\bcorrects?\b[^.]{0,30}\bonly (the )?documents\b|\bdocuments only\b|\bnothing else\b|\bnever (changes? )?code\b/i) &&
    !/\band (the |any )?(code )?(comments?|tests?)\b[^.;]{0,30}\b(too|as well)\b/i.test(u));
});

// Catches: a sentence about the code rewritten by reading alone.
test('each corrected statement about the code is run first', { skip: 'red-test-AC-1' }, () => {
  has(sentences(correction()), 'no statement runs it first', (s) =>
    all(s, /\b(statement|sentence|claim)\b/i, /\bcode\b/i, /\b(run|runs)\b/i, /\bfirst\b|\bbefore\b/i) &&
    !/\b(may|can|optionally|if (needed|unsure|in doubt)|not (be )?run)\b/i.test(s));
});

// Catches: the same wrong statement left in another document.
test('another document that repeats the wrong statement is corrected too', { skip: 'red-test-AC-1' }, () => {
  has(sentences(correction()), 'no statement corrects the repeats', (s) =>
    all(s, /\bcorrect\w*/i, /\bother documents?\b|\bother docs\b|\belsewhere\b/i, /\brepeat\w*|\bsame (wrong )?(statement|sentence)\b/i) &&
    !/\b(not|never)\b|\b(left|kept) for\b|\b(may|can)( also)?( be)? correct/i.test(s));
});

// Catches: a small remark on access or data safety changed by the session and checked by nobody as such.
test('no small remark on access or data safety is corrected', { skip: 'red-test-AC-3' }, () => {
  has(sentences(correction()), 'no statement keeps the session off such a remark', (s) =>
    all(s, /\bMINORs?\b|\bsmall remarks?\b/i, /\baccess\b/i, /\bdata\b/i, /\b(never|not|no)\b[^.]{0,60}\b(access|data)\b|\b(access|data safety)\b[^.;]{0,60}\b(never|not)\b/i) &&
    !/\b(included|as well)\b/i.test(s));
});

// Catches: code or a test committed with the correction, or a change left out of the commit.
test('the gate: every staged path is a document and nothing is unstaged, before the commit and push', { skip: 'red-test-AC-1' }, () => {
  has(units(correction()), 'no statement gates the staged paths', (u) =>
    all(u, /\bevery staged (path|file)\b[^.;]{0,30}\bdocument\b|\bonly documents (are )?staged\b|\bstaged (paths?|files?)\b[^.;]{0,20}\bdocuments only\b/i,
      /\bunstaged\b/i, /\bfull way\b|\btaken out\b|\bunstaged? it\b/i) &&
    !/\bdocument,? (or|and) (a )?(test|comment)/i.test(u));
  const push = /\bcommits?\b[^.;]{0,30}\bpush/i;
  has(sentences(correction()), 'no statement commits and pushes it', (s) => push.test(s));
  // Either the gate is told first, or its own item says it comes before the commit.
  const t = norm(correction());
  assert.ok(t.search(GATE) < t.search(push) ||
    units(correction()).some((u) => GATE.test(u) && /\bbefore (you |the |any |it )?(commit|committing)\b/i.test(u)), 'the commit comes before the gate');
});

// Catches: what the failed review listed beside its findings lost, a security remark among it.
test('the Proposed follow-ups are dealt with before the correction, a security one filed at once', { skip: 'red-test-TC-3' }, () => {
  has(units(correction()), 'no statement puts them through What a deferred finding becomes first', (u) =>
    split(u).some((s) => all(s, /follow-ups/i, /What a deferred finding becomes/i, /\bnow\b|\bfirst\b|\bbefore (the correction|correcting|it|the session|any document)\b/i) &&
      !/\bafter the (check|correction|verdict|PASS)\b|\blater\b|\bat the end\b/i.test(s)) ||
    /\bbefore (the correction|correcting)\b[^.]{0,200}follow-ups[^.]{0,80}What a deferred finding becomes/i.test(u));
  has(sentences(correction()), 'no statement files a security follow-up at once', (s) =>
    all(s, /\bsecurity\b/i, /\bfile[sd]?\b/i, /\bat once\b|\bimmediately\b|\bnow\b|\bbefore the correction\b/i) &&
    !/\b(later|not filed|after the)\b/i.test(s));
  has(sentences(correction()), 'no statement makes a security one the hard stop', (s) =>
    all(s, /\bsecurity\b/i, /\bhard stop\b/i) && !/\b(not|no) (the |a )?hard stop\b/i.test(s));
});

// --- the full run and the text check -------------------------------------------------------------------------------

// Catches: no full run, one with no log to check, or one only after the verdict where it could run beside it.
test('the full run, with its log and check, goes at the same time as the text check', { skip: 'red-test-TC-3' }, () => {
  has(statements(correction()), 'no statement runs the two side by side', (s) =>
    all(s, /\bfull run\b/i, /\btext check\b/i, /\bat the same time\b|\bside by side\b|\bin parallel\b|\bbeside\b|\btogether\b/i));
  has(sentences(correction()), 'no statement gives the full run its log', (s) =>
    all(s, /\bfull run\b/i, /\bThe builder's log\b|\bits log\b|\bthe log\b/i));
});

// Catches: the session writing while the reviewer's marker is on.
test('with governed-marker: required, the full run and its records come first, then the text check', { skip: 'red-test-TC-3' }, () => {
  has(statements(correction()), 'no statement orders the two', (s) =>
    all(s, /governed-marker: required/, /\bfull run\b[^.]{0,40}\brecords\b[^.]{0,30}\b(first|then|before)\b|\btext check\b[^.]{0,20}\b(after|once)\b[^.]{0,30}\bfull run\b[^.]{0,30}\brecords\b/i) &&
    !/\btext check (goes )?first\b/i.test(s));
});

// Catches: a check that starts without what it needs, or by the session itself or an agent that has seen the work.
test('a fresh reviewer is handed the findings, sha, diff, doc map and template, and told there is no brief', { skip: 'red-test-AC-2' }, () => {
  const text = correction();
  has(sentences(text), 'no statement delegates to a fresh reviewer', (s) => all(s, /\bfresh\b/i, /\breviewer\b/i));
  has(sentences(text), 'no statement gives the prompt line', (s) => /review: text check/.test(s));
  has(stated(text), 'no one statement says all that the prompt holds', (p) =>
    all(p, /\bprompt\b|\breceives?\b|\bpass(es)?\b|\bhand(ed|s)?\b|\bgiven?\b/i, /\bfindings?\b/i, /\bcN\b/, /\bsha\b/i, /\bdiff\b/i, /\bdoc map\b/i,
      /\btemplate\b/i, /\bsession\b[^.;]{0,30}\b(wrote|written|corrected)\b|\byou (wrote|corrected|have (written|corrected))\b/i, /\bno brief\b/i));
});

// Catches: the check told why the session thinks it is right.
test('the check is not given the session\'s reasons', { skip: 'red-test-AC-2' }, () => {
  has(sentences(correction()), 'no statement keeps them out', (s) =>
    /\b(not|never|no|nothing of)\b[^.]{0,30}\b((session's|your) (own )?(reasons?|view|arguments?)|why (it|the session|you) (is right|thinks?))/i.test(s));
});

// --- the records ---------------------------------------------------------------------------------------------------

// Catches: the round not counted, recorded as the implementer's, or with nothing that says it was a correction.
test('the iteration is the agent\'s, with --addresses and the note, and the task goes in_review', { skip: 'red-test-AC-4' }, () => {
  has(units(correction()), 'no statement records the iteration', (u) =>
    all(u, /\biteration\b/i, /<alias>\/agent/, /--addresses/, /--note "text correction: <paths>"/) && !/as <alias>\/implementer/.test(u) &&
      !/\b(no|without) --addresses\b/.test(u));
  has(sentences(correction()), 'no statement sets in_review', (s) => /\bin_review\b/.test(s));
});

// Catches: nothing on the task that says what was corrected and how it was settled.
test('the Text correction comment takes the brief\'s place and lists what was done', { skip: 'red-test-AC-4' }, () => {
  const text = correction();
  has(stated(text), 'no one statement gives the comment and all it lists', (p) =>
    all(p, /# Text correction — <ref> · round <N>/, /\bquick way\b/i, /\bcN\b/, /\bold\b/i, /\bnew\b/i, /\bsettled\b/i, /\bfull run\b/i,
      /\b(small remarks|MINORs)\b[^.]{0,40}\bkept\b|\bkept\b[^.]{0,40}\b(small remarks|MINORs)\b/i));
  has(sentences(text), 'no statement puts it in place of the brief', (s) =>
    /(?<!\b(not|never) )\b(takes? (the|its) place|takes? the brief's place|in place of|instead of|replaces)\b([^.;]{0,20}\bbrief\b|(?<=brief's place))|\bbrief\b[^.;]{0,20}\breplaced\b/i.test(s));
});

// --- what follows --------------------------------------------------------------------------------------------------

// Catches: landing without the check's PASS, or on a full run that is not checked.
test('PASS and checked: small remarks filed, and "Land the task"', { skip: 'red-test-AC-2' }, () => {
  has(statements(correction()), 'no row lands on PASS and checked', (s) =>
    // "as after a PASS" is not the check's PASS.
    // Nor is "the text is checked" the full run's log.
    all(s.replace(/\bas (after|with) a PASS\b|\btext (is|was) checked\b/g, ''), /\bPASS|\bpasses\b/, /\bchecked\b/, /Land the task|\btask lands\b/) &&
    !/\bnot checked\b|\bFAIL\b|(?<!\bno )(?<!\bwithout a )\bfailure outside\b|\bor not\b|\bwhatever\b|\beither\b/.test(s));
  has(statements(correction()), 'no statement keeps the small remarks as with a PASS', (s) =>
    all(s, /\b(small remarks|MINORs)\b/i, /\b(filed|kept)\b/i, /\bPASS\b/) && !/\bnot (be )?(filed|kept)\b|\bdropped\b/i.test(s));
});

// Catches: landing on a full run nobody could check, or making it again for ever.
test('PASS and not checked: the full run once more on the same commit, then the full way', { skip: 'red-test-TC-3' }, () => {
  has(statements(correction()), 'no row for a full run that is not checked', (s) =>
    all(s, /\bPASS/, /\bnot checked\b/, /\bagain\b|\bonce more\b|\bone more time\b/i, /\bonce\b|\bone more time\b/i, /\bsame commit\b/i, FULL,
      // What follows the second run, when that one is not checked either.
      /(\bagain\b|\bonce more\b|\bone more time\b)([^|]*\b(not checked|unchecked|still not)\b[^|]*\bfull way\b|[^|.;]{0,30}\bsame commit\b,? (and )?then (the )?full way\b)/i) &&
    !LAND.test(s) && !/\blands anyway\b|\bnot the full way\b/.test(s));
});

// Catches: a second quick try after a failed check, or the task landing because the full run is green.
test('a failed check: the full way at once, and no quick way again on this task', { skip: 'red-test-AC-2' }, () => {
  has(statements(correction()), 'no row for a FAIL', (s) =>
    all(s, /\bFAIL/, FULL, /\bno quick way\b|\bnever\b[^.|]{0,30}\bquick way\b|\bquick way\b[^.|]{0,30}\b(never|not) again\b/i, /\btask\b/i) &&
    !LAND.test(s) && !/\bonce more\b|(?<!\b(no|not) )\bone more correction\b|\bsecond FAIL\b/i.test(s));
});

// Catches: a red test on the corrected content that lands because the check passed.
test('a failure outside Known-red: the full way, with the failing test in the prompt', { skip: 'red-test-TC-3' }, () => {
  has(statements(correction()), 'no row for a red test', (s) =>
    all(s, /\b(fail\w*|red test)\b[^|.]{0,30}\bKnown-red\b/i, FULL) && !LAND.test(s));
  has(statements(correction()), 'no statement puts the failing test in the prompt', (s) =>
    /\b(failing|red) test\b[^|.]{0,40}\bprompt\b|\bprompt\b[^|.]{0,40}\b(failing|red) test\b/i.test(s) &&
    !/\b(without|no|not)\b[^|.;]{0,15}\b(failing|red) test\b/i.test(s));
});

// Catches: a correction that is no round, or a full way after it that passes the cap.
test('a correction counts as a round, and the cap is counted before any full way', { skip: 'red-test-TC-3' }, () => {
  has(sentences(correction()), 'no statement counts a correction as a round', (s) =>
    /\b(is|counts? as|spends?) (a|one) (code )?round\b|\b(is|counts? as) an iteration\b/i.test(s) && !/\bnot\b|\bno round\b|\bleaves? out\b/i.test(s));
  has(sentences(quick()), 'no statement counts the cap before the full way', (s) =>
    all(s, FULL, /\bcap\b|\broundCap\b|\bcounted\b|\bcode round\b/, /\bfirst\b|\bbefore\b/i) &&
    !/\b(not counted|does not count|free)\b/i.test(s));
});

// Catches: no time on the round, or the session's tokens counted twice.
test('the correction\'s iteration has --minutes and no --tokens', { skip: 'red-test-TC-3' }, () => {
  has(sentences(correction()), 'no statement gives the minutes', (s) => /--minutes/.test(s) && !/\bno --minutes\b|\bwithout --minutes\b/.test(s));
  has(sentences(correction()), 'no statement leaves out the tokens', (s) =>
    /\b(no|without|never|leaves? out)\b[^.;]{0,10}--tokens|--tokens\b[^.;]{0,20}\b(left out|omitted|not (given|passed))/i.test(s));
});

// Catches: a cut-off correction that starts again, or goes to the check with no full run on record.
test('a cut-off run is found by its commit subject and resumes at one of two places', { skip: 'red-test-TC-3' }, () => {
  const text = `${section(RUN, /^### 0\. Locate/)}\n\n${correction()}`;
  has(sentences(text), 'no statement gives the commit subject', (s) => all(s, /\bcommit\b/i, /\bsubject\b/i, /Text correction:/));
  has(clauses(sentences(text)), 'with no comment, the full run is not made again', (s) =>
    all(s, /\bno (# )?Text correction\b|\bno such comment\b|\bwithout (the |that )?comment\b|\bno comment\b/i, /\bfull run\b/i, /\bagain\b/i) && !/\btext check\b/i.test(s));
  has(clauses(sentences(text)), 'with the comment and no verdict, it does not go on at the text check', (s) =>
    all(s, /\bno verdict\b|\bwithout (a |the )?verdict\b/i, /\btext check\b/i) && !/\bfull run\b/i.test(s));
});

// --- PROCESS.md ----------------------------------------------------------------------------------------------------

// Catches: a contract under which the orchestrator writes nothing, or any document at any time.
test('PROCESS "The cast": the orchestrator may correct a document, only this way', { skip: 'red-test-AC-1' }, () => {
  has(statements(section(PROCESS, /^## The cast/)), 'no statement allows the correction', (s) =>
    all(s, /\borchestrator\b/i, /\bcorrect\w*/i, /\bdocuments?\b/i, /\btext correction\b|\bquick way\b|\bfails? only on the docs\b|\bdocs-only\b|(?<!\bnot )\bonly this way\b/i) &&
    // The "only" of "fails only on" and of "docs-only" says what failed, not that the orchestrator writes no other way.
    /\bonly\b/i.test(s.replace(/\bfail\w* only on [^,.;:]*|\bdocs-only\b/gi, '')));
});

// Catches: a loop that says a FAIL always goes to a builder, or a correction nobody checks.
test('PROCESS "The loop", item 5: a docs-only FAIL is corrected and checked', { skip: 'red-test-AC-2' }, () => {
  const item = /^5\. .*(\n(?![ \t]*\n|\d+\. ).*)*/m.exec(section(PROCESS, /^## The loop/))?.[0] ?? '';
  has(split(norm(item)), 'no sentence of item 5 says it', (s) =>
    all(s, /\bFAIL\b|\bfails?\b/i, /\bdoc(ument)?s?\b/i, /\bcorrect\w*/i, /\bcheck\w*\b[^.]{0,30}\breviewer\b|\breviewer\b[^.]{0,30}\bcheck\w*/i));
});

// Catches: a round with a record the contract does not name.
test('PROCESS "Records": a row for the text correction', { skip: 'red-test-AC-4' }, () => {
  has(units(section(PROCESS, /^## Records/)), 'no row for the text correction', (u) =>
    u.startsWith('|') && /\bcorrection\b/i.test(u.split('|')[1]) && all(u, /\biteration\b/i, /# Text correction — <ref> · round <N>/, /\/agent\b/));
});

// --- what stays ----------------------------------------------------------------------------------------------------

// Guard: holds today. Catches: the count changed to leave a correction out.
test('guard: the command that counts the rounds is unchanged', () => {
  assert.ok(section(RUN, /^#### Counting rounds/).includes(`leeway issue get <ref> --json | node -e 'const j=JSON.parse(require("fs").readFileSync(0));const e=j.thread.find(t=>t.kind==="step"&&t.data.to==="implementing");const r0=j.iterations.filter(i=>!e||i.createdAt<e.at).length;console.log("iterations",j.iterations.length,"round 0 attempts",r0,"code rounds",j.iterations.length-r0)'`));
});

// Guard: holds today. Catches: the ban on inline code dropped to make room for the correction.
test('guard: the orchestrator never writes feature code inline', () => {
  has(units(section(PROCESS, /^## The cast/)), 'the Orchestrator row lost it', (u) =>
    /^\| Orchestrator \|.*\|[^|]*writes feature code inline[^|]*\|$/.test(u));
});

// Guard: holds today. Catches: the FAIL bullet changed so that a failed review can be merged.
test('guard: "Then" still says that nothing is merged on a FAIL', () => {
  has(sentences(then()), 'the sentence is gone', (s) => /^Nothing is merged on a FAIL\.$/.test(s));
});
