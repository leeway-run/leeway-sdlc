// LWY-421: with more than one story to plan, the stories the others build on are planned and reviewed first and
// everything else together. The pins are those of docs/archive/lwy-421-planning-a-large-project-starts-with-a-t.md,
// "The pins"; S41 to S48 hold each new place whole. Where a later story of LWY-421 adds to such a place, the gap is
// keyed on the words its addition opens with.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(plugin, path), 'utf8').replace(/\r\n/g, '\n');
// One line, straight apostrophes: a phrase wrapped across lines still matches.
const norm = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim();
const PI = 'skills/plan-implementation/SKILL.md';
const skill = () => read(PI);

// The lines from a heading to the next heading of the same or a higher level. A line inside a ``` fence is never one.
const section = (text, heading) => {
  const level = /^#+/.exec(heading)[0].length;
  const lines = text.split('\n');
  const start = lines.findIndex((line) => line === heading || (heading.endsWith(" ") && line.startsWith(heading)));
  assert.notEqual(start, -1, `heading not found: ${heading}`);
  let end = lines.length;
  let fenced = false;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) { fenced = !fenced; continue; }
    const m = !fenced && /^(#+) /.exec(lines[i]);
    if (m && m[1].length <= level) { end = i; break; }
  }
  return lines.slice(start, end).join('\n');
};
// A text as paragraphs and list items, each on one line.
const blocks = (text) => text.split(/\n\s*\n|\n(?=\s*(?:- |\d+\. |\|))/).map(norm).filter(Boolean);
// The phrases a text does not hold, so that one assertion names every one that is missing.
const missing = (text, ...phrases) => phrases.filter((p) => !norm(text).includes(p));

const whole = () => section(skill(), '## Planning order');
// The text before the first subsection.
const opening = () => whole().split('\n### ')[0];
// One subsection, cut at the next line opening `## ` or `### `.
const sub = (name) => section(whole(), `### ${name}`);
const FIND = 'Find what each story builds on';
const POST = 'Post it, and say it';
const WHO = 'Who may start';
const RESUME = 'On resume';
const SIBLING = '### Reviews due together run together';
const bullets = (name) => blocks(sub(name)).filter((b) => b.startsWith('- '));
const bullet = (n) => bullets(FIND)[n - 1] ?? '';
const when = () => {
  const found = blocks(section(skill(), '## The shared contract')).find((b) => b.startsWith('**When.**'));
  assert.ok(found, 'no "When" paragraph');
  return found;
};

// The blocks of a place without a later story's additions. Each gap is [what it follows, what it opens with]: a block
// is left out only where it opens so and the block before it opens as the gap says.
const without = (list, gaps) =>
  list.filter((b, i) => !gaps.some(([after, head]) => b.startsWith(head) && i > 0 && list[i - 1].startsWith(after)));
// The blocks of a subsection, its heading line aside.
const held = (name) => blocks(sub(name).split('\n').slice(1).join('\n'));

