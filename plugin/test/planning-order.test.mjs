// LWY-421: with more than one story to plan, the stories the others build on are planned and reviewed first and
// everything else together. The pins are those of docs/archive/lwy-421-planning-a-large-project-starts-with-a-t.md,
// "The pins"; S41 to S48 hold each new place whole. Where a later story of LWY-421 adds to such a place, the gap is
// keyed on the words its addition opens with.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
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
test('S1: the section stands after the interview, before the shared contract and step 3', () => {
  const headings = skill().split('\n').filter((l) => l.startsWith('## ') || l === '### Close it');
  const at = headings.indexOf('## Planning order');
  assert.deepEqual(headings.slice(at - 1, at + 3).map((h) => h.split(',')[0]),
    ['### Close it', '## Planning order', '## The shared contract', '## 3. Write the design doc']);
});
test('S46: its subsections are these, in this order', () => {
  const headings = whole().split('\n').filter((l) => l.startsWith('### '));
  // LWY-421.2's subsection is left out only in its own place, after "Who may start".
  assert.deepEqual(headings.filter((l, i) => !(l === SIBLING && headings[i - 1] === '### ' + WHO)),
    ['### ' + FIND, '### ' + POST, '### ' + WHO, '### ' + RESUME]);
});
test('S48: the section holds no table', () => {
  assert.deepEqual(whole().split('\n').filter((l) => /^\s*\|/.test(l)), []);
});

// The opening: which stories count, when it runs, which waits bind.
test('S2: it runs once every story is past step 1 or held there', () => {
  assert.deepEqual(missing(opening(), 'This section runs once every story of the session has passed step 1 or is held there'), []);
});
test('S2b: a new order is among the stories this session plans', () => {
  assert.deepEqual(missing(opening(), 'A new order is found among the stories this session plans.',
    'A `cancelled` issue is not counted, and the Plan record is not a story.',
    'planned already or not started, is not counted and adds no wait'), []);
});
test('S3: each story that passed is closed, or has its list posted and its first round asked', () => {
  assert.deepEqual(missing(opening(), 'each story that passed has its `# Interview closed`, or has its `# Departures` list posted and every question of its first round asked'), []);
});
test('S3e: held questions are left out, in the section', () => {
  assert.deepEqual(missing(opening(), 'asked, but for the ones it holds for a later round'), []);
});
test('S3f: held questions are left out, in "When"', () => {
  assert.deepEqual(missing(when(), 'asked, but for the ones it holds for a later round'), []);
});
test('S3b: it does not wait for the answers', () => {
  assert.deepEqual(missing(opening(), 'It does not wait for the round\'s answers.'), []);
});
test('S3c: nothing of step 3 before the comment names the story', () => {
  assert.deepEqual(missing(opening(), 'In a session of more than one story, nothing of step 3 is written for a story before a `# Planning order` comment names it.'), []);
});
test('S4: with one story no order is found or posted', () => {
  assert.deepEqual(missing(opening(), '**With one story to plan no planning order is found or posted**',
    'it is planned as before, unless the comment in force on its project\'s Plan record names it'), []);
});
test('S4b: a named single story keeps its lines up', () => {
  assert.deepEqual(missing(opening(), 'Then that comment is read, and its lines for that story are kept up'), []);
});
test('S32: a wait in force binds every session', () => {
  assert.deepEqual(missing(opening(), '**A wait the `# Planning order` comment in force names binds every session.**',
    'alone or with others',
    'until the story it waits on has passed or has left the project'), []);
});
test('S5: the order is never asked, and nothing in the section reads as a raise', () => {
  // The pattern is RAISE_AT of skills-wait.test.mjs.
  assert.deepEqual([missing(opening(), '**The order is never asked.** No escalation and no question in the session asks whether to plan a story first, or in which order.'),
    norm(whole()).match(/escalation raise|\b[Rr]aises? (it|them|one|each|every|that|this|its|the|an|a|all)\b/g)], [[], null]);
});
test('S41: the opening is these paragraphs and no other', () => {
  assert.deepEqual(blocks(opening().split('\n').slice(1).join('\n')), OPENING);
});

// Which story waits on which.
test('S6: B waits on A only when all four hold, and the list has four', () => {
  assert.deepEqual([missing(sub(FIND), 'Story B **waits on** story A only when all four hold'), bullets(FIND).length], [[], 4]);
});
test('S7a: A defines what B reads or changes', () => {
  assert.deepEqual(missing(bullet(1), 'A defines a thing, and B reads or changes that thing',
    'Two stories that both change a thing that already exists do not wait on each other for it'), []);
});
test('S7b: a dependency nobody can name holds nothing', () => {
  assert.deepEqual(missing(bullet(2), 'A dependency that cannot be named holds nothing back'), []);
});
test('S7c: A does not build on B as well', () => {
  assert.deepEqual(missing(bullet(3), 'A does not build on B as well, directly or through other stories.'), []);
});
test('S7c2: a ring of any length is planned together', () => {
  assert.deepEqual(missing(bullet(3), 'two of them or a ring of any length (A for B, B for C, C for A), are planned together: no story of the ring waits on another of it, and the names they share go in the shared contract'), []);
});
test('S7c3: a repeated line counts, so no new wait closes a ring with it', () => {
  assert.deepEqual(missing(bullet(3), 'A wait or a halt that a new comment repeats ("Post it, and say it") counts here too, as the held story building on the one it waits on or is halted for: no new wait or halt closes a ring with it'), []);
});
test('S7d: a passed story holds nothing', () => {
  assert.deepEqual(missing(bullet(4), 'A has not passed ("Who may start"), and A is a story this session plans or the comment in force already has a line that names B and A',
    'A story that has passed holds nothing back.'), []);
});
test('S7e: a story the session does not plan holds only by a line in force', () => {
  assert.deepEqual(missing(bullet(4), 'Neither does a story this session does not plan, unless the comment in force has that line.'), []);
});
test('S8: size holds no story back', () => {
  assert.deepEqual(missing(sub(FIND), '**Size holds no story back**'), []);
});
test('S9: one story at a time is never the default', () => {
  assert.deepEqual(missing(sub(FIND), 'one story at a time is never the default'), []);
});
test('S38: an order that hangs on an open answer waits on it', () => {
  assert.deepEqual(missing(sub(FIND), '**An order that hangs on an open answer.**',
    'would have a story define a thing that another story reads or changes',
    'the second story waits on that answer'), []);
});
test('S38b: only where the option and the thing can be named', () => {
  assert.deepEqual(missing(sub(FIND), 'and the option and the thing can each be named in one line'), []);
});
test('S38c: a question that changes no wait holds no other story', () => {
  assert.deepEqual(missing(sub(FIND), 'An open question whose options would change no wait holds no other story back.'), []);
});
test('S10: the Names table says the same', () => {
  assert.deepEqual(missing(sub(FIND), 'Where the table and the order disagree, one of them is wrong: correct it before any design doc is written.',
    '*Read by*',
    '*Written by*'), []);
});
test('S42: "Find what each story builds on" is these paragraphs and no other', () => {
  assert.deepEqual(held(FIND), FIND_TEXT);
});

