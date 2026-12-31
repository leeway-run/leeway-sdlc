import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-493.2: the reviewer runs the tests a change can affect, and all of them when the full run was not checked.
// Each test names the wrong text it catches. Tests marked "guard" already hold before the change.
// A test asks that a rule is stated. What cancels a statement (a narrowed "all", an exception, a lost "never", swapped
// states) is looked for in that statement only: a text that takes a rule back in another sentence passes here and is
// left to the reviewer of the code round, who reads it.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (path) => readFileSync(join(plugin, path), 'utf8').replace(/\r\n/g, '\n');
const REVIEWER = load('agents/sdlc-reviewer.md');
const RUN = load('skills/run/SKILL.md');
const VERDICT = load('skills/run/templates/VERDICT.md');
const PROCESS = load('PROCESS.md');

// The text from the first heading line that starts with `head` to the next heading of its level or higher.
function section(text, head) {
  const level = /^#+/.exec(head)[0].length;
  const lines = text.split('\n');
  const start = lines.findIndex((line) => line.startsWith(head));
  assert.ok(start >= 0, `no heading "${head}"`);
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
// Each sentence with the ones that follow it in the same paragraph, `size` in all.
const windows = (text, size) => units(text).flatMap((u) => split(u).map((_, i, all) => all.slice(i, i + size)));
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
const has = (list, what, passes) => assert.ok(list.some(passes), what);
const all = (s, ...patterns) => patterns.every((p) => p.test(s));

const step1 = () => section(REVIEWER, '### 1. ');
const step4 = () => section(REVIEWER, '### 4. ');
const delegation = () => section(RUN, '### 3. Delegate to the reviewer');
const template = () => VERDICT.slice(0, VERDICT.indexOf('\n## Worked example'));
const example = () => VERDICT.slice(VERDICT.indexOf('\n## Worked example'));
function roundZero() {
  const start = REVIEWER.indexOf('**Round 0 is a different review.**');
  const end = REVIEWER.indexOf('**After a round 0', start);
  assert.ok(start >= 0 && end > start, 'the round-0 part of the reviewer is not found');
  return REVIEWER.slice(start, end);
}

const CHECKED = /(?<!\b(?:not|never|not been) )\bchecked\b/i;
const NOT_CHECKED = /\b(not|never)( been)? checked\b|\bunchecked\b|\bisn't checked\b/i;
const AFFECTED = /\baffect\w*|\bcan (break|change|touch|reach)\b|\b(diff|change) (touches|reaches|breaks)\b/i;
const RUN_ALL = /\b(all of (them|it)|them all|everything)\b|\b(runs?|ran|running) (them )?all\b|\ball (of )?(the |its |your )?(?!affected |relevant |new |changed )(\w+ )?(tests?|lanes?)\b|\bevery (test|lane)\b|\bthe (whole|full) (set|suite)\b|\ball run\b/i;
const NOT_ALL = /\b(not|never)( run)? (all|everything)\b/i;
const CANNOT_TELL = /\b(cannot|can't|can not) (tell|say|work out|decide|know|judge|be sure)\b|\bhard to (tell|say)\b|\bdo(es)? not know\b|\bin doubt\b|\bunsure\b|\bnot (sure|clear|certain)\b|\bunclear\b/i;
const ADDED = /\btests?( files?)? (that )?(it|(the |this )?(diff|change)) (adds|changes|touches)( (or|and) (changes|adds))?\b|\b(new|added)( or| and) (changed|modified) tests?\b|\btests?( files?)? (that (are|is) )?(added|new) (or|and) (changed|modified)\b|\btests?( files?)? (added|changed)\b[^.;]{0,30}\b(by|in) the (diff|change)\b/i;
const NO_LINE = /\bno (such |Full run:? )?line\b|\bwithout (the |a |that |such a |any )?(prompt's )?(Full run:? )?line\b|\bline is (missing|absent|not there)\b|\bmissing line\b|\b(carries|has|gives) no\b[^.]{0,25}\bline\b|\b(lacks|omits)\b[^.]{0,20}\bline\b|\bdoes not (have|carry|give)\b[^.]{0,20}\bline\b|\bthere is none\b|\bor (is )?(missing|absent)\b/i;
const NO_DOC = /\b(no|without( a| any)?) testing doc(ument)?\b|\btesting doc(ument)?\b[^.]{0,20}\b(absent|missing|a stub)\b/i;
// "cannot tell which tests the change can affect" says nothing about running the affected ones.
const plain = (s) => s.replace(/\b(cannot|can't) tell\b[^,.;:]*/gi, 'cannot tell').replace(new RegExp(ADDED, 'gi'), 'those');
// Affected tests alone, not set against running all of them.
const onlyAffected = (s) => AFFECTED.test(s) && !/\bnot (only|just|the affected)\b|\binstead of\b|\brather than\b|\bnever only\b/i.test(s);
// "all" cut down to what was already picked: "all the affected tests", "every test you picked".
const PICKED = '(affected|relevant|picked|chosen|selected|touched)';
const NARROW = new RegExp([
  '\\b(all|every|everything)( of)?( the| those| its)?( (test|lane|them))?( files| tests| lanes)?( in the lanes?)?( that| which)?( are| is)?' +
    ` (${PICKED}\\b|(the )?(brief|builder|implementer)\\b|(the |this )?(diff|change) (can |could |may |might )?(affect|break|chang|touch|reach)|(you|it) (have |has )?(pick|chos|choos|select))`,
  `\\b(all|every)\\b[^.,;]{0,30}\\b(in|of|for|from) the ${PICKED}\\b`,
].join('|'), 'i');
// An exception to a rule. An "unless" or "except" that states the rule itself is not one.
const EXCEPT = /\b(unless|except)\b(?![^.;]{0,40}((?<!\bnot )\bchecked\b|\bcan(not|'t)( be)? run\b|\bnot run here\b|\b(tell|settles?)\b|\brun (all|every)\b|\b(all|every|whole)\b[^.;]{0,30}\bran\b))/i;
const everyTest = (s) => RUN_ALL.test(plain(s)) && !NOT_ALL.test(s) && !NARROW.test(plain(s)) && !EXCEPT.test(s);
const clauses = (s) => s.split(/;|,? \b(?:but|while|whereas|otherwise)\b|, and (?=with\b|all\b|everything\b)/i);
// The "not" of "not checked" negates nothing else in its sentence.
const unchecked = (s) => s.replace(new RegExp(NOT_CHECKED, 'gi'), 'unchecked');

// --- run: the prompt's line ---------------------------------------------------------------------------------------

// Catches: a prompt that says nothing of the full run, one form only, or its own words for the two forms.
test("the reviewer's prompt carries the line on the full run in its two forms", { skip: 'red-test-AC-1: "Delegate to the reviewer" has no Full run line' }, () => {
  const text = delegation().replace(/\s+/g, ' ');
  for (const form of ['Full run: checked, <log path>', 'Full run: not checked, <why>']) {
    assert.ok(text.includes(form), `the delegation does not give the line: ${form}`);
  }
});

// Catches: the line passed on the first review only, or left out of round 0.
test('the line is in every review, the repeats and round 0 included', { skip: 'red-test-AC-1: "Delegate to the reviewer" does not say the line is in every review' }, () => {
  has(sentences(delegation()), 'no sentence says every review carries the line', (s) =>
    (/\b(every|each) (one of the )?(reviewer('s)? )?(reviews?|rounds?|prompts?)\b|\ball reviews\b|\balways\b/i.test(s) || all(s, /\bfirst\b/i, /\brepeats?\b/i, /\bround 0\b/i)) &&
    /full[- ]run|\bline\b|\bforms?\b|\bit\b|\bthis\b/i.test(s) && !EXCEPT.test(s));
});

// Catches: the line written from what the brief says of its own run, not from the check of the log.
test('the line comes from the check of the log', { skip: 'red-test-AC-3: "Delegate to the reviewer" does not take the line from the check' }, () => {
  has(units(delegation()), 'no passage ties the line to the check of the log', (u) =>
    all(u, /full[- ]run|\bline\b/i, /(?<!\bnot (from |by )?)(\bthe (log )?check\b|\bcheck's\b|\bthat check\b|\bcheck of the log\b|The builder's log|\bchecking the log\b|\bcheck(ed)? (it )?in ")/i));
});

// Catches: a lane that could not run here dropped from the line, so that the review cannot name it.
test('a lane that was not run is added to the checked line, where that holds', { skip: 'red-test-AC-3: the delegation has no "not run here" addition to the line' }, () => {
  assert.ok(delegation().replace(/\s+/g, ' ').includes('; not run here: <lane>, <why>'));
});

// --- the reviewer: what it runs -----------------------------------------------------------------------------------

// Catches: the whole run repeated on a checked log, and the two states swapped.
test('with a checked full run the reviewer runs the tests the diff can affect', { skip: 'red-test-AC-1: step 1 does not narrow the run to the affected tests' }, () => {
  has(windows(step1(), 2), 'no passage runs the affected tests on a checked full run', (w) =>
    CHECKED.test(w[0]) && w.some((s) => clauses(s).some((c) => AFFECTED.test(c) && !NOT_CHECKED.test(c))));
  const swapped = sentences(step1()).flatMap(clauses).filter((c) =>
    NOT_CHECKED.test(c) && onlyAffected(plain(c)) && !/\b(not|never|no)\b[^.]{0,30}\b(pick|only|affect|leave|enough)/i.test(unchecked(c)) && !RUN_ALL.test(plain(c)));
  assert.deepEqual(swapped, [], 'an unchecked run is given the affected tests');
});

// Catches: tests left out on a log that did not check.
test('with a full run that was not checked the reviewer runs all tests', { skip: 'red-test-AC-3: step 1 does not say that "not checked" means all tests' }, () => {
  // The task's negative case says the same from the other side.
  const none = (c) => /\bnever (leaves? out|omits?|drops?|skips?) (any )?tests? (on|when|where|if|with)\b/i.test(c) && !EXCEPT.test(c);
  // A sentence on the missing line counts only where it names both states as conditions, not one in terms of the other.
  const both = /\bor\b|\band (when|where|if|with|on|no)\b/i;
  has(windows(step1(), 2), 'no sentence runs all tests where the line says not checked', ([first, next]) =>
    !(NO_LINE.test(first) && !both.test(first)) && (
      clauses(first).some((c) => NOT_CHECKED.test(c) && (everyTest(c) || none(c))) ||
      (NOT_CHECKED.test(first) && !CHECKED.test(first) && !AFFECTED.test(first) && !EXCEPT.test(first) && next !== undefined && !CHECKED.test(next) &&
        ![NO_LINE, CANNOT_TELL, NO_DOC].some((p) => p.test(next)) && everyTest(next))));
});

// Catches: a prompt with no line (an older session, a wired copy) taken for a checked one.
test('with no line about the full run the reviewer runs all tests', { skip: 'red-test-TC-3: step 1 does not say what a missing line means' }, () => {
  has(sentences(step1()), 'no sentence says that with no line all tests run', (s) =>
    clauses(s).some((c) => NO_LINE.test(c) && (!NO_DOC.test(c) || /\bline\b/i.test(c)) && (everyTest(c) ||
      /\b(counts?|is|read|treated|taken) (it )?(as|like) not checked\b|\bsame as not checked\b|\bas (with|for) not checked\b|\bmeans not checked\b/i.test(c) ||
      /\bnever (leaves? out|omits?|drops?|skips?) (any )?tests? (on|when|where|if|with)\b/i.test(c))) &&
    !EXCEPT.test(s));
});

// Catches: a reviewer that does not know what a change can affect, and skips.
test('where it cannot tell which tests a change affects the reviewer runs all', { skip: 'red-test-AC-2: step 1 has no rule for when it cannot tell' }, () => {
  // "you cannot tell what ran" is why another rule runs all, not this one.
  const ran = new RegExp(`(${CANNOT_TELL.source})[^,.;:]{0,30}\\b(ran|passed)\\b`, 'gi');
  has(sentences(step1()), 'no sentence runs all tests where it cannot tell', (s) =>
    clauses(s).some((c) => CANNOT_TELL.test(c.replace(ran, '')) && !NO_DOC.test(c) && everyTest(c)));
});

// Catches: a project with no testing doc given the floor alone, or a guess.
test('with no testing doc the reviewer reads the code, and runs all where that does not settle it', { skip: 'red-test-AC-2: step 1 has no rule for a project with no testing doc' }, () => {
  has(windows(step1(), 3), 'no passage gives the rule for no testing doc', (w) => {
    const text = w.join(' ');
    const open = (s) => CANNOT_TELL.test(s) || /\bsettle\w*|\bnot enough\b|\bdoes not (say|tell|show)\b/i.test(s);
    // The run of all is not the one another rule asks for.
    const own = (s) => open(s) || !(NOT_CHECKED.test(s) || (NO_LINE.test(s) && /\bline\b/i.test(s)));
    return NO_DOC.test(w[0]) && /\bcode\b/i.test(text) && w.some((s) => everyTest(s) && own(s)) && open(text);
  });
});

// Catches: a choice made from memory, or with no source, where the testing doc routes the lanes.
test("the reviewer picks the affected tests itself, by the testing doc", { skip: 'red-test-AC-2: step 1 does not pick tests by the testing doc' }, () => {
  const list = units(step1());
  has(list.map((u, i) => `${u} ${list[i + 1] ?? ''}`), 'no passage picks the affected tests by the testing doc', (u) =>
    /(?<!\b(not|never|no|without)( a| any)?( by| from)?( the)? )\btesting doc/i.test(u) && (/\b(pick|choo?s|select)\w*/i.test(u) || AFFECTED.test(u)));
});

// Catches: the builder's list of lanes copied as the reviewer's choice, or given as why a test was not run.
test("the reviewer never takes the brief's list as its choice", { skip: "red-test-AC-2: step 1 says nothing of the brief's list" }, () => {
  const WHO = "(brief|builder|implementer)('s)?";
  const forms = [
    `\\b(never|not|don't|doesn't)\\b[^.;]{0,30}\\b(take[sn]?|use[sd]?|copy|copies|follow\\w*|adopt\\w*|rely|relies|start from|choose|pick|select)\\b[^.;]{0,60}\\b${WHO}`,
    `\\b${WHO}\\b[^.;]{0,60}\\b(is|are) (never|not|no)\\b[^.;]{0,30}\\b(choice|selection|reason|guide|basis|substitute|yours)\\b`,
    `\\b${WHO}\\b[^.;]{0,60}\\b(is|are) never\\b`,
    `\\b(never|not) (from|by|on) (the |what )?${WHO}`,
    `\\b(whatever|regardless of|irrespective of|ignore)\\b[^.;]{0,30}\\b${WHO}`,
    `\\b(never|not)\\b[^.;]{0,30}\\b(your|its) (own )?(choice|selection)\\b[^.]{0,60}\\b${WHO}`,
    `\\b${WHO}\\b[^.;]{0,60}\\b(does not|do not|never) (choose|decide|pick|settle)`,
    `\\b(never|not|don't)\\b[^.;]{0,20}\\blet\\b[^.;]{0,20}\\b${WHO}`,
  ].map((f) => new RegExp(f, 'i'));
  has(sentences(step1()), "no sentence keeps the brief's list out of the choice", (s) => forms.some((f) => f.test(unchecked(s))) && !EXCEPT.test(s));
});

// Catches: the diff's own tests left out because the testing doc's table does not reach them.
test('every test the diff adds or changes is run', { skip: "red-test-AC-1: step 1 does not name the diff's own tests" }, () => {
  has(sentences(step1()), 'no sentence runs the tests the diff adds or changes', (s) => {
    const said = unchecked(s).replace(/\b(never|not|don't)( be)? (skip\w*|leaves? out|left out|omit\w*)/gi, 'always run');
    return ADDED.test(s) && !EXCEPT.test(s) && !/\b(except|not|never|skip\w*|leav\w* out)\b[^.;,]{0,20}\b(tests? (the|this|it)|new|added)\b/i.test(said);
  });
});

// Guard: holds today. Catches: the floor dropped when the run is narrowed.
test('guard: typecheck and the fastest lane are the floor', () => {
  has(sentences(step1()), 'the floor', (s) => all(s, /\btypecheck\b/i, /\bfastest\b/i, /\bfloor\b|\balways\b|\bat least\b/i));
});

// Catches: "nothing went red" said after a part of the tests only.
test('the reviewer runs all tests before it says that no test guards something', { skip: 'red-test-AC-1: no rule runs all before a guard is called untested' }, () => {
  has([step1(), step4()].flatMap(sentences), 'no sentence runs all tests before a guard is called untested', (s) =>
    (everyTest(s) &&
    /\bno test\b[^.;]{0,40}\b(guards?|fails?|covers?|goes red|went red)\b|\bguard\b[^.;]{0,30}\bno test\b|\bnothing (went red|goes red|fails|guards)\b|\b(untested|unguarded)\b/i.test(s) &&
    /\bbefore\b[^.;,]{0,60}\b(say\w*|report\w*|record\w*|call\w*|claim\w*|writ\w*|conclud\w*|rat\w*|rais\w*)\b|\b(after|once|until|only when|only where)\b[^.;,]{0,40}\b(all|every|whole|full)\b|\b(all|every)\b[^.;]{0,40}\bfirst\b|\bonly then\b|\b(never|not)\b.*\b(before you (have )?run|unless)\b[^.;]{0,30}\b(all|every)\b/i.test(s) &&
    !/\b(need not|no need|without running|does not need|don't need)\b/i.test(s)) ||
    // The task's negative case: "No guard is called untested on a part of the tests."
    (/\b(no|never)\b[^.;]{0,40}\b(untested|unguarded|no test)\b[^.;]{0,30}\bon (only )?(a )?(part|some) of (the )?tests\b/i.test(s) && !EXCEPT.test(s)));
});

// Catches: round 0 left out of the change, or its green lanes taken from a full run that was not checked.
test("in round 0 the green lanes are the checked full run's, or the reviewer's own", { skip: 'red-test-AC-1: round 0 does not use the checked full run' }, () => {
  const passages = [...units(roundZero()), ...units(REVIEWER).filter((u) => /\bround 0\b/i.test(u))];
  const good = (u) => all(u, /full[- ]run|\blog\b/i, CHECKED, /\bgreen\b|\bpass/i,
    /\b(its|your|reviewer's) own\b|\byourself\b|\byou run\b|\b(it runs|run) (them|all|the lanes)\b/i);
  has(passages, "no passage on round 0 takes green lanes from the checked full run or the reviewer's own", good);
  const swapped = passages.flatMap(sentences).filter((s) =>
    /\b(full run('s)?|log('s)?)\b[^,;:.]{0,30}\b(where|when|if)\b[^,;:.]{0,20}\bnot checked\b/i.test(s) ||
    /\b(own|yourself)\b[^,;:.]{0,30}\b(where|when|if)\b[^,;:.]{0,15}(?<!not )\bchecked\b/i.test(s));
  assert.deepEqual(swapped, [], 'the two states are swapped');
});

// Guard: holds today. Catches: round 0 relying on the log for the red run too.
test('guard: in round 0 the reviewer still un-skips at least one test and runs it', () => {
  has(sentences(roundZero()), 'un-skip and run', (s) => /\bun-?skips? at least one\b[^.]*\bruns?\b/i.test(s));
});

// Guard: holds today. Catches: breaking the code dropped with the second full run.
test('guard: the reviewer still breaks what each new or changed test guards, to see it fail', () => {
  has(sentences(step4()), 'break and watch it fail', (s) =>
    all(s, /\b(every|each) (new or changed )?test\b/i, /\bbreak\b/i, /\b(fail|red)\w*/i) && !/\b(not|never|need not)\b[^.;,]{0,20}\bbreak\b/i.test(s));
});

// Guard: holds today. Catches: a failing test that no longer stops the review.
test('guard: a red run in step 1 stops the review', () => {
  has(sentences(step1()), 'a failure stops', (s) => /\b(any|a) (failure|failing test|red (test|lane))\b[^.]{0,30}\b(stop|fail)/i.test(s) && !/\b(not|never)\b/i.test(s));
});

// Guard: holds today. Catches: a failing test that no longer fails the review.
test('guard: a failing test fails the review', () => {
  has(sentences(section(REVIEWER, '## Verdict rules')), 'the verdict rule', (s) =>
    /\bfail\b[^.]{0,20}\bfailing test\b|\bfailing test\b[^.]{0,20}\bfails?\b/i.test(s) && !/\b(not|never)\b/i.test(s));
});

// --- the reviewer: what it reports --------------------------------------------------------------------------------

const PART = /\bpart (of )?(a |the |one |that )?lane\b|\bpart of (it|a lane)\b|\blane\b[^.]{0,30}\b(partly|partially|in part|only in part)\b|\b(partial|partly run) lane\b|\bonly (some|part) of\b|\bsome (of (a|the|its) |of )?(lane's )?tests\b|\bwhether\b[^.]{0,25}\b(all|whole)\b|\bwhole lane\b|\bnot (run |ran )?(the )?(whole|all) (of )?(a|the|that|each) lane\b|\blane (you |that )?(ran )?(only )?(some|part) of\b|\blane of which (only )?part\b/i;
const LEFT_OUT = /\b(left|leave|leaves) out\b|\bomitted\b|\bdid not run\b|\bnot run\b|\bthe rest\b/i;

// Catches: lanes reported and nothing about the tests inside them.
test('where part of a lane ran the reviewer names the tests that ran', { skip: 'red-test-AC-2: step 1 asks for lanes only' }, () => {
  const WHICH = /\b(which|what)\b[^.]{0,30}\b(tests?|files?)\b|\btests?( files?)?\b[^.]{0,20}\bran\b|\b(names?|list) (the |its )?tests?\b/i;
  has([...units(step1()), ...lists(step1())], 'no passage asks which test files or tests ran', (u) =>
    PART.test(u) && split(u).some((s) => WHICH.test(s) && !EXCEPT.test(s)));
});

// Catches: a lane of which part ran reported as run, with nothing said of the rest (negative case).
test('what was left out of a lane is named, and why', { skip: 'red-test-AC-2: step 1 does not ask what was left out of a lane' }, () => {
  // "skipped" counts only in the sentence on the part: "which lanes you skipped, and why" already stands beside it.
  const passages = [...windows(step1(), 2), ...lists(step1()).map((l) => [l])];
  has(passages, 'no passage asks what was left out and why', (w) => {
    const text = w.join(' ');
    const out = (s) => LEFT_OUT.test(s) || /\bskipped\b/i.test(s);
    return ((PART.test(w[0]) && (LEFT_OUT.test(text) || /\bskipped\b/i.test(w[0]))) || w.some((s) => PART.test(s) && out(s))) &&
      /\bwhy\b|\breasons?\b/i.test(text) &&
      w.flatMap(split).some((s) => (LEFT_OUT.test(s) || /\bskipped\b/i.test(s)) && !EXCEPT.test(s));
  });
});

// --- the verdict template ------------------------------------------------------------------------------------------

// The bullet that opens with `name`, up to the next bullet at the margin or the next heading.
function bullet(text, name) {
  const m = new RegExp(`^ {0,4}(- )?[*_]*${name}\\b.*(\\n(?!- |#|\\n|\\s*(- )?[*_]*Full run\\b).*)*`, 'm').exec(text);
  assert.ok(m, `no "${name}" line`);
  return { at: m.index, text: norm(m[0]) };
}

// Catches: the result of the check kept out of the review, or all tests run with no reason given.
test('the verdict has a Full run line under Lanes run: the prompt\'s line, and why all tests ran', { skip: 'red-test-AC-3: VERDICT.md has no Full run line' }, () => {
  const lanes = bullet(template(), 'Lanes run');
  const full = bullet(template(), 'Full run');
  assert.ok(full.at > lanes.at && full.at < bullet(template(), 'Red tests').at, 'Full run is not under Lanes run');
  assert.match(full.text, /\bprompt/i, "not the prompt's line");
  assert.ok(all(full.text, /\bwhy\b|\breason/i, /\ball\b|\bevery\b|\beverything\b/i), 'no reason where all tests ran');
});

// Catches: "which lanes, and why" kept, so that a partly run lane reads as run.
test('Lanes run asks per lane for all of it or which tests, what was left out and why', { skip: 'red-test-AC-2: VERDICT.md asks for lanes only' }, () => {
  const text = bullet(template(), 'Lanes run').text;
  for (const [what, pattern] of [
    ['per lane', /\b(per|each|every) lane\b|\blane by lane\b/i],
    ['whether all of it ran', /\ball of (it|them)\b|\bwhole\b|\bin full\b|\bentirely\b|\ball (its|of its|of the|the) tests\b|\ball ran\b/i],
    ['which tests', /\btests?\b|\bfiles?\b|\bgroups?\b/i],
    ['what was left out', /\bleft out\b|\bleave out\b|\bomitted\b|\bdid not run\b|\bnot run\b|\bskipped\b/i],
    ['why', /\bwhy\b|\breason/i],
  ]) assert.match(text, pattern, `Lanes run does not ask ${what}`);
});

// Catches: a template changed and its worked example left without the line.
test('the worked example has the Full run line under Lanes run', { skip: 'red-test-TC-2: the worked example has no Full run line' }, () => {
  const lanes = bullet(example(), 'Lanes run');
  const full = bullet(example(), 'Full run');
  assert.ok(full.at > lanes.at && full.at < bullet(example(), 'Red tests').at, 'Full run is not under Lanes run');
  assert.match(full.text, /\bchecked, \S/i);
});

// --- what stays ----------------------------------------------------------------------------------------------------

const afterLanding = () => units(section(RUN, '### Each task: the sub-issue run, end to end')).find((u) => /^After each task lands\b/i.test(u));
const gateRun = () => units(section(RUN, '### The story gate')).find((u) => /^2\. /.test(u));
const DEPENDS = /\bunless\b|\bonly (if|when|where)\b|\bskip\w*|\bneed not\b|\bnot needed\b|full[- ]run log|\bthe log\b|\bnot checked\b|\bwas checked\b|\bverdict\b/i;
// What a text says the run does not depend on.
const INDEPENDENT = /\b(whatever|regardless of|irrespective of|independent(ly)? of|(not|never)( made to)? depends? on)\b[^,.;]*/gi;

// Guard: holds today. Catches: the run after landing dropped with the reviewer's.
test('guard: the gate and the touched lanes run after each task lands, whatever the log or the review said', () => {
  const first = split(afterLanding() ?? '')[0];
  assert.ok(all(first, /\brun\b/i, /\bgate command\b/i, /\blane\b/i, /Owns which changes/i), 'the run after landing');
  assert.doesNotMatch(first.replace(INDEPENDENT, ''), DEPENDS);
});

// Guard: holds today. Catches: the run at the story gate dropped, or made to depend on the log or the reviews.
test('guard: the gate and the touched lanes run at the story gate, whatever the log or the reviews said', () => {
  const step = split(gateRun() ?? '').find((s) => /\bgate command\b/i.test(s)) ?? '';
  assert.ok(all(step, /\brun\b/i, /\bgate command\b/i, /\blane\b/i), 'the run at the story gate');
  assert.doesNotMatch(step.replace(INDEPENDENT, ''), DEPENDS);
});

// Catches: the sentence that the reviewer ran the lanes on the task branch kept.
test('after a task lands run no longer says that the reviewer ran the lanes', { skip: 'red-test-AC-4: "After each task lands" still says the reviewer ran the lanes' }, () => {
  const wrong = split(afterLanding() ?? '').filter((s) =>
    /\breview(er)?\b[^.;]{0,20}\b(ran|runs|has run)\b (the |all |all the |every |the same )?(lanes?|tests|everything|full run)\b/i.test(s) &&
    !/\baffect\w*|\bcan break\b|\bonly\b|\bsome of\b|\bpart\b/i.test(s));
  assert.deepEqual(wrong, []);
});

// --- PROCESS -------------------------------------------------------------------------------------------------------

// Catches: the cast still giving the reviewer the lanes and nothing narrower.
test("the cast says the reviewer runs the tests the change can affect", { skip: "red-test-AC-1: the reviewer's row of The cast says it runs the lanes" }, () => {
  const row = norm(section(PROCESS, '## The cast').split('\n').find((line) => /^\| Reviewer\b/.test(line)) ?? '');
  assert.ok(all(row, /\btests\b/i, AFFECTED), `the reviewer's row: ${row}`);
});

// Catches: The loop still saying that the reviewer runs the lanes.
test('The loop says the reviewer first runs the tests the change can affect', { skip: 'red-test-AC-1: The loop, item 4, says it runs the lanes' }, () => {
  const item = units(section(PROCESS, '## The loop')).find((u) => /^4\. /.test(u)) ?? '';
  assert.ok(all(item, /\btests\b/i, AFFECTED, /\bfirst\b|\bbefore\b/i), `item 4: ${item}`);
});