// Each new place as LWY-421.1 writes it, a paragraph or list item a string.
const OPENING = [
  '**With more than one story to plan, the ones the others build on are planned and reviewed first, and ' +
    'everything else together.** A new order is found among the stories this session plans. A `cancelled` ' +
    'issue is not counted, and the Plan record is not a story. A story of the project that this session ' +
    'does not plan, planned already or not started, is not counted and adds no wait. This section runs ' +
    'once every story of the session has passed step 1 or is held there, and each story that passed has ' +
    'its `# Interview closed`, or has its `# Departures` list posted and every question of its first ' +
    'round asked, but for the ones it holds for a later round ("The first round"). It does not wait for ' +
    'the round\'s answers. In a session of more than one story, nothing of step 3 is written for a story ' +
    'before a `# Planning order` comment names it.',
  '**A wait the `# Planning order` comment in force names binds every session.** A session that plans ' +
    'the waiting story, alone or with others, holds it as "Who may start" says, until the story it waits ' +
    'on has passed or has left the project. **With one story to plan no planning order is found or ' +
    'posted**: it is planned as before, unless the comment in force on its project\'s Plan record names ' +
    'it. Then that comment is read, and its lines for that story are kept up ("On resume").',
  '**The order is never asked.** No escalation and no question in the session asks whether to plan a ' +
    'story first, or in which order. You find the order, post it and say it.',
];
const FIND_TEXT = [
  'For each story, from its body, the answers its interview has so far and the code step 2 read, list ' +
    'what it **defines**: something that does not exist yet and that it brings, such as a field, a table, ' +
    'an op, a file or a section of one, a setting, a name another story would use. Then list what it ' +
    '**reads or changes**. Story B **waits on** story A only when all four hold:',
  '- A defines a thing, and B reads or changes that thing. Two stories that both change a thing that ' +
    'already exists do not wait on each other for it;',
  '- the thing can be named in one line. A dependency that cannot be named holds nothing back;',
  '- A does not build on B as well, directly or through other stories. Stories that define things for ' +
    'each other, two of them or a ring of any length (A for B, B for C, C for A), are planned together: ' +
    'no story of the ring waits on another of it, and the names they share go in the shared contract. A wait ' +
    'or a halt that a new comment repeats ("Post it, and say it") counts here too, as the held story ' +
    'building on the one it waits on or is halted for: no new wait or halt closes a ring with it;',
  '- A has not passed ("Who may start"), and A is a story this session plans or the comment in force ' +
    'already has a line that names B and A. A story that has passed holds nothing back. Neither does a ' +
    'story this session does not plan, unless the comment in force has that line.',
  '**Size holds no story back**, and neither does a guess that one story is harder than another. With ' +
    'no dependency that can be named, every story is planned together: one story at a time is never the ' +
    'default.',
  '**An order that hangs on an open answer.** Questions of the round may still be open when the order ' +
    'is found. Where an option of an open question would have a story define a thing that another story ' +
    'reads or changes, and the option and the thing can each be named in one line, the order between the ' +
    'two is not known yet: the second story waits on that answer. An open question whose options would ' +
    'change no wait holds no other story back.',
  'Once the plan\'s shared contract is written ("The shared contract"), its `## Names` table must say ' +
    'the same: for a name, a story under *Read by* waits on the story under *Written by*, by the four ' +
    'conditions above. Where the table and the order disagree, one of them is wrong: correct it before ' +
    'any design doc is written.',
];
const POST_TEXT = [
  'Post one comment on the Plan record, as `<alias>/planner`, with a body opening `# Planning order`:',
  '- a first line naming the stories that wait on nothing: each starts now, or as soon as its own ' +
    'interview is closed;',
  '- one line per wait, `<B> waits on <A>: <the thing A defines that B reads or changes>`;',
  '- one line per story whose order hangs on an open answer, `<B> waits on the answer to <ref> eN: <A> ' +
    'would define <the thing>`;',
  '- one line naming the stories held at step 1, or saying there are none;',
  '- where no story waits, the one line *"No story waits on another: all are planned together."*',
  'Every line names each of its stories by its ref, `<A>` and `<B>` above.',
  'The Plan record is found as "The developer interview" says; with none yet, run step 5.1 and step 5.2 ' +
    'now. Say the same lines in the session. **The latest `# Planning order` comment is in force.** Post ' +
    'a new one, never an edit, in three cases only: the set of stories changed (one was added, one was ' +
    '`cancelled` or left the project, or one came back from shaping); the shared contract\'s `## Names` ' +
    'table now names a different writer or reader; or an answer of the interview added a wait, removed ' +
    'one, or settled a line that waited on it. **A new comment repeats every line of the one before it**, ' +
    'whichever session posted that one and whether or not this session plans its stories, but for three ' +
    'kinds. A line goes when the story it waits on or is halted for has passed, or a story it names has ' +
    'left the project. A line that waited on an answer goes, or becomes a wait, once that answer is in. A ' +
    'wait or a halt goes when the answer or the `## Names` change this comment is posted for shows it no ' +
    'longer meets the four conditions: where an answer makes two stories define things for each other, ' +
    'the line between them goes and neither is halted. The last two are for a session that plans the ' +
    'story the line holds; any other session repeats the line.',
  '**The shared contract comes before any story.** Where the plan has one ("The shared contract"), it ' +
    'is written and reviewed after this comment is posted, and no story starts step 3 before it has ' +
    'passed.',
  '**It is not the build order.** It adds no blocking relation between stories or between tasks, and ' +
    '`run` reads none of it. The order in which stories are built is step 5.6\'s, as before.',
];
const WHO_TEXT = [
  'A story **may start** step 3 when all three hold:',
  '- every story it waits on, by the latest `# Planning order` comment, has passed or has left the ' +
    'project. A story has passed when its design has passed, as step 3, "The design review", reads it ' +
    'from that story\'s comments opening `# Design review:` ("Where it stands, from Leeway alone", there), ' +
    'or when it is past the plan step: at its plan gate or later, or at `ready` or later on a type that ' +
    'has no plan gate. The second is how a story whose type writes no design doc passes, with technical ' +
    'criteria or without, and a story that reached its plan gate before design reviews were made. A story ' +
    'has left the project when it is `cancelled` or is no longer an issue of this project. A story that ' +
    'waits on nothing meets this at once;',
  '- the latest comment gives it no line that waits on an answer. Such a line goes when its answer is ' +
    'in and a new comment is posted ("Post it, and say it");',
  '- where the plan has a shared contract, that contract has passed its review, as "The shared ' +
    'contract" reads the review in force from the Plan record\'s comments opening `# Shared contract ' +
    'review:`.',
  'These three are the order\'s own conditions. Step 3\'s guard still holds each story for itself: its ' +
    'interview closed and its departures settled ("The departures"). A story a person moved to another ' +
    'project is read against that project\'s Plan record: a line named here no longer holds it.',
  'Then:',
  '- **Every story that may start is worked on in the same pass.** Write the design doc and the ' +
    'technical criteria of each, one after another, and wait for no review of one before writing the ' +
    'next. Their interview questions went out in one round ("The developer interview"), and their design ' +
    'reviews are delegated together ("Reviews due together run together").',
  '- **When a story passes its design review, the stories whose waits are now all released start ' +
    'together in the next pass.** The next pass begins once the reviews delegated in the current pass ' +
    'have all come back. Say which started, and on whose pass.',
  '- A story whose latest design review reads RETURN keeps the stories that wait on it waiting, and ' +
    'only those: through its automatic rounds, while its design is out of rounds and the person is asked ' +
    'how to go on (step 3, "Out of rounds"), and after the answer *Stop planning it*, until a person asks ' +
    'to plan it again. After *Review the design once more* its new window decides, as for any story. Say ' +
    'which story waits on which each time you report where the plan is.',
  '- **A story held at step 1 still holds the stories that wait on it.** What it defines is read from ' +
    'its body as it stands, and it has no design to pass until it is back from shaping. Say so.',
  '- A story that has passed its design review goes on to its tasks and its plan gate, and so does one ' +
    'whose type writes no design doc: each story that still waits is named to the reviewer there as held. ' +
    'It does not wait for the stories that wait on it.',
  '- **The order holds a story only before it starts step 3.** A story that already has a design doc or ' +
    'technical criteria is not held again, whatever happens later to the story it waited on: a RETURN at ' +
    'its plan gate, a re-plan.',
];
const RESUME_TEXT = [
  'From Leeway alone, after the interview\'s "Where it stands". Nothing is posted before this section ' +
    'runs, as its first paragraph says. **With one story to plan**, read the latest `# Planning order` ' +
    'comment on its project\'s Plan record, where there is one: a line that names the story as waiting or ' +
    'halted holds it as "Who may start" says, and with no such line, or no comment, it is planned as ' +
    'before. **With more than one story** and no `# Planning order` comment on the Plan record, a session ' +
    'ended before it was posted: find the order and post it now, before anything more of step 3. With ' +
    'one, read the latest and each story\'s `# Design review:` comments, and the shared contract\'s review ' +
    'where the plan has one, work out again who may start, and say it: nothing is carried from the ' +
    'earlier session. A story of the session the latest comment does not name was added since: post a new ' +
    'one. Where an escalation of the interview was answered after the latest comment was posted, find the ' +
    'order again with that answer, and post a new one where a wait was added, removed or settled. **With ' +
    'one story or several**, whatever the dates of the comment and the answers: where a line that holds a ' +
    'story of this session waits on an answer that is in, or an answer of the interview or a `## Names` ' +
    'change shows that line no longer meets the four conditions, find that story\'s lines again and post a ' +
    'new comment. It is the one comment a session of one story posts, and there it adds no wait for ' +
    'another story.',
];
const WHEN_TEXT =
  '**When.** Once every story this session plans that step 1 does not hold has its `# Interview ' +
    'closed`, or has its `# Departures` list posted and every question of its first round asked, but for ' +
    'the ones it holds for a later round. In a session of more than one story the planning order is ' +
    'posted first ("Planning order"). A story this session does not plan is not waited for and is not ' +
    'interviewed here. Until then no design doc is written for any story this session plans. The file is ' +
    'written from what the stories\' bodies, the answers so far and the code fix. A name only an open ' +
    'answer would add or change is not waited for: it comes into the file as a change ("A change is made ' +
    'in the file first"). Where the project has a contract already, read each story this session plans ' +
    'against it first and make the changes it needs ("A change is made in the file first").';