// The comment.
test('S11: the planner posts it on the Plan record', () => {
  assert.deepEqual(missing(sub(POST), 'on the Plan record, as `<alias>/planner`, with a body opening `# Planning order`'), []);
});
test('S12: its lines', () => {
  assert.deepEqual(missing(sub(POST), '`<B> waits on <A>: <the thing A defines that B reads or changes>`',
    'a first line naming the stories that wait on nothing: each starts now, or as soon as its own interview is closed',
    'one line naming the stories held at step 1',
    'No story waits on another: all are planned together.'), []);
});
test('S12b: the line of a wait on an answer', () => {
  assert.deepEqual(missing(sub(POST), 'one line per story whose order hangs on an open answer',
    '`<B> waits on the answer to <ref> eN: <A> would define <the thing>`'), []);
});
test('S12c: every line names its stories by ref', () => {
  assert.deepEqual(missing(sub(POST), 'Every line names each of its stories by its ref'), []);
});
test('S13: the session says the same lines', () => {
  assert.deepEqual(missing(sub(POST), 'Say the same lines in the session.'), []);
});
test('S14: the shared contract comes before any story', () => {
  assert.deepEqual(missing(sub(POST), '**The shared contract comes before any story.**',
    'no story starts step 3 before it has passed'), []);
});
test('S14b: the contract is written after the order', () => {
  assert.deepEqual(missing(sub(POST), 'it is written and reviewed after this comment is posted'), []);
});
test('S14c: "When" posts the order first', () => {
  assert.deepEqual(missing(when(), 'In a session of more than one story the planning order is posted first ("Planning order").'), []);
});
test('S15a: the latest is in force, and a changed set of stories makes a new one', () => {
  assert.deepEqual(missing(sub(POST), '**The latest `# Planning order` comment is in force.** Post a new one, never an edit, in three cases only',
    'the set of stories changed (one was added, one was `cancelled` or left the project, or one came back from shaping)'), []);
});
test('S15b: a changed Names writer or reader makes a new one', () => {
  assert.deepEqual(missing(sub(POST), 'the shared contract\'s `## Names` table now names a different writer or reader'), []);
});
test('S15c: an answer that changes a wait makes a new one', () => {
  assert.deepEqual(missing(sub(POST), 'an answer of the interview added a wait, removed one, or settled a line that waited on it'), []);
});
test('S33: a new comment repeats every line but three kinds', () => {
  assert.deepEqual(missing(sub(POST), '**A new comment repeats every line of the one before it**, whichever session posted that one and whether or not this session plans its stories, but for three kinds'), []);
});
test('S33b: a line goes once passed or left', () => {
  assert.deepEqual(missing(sub(POST), 'A line goes when the story it waits on or is halted for has passed, or a story it names has left the project.'), []);
});
test('S33d: a line whose answer is in goes', () => {
  assert.deepEqual(missing(sub(POST), 'A line that waited on an answer goes, or becomes a wait, once that answer is in.'), []);
});
test('S33e: a wait that no longer meets the conditions goes', () => {
  assert.deepEqual(missing(sub(POST), 'A wait or a halt goes when the answer or the `## Names` change this comment is posted for shows it no longer meets the four conditions'), []);
});
test('S33f: a ring made by an answer drops the line', () => {
  assert.deepEqual(missing(sub(POST), 'where an answer makes two stories define things for each other, the line between them goes and neither is halted'), []);
});
test('S33g: only a session that plans the held story drops the last two', () => {
  assert.deepEqual(missing(sub(POST), 'The last two are for a session that plans the story the line holds; any other session repeats the line.'), []);
});
test('S24: it is not the build order', () => {
  assert.deepEqual([missing(sub(POST), '**It is not the build order.** It adds no blocking relation between stories or between tasks, and `run` reads none of it.'),
    norm(whole()).match(/dependency add|--step|--status/g)], [[], null]);
});
test('S43: "Post it, and say it" is these paragraphs and no other', () => {
  assert.deepEqual(without(held(POST), [['- one line per story whose order hangs', '- one line per halted story']]), POST_TEXT);
});

