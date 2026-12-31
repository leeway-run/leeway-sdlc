import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { judge as gitGuard } from '../hooks/git-guard.mjs';
import { judge as leewayGuard } from '../hooks/leeway-guard.mjs';

// LWY-491.2: in round 0 the reviewer starts from the builder's list of wrong versions, reruns a few rows and looks for
// what the list misses. Each test names the wrong text it catches. Tests marked "guard" already hold.
// A test asks that a rule is stated, and judges one statement: a sentence, a part of one up to a semicolon, or a table
// row, with the lead-in of its list item. In that statement the known forms of an exception, a narrowing or a widening
// are refused, and for some rules only known words may follow the rule. A sentence elsewhere that takes a rule back
// passes here and is left to the reviewer of the code round. The printed commands are run; their placeholders are <copy>
// and <patch>.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (path) => readFileSync(join(plugin, path), 'utf8').replace(/\r\n/g, '\n');
const REVIEWER = load('agents/sdlc-reviewer.md');
const RUN = load('skills/run/SKILL.md');
const VERDICT = load('skills/run/templates/VERDICT.md');
const PROCESS = load('PROCESS.md');

function between(text, from, to) {
  const start = text.indexOf(from);
  assert.ok(start >= 0, `not found: ${from}`);
  const end = text.indexOf(to, start + from.length);
  assert.ok(end >= 0, `not found: ${to}`);
  return text.slice(start, end);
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
const statements = (text) => [...units(text).flatMap((u) => u.split(/(?<=[.!?;])\s+/)), ...units(text).filter((u) => u.startsWith('|'))];
const has = (list, what, passes) => assert.ok(list.some(passes), what);
// Every pattern in `yes` and none in `no`.
const fits = (s, yes, no = []) => yes.every((p) => p.test(s)) && !no.some((p) => p.test(s));
const any = (...sources) => new RegExp(sources.join('|'), 'i');

// A way out of a rule that has none.
const OR_SAY = /\bor (else )?((the (row|brief|verdict)|it|you) )?(says?|writes?|records?|notes?|reports?|explains?|flags?)\b/i;
const IF_ABLE = /\b(where|when|if|as far as) (you can|it can|possible|practical)\b|\b(ideally|preferably|usually|normally)\b|\bif (you|there is) (have )?time\b|\btime (allows|permits|permitting)\b|\b(where|when) you have (the )?time\b/i;
// Left to taste, or to the size or the outcome of the review.
const LIBERTY = /\b(mostly|generally|sometimes|largely|for the most part|as a rule|within reason|where it matters)\b|\bif you like\b|\bas you (like|see fit|wish)\b|\bfor (a |the )?(small|short|long|large|big) (list|task|brief)s?\b|\b(if|when) the (list|task|brief) (is|looks|seems)\b|\b(after|on|for) a FAIL\b|\b(where|when|if) (you (doubt|have doubts)|the (review|round) fails)\b/i;
// A rule's last words: what follows them could only take some of it back.
const END = '(?=( (too|as well|yourself|itself|in itself|by itself))?([.;:]|$))';
// An exception. The ones the rules themselves have are let through: skip markers, and a row that does not hold.
const MARKERS = '(for )?(the |their |its )?(removed )?skip markers?';
const EXCEPTION = any(
  `\\bunless\\b(?! (one|a row|any( row| one)?)( of them| you picked)? (does not|doesn't|fails to) hold| (it is )?only (the |its )?skip markers?)`,
  `\\bexcept\\b(?! ${MARKERS})`,
  `\\b(but|apart|aside|save) (for|from) (?!${MARKERS.slice(7)}|(the |that )?(list|rows?)\\b)`,
  "\\bneed(n't| not)\\b(?! (have|carry))",
  '\\b(but|though) (you|it) (may|can)\\b',
  '\\bsave (a|an|the|when|where)\\b|(?<!\\bskip markers? )\\baside\\b|\\bbesides\\b(?! (the|that) list)',
  '\\bthough (when|a|an|the)\\b',
);
// The verb made optional, or denied.
const optional = (verbs) => new RegExp(`\\b(may|can|could|might)( also| then)? (${verbs})\\b|\\boptional(ly)?\\b|\\bconsider\\b`, 'i');
const denied = (verbs) => new RegExp(`\\b(never|not|need not|cannot|no need to)( \\w+)? (${verbs})\\b`, 'i');
// Fewer rows than a rule covers.
const PICKED = /\b(picked|chosen|doubted) rows?\b|\brows? (it|you) (picks?|picked|chooses?|chose|doubts?|reruns?|reran)\b/i;
const NEW_ONLY = /\b(new|carried|changed) rows?\b|\brows? (that (is|are)|marked) (new|carried)\b|\b(it|the row) is (new|carried)\b/i;

// --- the reviewer ----------------------------------------------------------------------------------------------------

const round0 = () => between(REVIEWER, '**Round 0 is a different review.**', '\n## The text check');
const says = (what, yes, no = []) => has(statements(round0()), what, (s) => fits(s, yes, [...no, OR_SAY, IF_ABLE, LIBERTY, EXCEPTION]));

const LINE_YES = /Checked for gaps: yes\b/i;
const RERUN = 're-?runs?|re-?running|applys?|applies|picks?|chooses?';
const LIST_USE = `${RERUN}|starts?|uses?|reads?`;

// Catches: the list used with no line in the prompt or with `no`, or in a code round, or the rule written outside round 0.
test('reviewer: it reruns rows with Checked for gaps: yes, in round 0', { skip: 'red-test-TC-1' }, () => {
  says('no statement of the round-0 text ties the list to the line', [LINE_YES, /\bre-?run\w*|\brows?\b|\blist\b/i],
    [/\byes\b( in (your|the) prompt)?,? or (a |the |when |where |if |with )?(no\b|without|brief|list|section|rows?\b)/i,/\bwhether\b|\bwith or without\b|\beven (with|without)\b/i,
      /\b(code|every|any|each) rounds?\b|\b(repeat|second|later) (review|round)s?\b/i, optional(LIST_USE), denied(LIST_USE)]);
});

const TWO_OR_THREE = /\b(two or three|2 or 3|two to three|2 to 3|2-3)\b/i;
const ONCE_ONE = '(?![^.;]{0,20}\\b(once|when|after|if) (one|a|any)\\b)';
const ALL_ONCE = /\b(once|when|after|if) (one|a row|any row|any one|any)\b[^.;]{0,20}\b(does not|doesn't|fails to) hold\b/i;
// Catches: every row rerun from the start, "at least two", one row, more or fewer where the reviewer likes.
test('reviewer: it reruns two or three rows', { skip: 'red-test-AC-3' }, () => {
  says('no statement bounds the rows to two or three',
    [new RegExp(`${TWO_OR_THREE.source}[^.;]{0,30}\\brows?\\b|\\brows?\\b[^.;]{0,20}${TWO_OR_THREE.source}`, 'i')],
    [/\b(at least|no fewer than|minimum|half|skip|as many)\b|\bor more\b|\bup to\b/i,
      any(`\\b(or|and|then) (all|every|the whole|the rest|the others|more|fewer|one\\b|none|just)\\b${ONCE_ONE}`),
      /\b(more|fewer) (where|when|if)\b|\b(per|for each|of each|from each) (criterion|test|condition|file)\b/i,
      /\bonly (when|if|where|on)\b|\bon a FAIL\b|\b(when|where|if) (you are )?in doubt\b/i,
      /\b(among|from|of) the (new|changed|failed|first|last)\b|\b(never|not|except)\b[^.;]{0,20}\bcarried\b/i, optional(RERUN), denied(RERUN)]);
});

// Catches: the rows the brief names, the first ones in the table, or only those of one kind.
test('reviewer: the rows are of its own choice', { skip: 'red-test-AC-3' }, () => {
  says('no statement leaves the choice to the reviewer',
    [/\brows? of (its|your) own choice\b|\b(rows?|ones)\b[^.;]{0,30}\b(it|you) (picks?|chooses?|doubts? most)\b|\b(it|you) (picks?|chooses?)\b(?! (among|from))[^.;]{0,30}\brows?\b|\bpick (them|the rows) yourself\b|\bbuilder does not say which\b/i],
    [/\b(brief|builder) (names|marks|picks|suggests|points)\b|\bfirst (two|three|ones|rows)\b/i, /\b(among|from|of) the (new|changed|failed|first|last)\b/i,
      /\b(never|not|except|only)\b[^.;]{0,20}\bcarried\b|\bonly (when|if|where|on|from|among)\b/i, denied('picks?|chooses?')]);
});

// Catches: a row picked that has no patch to rerun, so that fewer wrong versions are checked.
test('reviewer: it picks among the rows that have a wrong version', { skip: 'red-test-TC-2' }, () => {
  says('no statement says which rows can be picked',
    [/\b(picks?|chooses?|picked|chosen)\b[^.;]{0,40}\b(among|from|out of|of) (the |those )?rows? (that (have|name)|with) (a wrong version|a patch)\b|\b(picks?|chooses?) only rows? (that (have|name)|with) (a wrong version|a patch)\b|\bonly (a )?rows? (that (has|have)|with) (a wrong version|a patch) (can|may) be (picked|chosen)\b/i],
    [denied('picks?|chooses?')]);
});

// Catches: the wrong version written again by hand, applied to the worktree, or only read.
test("reviewer: a row is rerun by its patch, in the copy", { skip: 'red-test-TC-2' }, () => {
  says('no statement applies the patch in the copy',
    [/\b(by|with|appl\w+) (the|that|its|each) (row's )?patch\b[^.;]{0,30}\bin the copy\b|\bin the copy\b[^.;]{0,30}\bappl\w+ (the|that|its|each) (row's )?patch\b/i],
    [/\bworktree\b|\bby hand\b|\botherwise\b|\bwhere it (still )?applies\b/i, /\bor (just )?(by )?(read(s|ing)?|edit(s|ing)?|(re)?writ(es?|ing)|trust(s|ing)?|tak(es?|ing)|accept(s|ing)?)\b|\bfrom its description\b/i,
      optional(RERUN), denied(RERUN)]);
});

// Catches: a patch left on, so that the next row fails for this one's reason.
test('reviewer: it takes the patch back after', { skip: 'red-test-TC-2' }, () => {
  const back = 'takes?|put|restores?|reverts?|apply';
  says('no statement takes the patch back',
    [/\b(tak(es?|ing) (it|the patch|that patch|each( patch)?|them) (back|off)|(patch|it) is taken back|apply -R|revert(s)? (it|the patch))\b/i,
      /\bafterwards\b|\bafter\b(?=[.;:,]|$| (each|every|it|that|running|the (row|run|test)|its (row|run|test)|you (have )?(run|ran) (it|each|the (row|tests?)))\b)|\bbefore (the next|you go on|another)\b|\bbetween\b|\bthen\b/i],
    [/\b(back|off)\b[^.;]{0,30}\b(if|when|where|only|at the end)\b|\bor leave\b/i,
      /\b(after|once|when) (the last|all|you have (run|rerun) (them|all|every))\b|\bafter (the|your) review\b|\bafter (a|each) row that (holds|fails)\b/i,
      optional(back), denied(back)]);
});

// Catches: carried rows left out of the pick, or picked last, as already checked in the attempt before.
test('reviewer: a carried row has its patch too, and may be picked', { skip: 'red-test-TC-2' }, () => {
  says('no statement lets a carried row be picked',
    [/\bcarried\b/i, /\b(may|can) be (picked|chosen|rerun)\b|\b(pick|rerun) (it|one|them|a carried (row|one))\b|\bas (any|every) other\b/i],
    [/\b(never|not|skip\w*|leave\w* out)\b|\bno patch\b/i, /\b(only|last|third|first|but)\b|\b(when|if|where|once) (you|it|there|the|no)\b|\bafter the new\b/i]);
});

const ROW = /\brows?\b/i;
const REASON = /\bsays why\b|\bwith a reason\b|\bgives (a|the|its) reason\b|\bwhy no wrong version\b|\brows? with (a )?reason\b/i;
const NO_FINDING = /\b(no|never a|never|not a|not) finding\b|\bis (no|never a|not a) finding\b/i;
const NO_FINDING_ENDS = any(`\\b(no|never a|never|not a|not) finding\\b(?=,| for (having )?no patch\\b|${END.slice(3)}`);
// Catches: a row with a good reason reported for having no patch.
test('reviewer: a row with a reason has no patch, and that is no finding', { skip: 'red-test-TC-2' }, () => {
  says('no statement clears the row', [ROW, REASON, /\bpatch\b/i, NO_FINDING_ENDS],
    [PICKED, NEW_ONLY, /\bonly\b|\bat first\b/i, /\b(but|and) (still )?(raise|report|note|flag)\b/i]);
});

// Catches: the reason taken as it stands, or judged only for some rows.
test('reviewer: it judges the reason of a row without a wrong version', { skip: 'red-test-AC-3' }, () => {
  // What may follow "the reason".
  const then = `(?=,? (as|like) |, when (a|one) (wrong version )?could| and raise a finding\\b| of (a|each|every|such a) row( without a wrong version| with a reason)?${END}|${END.slice(3)}`;
  says('no statement judges the reason', [any(`\\bjudg\\w+ (the|that|its|each|every) reason${then}`, `\\breason is judged${then}`)],
    [/\bonly (when|if|once|after|for|where|on)\b|\bor accept\b/i, PICKED, NEW_ONLY,
      /\breasons?,? (when|where|if)\b(?! (a|one|it|another) (wrong version )?could)|\breasons? (of|in|for) (a|the|each|every|one|some) (row )?(you|it)\b/i,
      /\bamong\b|\bon a FAIL\b|\bin doubt\b|\b(looks?|seems?) (doubtful|weak|thin|odd)\b|\b(after|once|when) (a|one|any) row\b|\bof (one|some|a few)\b/i,
      optional('judges?'), denied('judges?')]);
});

// Catches: a row with a reason counted as one that does not hold, so that every row is rerun.
test('reviewer: a row with a reason never makes it rerun every row', { skip: 'red-test-AC-3' }, () => {
  says('no statement keeps such a row from it',
    [/\b(never|not)\b[^.;]{0,30}\bre-?run\w*[^.;]{0,20}\b(every row|all (of )?(the )?rows|all of them|the whole list)\b/i,
      new RegExp(`${REASON.source}|\\bsuch a (row|reason)\\b|(^|: )it is never what makes\\b`, 'i')],
    [/\b(if|when|where|while|as long as) (the|its|that) reason\b|\b(at first|at once|straight away|by itself|yet)\b|\bon a PASS\b/i]);
});

// A finding under a condition of its own, other than the one that names the row.
const ONLY_THEN = /\bfinding,? (if|when|where|only|on)\b(?! (a|the|one|any) row)|\b(hold|holding),? (if|when|where)\b|\bonly\b/i;
// Catches: a row with no patch skipped, or reported only for some rows.
test('reviewer: a row that names a wrong version and has no patch is a finding', { skip: 'red-test-TC-2' }, () => {
  says('no statement raises it',
    [/\b(names|with|has) a wrong version\b/i, /\b(no|without (a|its)) patch\b|\bpatch is missing\b/i, /\bfinding\b/i],
    [NO_FINDING, PICKED, NEW_ONLY, ONLY_THEN, /\b(if|when) (it|you|the row) (is |was )?(picks?|picked)\b/i, optional('raises?|be')]);
});

const OTHER_REASON = /\b(another|some other|a different|the wrong) reason\b|\bsomething (else|other than)\b|\bnot on (its|the|that) condition\b/i;
// Catches: a wrong version that no test fails on, accepted.
test('reviewer: a row on which no test fails is a finding', { skip: 'red-test-AC-3' }, () => {
  says('no statement raises it', [/\bno test fails\b|\bnothing fails\b|\bnone fails\b/i, any(`(\\bfinding\\b|\\bdoes not hold\\b)(?=[,)]| and (then|you|it)\\b|${END.slice(3)}`)],
    [NO_FINDING, NEW_ONLY, ONLY_THEN, /\bsecond\b|\btwo rows\b/i]);
});

// Catches: a crash, or any red output, counted as holding.
test('reviewer: a row that fails for another reason does not hold', { skip: 'red-test-AC-3' }, () => {
  says('no statement refuses the other failure', [OTHER_REASON,
    /\bdoes not hold\b|\bdoesn't hold\b|\bis a finding\b|\bnever (counts as holding|holds)\b|\bnot (hold|holding)\b/i],
    [NO_FINDING, /\bstill (holds|counts)\b|\bholds too\b/i, NEW_ONLY, ONLY_THEN, /\bin doubt\b/i, optional('be|count')]);
});

// What may follow "every row" and still leave it every row.
const STILL_ALL = `(?= (once|when|after|if) (one|a row|any)\\b| you (have|had) not\\b| (of|in) the (list|table|brief)${END}| (with|that (has|have)) (a wrong version|a patch)${END}| before (going|you go) on${END}|, (one by one|not only|not just)\\b| then${END}|${END.slice(3)}`;
// Catches: the one bad row reported and the rest of the list, or part of it, trusted.
test('reviewer: once a row does not hold it reruns every row', { skip: 'red-test-AC-3' }, () => {
  says('no statement reruns them all',
    [new RegExp(`${ALL_ONCE.source}|\\brow that does not hold\\b`, 'i'),
      any(`\\bre-?runs? (every row|each row|all( of)?( the| its)? rows|all of them|the whole list)${STILL_ALL}`,
        '\\bor all of them once\\b', `\\b(every row is|is every row) re-?run${END}`)],
    [/\b(every|each|all( of)?( the| its)?) rows? (it|you(?! (have|had) not)|of (the same|that|its)|like|near|around|above|below|in the same|for (that|the same)|marked|that (is|are) (new|carried)|not carried)\b/i,
      /\bafter (a second|two)\b|\btwo (rows )?(do not|don't|fail)\b|\bother rows (it|you) (doubts?|picks?)\b|\bon a FAIL\b/i,
      /\b(rows?|them|list),? (where|when|if)\b(?! (one|a|any)\b)/i, optional(RERUN),
      // "every row you have not rerun" denies nothing.
      /(?<!\b(have|had) )\b(never|not|need not|cannot|no need to)( \w+)? re-?runs?\b/i]);
});

const WHOLE = '(every row|all (of )?(the |its )?rows|all of them|the whole list)';
const ONE_FAILS = "(one|a row|any( row| one)?)( of them| you picked)? (does not|doesn't|fails to) hold";// Catches: the whole list rerun to be sure, though the picked rows hold.
test('reviewer: it never reruns the whole list while the picked rows hold', { skip: 'red-test-AC-3' }, () => {
  says('no statement keeps it to the few',
    [any(`\\b(never|not)\\b[^.;]{0,30}${WHOLE}[^.;]{0,20}\\b(while|as long as|when|if)\\b[^.;]{0,30}\\bholds?( up)?(?=, however\\b|${END.slice(3)}`,
      `\\b(never|not)\\b[^.;]{0,30}${WHOLE}[^.;]{0,20}\\bunless ${ONE_FAILS}${END}`,
      `${WHOLE}[^.;]{0,15}\\bonly (once|when|after|if) (one|a row|any)\\b`,
      `\\bonly (once|when|after|if) (one|a row|any)\\b[^.;]{0,40}${WHOLE}`,
      `${TWO_OR_THREE.source}[^.;]{0,20}\\bor all of them once one does not hold\\b`)],
    [/\bmay (also )?re-?run (every|all|the whole)\b|\beven (when|if|while)\b/i,
      /\bholds?\b,? (and|but)\b|\b(if|when|where) the list\b|\blong list\b|\bat first\b/i]);
});

const COMPARE = /\b(compares?|checks? that)\b|\bis never passed over\b/i;
// Catches: no comparison, one made with the worktree, or one of some tests only.
test("reviewer: it compares the copy's tests with the commit's", { skip: 'red-test-TC-2' }, () => {
  // What may follow "the commit".
  const after = `(?='s( tests)?( to [^.;]*)?${END}| tests${END}|,? (but|except) for |, skip markers? aside${END}| you review${END}| is never passed over${END}| (with|and) (those |the tests )?(in|of) the copy${END}|${END.slice(3)}`;
  says('no statement compares them', [COMPARE, /\btests?\b/i, /\bcopy\b/i, new RegExp(`\\bcommit${after}|\\bcommit's (tests )?(with|and|to) `, 'i')],
    [/\bin the worktree\b|\b(with|against|to) (those (of|in) |the tests (of|in) )?the worktree\b/i,
      /\b(if|when|once|after|only where)\b[^.;]{0,30}\bhold\b|\bin doubt\b|\bon a FAIL\b|\bcommit('s)?,? (where|when|if)\b/i,
      /\b(new|changed|picked|failing|failed|some|few|one|two|three|sample)( of the)? tests?\b|\bcompares? (a|one) test\b|\bsample\b/i,
      /\btests? (you|it|named|which|that (you|it|a row|the row))\b|\btests? (of|in) (the|each|those|a) rows?\b|\b(names|number|count) of\b/i,
      PICKED, optional('compares?|checks?'), denied('compares?|checks?')]);
});

// Catches: a difference noted and passed, or more than the skip markers allowed to differ.
test('reviewer: a test that differs beyond its skip marker is not passed over', { skip: 'red-test-TC-2' }, () => {
  // What may follow the rule.
  const last = `(?=, they are (equal|the same)${END}| unless only (the|its) skip markers? differs?${END}| between (them|the two)${END}|, nothing (else|more)${END}|,? and any other difference is a finding${END}|${END.slice(3)}`;
  says('no statement holds them equal',
    [/\bcopy\b/i, any(`\\bonly (the |their )?skip markers? (may|can) differ${last}`, `\\b(but|except) for (the |their )?skip markers?${last}`,
      `\\bapart from (the |their )?skip markers?${last}`, `\\bdiffers?\\b[^.;]{0,80}\\bis (a finding|never passed over)${last}`)],
    [/\bskip markers?,? (and|or) (comments?|names?|fixtures?|helpers?|setup|formatting|whitespace|imports?|paths?|what)\b|\b(may|can) be passed over\b/i,
      /\bassertions?\b|\b(materially|in substance|in meaning|significantly)\b|\bdiffers?\b[^.;]{0,20}\bin (a|the) rows?\b/i,
      /\b(finding|differ|markers?),? (if|when|where|only)\b/i, PICKED, optional('compares?|checks?'), denied('compares?|checks?')]);
});

// Catches: the review ends at the rows, or looks further only after some of them.
test('reviewer: it looks for what the list misses', { skip: 'red-test-AC-3' }, () => {
  says('no statement looks beyond the list',
    [/\b(looks?|looked|search\w*)\b[^.;]{0,20}\b(what (the|that) list (misses|lacks|leaves out)|(what|anything) (is )?(not (in|on)|missing from) (the|that) list|beyond (the list|it))\b|\bspends? (its|your) time on what is missing from (the|that) list\b/i],
    [/\b(if|when|where|once)\b[^.;]{0,30}\b(holds?|fails?|failed|time|doubt)\b|\bon a FAIL\b|\bonly (when|if|where|on|after|for)\b/i,
      /\b(briefly|quickly)\b|\bif any(thing)?\b|\b(for|in) (the|those) (rows|criteria)\b/i, PICKED, optional('looks?|search(es)?'), denied('looks?|search(es)?')]);
});

// Catches: the reviewer's own wrong version tried in the worktree, even if put back.
test('reviewer: a wrong version of its own is tried in the copy only', { skip: 'red-test-TC-2' }, () => {
  says('no statement keeps it to the copy',
    [/\b(try|tries|make|makes|write|writes)\b[^.;]{0,20}\b(a wrong version|one)\b|\bwrong versions? of (its|your) own\b/i,
      /\bin the copy only\b|\bonly in the copy\b/i],
    [/\b(or|and|then) (then )?(in )?the worktree\b|\bworktree (too|as well)\b|\bput\w* (it |them )?back\b/i,
      /\bonly (where|when|if)\b|\bcopy( only)?,? (where|when|if)\b|\bat first\b|\b(and|then) (then )?(on|in) the worktree\b/i, denied('try|tries|make|makes')]);
});

// Catches: the list read as complete once its rows hold.
test('reviewer: it never takes the list as proof', { skip: 'red-test-AC-3' }, () => {
  says('no statement refuses the list as proof',
    [any(`(\\b(never|not)\\b[^.;]{0,20}\\b(takes?|treats?|reads?|counts?) (the|that) list\\b[^.;]{0,10}\\bas proof|\\blist is (never|not|no) proof|\\bPASS never rests on the list alone)` +
      `(?= that (nothing( else)? is missing|no condition is missing|(the (list|tests)|it) (is|are) complete)${END}| of completeness${END}|${END.slice(3)}`)],
    [/\b(while|when|if|once)\b[^.;]{0,30}\bholds?\b|\bwithout (re-?running|checking)\b|\bon a FAIL\b/i,
      /\bas proof (that|of) (a|the|each) (rows?|wrong versions?|patch)\b|\b(proof|alone),? (where|when|if|once|after|before|on)\b/i,
      /\bbut\b[^.;]{0,40}\b(enough|suffices|will do)\b/i, PICKED]);
});

const COPY_ONLY = /\b(in the copy only|only in the copy)\b/i;
const FOR_THE_LIST = /\b(list|rows?|patch(es)?|everything|all of (this|it)|for this)\b/i;
const OWN_VERSION = /\bwrong versions?\b|\b(try|tries)\b/i;
const NO_CHANGE = /\b(never|not)\b[^.;]{0,20}\b(changes?|edits?|touch\w*|appl\w+)\b[^.;]{0,30}\b(in|of) the worktree\b|\b(never|not) (changes?|edits?|touch\w*) the worktree\b|\b(changes?|edits?) (nothing|no file) (in|of) the worktree\b/i;
// Catches: a patch or a fix applied to the work while the list is checked, or only some of the worktree kept.
test('reviewer: for the list it changes no file of the worktree', { skip: 'red-test-TC-4' }, () => {
  has(statements(round0()), 'no statement keeps the worktree as it is', (s) =>
    (NO_CHANGE.test(s) || fits(s, [COPY_ONLY, FOR_THE_LIST], [OWN_VERSION]))
    && fits(s, [], [/\bor (in )?the worktree\b|\bput\w* (it |them )?back\b/i, /\b(changes?|edits?|touch\w*) (a |the |any |its |no )?(tests?|test files?|code|assertions?)\b|\bby hand\b/i,
      OR_SAY, IF_ABLE, EXCEPTION]));
});

// Catches: the copy taken for part of the work, so that a patch there reads as editing code.
test('reviewer: the copy is not the work', { skip: 'red-test-TC-4' }, () => {
  says('no statement says so', [/\bcopy (is not|isn't|is no part of|is never) (part of )?the work\b/i]);
});

const AS_TODAY = any(`(\\b(reviews?|goes)\\b[^.;]{0,20}\\bas (it does )?today|\\bas today|\\bnothing\\b[^.;]{0,40}\\bchanges|\\b(reviews?|goes) as (before|without it))${END}`);
// Something done beside the review as it is today.
const AND_MORE = /\b(still|also|but)\b|(\band|,) (then )?(raise|report|re-?run(?! (no|nothing)\b)|check|compare|note|flag|add|look|read|start|use)\b|(?<!\b(no|not a|never a) )\bfinding\b|\btoday,? (where|when|if)\b|\bFAIL\b/i;
// Catches: `no` failing the review, raising the missing list, or starting a rerun of its own.
test('reviewer: with no it reviews as today', { skip: 'red-test-TC-1' }, () => {
  says('no statement says what `no` means', [/\bwith (a )?(Checked for gaps: )?no\b(?! (such )?line)|\bChecked for gaps: no\b|\bsays no\b/i, AS_TODAY],
    [AND_MORE]);
});

// Catches: a missing line read as `yes`, or as a finding, or as today only where the brief has no list either.
test('reviewer: with no line it reviews as today', { skip: 'red-test-TC-1' }, () => {
  says('no statement says what a missing line means',
    [/\bno (such )?line\b|\bwithout (the|that|such a) line\b|\bline is (absent|missing)\b/i, AS_TODAY],
    [AND_MORE, /\b(and|or) no (list|section|rows?|copy)\b/i]);
});

// Guard: holds today. Catches: the list put in the place of a check of round 0 instead of beside it.
test("guard: round 0's own checks of the tests stay", () => {
  const list = statements(round0());
  for (const pattern of [/every criterion the task serves has a test/i, /not a tautology/i, /the negative case is present/i,
    /un-skip at least one yourself, run it/i]) {
    has(list, `gone: ${pattern}`, (s) => fits(s, [pattern], [LINE_YES]));
  }
});

// Guard: holds today. Catches: the copy put in the worktree's place for a code round.
test('guard: a code round still breaks the code in the worktree and puts it back', () => {
  const step = between(REVIEWER, '### 4. Make one test go red', '### 5. Personas');
  assert.match(norm(step), /run it, record the red output, then put it back byte for byte/);
  assert.match(step, /\ncd <worktree> && <lane>\n/);
  assert.match(step, /\ngit -C <worktree> status --short\n/);
});

// Lines of sh fences, and code spans, that are git commands.
function printed(text) {
  const fence = /^[ \t]*```(\w*)[ \t]*\n([\s\S]*?)^[ \t]*```/gm;
  const lines = [...text.matchAll(fence)].filter((m) => /^(sh|bash)$/.test(m[1])).flatMap((m) => m[2].split('\n'));
  const spans = text.replace(fence, '').split(/\n[ \t]*\n|\n(?=[ \t]*(?:- |\d+\. |\||#))/)
    .flatMap((block) => [...block.matchAll(/(?<!`)(`+)(?!`)([\s\S]*?)(?<!`)\1(?!`)/g)].map((m) => m[2].replace(/\s+/g, ' ')));
  return [...lines, ...spans].map((c) => c.trim()).filter((c) => /(^|&& |; )git\s/.test(c));
}

// Catches: no printed command, one without -C <copy> that acts on the main checkout, no way back, or a second one that
// applies a patch in the worktree.
test('reviewer: its printed commands apply a patch in the copy and take it back', { skip: 'red-test-TC-2' }, () => {
  const find = (flag) => {
    const re = new RegExp(`^git -C ["']?<copy>["']? apply ${flag}["']?<patch>["']?$`);
    const found = printed(round0()).find((c) => re.test(c));
    assert.ok(found, `the round-0 text prints no "git -C <copy> apply ${flag}<patch>"`);
    return found;
  };
  const apply = find('');
  const takeBack = find('-R ');
  for (const command of printed(REVIEWER).filter((c) => /\bgit\b[^|;&]* apply /.test(c))) {
    assert.match(command, /^git -C ["']?<copy>["']? apply /, `applies a patch outside the copy: ${command}`);
  }
  const dir = mkdtempSync(join(tmpdir(), 'wrong-versions-review-'));
  try {
    const env = { PATH: '/usr/bin:/bin', HOME: dir, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
    const copy = join(dir, 'copy');
    const patch = join(copy, '.git', 'row-1.patch');
    const git = (...args) => execFileSync('git', ['-C', copy, ...args], { env });
    mkdirSync(copy);
    git('init', '-q');
    writeFileSync(join(copy, 'code.js'), 'stand-in\n');
    git('add', '-A');
    writeFileSync(join(copy, 'code.js'), 'wrong\n');
    git('diff', `--output=${patch}`);
    writeFileSync(join(copy, 'code.js'), 'stand-in\n');
    for (const [command, after] of [[apply, 'wrong\n'], [takeBack, 'stand-in\n']]) {
      const filled = command.replace(/(["']?)<copy>\1/, `'${copy}'`).replace(/(["']?)<patch>\1/, `'${patch}'`);
      assert.equal(gitGuard(filled).block, false, `the git guard refuses: ${filled}`);
      assert.equal(leewayGuard(filled).block, false, `the Leeway guard refuses: ${filled}`);
      const r = spawnSync('bash', ['-c', filled], { env, cwd: dir, encoding: 'utf8', timeout: 20_000 });
      assert.equal(r.status, 0, `${filled}\n${r.stderr}`);
      assert.equal(readFileSync(join(copy, 'code.js'), 'utf8'), after);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// --- run: the reviewer's prompt ---------------------------------------------------------------------------------------

const delegate = () => statements(between(RUN, '\n### 3. Delegate to the reviewer\n', '\n### 4. Gate again'));
// Fewer prompts than round 0 has, or a way to leave the line out.
const SOME_PROMPTS = /\bafter a (rejected|failed|second)\b|\bon a (repeat|second|rejected)\b|\bfrom the second\b|\b(second|twice)\b|\bwhen the list (is|has)\b|\blong list\b|\bor (leave|omit|drop)\b|\bif you (have|know) (it|one)\b|\bor nothing\b|\bwhen rows?\b/i;
const delegateSays = (what, yes, no = []) => has(delegate(), what, (s) => fits(s, yes, [...no, SOME_PROMPTS, OR_SAY, IF_ABLE, LIBERTY, EXCEPTION]));
const EVERY_ROUND = /\b(every|each|any|all) (other )?(reviews?|rounds?|prompts?)\b(?![- ]0)|\bcode rounds? (too|also|as well)\b|\b(and|or) (in )?((a|every|each) )?(code|later) rounds?\b|\bfrom round[- ]0\b|\bround[- ]0 (on\b|and (after|later))/i;
const NOT_GIVEN = /\b(never|not|need not|may|can)( \w+)? (carr(y|ies)|gives?|puts?|adds?|sends?|names?|says?)\b/i;

// Catches: the line never passed on, or passed to a code round.
test('run: in round 0 the reviewer prompt carries Checked for gaps: yes', { skip: 'red-test-TC-1' }, () => {
  delegateSays('no statement of "Delegate to the reviewer" gives the line in round 0', [LINE_YES, /\bround[- ]0\b/i], [EVERY_ROUND, NOT_GIVEN]);
});

// Catches: `yes` always, or the builder's own word for it, with no form for a list the gate did not pass.
test('run: the other form is no, <why>, from the gate on the list', { skip: 'red-test-TC-1' }, () => {
  delegateSays('no statement gives the other form', [/\bno, <why>/i, /\bgate\b|\b(is|still) missing\b|\bno list\b/i],
    [/\bas the (brief|builder) (says|writes|reports)\b/i, NOT_GIVEN]);
});

// Catches: the reviewer left to find the copy.
test("run: in round 0 the reviewer prompt gives the copy's path", { skip: 'red-test-TC-2' }, () => {
  delegateSays("no statement gives the copy's path", [/\bcopy's path\b|\bpath (of|to) the copy\b/i, /\bround[- ]0\b|\bChecked for gaps\b|\btoo\b/i],
    [EVERY_ROUND, NOT_GIVEN]);
});

// --- VERDICT.md -------------------------------------------------------------------------------------------------------

// The parts of the Red tests line that speak of round 0: in each sentence, those before "after it".
function verdictRound0() {
  return norm(between(VERDICT, '- **Red tests:**', '- **Verified:**')).split(/(?<=[.!?])\s+/).flatMap((sentence) => {
    const parts = sentence.split(/(?<=;)\s+/);
    const after = parts.findIndex((s) => /^(and )?(after (it|round 0)|in a code round)\b/i.test(s));
    return after < 0 ? parts : parts.slice(0, after);
  });
}
// A report of the failures only, or of some reviews only, would leave a PASS resting on the list.
const SOME_REPORTS = /(?<!\b(or|which) )\b(did not|didn't|failed to) hold\b|\brows? (that|which) failed\b|\bfailed rows\b|\bwhich( of the( rerun)? rows)? failed\b|\bon a FAIL\b|\b(if|when|where) (a|any|one) row\b|\bif any(thing)?\b|\bonly (when|if|where|on|for)\b|\bsample\b|\bsome of\b|\b(result|list),? (where|when|if)\b|\bor (nothing|none)\b|\b(rerun|reran) and failed\b|\bof (each|the|a|any) failures?\b|\b(surprising|interesting|odd)\b|\bthat (turned|found)\b/i;
const verdictSays = (what, yes, no = []) => has(verdictRound0(), what, (s) =>
  fits(s, yes, [...no, SOME_REPORTS, OR_SAY, IF_ABLE, LIBERTY, EXCEPTION,optional('names?|says?|lists?|gives?'), denied('names?|says?|lists?|gives?')]));
const ROWS_RERUN = /\brows?\b[^.;]{0,30}\b(re-?run|reran)\b|\b(re-?run|reran)\b[^.;]{0,20}\brows?\b/i;

// Catches: "the list was checked", with no row named.
test('VERDICT: in round 0 the Red tests line names the rows rerun', { skip: 'red-test-AC-3' }, () => {
  verdictSays('no statement names the rows', [ROWS_RERUN, /\bwhich\b|\bthe rows\b|\beach\b/i], [/\bhow many\b/i]);
});

// Catches: the rows named and nothing about what came of them.
test("VERDICT: with each rerun row's result", { skip: 'red-test-AC-3' }, () => {
  verdictSays('no statement asks for the result', [ROWS_RERUN, /\bresults?\b|\boutcomes?\b|\bheld\b|\bwhether (it|each|they) holds?\b|\bfail(ed|ure)\b/i]);
});

// Catches: a PASS that rests on the list alone.
test('VERDICT: in round 0 the Red tests line names what was looked for beyond the list', { skip: 'red-test-AC-3' }, () => {
  verdictSays('no statement asks what was looked for',
    [/\bwhat\b[^.;]{0,20}\b(looked for|searched for|tried)\b[^.;]{0,20}\b(beyond|outside|not (in|on)|missing from) ((the|that) list|it)\b/i]);
});

// --- PROCESS.md -------------------------------------------------------------------------------------------------------

const loop = () => statements(between(PROCESS, '\nA task at evidence rung R1', '\n1. Delegate to the implementer'));
const loopSays = (what, yes, no = []) => has(loop(), what, (s) => fits(s, yes, [...no, OR_SAY, IF_ABLE, LIBERTY, EXCEPTION, /\bon a FAIL\b|\b(in doubt|doubtful)\b|\bonly (when|if|where|on)\b|\bsometimes\b/i]));

// Catches: the contract silent, or the reviewer checking every row, or some kind of row only.
test('PROCESS "The loop": in round 0 the reviewer checks a few', { skip: 'red-test-AC-3' }, () => {
  loopSays('no sentence of round 0 says it',
    [/\breviewer\b/i, /\b(checks?|re-?runs?|tries)\b[^.;]{0,15}\b(a few|some of|two or three)\b/i],
    [any(`\\bor (all|every|each|the whole|none)\\b${ONCE_ONE}`), /\bat least\b|\b(few|three|them),? (where|when|if|on|of the (failed|new|carried))\b/i,
      optional('checks?|re-?runs?'), denied('checks?|re-?runs?')]);
});

// Catches: the reviewer checking a few and stopping there.
test('PROCESS "The loop": the reviewer looks for the rest', { skip: 'red-test-AC-3' }, () => {
  loopSays('no sentence of round 0 says it',
    [/\breviewer\b|(^|: )it\b/i, /\blooks? for (the rest|what is missing|what (the|that) list misses|what is not (in|on) (the|that) list)\b/i],
    [/\b(rest|missing|misses|list),? (where|when|if|on|once|after)\b|\bthe rest (of|in) the (rows|list)\b/i, optional('looks?'), denied('looks?')]);
});