// Where the section stands, and its subsections.
test('S1: the section stands after the interview, before the shared contract and step 3', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  const headings = skill().split('\n').filter((l) => l.startsWith('## ') || l === '### Close it');
  const at = headings.indexOf('## Planning order');
  assert.deepEqual(headings.slice(at - 1, at + 3).map((h) => h.split(',')[0]),
    ['### Close it', '## Planning order', '## The shared contract', '## 3. Write the design doc']);
});
test('S46: its subsections are these, in this order', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  const headings = whole().split('\n').filter((l) => l.startsWith('### '));
  // LWY-421.2's subsection is left out only in its own place, after "Who may start".
  assert.deepEqual(headings.filter((l, i) => !(l === SIBLING && headings[i - 1] === '### ' + WHO)),
    ['### ' + FIND, '### ' + POST, '### ' + WHO, '### ' + RESUME]);
});
test('S48: the section holds no table', { skip: 'red-test-TC-3: PI has no section "Planning order"' }, () => {
  assert.deepEqual(whole().split('\n').filter((l) => /^\s*\|/.test(l)), []);
});

// The opening: which stories count, when it runs, which waits bind.
test('S2: it runs once every story is past step 1 or held there', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(opening(), 'This section runs once every story of the session has passed step 1 or is held there'), []);
});
test('S2b: a new order is among the stories this session plans', { skip: 'red-test-AC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(opening(), 'A new order is found among the stories this session plans.',
    'A `cancelled` issue is not counted, and the Plan record is not a story.',
    'planned already or not started, is not counted and adds no wait'), []);
});
test('S3: each story that passed is closed, or has its list posted and its first round asked', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(opening(), 'each story that passed has its `# Interview closed`, or has its `# Departures` list posted and every question of its first round asked'), []);
});
test('S3e: held questions are left out, in the section', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(opening(), 'asked, but for the ones it holds for a later round'), []);
});
test('S3f: held questions are left out, in "When"', { skip: 'red-test-AC-2: "When" says nothing of a first round' }, () => {
  assert.deepEqual(missing(when(), 'asked, but for the ones it holds for a later round'), []);
});
test('S3b: it does not wait for the answers', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(opening(), 'It does not wait for the round\'s answers.'), []);
});
test('S3c: nothing of step 3 before the comment names the story', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(opening(), 'In a session of more than one story, nothing of step 3 is written for a story before a `# Planning order` comment names it.'), []);
});
test('S4: with one story no order is found or posted', { skip: 'red-test-AC-3: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(opening(), '**With one story to plan no planning order is found or posted**',
    'it is planned as before, unless the comment in force on its project\'s Plan record names it'), []);
});
test('S4b: a named single story keeps its lines up', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(opening(), 'Then that comment is read, and its lines for that story are kept up'), []);
});
test('S32: a wait in force binds every session', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(opening(), '**A wait the `# Planning order` comment in force names binds every session.**',
    'alone or with others',
    'until the story it waits on has passed or has left the project'), []);
});
test('S5: the order is never asked, and nothing in the section reads as a raise', { skip: 'red-test-AC-3: PI has no section "Planning order"' }, () => {
  // The pattern is RAISE_AT of skills-wait.test.mjs.
  assert.deepEqual([missing(opening(), '**The order is never asked.** No escalation and no question in the session asks whether to plan a story first, or in which order.'),
    norm(whole()).match(/escalation raise|\b[Rr]aises? (it|them|one|each|every|that|this|its|the|an|a|all)\b/g)], [[], null]);
});
test('S41: the opening is these paragraphs and no other', { skip: 'red-test-AC-3: PI has no section "Planning order"' }, () => {
  assert.deepEqual(blocks(opening().split('\n').slice(1).join('\n')), OPENING);
});