// Who may start.
test('S16: the shared contract has passed', () => {
  assert.deepEqual(missing(sub(WHO), 'that contract has passed its review',
    '`# Shared contract review:`'), []);
});
test('S17: every story it waits on has passed, by its design review', () => {
  assert.deepEqual(missing(sub(WHO), 'every story it waits on, by the latest `# Planning order` comment, has passed or has left the project',
    'when its design has passed',
    '"The design review"',
    '`# Design review:`'), []);
});
test('S18: or is past the plan step', () => {
  assert.deepEqual(missing(sub(WHO), 'or when it is past the plan step: at its plan gate or later, or at `ready` or later on a type that has no plan gate'), []);
});
test('S18b: as a story with no design doc is', () => {
  assert.deepEqual(missing(sub(WHO), 'The second is how a story whose type writes no design doc passes, with technical criteria or without'), []);
});
test('S18c: and a story at its gate from before design reviews', () => {
  assert.deepEqual(missing(sub(WHO), 'and a story that reached its plan gate before design reviews were made'), []);
});
test('S34: a story has left the project', () => {
  assert.deepEqual(missing(sub(WHO), 'A story has left the project when it is `cancelled` or is no longer an issue of this project.'), []);
});
test('S35: a waiting story moved away is not held', () => {
  assert.deepEqual(missing(sub(WHO), 'A story a person moved to another project is read against that project\'s Plan record: a line named here no longer holds it.'), []);
});
test('S39: no line waits on an answer', () => {
  assert.deepEqual(missing(sub(WHO), 'the latest comment gives it no line that waits on an answer',
    'Such a line goes when its answer is in and a new comment is posted'), []);
});
test('S19a: a returned story holds only its dependents', () => {
  assert.deepEqual(missing(sub(WHO), 'A story whose latest design review reads RETURN keeps the stories that wait on it waiting, and only those'), []);
});
test('S19b: so does a design out of rounds', () => {
  assert.deepEqual(missing(sub(WHO), 'while its design is out of rounds and the person is asked how to go on (step 3, "Out of rounds")'), []);
});
test('S19c: and one the person stopped', () => {
  assert.deepEqual(missing(sub(WHO), 'after the answer *Stop planning it*, until a person asks to plan it again'), []);
});
test('S19d: a review once more decides like any other', () => {
  assert.deepEqual(missing(sub(WHO), 'After *Review the design once more* its new window decides, as for any story.'), []);
});
test('S19e: the session says who waits on whom', () => {
  assert.deepEqual(missing(sub(WHO), 'Say which story waits on which each time you report where the plan is.'), []);
});
test('S30: step 3\'s guard still holds', () => {
  assert.deepEqual(missing(sub(WHO), 'These three are the order\'s own conditions. Step 3\'s guard still holds each story for itself: its interview closed and its departures settled ("The departures").'), []);
});
test('S20: every story that may start is worked on in the same pass', () => {
  assert.deepEqual(missing(sub(WHO), '**Every story that may start is worked on in the same pass.**',
    'wait for no review of one before writing the next',
    'Their interview questions went out in one round'), []);
});
test('S21: the released stories start together in the next pass', () => {
  assert.deepEqual(missing(sub(WHO), 'the stories whose waits are now all released start together in the next pass',
    'The next pass begins once the reviews delegated in the current pass have all come back.'), []);
});
test('S22: a passed story does not wait for its dependents', () => {
  assert.deepEqual(missing(sub(WHO), 'It does not wait for the stories that wait on it.'), []);
});
test('S22b: nor does its plan gate, with a design doc or without', () => {
  assert.deepEqual(missing(sub(WHO), 'and so does one whose type writes no design doc: each story that still waits is named to the reviewer there as held'), []);
});
test('S37: a story held at step 1 still holds', () => {
  assert.deepEqual(missing(sub(WHO), '**A story held at step 1 still holds the stories that wait on it.**',
    'it has no design to pass until it is back from shaping. Say so.'), []);
});
test('S23: a started story is not held again', () => {
  assert.deepEqual(missing(sub(WHO), '**The order holds a story only before it starts step 3',
    'A story that already has a design doc or technical criteria is not held again',
    'a RETURN at its plan gate, a re-plan'), []);
});
test('S44: "Who may start" is these paragraphs and no other', () => {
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
test('S25a: no comment yet', () => {
  assert.deepEqual(missing(sub(RESUME), '**With more than one story** and no `# Planning order` comment on the Plan record, a session ended before it was posted: find the order and post it now'), []);
});
test('S25h: nothing is posted before the section runs', () => {
  assert.deepEqual(missing(sub(RESUME), 'Nothing is posted before this section runs, as its first paragraph says.'), []);
});
test('S25b: a comment and the design reviews', () => {
  assert.deepEqual(missing(sub(RESUME), 'With one, read the latest and each story\'s `# Design review:` comments',
    'and the shared contract\'s review where the plan has one',
    'work out again who may start, and say it',
    'nothing is carried from the earlier session'), []);
});
test('S25c: a story the comment does not name', () => {
  assert.deepEqual(missing(sub(RESUME), 'A story of the session the latest comment does not name was added since: post a new one.'), []);
});
test('S25d: an answer newer than the comment', () => {
  assert.deepEqual(missing(sub(RESUME), 'Where an escalation of the interview was answered after the latest comment was posted, find the order again with that answer',
    'post a new one where a wait was added, removed or settled'), []);
});
test('S25e: one story is held by a line that names it', () => {
  assert.deepEqual(missing(sub(RESUME), '**With one story to plan**, read the latest `# Planning order` comment on its project\'s Plan record, where there is one: a line that names the story as waiting or halted holds it',
    'with no such line, or no comment, it is planned as before'), []);
});
test('S25f: a line whose answer is in is found again, whatever the dates', () => {
  assert.deepEqual(missing(sub(RESUME), '**With one story or several**, whatever the dates of the comment and the answers: where a line that holds a story of this session waits on an answer that is in',
    'find that story\'s lines again and post a new comment'), []);
});
test('S25f2: so is one that no longer meets the conditions', () => {
  assert.deepEqual(missing(sub(RESUME), 'or an answer of the interview or a `## Names` change shows that line no longer meets the four conditions'), []);
});
test('S25g: a session of one story adds no wait for another', () => {
  assert.deepEqual(missing(sub(RESUME), 'It is the one comment a session of one story posts, and there it adds no wait for another story.'), []);
});
test('S45: "On resume" is this paragraph and no other', () => {
  assert.deepEqual(held(RESUME), RESUME_TEXT);
});

// The places outside the section.
test('S26: step 0 reads where the order stands', () => {
  assert.deepEqual(missing(section(skill(), '## 0. '), 'the fixes it names in tasks come after the pass. With more than one story to plan, or one story of a project whose Plan record has a `# Planning order` comment, read where the planning order stands as well ("Planning order", "On resume"). Count its coverage reports'), []);
});
test('S27: the reviewer and run do not name the section PI has', () => {
  assert.deepEqual(['agents/sdlc-divergence-reviewer.md', 'skills/run/SKILL.md', PI].map((f) => /planning order/i.test(read(f))),
    [false, false, true]);
});
test('S28: "Done when" has the sentence, between these two', () => {
  assert.deepEqual(missing(section(skill(), '## Done when'), 'every line in force of it settled ("The departures"). Where more than one story was planned together, the Plan record has a `# Planning order` comment, posted before the first design doc, and nothing was written for a story while the comment in force named it as waiting or halted and that wait was not released, but for a wait named after the story had started step 3 and for the two things a halted story still gets: a design review of it already delegated is posted, and a `TC-n` of it that a review of the shared contract returns is corrected. Every planned story has its *Technical criteria*'), []);
});
test('S28b: a wait named after a story started does not count there', () => {
  assert.deepEqual(missing(section(skill(), '## Done when'), 'but for a wait named after the story had started step 3'), []);
});
test('S28c: nor what a halted story still gets', () => {
  assert.deepEqual(missing(section(skill(), '## Done when'), 'and for the two things a halted story still gets: a design review of it already delegated is posted, and a `TC-n` of it that a review of the shared contract returns is corrected'), []);
});
test('S29: PROCESS\'s plan row ends with the sentence', () => {
  const row = (lead) => read('PROCESS.md').split('\n').find((l) => l.startsWith(`| ${lead} |`)) ?? '';
  assert.ok(norm(row('`plan`')).endsWith('its verdict decides inside this step ("The plan gate"). With more than one story it first posts the planning order on the Plan record, and plans the stories the others build on before the rest (`plan-implementation`, "Planning order"). |'), 'the plan row does not end so');
});
test('S29b: PROCESS "Records" has the planning order', () => {
  assert.equal(section(read('PROCESS.md'), '## Records').split('\n').map(norm).find((l) => l.startsWith('| planning order |')),
    '| planning order | a comment on the Plan record by `<alias>/planner` opening `# Planning order`: which story waits on which and for what thing, which waits on an open answer and which is halted; the latest is in force, in every session that plans a story it names |');
});
test('S36: neither table has a row for the order, which step 0\'s item 4 names', () => {
  const zero = section(skill(), '## 0. ');
  const start = zero.slice(zero.indexOf('4. **Start where shaping ends.**'), zero.indexOf('A story at the plan step that already has tasks'));
  const rows = [start, section(skill(), '### Where it stands, from Leeway alone')]
    .flatMap((part) => part.split('\n').filter((l) => /^\s*\|/.test(l)));
  assert.deepEqual([/planning order/i.test(norm(zero)), rows.length > 10, rows.filter((l) => /planning order/i.test(l))], [true, true, []]);
});
test('S40: "When" says what the file is written from', () => {
  assert.deepEqual(missing(when(), 'The file is written from what the stories\' bodies, the answers so far and the code fix.',
    'A name only an open answer would add or change is not waited for: it comes into the file as a change'), []);
});
test('S47: "When" is these sentences and no other', () => {
  assert.equal(when(), WHEN_TEXT);
});

// LWY-421.3: the stories an open question does not hold are worked on, and a started story can be halted.
const waitThenRead = () => section(skill(), '### Wait, then read');
const waitBlocks = () => blocks(waitThenRead().split('\n').slice(1).join('\n'));
// The new paragraph, or nothing.
const openPara = () => waitBlocks().find((b) => b.startsWith('**While a question is open')) ?? '';

const PARA_TEXT =
  '**While a question is open, the stories it does not hold are worked on first.** Start every wait of ' +
  'the round before any of that work. That is so for a design review\'s questions too, in place of the ' +
  'later start "The design review" gives them. An open question holds a story in two cases: its ' +
  'escalation is on that story; or its escalation is on the Plan record or on a sibling and names that ' +
  'story, as a shared question does, or a `Held on` of that story names it. Nothing is written for a ' +
  'story an open question holds: no design doc, no technical criteria and no task. Three things are ' +
  'still done for it. A `TC-n` of it that a review of the shared contract returns is corrected, so the ' +
  'contract can pass. A report of a review already delegated that covers it is still posted when it ' +
  'comes back. And where a person reopened a line of it and has answered, that answer is written and ' +
  'replied to as step 8, "The QUESTIONs", says, unless the story is halted: the question they answered ' +
  'holds nothing any more, and nothing else is written for the story. "The shared contract" leaves a ' +
  'held story out of everything else it reads again and brings in line. Once no open question and no ' +
  'halt holds it, on resume too, its design doc, its technical criteria and its tasks are read against ' +
  'the file as it stands and brought in line, before anything more is written for it. Where step 8 runs ' +
  'for other stories, a held story with no finished task list is named to the reviewer there as held. ' +
  'What must be done before a story may start is done too: the planning order is posted, and the shared ' +
  'contract is written and reviewed. Every other story that may start ("Planning order", "Who may ' +
  'start") is worked on as far as it goes with no answer: to its next question, or to the end of its ' +
  'plan. **What an answer starts is read story by story.** The escalations that went out together are ' +
  'waited on together (`PROCESS.md`, "Escalations go out in rounds"), and each story reads only the ' +
  'ones that hold it: a shared question belongs to the round of each story it names. Once every one ' +
  'that holds a story is answered, that story carries on, whatever is still open for another story. The ' +
  'planning order takes each answer as it comes: the line it settles, or the halt it makes, is posted ' +
  'without waiting for any other answer. Say which stories go on while which question is open. A wait ' +
  'that exits during that work is acted on once the write in hand is done, before the next write for ' +
  'any story. When none of that work is left, do no other work of this plan until a wait exits. Where ' +
  'no wait starts (`wait: stop`), do that work first and then act as for exit 2. This holds in every ' +
  'round, the interview\'s first one too: a story with no question open, that may start, starts while ' +
  'another story\'s question is open, and an answer that later shows it to build on another story halts ' +
  'it ("Planning order", "Who may start").';
const BULLET_TEXT =
  '- **A question open on one story holds that story, the stories that wait on it and the stories that ' +
  'wait on its answer, and no other.** The rest of the pass goes on first, and the session waits after ' +
  '("Wait, then read").';
const HALT_LINE =
  '- one line per halted story, `<B> is halted for <A>: <the thing A defines that B reads or changes>`;';
const HALT_TEXT = [
  '**A story halted on an answer.** A story may have started step 3 before an answer of the round ' +
    'was in. Where an answer of the interview, in any round, shows that a story that has started ' +
    'reads or changes a thing another story defines, by the four conditions of "Find what each story ' +
    'builds on", the started story is halted: post a new `# Planning order` comment with its line, ' +
    'and say so in the session. A story at its plan gate or past it is not halted: for it the new ' +
    'name is a change to the shared contract and nothing more ("The shared contract", "A change is ' +
    'made in the file first").',
  '**Nothing more is written for a halted story, and nothing written for it is taken back.** Its ' +
    'design doc, its technical criteria, its design reviews and its tasks stay as they are: none is ' +
    'deleted, and none is rewritten while it is halted. No design review of it is delegated, no task ' +
    'of it is created or changed, and it is not taken to its plan gate. Where step 8 runs for other ' +
    'stories, it is named to the reviewer there as held. It stays halted while the story it is halted ' +
    'for has not passed: through that story\'s returned rounds, a design out of rounds and *Stop ' +
    'planning it*, as a waiting story does. Say which story is halted for which each time you report ' +
    'where the plan is. A design review of it that was already delegated is posted when it comes ' +
    'back, and nothing of it is sorted, asked, replied to or applied until the story goes on. "The ' +
    'shared contract" leaves a halted story out of everything it reads again and brings in line until ' +
    'then, on a change, on a PASS and after a correction alike: the row is written, and the story is ' +
    'brought in line when it goes on. A line of it that a person reopens is asked and waited on, and ' +
    'its answer is put in the plan only once the story goes on: until then step 0\'s table passes over ' +
    'a reopened line of it that has its answer. One thing is still done for it: a `TC-n` of it that a ' +
    'review of the contract returns is corrected as that section says, so the contract can pass.',
  '**A halted story goes on when the story it is halted for has passed or has left the project**, ' +
    'or when its line is gone from the latest `# Planning order` comment, read from that comment and ' +
    'that story\'s own comments, on resume too. A pass of that story after the latest comment that ' +
    'holds the line ends the halt for good, whatever happens to that story later: a new comment does ' +
    'not repeat the line, and only a halt posted after that pass holds the story again. Read its ' +
    'design doc, its technical criteria and its tasks again against the shared contract as it stands, ' +
    'and bring them in line: every shared name spelled as its row does, and the file cited. Then it ' +
    'carries on from where step 3, "The design review", finds it: with no design review yet, its ' +
    'design is reviewed; with one that passed, its tasks follow. Where its type writes no design doc ' +
    'there is none to review, and its tasks follow.',
];
// Where the three paragraphs on a halted story begin in "Who may start".
const haltAt = () => held(WHO).findIndex((b) => b.startsWith('**A story halted'));

test('W1: the paragraph stands between "only the answer is an answer" and whose skill acts on it', () => {
  const all = waitBlocks();
  const at = all.findIndex((b) => b.startsWith('**While a question is open, the stories it does not hold are worked on first.**'));
  assert.deepEqual([at >= 0, all[at - 1]?.endsWith('an edited description is not.'),
    all[at + 1]?.startsWith('**An answer is acted on under the skill')], [true, true, true]);
});
test('W2: every wait is started before the work', () => {
  assert.deepEqual(missing(openPara(), 'Start every wait of the round before any of that work.'), []);
});
test('W2b: a design review\'s questions wait the same way', () => {
  assert.deepEqual(missing(openPara(), 'That is so for a design review\'s questions too, in place of the later start "The design review" gives them.'), []);
});
test('W3a: a question on a story holds it', () => {
  assert.deepEqual(missing(openPara(), 'An open question holds a story in two cases: its escalation is on that story'), []);
});
test('W3b: so does one elsewhere that names it, or that its Held on names', () => {
  assert.deepEqual(missing(openPara(), 'or its escalation is on the Plan record or on a sibling and names that story, as a shared question does, or a `Held on` of that story names it.'), []);
});
test('W4: nothing is written for a held story', () => {
  assert.deepEqual(missing(openPara(), 'Nothing is written for a story an open question holds: no design doc, no technical criteria and no task.'), []);
});
test('W4b: but a TC-n the contract review returns', () => {
  assert.deepEqual(missing(openPara(),
    'Three things are still done for it.',
    'A `TC-n` of it that a review of the shared contract returns is corrected, so the contract can pass.'), []);
});
test('W4c: the plan gate of the others is told of a held story', () => {
  assert.deepEqual(missing(openPara(), 'Where step 8 runs for other stories, a held story with no finished task list is named to the reviewer there as held.'), []);
});
test('W4d: the contract\'s re-reads leave a held story out', () => {
  assert.deepEqual(missing(openPara(), '"The shared contract" leaves a held story out of everything else it reads again and brings in line.'), []);
});
test('W4e: it is brought in line once nothing holds it', () => {
  assert.deepEqual(missing(openPara(), 'Once no open question and no halt holds it, on resume too, its design doc, its technical criteria and its tasks are read against the file as it stands and brought in line, before anything more is written for it.'), []);
});
test('W4f: a reopened line\'s answer is still written', () => {
  assert.deepEqual(missing(openPara(), 'And where a person reopened a line of it and has answered, that answer is written and replied to as step 8, "The QUESTIONs", says, unless the story is halted: the question they answered holds nothing any more, and nothing else is written for the story.'), []);
});
test('W4g: a review already out is still posted', () => {
  assert.deepEqual(missing(openPara(), 'A report of a review already delegated that covers it is still posted when it comes back.'), []);
});
test('W5a: every other story that may start goes on', () => {
  assert.deepEqual(missing(openPara(), 'Every other story that may start ("Planning order", "Who may start") is worked on as far as it goes with no answer'), []);
});
test('W5b: to its next question or the end of its plan', () => {
  assert.deepEqual(missing(openPara(), 'to its next question, or to the end of its plan'), []);
});
test('W5c: what comes before any story is done too', () => {
  assert.deepEqual(missing(openPara(), 'What must be done before a story may start is done too: the planning order is posted, and the shared contract is written and reviewed.'), []);
});
test('W6: a wait that exits is acted on before the next write', () => {
  assert.deepEqual(missing(openPara(), 'A wait that exits during that work is acted on once the write in hand is done, before the next write for any story.'), []);
});
test('W7: with no work left the session does nothing else', () => {
  assert.deepEqual(missing(openPara(), 'When none of that work is left, do no other work of this plan until a wait exits.'), []);
});
test('W8: where no wait starts, the work comes before the turn ends', () => {
  assert.deepEqual(missing(openPara(), 'Where no wait starts (`wait: stop`), do that work first and then act as for exit 2.'), []);
});
test('W9: in every round, the interview\'s first one too', () => {
  assert.deepEqual(missing(openPara(),
    'This holds in every round, the interview\'s first one too',
    'a story with no question open, that may start, starts while another story\'s question is open',
    'an answer that later shows it to build on another story halts it'), []);
});
test('W9b: no round is excepted', () => {
  assert.deepEqual([openPara() !== '', norm(waitThenRead()).includes('one exception')], [true, false]);
});
test('W10: the wait sentence ends at "polling nothing"', () => {
  const text = norm(waitThenRead());
  assert.deepEqual([text.includes('polling nothing and doing no other work of this plan'),
    text.includes('each started as `HARNESS.md`, "Waiting for an answer", says, polling nothing. `<ref>` is')], [false, true]);
});
// A guard, not a red test: these three sentences stand as they are.
test('W11: the sentences of "Wait, then read" that stay', () => {
  assert.deepEqual(missing(waitThenRead(), '**A partly answered round is still open:** one answer of two starts nothing',
    'Where `HARNESS.md` says `wait: stop`, skip the wait and act at once as for exit 2',
    "Another story's wait that exits is acted on when it exits, whichever skill the session is in"), []);
});
test('W12: an answer is read story by story', () => {
  assert.deepEqual(missing(openPara(),
    '**What an answer starts is read story by story.**',
    'each story reads only the ones that hold it'), []);
});
test('W12b: a shared question counts for each story it names', () => {
  assert.deepEqual(missing(openPara(), 'a shared question belongs to the round of each story it names'), []);
});
test('W12c: a story does not wait for another story\'s answers', () => {
  assert.deepEqual(missing(openPara(), 'Once every one that holds a story is answered, that story carries on, whatever is still open for another story.'), []);
});
test('W12d: the planning order takes each answer as it comes', () => {
  assert.deepEqual(missing(openPara(), 'The planning order takes each answer as it comes: the line it settles, or the halt it makes, is posted without waiting for any other answer.'), []);
});
test('W13: the session says which stories go on', () => {
  assert.deepEqual(missing(openPara(), 'Say which stories go on while which question is open.'), []);
});
test('W14: the paragraph is these sentences and no other', () => {
  assert.equal(openPara(), PARA_TEXT);
});
test('S31: a question holds its story and those that wait on it or its answer', () => {
  assert.deepEqual(missing(sub(WHO),
    '**A question open on one story holds that story, the stories that wait on it and the stories that wait on its answer, and no other.**',
    'The rest of the pass goes on first, and the session waits after'), []);
});
test('S31b: the bullet, whole, after the passed story\'s and before the order\'s', () => {
  const all = held(WHO);
  const at = all.indexOf(BULLET_TEXT);
  assert.deepEqual([at >= 0, all[at - 1]?.startsWith('- A story that has passed its design review'),
    all[at + 1]?.startsWith('- **The order holds a story')], [true, true, true]);
});
test('H1: a halt is the one hold after step 3', () => {
  assert.deepEqual(missing(sub(WHO), '**The order holds a story only before it starts step 3, or by a halt (below).**'), []);
});
test('H2: the comment has a line for a halted story', () => {
  assert.deepEqual(missing(sub(POST),
    'one line per halted story',
    '`<B> is halted for <A>: <the thing A defines that B reads or changes>`'), []);
});
test('H2b: the line, whole, in its place', () => {
  const all = held(POST);
  const at = all.indexOf(HALT_LINE);
  assert.deepEqual([at >= 0, all[at - 1]?.startsWith('- one line per story whose order hangs'),
    all[at + 1]?.startsWith('- one line naming the stories held at step 1')], [true, true, true]);
});
test('H3: an answer that shows a started story to build on another halts it', () => {
  assert.deepEqual(missing(sub(WHO),
    '**A story halted on an answer.**',
    'Where an answer of the interview, in any round, shows that a story that has started reads or changes a thing another story defines',
    'the started story is halted: post a new `# Planning order` comment with its line, and say so in the session'), []);
});
test('H3b: only by the four conditions', () => {
  assert.deepEqual(missing(sub(WHO), 'by the four conditions of "Find what each story builds on"'), []);
});
test('H4: a story at its gate or past it is not halted', () => {
  assert.deepEqual(missing(sub(WHO),
    'A story at its plan gate or past it is not halted',
    'a change to the shared contract and nothing more'), []);
});
test('H5: nothing of it is deleted or rewritten', () => {
  assert.deepEqual(missing(sub(WHO),
    '**Nothing more is written for a halted story, and nothing written for it is taken back.**',
    'none is deleted, and none is rewritten while it is halted'), []);
});
test('H6: no review, no task, no gate', () => {
  assert.deepEqual(missing(sub(WHO), 'No design review of it is delegated, no task of it is created or changed, and it is not taken to its plan gate.'), []);
});
test('H6b: the plan gate of the others is told it is held', () => {
  assert.deepEqual(missing(sub(WHO), 'Where step 8 runs for other stories, it is named to the reviewer there as held.'), []);
});
test('H7: it stays halted while that story has not passed', () => {
  assert.deepEqual(missing(sub(WHO),
    'It stays halted while the story it is halted for has not passed',
    'a design out of rounds and *Stop planning it*, as a waiting story does'), []);
});
test('H8: the session says who is halted for whom', () => {
  assert.deepEqual(missing(sub(WHO), 'Say which story is halted for which each time you report where the plan is.'), []);
});
test('H9: it goes on once that story has passed or left', () => {
  assert.deepEqual(missing(sub(WHO),
    '**A halted story goes on when the story it is halted for has passed or has left the project**',
    'on resume too'), []);
});
test('H9b: or once its line is gone', () => {
  assert.deepEqual(missing(sub(WHO), 'or when its line is gone from the latest `# Planning order` comment'), []);
});
test('H9c: a pass ends the halt for good', () => {
  assert.deepEqual(missing(sub(WHO), 'A pass of that story after the latest comment that holds the line ends the halt for good, whatever happens to that story later: a new comment does not repeat the line, and only a halt posted after that pass holds the story again.'), []);
});
test('H10: it is read against the whole contract and brought in line', () => {
  assert.deepEqual(missing(sub(WHO),
    'Read its design doc, its technical criteria and its tasks again against the shared contract as it stands, and bring them in line',
    'every shared name spelled as its row does, and the file cited'), []);
});
test('H11: it carries on at its design review or its tasks', () => {
  assert.deepEqual(missing(sub(WHO), 'with no design review yet, its design is reviewed; with one that passed, its tasks follow'), []);
});
test('H11b: with no design doc, at its tasks', () => {
  assert.deepEqual(missing(sub(WHO), 'Where its type writes no design doc there is none to review, and its tasks follow.'), []);
});
test('H12: a review already out is posted, and nothing done with it', () => {
  assert.deepEqual(missing(sub(WHO), 'A design review of it that was already delegated is posted when it comes back, and nothing of it is sorted, asked, replied to or applied until the story goes on.'), []);
});
test('H12b: a halted story\'s reopened line waits', () => {
  assert.deepEqual(missing(sub(WHO), 'A line of it that a person reopens is asked and waited on, and its answer is put in the plan only once the story goes on: until then step 0\'s table passes over a reopened line of it that has its answer.'), []);
});
test('H13: the contract\'s re-reads leave it out', () => {
  assert.deepEqual(missing(sub(WHO),
    '"The shared contract" leaves a halted story out of everything it reads again and brings in line until then, on a change, on a PASS and after a correction alike',
    'the row is written, and the story is brought in line when it goes on'), []);
});
test('H13b: but a returned TC-n is corrected', () => {
  assert.deepEqual(missing(sub(WHO), 'One thing is still done for it: a `TC-n` of it that a review of the contract returns is corrected as that section says, so the contract can pass.'), []);
});
test('H14a: the halt, whole, follows the list', () => {
  const at = haltAt();
  assert.deepEqual([held(WHO)[at - 1]?.startsWith('- **The order holds a story'), held(WHO)[at]], [true, HALT_TEXT[0]]);
});
test('H14b: what is not written, whole', () => {
  assert.equal(held(WHO)[haltAt() + 1], HALT_TEXT[1]);
});
test('H14c: how it goes on, whole, and it ends the subsection', () => {
  assert.deepEqual(held(WHO).slice(haltAt() + 2), [HALT_TEXT[2]]);
});

// LWY-421.2: reviews due together are delegated in one turn, where the harness was measured to run them side by side.
const together = () => sub('Reviews due together run together');
const delegating = () => section(read('HARNESS.md'), '## Delegating to a named agent');
const SIDE_BY_SIDE = 'Delegations made in one message run side by side';
const TOGETHER_TEXT = [
  '**When more than one delegation to the divergence reviewer is due at the same time, make them in one turn**, ' +
    'each as its own fresh agent, whatever their modes: the design reviews of the stories of one pass, a plan gate ' +
    'beside them. This holds where `HARNESS.md`, "Delegating to a named agent", says that delegations made together ' +
    'run side by side. Gate each reply and post each report as its own section says, one story after another: you ' +
    'are still the single writer to Leeway. Delegate only once all that can be written without a review is written. ' +
    'A review can be out alone, or come back while another is still out: until every review that is out is back, ' +
    'write nothing but their reports. A wait that exits meanwhile is acted on once those reports are posted, before ' +
    'anything else is written, in place of the sooner time "Wait, then read" gives. Where `HARNESS.md` does not say so, or says ' +
    '`governed-marker: required`, delegate one after another, in the planning order. Delegating together changes ' +
    'nothing else of a delegation: each still passes what its own section lists and meets that section\'s ' +
    'preconditions. The interview already works this way: several stories share one round, and every question that ' +
    'depends on no other answer goes out together.',
];

test('T11: the subsection stands after "Who may start" and before "On resume"', { skip: 'red-test-AC-2: no subsection on reviews due together' }, () => {
  const headings = whole().split('\n').filter((l) => l.startsWith('### '));
  const at = headings.indexOf(SIBLING);
  assert.deepEqual([at >= 0, headings[at - 1], headings[at + 1]], [true, `### ${WHO}`, `### ${RESUME}`]);
});
test('T1: delegations due at the same time are made in one turn', { skip: 'red-test-AC-2: nothing says reviews due together are delegated in one turn' }, () => {
  assert.deepEqual(missing(together(), '**When more than one delegation to the divergence reviewer is due at the same time, make them in one turn**, each as its own fresh agent, whatever their modes'), []);
});
test('T2: only where the harness says side by side', { skip: 'red-test-TC-2: no condition on what the harness says of delegations made together' }, () => {
  assert.deepEqual(missing(together(),
    'This holds where `HARNESS.md`, "Delegating to a named agent", says that delegations made together run side by side.',
    'Where `HARNESS.md` does not say so',
    'delegate one after another, in the planning order'), []);
});
test('T3: and not where a governed marker is required', { skip: 'red-test-TC-2: a harness that requires a marker is not told to delegate one after another' }, () => {
  assert.deepEqual(missing(together(), 'or says `governed-marker: required`'), []);
});
test('T4: replies are gated and reports posted one story after another', { skip: 'red-test-TC-2: nothing keeps the planner the single writer beside reviews made together' }, () => {
  assert.deepEqual(missing(together(), 'Gate each reply and post each report as its own section says, one story after another: you are still the single writer to Leeway.'), []);
});
test('T4b: only reports are written while a review is out', { skip: 'red-test-TC-2: nothing holds the other writes while a review is still out' }, () => {
  assert.deepEqual(missing(together(), 'A review can be out alone, or come back while another is still out: until every review that is out is back, write nothing but their reports. A wait that exits meanwhile is acted on once those reports are posted, before anything else is written, in place of the sooner time "Wait, then read" gives.'), []);
});
test('T4c: all that needs no review is written before a delegation', { skip: 'red-test-AC-2: no order of work lets the reviews of a pass go out together' }, () => {
  assert.deepEqual(missing(together(), 'Delegate only once all that can be written without a review is written.'), []);
});
test('T5: no delegation loses an input or a precondition', { skip: 'red-test-TC-2: nothing says delegating together keeps inputs and preconditions' }, () => {
  assert.deepEqual(missing(together(), 'Delegating together changes nothing else of a delegation: each still passes what its own section lists and meets that section\'s preconditions.'), []);
});
test('T6: the interview\'s rule is named beside it', { skip: 'red-test-AC-2: the reviews are not tied to the interview\'s one round' }, () => {
  assert.deepEqual(missing(together(), 'several stories share one round, and every question that depends on no other answer goes out together'), []);
});
test('T10: the subsection is these paragraphs and no other', { skip: 'red-test-TC-2: no subsection on reviews due together' }, () => {
  assert.deepEqual(blocks(together().split('\n').slice(1).join('\n')), TOGETHER_TEXT);
});
test('T7: the Claude harness says delegations made in one message run side by side', { skip: 'red-test-TC-2: the harness says nothing of delegations made together' }, () => {
  assert.equal(norm(delegating()), '## Delegating to a named agent Start a subagent with the Agent tool, `subagent_type` set to the agent\'s namespaced name: ' +
    '`leeway-sdlc:sdlc-implementer`, `leeway-sdlc:sdlc-reviewer` or `leeway-sdlc:sdlc-divergence-reviewer`. Every delegation starts a **fresh** agent. ' +
    `Its final message comes back to you. ${SIDE_BY_SIDE}, and each comes back on its own.`);
});
// A guard, not a red test: no other harness was measured.
test('T8: no generated harness says side by side', () => {
  const kit = '../targets/agents/skills/sdlc-install/kit';
  const files = ['../targets/agents/HARNESS.md', `${kit}/HARNESS.md`,
    ...readdirSync(join(plugin, kit, 'harness')).map((f) => `${kit}/harness/${f}`)];
  assert.deepEqual(files.filter((f) => norm(read(f)).includes('side by side')), []);
});
test('T9: the probe is recorded, with what it did not show, and the harness claims no more than it', { skip: 'red-test-TC-2: docs/targets/claude.md has no record of delegations made together' }, () => {
  const record = section(read('../docs/targets/claude.md'), '## Delegations made together');
  const claimed = norm(read('HARNESS.md')).includes(SIDE_BY_SIDE);
  const shown = norm(record).includes('**Both ran before either came back:** yes.');
  assert.deepEqual([/^- \*\*Not shown:\*\* \S/m.test(record), !claimed || shown], [true, true]);
});