// Which story waits on which.
test('S6: B waits on A only when all four hold, and the list has four', { skip: 'red-test-AC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual([missing(sub(FIND), 'Story B **waits on** story A only when all four hold'), bullets(FIND).length], [[], 4]);
});
test('S7a: A defines what B reads or changes', { skip: 'red-test-AC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(bullet(1), 'A defines a thing, and B reads or changes that thing',
    'Two stories that both change a thing that already exists do not wait on each other for it'), []);
});
test('S7b: a dependency nobody can name holds nothing', { skip: 'red-test-AC-3: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(bullet(2), 'A dependency that cannot be named holds nothing back'), []);
});
test('S7c: A does not build on B as well', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(bullet(3), 'A does not build on B as well, directly or through other stories.'), []);
});
test('S7c2: a ring of any length is planned together', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(bullet(3), 'two of them or a ring of any length (A for B, B for C, C for A), are planned together: no story of the ring waits on another of it, and the names they share go in the shared contract'), []);
});
test('S7c3: a repeated line counts, so no new wait closes a ring with it', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(bullet(3), 'A wait or a halt that a new comment repeats ("Post it, and say it") counts here too, as the held story building on the one it waits on or is halted for: no new wait or halt closes a ring with it'), []);
});
test('S7d: a passed story holds nothing', { skip: 'red-test-AC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(bullet(4), 'A has not passed ("Who may start"), and A is a story this session plans or the comment in force already has a line that names B and A',
    'A story that has passed holds nothing back.'), []);
});
test('S7e: a story the session does not plan holds only by a line in force', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(bullet(4), 'Neither does a story this session does not plan, unless the comment in force has that line.'), []);
});
test('S8: size holds no story back', { skip: 'red-test-AC-3: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(FIND), '**Size holds no story back**'), []);
});
test('S9: one story at a time is never the default', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(FIND), 'one story at a time is never the default'), []);
});
test('S38: an order that hangs on an open answer waits on it', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(FIND), '**An order that hangs on an open answer.**',
    'would have a story define a thing that another story reads or changes',
    'the second story waits on that answer'), []);
});
test('S38b: only where the option and the thing can be named', { skip: 'red-test-AC-3: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(FIND), 'and the option and the thing can each be named in one line'), []);
});
test('S38c: a question that changes no wait holds no other story', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(FIND), 'An open question whose options would change no wait holds no other story back.'), []);
});
test('S10: the Names table says the same', { skip: 'red-test-AC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(FIND), 'Where the table and the order disagree, one of them is wrong: correct it before any design doc is written.',
    '*Read by*',
    '*Written by*'), []);
});
test('S42: "Find what each story builds on" is these paragraphs and no other', { skip: 'red-test-AC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(held(FIND), FIND_TEXT);
});

// The comment.
test('S11: the planner posts it on the Plan record', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(POST), 'on the Plan record, as `<alias>/planner`, with a body opening `# Planning order`'), []);
});
test('S12: its lines', { skip: 'red-test-AC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(POST), '`<B> waits on <A>: <the thing A defines that B reads or changes>`',
    'a first line naming the stories that wait on nothing: each starts now, or as soon as its own interview is closed',
    'one line naming the stories held at step 1',
    'No story waits on another: all are planned together.'), []);
});
test('S12b: the line of a wait on an answer', { skip: 'red-test-AC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(POST), 'one line per story whose order hangs on an open answer',
    '`<B> waits on the answer to <ref> eN: <A> would define <the thing>`'), []);
});
test('S12c: every line names its stories by ref', { skip: 'red-test-AC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(POST), 'Every line names each of its stories by its ref'), []);
});
test('S13: the session says the same lines', { skip: 'red-test-AC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(POST), 'Say the same lines in the session.'), []);
});
test('S14: the shared contract comes before any story', { skip: 'red-test-TC-3: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(POST), '**The shared contract comes before any story.**',
    'no story starts step 3 before it has passed'), []);
});
test('S14b: the contract is written after the order', { skip: 'red-test-TC-3: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(POST), 'it is written and reviewed after this comment is posted'), []);
});
test('S14c: "When" posts the order first', { skip: 'red-test-TC-3: "When" says nothing of the order' }, () => {
  assert.deepEqual(missing(when(), 'In a session of more than one story the planning order is posted first ("Planning order").'), []);
});
test('S15a: the latest is in force, and a changed set of stories makes a new one', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(POST), '**The latest `# Planning order` comment is in force.** Post a new one, never an edit, in three cases only',
    'the set of stories changed (one was added, one was `cancelled` or left the project, or one came back from shaping)'), []);
});
test('S15b: a changed Names writer or reader makes a new one', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(POST), 'the shared contract\'s `## Names` table now names a different writer or reader'), []);
});
test('S15c: an answer that changes a wait makes a new one', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(POST), 'an answer of the interview added a wait, removed one, or settled a line that waited on it'), []);
});
test('S33: a new comment repeats every line but three kinds', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(POST), '**A new comment repeats every line of the one before it**, whichever session posted that one and whether or not this session plans its stories, but for three kinds'), []);
});
test('S33b: a line goes once passed or left', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(POST), 'A line goes when the story it waits on or is halted for has passed, or a story it names has left the project.'), []);
});
test('S33d: a line whose answer is in goes', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(POST), 'A line that waited on an answer goes, or becomes a wait, once that answer is in.'), []);
});
test('S33e: a wait that no longer meets the conditions goes', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(POST), 'A wait or a halt goes when the answer or the `## Names` change this comment is posted for shows it no longer meets the four conditions'), []);
});
test('S33f: a ring made by an answer drops the line', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(POST), 'where an answer makes two stories define things for each other, the line between them goes and neither is halted'), []);
});
test('S33g: only a session that plans the held story drops the last two', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(POST), 'The last two are for a session that plans the story the line holds; any other session repeats the line.'), []);
});
test('S24: it is not the build order', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual([missing(sub(POST), '**It is not the build order.** It adds no blocking relation between stories or between tasks, and `run` reads none of it.'),
    norm(whole()).match(/dependency add|--step|--status/g)], [[], null]);
});
test('S43: "Post it, and say it" is these paragraphs and no other', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(without(held(POST), [['- one line per story whose order hangs', '- one line per halted story']]), POST_TEXT);
});

// Who may start.
test('S16: the shared contract has passed', { skip: 'red-test-TC-3: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), 'that contract has passed its review',
    '`# Shared contract review:`'), []);
});
test('S17: every story it waits on has passed, by its design review', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), 'every story it waits on, by the latest `# Planning order` comment, has passed or has left the project',
    'when its design has passed',
    '"The design review"',
    '`# Design review:`'), []);
});
test('S18: or is past the plan step', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), 'or when it is past the plan step: at its plan gate or later, or at `ready` or later on a type that has no plan gate'), []);
});
test('S18b: as a story with no design doc is', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), 'The second is how a story whose type writes no design doc passes, with technical criteria or without'), []);
});
test('S18c: and a story at its gate from before design reviews', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), 'and a story that reached its plan gate before design reviews were made'), []);
});
test('S34: a story has left the project', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), 'A story has left the project when it is `cancelled` or is no longer an issue of this project.'), []);
});
test('S35: a waiting story moved away is not held', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), 'A story a person moved to another project is read against that project\'s Plan record: a line named here no longer holds it.'), []);
});
test('S39: no line waits on an answer', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), 'the latest comment gives it no line that waits on an answer',
    'Such a line goes when its answer is in and a new comment is posted'), []);
});
test('S19a: a returned story holds only its dependents', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), 'A story whose latest design review reads RETURN keeps the stories that wait on it waiting, and only those'), []);
});
test('S19b: so does a design out of rounds', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), 'while its design is out of rounds and the person is asked how to go on (step 3, "Out of rounds")'), []);
});
test('S19c: and one the person stopped', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), 'after the answer *Stop planning it*, until a person asks to plan it again'), []);
});
test('S19d: a review once more decides like any other', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), 'After *Review the design once more* its new window decides, as for any story.'), []);
});
test('S19e: the session says who waits on whom', { skip: 'red-test-AC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), 'Say which story waits on which each time you report where the plan is.'), []);
});
test('S30: step 3\'s guard still holds', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), 'These three are the order\'s own conditions. Step 3\'s guard still holds each story for itself: its interview closed and its departures settled ("The departures").'), []);
});
test('S20: every story that may start is worked on in the same pass', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), '**Every story that may start is worked on in the same pass.**',
    'wait for no review of one before writing the next',
    'Their interview questions went out in one round'), []);
});
test('S21: the released stories start together in the next pass', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), 'the stories whose waits are now all released start together in the next pass',
    'The next pass begins once the reviews delegated in the current pass have all come back.'), []);
});
test('S22: a passed story does not wait for its dependents', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), 'It does not wait for the stories that wait on it.'), []);
});
test('S22b: nor does its plan gate, with a design doc or without', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), 'and so does one whose type writes no design doc: each story that still waits is named to the reviewer there as held'), []);
});
test('S37: a story held at step 1 still holds', { skip: 'red-test-AC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), '**A story held at step 1 still holds the stories that wait on it.**',
    'it has no design to pass until it is back from shaping. Say so.'), []);
});
test('S23: a started story is not held again', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(WHO), '**The order holds a story only before it starts step 3',
    'A story that already has a design doc or technical criteria is not held again',
    'a RETURN at its plan gate, a re-plan'), []);
});
test('S44: "Who may start" is these paragraphs and no other', { skip: 'red-test-AC-2: PI has no section "Planning order"' }, () => {
  // LWY-421.3 adds ", or by a halt (below)" to the last bullet's opening: those words and no others.
  const mine = held(WHO).map((b) => b.replace('- **The order holds a story only before it starts step 3, or by a halt (below).**',
    '- **The order holds a story only before it starts step 3.**'));
  assert.deepEqual(without(mine, [
    ['- A story that has passed its design review', '- **A question open on one story'],
    ['- **The order holds a story', '**A story halted'],
    ['**A story halted', '**Nothing more is written'],
    ['**Nothing more is written', '**A halted story'],
  ]), WHO_TEXT);
});

// On resume.
test('S25a: no comment yet', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(RESUME), '**With more than one story** and no `# Planning order` comment on the Plan record, a session ended before it was posted: find the order and post it now'), []);
});
test('S25h: nothing is posted before the section runs', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(RESUME), 'Nothing is posted before this section runs, as its first paragraph says.'), []);
});
test('S25b: a comment and the design reviews', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(RESUME), 'With one, read the latest and each story\'s `# Design review:` comments',
    'and the shared contract\'s review where the plan has one',
    'work out again who may start, and say it',
    'nothing is carried from the earlier session'), []);
});
test('S25c: a story the comment does not name', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(RESUME), 'A story of the session the latest comment does not name was added since: post a new one.'), []);
});
test('S25d: an answer newer than the comment', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(RESUME), 'Where an escalation of the interview was answered after the latest comment was posted, find the order again with that answer',
    'post a new one where a wait was added, removed or settled'), []);
});
test('S25e: one story is held by a line that names it', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(RESUME), '**With one story to plan**, read the latest `# Planning order` comment on its project\'s Plan record, where there is one: a line that names the story as waiting or halted holds it',
    'with no such line, or no comment, it is planned as before'), []);
});
test('S25f: a line whose answer is in is found again, whatever the dates', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(RESUME), '**With one story or several**, whatever the dates of the comment and the answers: where a line that holds a story of this session waits on an answer that is in',
    'find that story\'s lines again and post a new comment'), []);
});
test('S25f2: so is one that no longer meets the conditions', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(RESUME), 'or an answer of the interview or a `## Names` change shows that line no longer meets the four conditions'), []);
});
test('S25g: a session of one story adds no wait for another', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(missing(sub(RESUME), 'It is the one comment a session of one story posts, and there it adds no wait for another story.'), []);
});
test('S45: "On resume" is this paragraph and no other', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(held(RESUME), RESUME_TEXT);
});

// The places outside the section.
test('S26: step 0 reads where the order stands', { skip: 'red-test-TC-1: step 0, item 4, says nothing of the order' }, () => {
  assert.deepEqual(missing(section(skill(), '## 0. '), 'the fixes it names in tasks come after the pass. With more than one story to plan, or one story of a project whose Plan record has a `# Planning order` comment, read where the planning order stands as well ("Planning order", "On resume"). Count its coverage reports'), []);
});
test('S27: the reviewer and run do not name the section PI has', { skip: 'red-test-TC-1: PI has no section "Planning order"' }, () => {
  assert.deepEqual(['agents/sdlc-divergence-reviewer.md', 'skills/run/SKILL.md', PI].map((f) => /planning order/i.test(read(f))),
    [false, false, true]);
});
test('S28: "Done when" has the sentence, between these two', { skip: 'red-test-TC-1: "Done when" says nothing of the order' }, () => {
  assert.deepEqual(missing(section(skill(), '## Done when'), 'every line in force of it settled ("The departures"). Where more than one story was planned together, the Plan record has a `# Planning order` comment, posted before the first design doc, and nothing was written for a story while the comment in force named it as waiting or halted and that wait was not released, but for a wait named after the story had started step 3 and for the two things a halted story still gets: a design review of it already delegated is posted, and a `TC-n` of it that a review of the shared contract returns is corrected. Every planned story has its *Technical criteria*'), []);
});
test('S28b: a wait named after a story started does not count there', { skip: 'red-test-TC-1: "Done when" says nothing of the order' }, () => {
  assert.deepEqual(missing(section(skill(), '## Done when'), 'but for a wait named after the story had started step 3'), []);
});
test('S28c: nor what a halted story still gets', { skip: 'red-test-TC-3: "Done when" says nothing of the order' }, () => {
  assert.deepEqual(missing(section(skill(), '## Done when'), 'and for the two things a halted story still gets: a design review of it already delegated is posted, and a `TC-n` of it that a review of the shared contract returns is corrected'), []);
});
test('S29: PROCESS\'s plan row ends with the sentence', { skip: 'red-test-AC-1: the plan row says nothing of the order' }, () => {
  const row = (lead) => read('PROCESS.md').split('\n').find((l) => l.startsWith(`| ${lead} |`)) ?? '';
  assert.ok(norm(row('`plan`')).endsWith('its verdict decides inside this step ("The plan gate"). With more than one story it first posts the planning order on the Plan record, and plans the stories the others build on before the rest (`plan-implementation`, "Planning order"). |'), 'the plan row does not end so');
});
test('S29b: PROCESS "Records" has the planning order', { skip: 'red-test-AC-1: no such row' }, () => {
  assert.equal(section(read('PROCESS.md'), '## Records').split('\n').map(norm).find((l) => l.startsWith('| planning order |')),
    '| planning order | a comment on the Plan record by `<alias>/planner` opening `# Planning order`: which story waits on which and for what thing, which waits on an open answer and which is halted; the latest is in force, in every session that plans a story it names |');
});
test('S36: neither table has a row for the order, which step 0\'s item 4 names', { skip: 'red-test-TC-3: step 0, item 4, says nothing of the order' }, () => {
  const zero = section(skill(), '## 0. ');
  const start = zero.slice(zero.indexOf('4. **Start where shaping ends.**'), zero.indexOf('A story at the plan step that already has tasks'));
  const rows = [start, section(skill(), '### Where it stands, from Leeway alone')]
    .flatMap((part) => part.split('\n').filter((l) => /^\s*\|/.test(l)));
  assert.deepEqual([/planning order/i.test(norm(zero)), rows.length > 10, rows.filter((l) => /planning order/i.test(l))], [true, true, []]);
});
test('S40: "When" says what the file is written from', { skip: 'red-test-TC-3: "When" says nothing of it' }, () => {
  assert.deepEqual(missing(when(), 'The file is written from what the stories\' bodies, the answers so far and the code fix.',
    'A name only an open answer would add or change is not waited for: it comes into the file as a change'), []);
});
test('S47: "When" is these sentences and no other', { skip: 'red-test-TC-3: the old "When" paragraph' }, () => {
  assert.equal(when(), WHEN_TEXT);
});
