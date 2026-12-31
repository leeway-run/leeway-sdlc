import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { judge } from '../hooks/git-guard.mjs';

// LWY-493.1: the builder's log of its full run, and the check of it. The log's form is the design's section 1:
// docs/archive/lwy-493-the-reviewer-runs-only-the-tests-a-chang.md.
// The printed commands are taken out of the texts and run through bash on a real repository. What the texts must hold
// for that:
// - a command is one line of a `sh` or `bash` fence;
// - the builder's (agents/sdlc-implementer.md) each name <log>: one holds `# full run`, one `# lane:` and <lane> (it
//   runs the lane), one `not run` and <why>, one `# end`;
// - run's, under "Gate, commit, push, record", holds `not checked`;
// - placeholders: <worktree> or <task worktree>, <log>, <sha>, <why>, <lane>, <gate command>. In run's command <lane>
//   is written once and stands for every lane of the set, in order, the gate command among them; <gate command> is
//   filled with the empty string where there is none.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (path) => readFileSync(join(plugin, path), 'utf8').replace(/\r\n/g, '\n');

function section(text, heading) {
  const level = /^#+/.exec(heading)[0].length;
  const lines = text.split('\n');
  const start = lines.indexOf(heading);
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

// One command per line, which is the only form no-allow-rules.test.mjs lets a `sh` fence hold.
const shellCommands = (text) => [...text.matchAll(/^[ \t]*```(?:sh|bash)[ \t]*\n([\s\S]*?)^[ \t]*```/gm)]
  .flatMap(([, body]) => body.split('\n'))
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith('#'));

function writers() {
  const all = shellCommands(load('agents/sdlc-implementer.md')).filter((c) => c.includes('<log>'));
  const one = (name, is) => {
    const found = all.find(is);
    assert.ok(found, `the builder's text prints no command for ${name}`);
    return found;
  };
  return {
    start: one('the first line', (c) => c.includes('# full run')),
    ran: one('a lane block', (c) => c.includes('# lane:') && c.includes('<lane>') && !c.includes('<why>')),
    skipped: one('a lane not run', (c) => c.includes('not run') && c.includes('<why>')),
    end: one('the last line', (c) => c.includes('# end')),
  };
}

function checker() {
  const found = shellCommands(section(load('skills/run/SKILL.md'), '### 2. Gate, commit, push, record')).find((c) => c.includes('not checked'));
  assert.ok(found, 'run prints no command that checks the log');
  return found;
}

const shq = (value) => `'${value.replaceAll("'", `'\\''`)}'`;
// A placeholder that is a whole quoted argument is quoted properly; inside other text it goes in as it is.
const put = (command, name, value) => command
  .replace(new RegExp(`(?<=\\s)(["'])<${name}>\\1(?=\\s|$)`, 'g'), () => shq(value))
  .replaceAll(`<${name}>`, () => value);

const GATE = 'node lanes/gate.js';
const PARSER = 'node lanes/unit.js "the parser"';
const RED = 'node lanes/red.js';
const BARE = 'node lanes/bare.js';
const DIRTY = 'node lanes/dirty.js';
const STAGES = 'node lanes/stages.js';
const FILES = {
  'lanes/gate.js': "console.log('# tests 3\\n# pass 3'); process.stderr.write('gate-on-stderr\\n')\n",
  'lanes/unit.js': "console.log('unit ran: ' + process.argv[2])\n",
  'lanes/red.js': "console.log('1 failing'); process.exit(1)\n",
  'lanes/bare.js': "process.stdout.write('no final newline')\n",
  'lanes/dirty.js': "require('fs').writeFileSync('left-behind.txt', 'x'); console.log('ran')\n",
  'lanes/stages.js': "const fs = require('fs'); fs.writeFileSync('late.txt', 'x'); require('child_process').execFileSync('git', ['add', 'late.txt']); console.log('ran')\n",
  'lanes/colour.js': "process.stdout.write(Buffer.from([27, 91, 51, 49, 109, 0, 255, 13, 10]))\n",
  'lanes/touches.js': "require('fs').appendFileSync('src.txt', 'by a lane'); console.log('ran')\n",
  'src.txt': 'one\n',
};

// A repository with a staged change, a folder for run's files beside it, and a PATH that holds no Leeway CLI.
function withRepo(body, { tree = 'wt', runFolder = '.run' } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'full-run-log-'));
  try {
    const wt = join(dir, tree);
    mkdirSync(join(dir, 'bin'));
    mkdirSync(join(dir, runFolder));
    mkdirSync(join(wt, 'lanes'), { recursive: true });
    symlinkSync(process.execPath, join(dir, 'bin', 'node'));
    const env = {
      PATH: `${join(dir, 'bin')}:/usr/bin:/bin`, HOME: dir, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
      GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.invalid', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.invalid',
    };
    const git = (...args) => execFileSync('git', ['-C', wt, ...args], { env, encoding: 'utf8' }).trim();
    const write = (path, text) => writeFileSync(join(wt, path), text);
    git('init', '-q');
    for (const [path, text] of Object.entries(FILES)) write(path, text);
    git('add', '-A');
    git('commit', '-qm', 'base');
    write('src.txt', 'two\n');
    git('add', 'src.txt');
    const log = join(dir, runFolder, 'X-1-r1-full-run.log');
    const bash = (command) => spawnSync('/usr/bin/env', ['bash', '-c', command], { env, cwd: dir, encoding: 'utf8', timeout: 20_000 });
    const printed = (command, more = {}) => {
      let filled = command;
      for (const [name, value] of Object.entries({ 'task worktree': wt, worktree: wt, log, ...more })) filled = put(filled, name, value);
      assert.equal(judge(filled).block, false, `the git guard refuses: ${filled}`);
      return bash(filled);
    };
    // The builder's commands as printed: the first line, a block per lane, the last line. A lane with a why was not run.
    const fullRun = (...lanes) => {
      const w = writers();
      printed(w.start);
      for (const lane of lanes) {
        const [name, why] = [lane].flat();
        printed(why ? w.skipped : w.ran, why ? { lane: name, why } : { lane: name });
      }
      printed(w.end);
      return readFileSync(log, 'utf8');
    };
    const commit = () => git('commit', '-qm', 'round');
    const check = (lanes, gate = GATE) => {
      const filled = checker()
        .replace(/(["']?)<gate command>\1/g, () => shq(gate))
        .replace(/(["']?)<lane>\1(?:\s*(?:\.\.\.|…))?/, () => lanes.map(shq).join(' '));
      const r = printed(filled, { sha: git('rev-parse', 'HEAD') });
      const verdicts = r.stdout.split('\n').filter((line) => /^(not )?checked\b/.test(line));
      assert.equal(verdicts.length, 1, `one line says checked or not checked:\n${r.stdout}${r.stderr}`);
      return { verdict: verdicts[0], out: r.stdout.trim() };
    };
    // A log written by hand in the design's form, for the commit of the staged change.
    const made = () => {
      commit();
      const tree = git('rev-parse', 'HEAD^{tree}');
      const head = (t = tree, unstaged = 0) => `# full run · tree ${t} · unstaged ${unstaged}`;
      const end = (t = tree, unstaged = 0) => `# end · tree ${t} · unstaged ${unstaged}`;
      const block = (lane, output = 'ok', exit = '0') => [`# lane: ${lane}`, output, `# exit ${exit}`];
      const save = (...lines) => writeFileSync(log, `${lines.flat().join('\n')}\n`);
      return { tree, head, end, block, save };
    };
    // The unstaged count the first command writes for the worktree as it is now.
    const unstaged = () => {
      printed(writers().start);
      const line = firstLine(readFileSync(log, 'utf8'));
      assert.equal(line?.[1], git('write-tree'), readFileSync(log, 'utf8'));
      return Number(line[2]);
    };
    body({ dir, wt, log, git, write, printed, fullRun, commit, check, made, unstaged });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const notChecked = (result) => assert.match(result.verdict, /^not checked: \S/, result.out);
const checked = (result) => assert.equal(result.verdict, 'checked', result.out);
const OTHER = '0123456789012345678901234567890123456789';
const firstLine = (text) => /^# full run · tree ([0-9a-f]{40}) · unstaged (\d+)$/.exec(text.split('\n')[0]);
const lastLine = (text) => /^# end · tree ([0-9a-f]{40}) · unstaged (\d+)$/.exec(text.trimEnd().split('\n').at(-1));

// Catches: a printed set that writes another form than the check reads, a lane run outside the worktree, output or
// stderr left out, and a lane name that loses its quotes.
test('the printed commands write a log that the printed check calls checked for the commit of the staged work', { skip: 'red-test-AC-3: no printed command writes or checks the log' }, () => {
  withRepo(({ wt, git, fullRun, commit, check }) => {
    const tree = git('write-tree');
    const text = fullRun(GATE, PARSER);
    assert.deepEqual(firstLine(text)?.slice(1), [tree, '0'], text);
    assert.deepEqual(lastLine(text)?.slice(1), [tree, '0'], text);
    for (const part of [`# lane: ${GATE}\n`, '# pass 3', 'gate-on-stderr', `# lane: ${PARSER}\n`, 'unit ran: the parser']) assert.ok(text.includes(part), `${part}\n${text}`);
    assert.equal(text.match(/^# exit 0$/gm)?.length, 2, text);
    assert.equal(git('status', '--porcelain'), 'M  src.txt', `the worktree ${wt} holds more than the staged change`);
    commit();
    assert.equal(check([GATE, PARSER]).out, 'checked');
  });
});

// Catches: an exit written as 0 whatever the lane did (the code of the echo, or of a pipe), and a check that says
// nothing of a red lane, or calls the log not checked for one, which Known-red may name.
test('a lane that exits 1 is written so, and the check names it', { skip: 'red-test-TC-1: no printed command writes or checks the log' }, () => {
  withRepo(({ fullRun, commit, check }) => {
    const text = fullRun(GATE, RED);
    assert.ok(text.includes('# exit 1\n'), text);
    commit();
    const result = check([GATE, RED]);
    checked(result);
    assert.ok(result.out.includes(RED), result.out);
    assert.ok(!result.out.includes(GATE), `a lane with exit 0 is not named:\n${result.out}`);
  });
});

// Catches: `# exit` glued to the end of a lane's output.
test('a lane whose output ends without a newline still has its exit on a line of its own', { skip: 'red-test-TC-1: no printed command writes the log' }, () => {
  withRepo(({ fullRun, commit, check }) => {
    const text = fullRun(GATE, BARE);
    assert.match(text, /^# exit 0\n# end/m, text);
    commit();
    checked(check([GATE, BARE]));
  });
});

// Catches: a redirect that binds to the last command of the lane only, so that what the first one printed, and its
// failure, are not in the block.
test('a lane made of two commands has both outputs, and the first one\'s failure, in its block', { skip: 'red-test-TC-1: no printed command writes or checks the log' }, () => {
  withRepo(({ fullRun, commit, check }) => {
    const stops = `${RED} && node lanes/unit.js never`;
    const failed = fullRun(GATE, stops);
    assert.ok(failed.includes('1 failing\n') && /^# exit 1$/m.test(failed) && !failed.includes('unit ran'), failed);
    const goesOn = `${RED}; node lanes/unit.js after`;
    const masked = fullRun(GATE, goesOn);
    assert.ok(masked.includes('1 failing\n') && masked.includes('unit ran: after'), masked);
    const both = `${GATE} && node lanes/unit.js second`;
    const inside = 'cd lanes && node unit.js inside';
    const text = fullRun(both, inside);
    for (const part of ['# pass 3', 'gate-on-stderr', 'unit ran: second', 'unit ran: inside']) assert.ok(text.includes(part), `${part}\n${text}`);
    commit();
    checked(check([both, inside], both));
  });
});

// Catches: a lane or a reason put inside other quoted text, where its own quote ends the text.
test('single quotes in a lane and an apostrophe in a reason are written as they are', { skip: 'red-test-TC-1: no printed command writes or checks the log' }, () => {
  withRepo(({ fullRun, commit, check }) => {
    const lane = "node lanes/unit.js 'two words'";
    const why = "the browser isn't installed";
    const text = fullRun(GATE, lane, [PARSER, why]);
    for (const part of [`# lane: ${lane}\n`, 'unit ran: two words\n', `# exit not run: ${why}\n`]) assert.ok(text.includes(part), `${part}\n${text}`);
    commit();
    const result = check([GATE, lane, PARSER]);
    checked(result);
    assert.ok(result.out.includes(why), result.out);
  });
});

// Catches: a path written into a command without quotes.
test('a worktree and a run folder with a space in their paths are written and checked', { skip: 'red-test-TC-1: no printed command writes or checks the log' }, () => {
  withRepo(({ git, fullRun, commit, check }) => {
    const tree = git('write-tree');
    const text = fullRun(GATE, PARSER);
    assert.deepEqual(firstLine(text)?.slice(1), [tree, '0'], text);
    assert.deepEqual(lastLine(text)?.slice(1), [tree, '0'], text);
    commit();
    assert.equal(check([GATE, PARSER]).out, 'checked');
  }, { tree: 'work tree', runFolder: 'run files' });
});

// Catches: a writer or a check that takes a lane's output for text only.
test('colour codes and bytes that are no text in a lane\'s output leave the log checked', { skip: 'red-test-TC-1: no printed command writes or checks the log' }, () => {
  withRepo(({ fullRun, commit, check }) => {
    fullRun(GATE, 'node lanes/colour.js');
    commit();
    checked(check([GATE, 'node lanes/colour.js']));
  });
});

// Catches: unstaged counted as every entry of the status, or with untracked or changed-after-staging files left out.
test('the first line counts untracked files and changes beyond the staged ones, and not staged ones', { skip: 'red-test-TC-1: no printed command writes the log' }, () => {
  withRepo(({ wt, write, unstaged: count }) => {
    assert.equal(count(), 0, 'a staged change');
    write('new.txt', 'x');
    assert.equal(count(), 1, 'an untracked file');
    write('src.txt', 'three\n');
    assert.equal(count(), 2, 'and a file changed after it was staged');
    write('lanes/bare.js', '// changed\n');
    assert.equal(count(), 3, 'and a changed file that was never staged');
    rmSync(join(wt, 'lanes/red.js'));
    assert.equal(count(), 4, 'and a file deleted without staging it');
  });
});

// Catches: a staged kind counted, a kind changed after staging left out, and a status whose leading space is trimmed
// away, which hides the change that stands first.
test('staged additions, deletions and renames are not counted, and a change is counted where it is the only one', { skip: 'red-test-TC-1: no printed command writes the log' }, () => {
  withRepo(({ wt, git, write, commit, unstaged }) => {
    commit();
    write('src.txt', 'changed, not staged\n');
    assert.equal(unstaged(), 1, 'one unstaged change and nothing else');
    git('checkout', '--', 'src.txt');
    rmSync(join(wt, 'src.txt'));
    assert.equal(unstaged(), 1, 'one unstaged deletion and nothing else');
    git('checkout', '--', 'src.txt');
    git('rm', '-q', 'src.txt');
    git('mv', 'lanes/bare.js', 'lanes/moved.js');
    write('added.txt', 'x\n');
    write('second.txt', 'y\n');
    git('add', 'added.txt', 'second.txt');
    assert.equal(unstaged(), 0, 'a staged deletion, rename and additions');
    write('lanes/moved.js', '// changed\n');
    write('added.txt', 'changed\n');
    rmSync(join(wt, 'second.txt'));
    assert.equal(unstaged(), 3, 'each of the rename and the additions changed or deleted after staging');
  });
});

// Catches: the last line repeating what was taken before the first lane.
test('the last line is taken after the last lane: what a lane leaves or stages shows there', { skip: 'red-test-TC-1: no printed command writes the log' }, () => {
  withRepo(({ fullRun }) => {
    const text = fullRun(GATE, DIRTY);
    assert.equal(firstLine(text)?.[2], '0', text);
    assert.equal(lastLine(text)?.[2], '1', text);
  });
  withRepo(({ fullRun }) => {
    const text = fullRun(GATE, STAGES);
    assert.notEqual(lastLine(text)?.[1], firstLine(text)?.[1], text);
  });
  withRepo(({ fullRun }) => {
    const text = fullRun(GATE, 'node lanes/touches.js');
    assert.equal(lastLine(text)?.[2], '1', text);
  });
});

// Catches: a first command that appends, so that a second run after a change never checks.
test('a second full run replaces the log of the first', { skip: 'red-test-TC-1: no printed command writes or checks the log' }, () => {
  withRepo(({ git, write, fullRun, commit, check }) => {
    fullRun(GATE);
    write('src.txt', 'three\n');
    git('add', 'src.txt');
    fullRun(GATE);
    commit();
    checked(check([GATE]));
  });
});

// Catches: a not-run block the check cannot read, and a check that fails a log for a lane that is not the gate (e4).
test('a lane that is not the gate command and was not run leaves the log checked, named with its why', { skip: 'red-test-AC-3: no printed command writes or checks the log' }, () => {
  withRepo(({ fullRun, commit, check }) => {
    const text = fullRun(GATE, [PARSER, 'no browser on this machine']);
    assert.ok(text.includes(`# lane: ${PARSER}\n`) && /^# exit not run: no browser on this machine$/m.test(text), text);
    assert.ok(!text.includes('unit ran'), text);
    commit();
    const result = check([GATE, PARSER]);
    checked(result);
    assert.ok(result.out.includes(PARSER) && result.out.includes('no browser on this machine'), result.out);
  });
});

// Catches: e4 applied to the gate command too.
test('the gate command marked not run makes the log not checked', { skip: 'red-test-TC-1: no printed command checks the log' }, () => {
  withRepo(({ check, made }) => {
    const { head, end, block, save } = made();
    save(head(), block(GATE), block(PARSER), end());
    checked(check([GATE, PARSER]));
    save(head(), block(GATE, 'x', 'not run: no network'), block(PARSER), end());
    const result = check([GATE, PARSER]);
    notChecked(result);
    assert.ok(result.out.includes(GATE), result.out);
  });
});

// Catches: a project with no gate command where an unrun lane still counts.
test('with no gate command, any lane marked not run makes the log not checked', { skip: 'red-test-TC-1: no printed command checks the log' }, () => {
  withRepo(({ check, made }) => {
    const { head, end, block, save } = made();
    save(head(), block(GATE), block(PARSER), end());
    checked(check([GATE, PARSER], ''));
    save(head(), block(GATE), block(PARSER, 'x', 'not run: no browser'), end());
    notChecked(check([GATE, PARSER], ''));
  });
});

// Catches: a check that dies, or says nothing, where the builder left no log.
test('no log file is not checked', { skip: 'red-test-AC-3: no printed command checks the log' }, () => {
  withRepo(({ check, commit }) => {
    commit();
    notChecked(check([GATE]));
  });
});

// Catches: a check that skips over the first line, or searches for it further down.
test('a first line that is missing or malformed is not checked', { skip: 'red-test-TC-1: no printed command checks the log' }, () => {
  withRepo(({ check, made }) => {
    const { tree: t, head, end, block, save } = made();
    save(head(), block(GATE), end());
    checked(check([GATE]));
    for (const first of [[], [`# full run · tree ${t}`], [`# full run · tree ${t.slice(0, 12)} · unstaged 0`], ['started', head()]]) {
      save(first, block(GATE), end());
      notChecked(check([GATE]));
    }
  });
});

// Catches: a check that reads only one of the two trees, or compares them with each other and not with the commit.
test('a first tree that is not the commit\'s tree is not checked', { skip: 'red-test-TC-1: no printed command checks the log' }, () => {
  withRepo(({ check, made }) => {
    const { head, end, block, save } = made();
    save(head(), block(GATE), end());
    checked(check([GATE]));
    save(head(OTHER), block(GATE), end());
    notChecked(check([GATE]));
  });
});

test('a last tree that is not the commit\'s tree is not checked', { skip: 'red-test-TC-1: no printed command checks the log' }, () => {
  withRepo(({ check, made }) => {
    const { head, end, block, save } = made();
    save(head(), block(GATE), end());
    checked(check([GATE]));
    save(head(), block(GATE), end(OTHER));
    notChecked(check([GATE]));
  });
});

// Catches: the commit's tree read from the index or the files, and a log of earlier content that passes.
test('the log is held to the commit: staged work after it changes nothing, a log of other content is not checked', { skip: 'red-test-AC-3: no printed command checks the log' }, () => {
  withRepo(({ git, write, commit, check, made }) => {
    const { head, end, block, save } = made();
    save(head(), block(GATE), end());
    write('src.txt', 'staged after the commit\n');
    git('add', 'src.txt');
    checked(check([GATE]));
    commit();
    notChecked(check([GATE]));
  });
});

test('unstaged 1 at the start is not checked', { skip: 'red-test-TC-1: no printed command checks the log' }, () => {
  withRepo(({ check, made }) => {
    const { head, end, block, save } = made();
    save(head(), block(GATE), end());
    checked(check([GATE]));
    save(head(undefined, 1), block(GATE), end());
    notChecked(check([GATE]));
  });
});

test('unstaged 1 at the end is not checked', { skip: 'red-test-TC-1: no printed command checks the log' }, () => {
  withRepo(({ check, made }) => {
    const { head, end, block, save } = made();
    save(head(), block(GATE), end());
    checked(check([GATE]));
    save(head(), block(GATE), end(undefined, 1));
    notChecked(check([GATE]));
  });
});

test('a log with no last line is not checked', { skip: 'red-test-TC-1: no printed command checks the log' }, () => {
  withRepo(({ check, made }) => {
    const { head, end, block, save } = made();
    save(head(), block(GATE), end());
    checked(check([GATE]));
    save(head(), block(GATE));
    notChecked(check([GATE]));
    save(head(), block(GATE), end(), 'more output');
    notChecked(check([GATE]));
  });
});

test('a lane with no exit is not checked', { skip: 'red-test-TC-1: no printed command checks the log' }, () => {
  withRepo(({ check, made }) => {
    const { head, end, block, save } = made();
    save(head(), block(GATE), block(PARSER), end());
    checked(check([GATE, PARSER]));
    save(head(), block(GATE), block(PARSER).slice(0, -1), end());
    notChecked(check([GATE, PARSER]));
    save(head(), block(GATE).slice(0, -1), block(PARSER), end());
    notChecked(check([GATE, PARSER]));
  });
});

// Catches: a check that reads whatever blocks there are, and never compares them with the set.
test('a lane of the set with no block is not checked, and is named', { skip: 'red-test-TC-1: no printed command checks the log' }, () => {
  withRepo(({ check, made }) => {
    const { head, end, block, save } = made();
    save(head(), block(GATE), block(PARSER), end());
    checked(check([GATE, PARSER]));
    save(head(), block(GATE), end());
    const result = check([GATE, PARSER]);
    notChecked(result);
    assert.ok(result.out.includes(PARSER), result.out);
  });
});

test('blocks in another order than the set are not checked', { skip: 'red-test-TC-1: no printed command checks the log' }, () => {
  withRepo(({ check, made }) => {
    const { head, end, block, save } = made();
    save(head(), block(GATE), block(PARSER), end());
    checked(check([GATE, PARSER]));
    save(head(), block(PARSER), block(GATE), end());
    notChecked(check([GATE, PARSER]));
  });
});

// Catches: a check that stops reading once it has found every lane of the set.
test('a block of a lane that is not in the set is not checked', { skip: 'red-test-TC-1: no printed command checks the log' }, () => {
  withRepo(({ check, made }) => {
    const { head, end, block, save } = made();
    save(head(), block(GATE), end());
    checked(check([GATE]));
    save(head(), block(GATE), block(PARSER), end());
    notChecked(check([GATE]));
  });
});

// Catches: a lane matched by how its name starts or by what it holds.
test('a block of a lane whose name only begins like the set\'s is not checked', { skip: 'red-test-TC-1: no printed command checks the log' }, () => {
  withRepo(({ check, made }) => {
    const { head, end, block, save } = made();
    save(head(), block(GATE), end());
    checked(check([GATE]));
    for (const other of [`${GATE} --quick`, GATE.slice(0, -3)]) {
      save(head(), block(other), end());
      notChecked(check([GATE]));
    }
  });
});

// Catches: the first line like an exit taken for the lane's exit, so that a red lane is called checked and not named.
test('a red lane whose output holds a line like a good exit is not passed over', { skip: 'red-test-TC-1: no printed command checks the log' }, () => {
  withRepo(({ check, made }) => {
    const { head, end, block, save } = made();
    save(head(), block(RED, 'ok'), end());
    checked(check([RED], ''));
    for (const output of ['# exit 0', '# exit 0\nmore']) {
      save(head(), block(RED, output, '1'), end());
      const result = check([RED], '');
      assert.ok(result.verdict !== 'checked' || result.out.includes(RED), result.out);
    }
  });
});

// Catches: "the full run" taken for the lane the new test belongs to.
test('a log that holds only the lane that owns the test is not checked', { skip: 'red-test-AC-3: no printed command checks the log' }, () => {
  withRepo(({ check, made }) => {
    const { head, end, block, save } = made();
    save(head(), block(PARSER), end());
    checked(check([PARSER], ''));
    notChecked(check([GATE, PARSER]));
  });
});

// Catches: a check that takes any line like the last one for the end of the log.
test('a log cut short is not checked, even where a lane\'s output holds a line like the last one', { skip: 'red-test-TC-1: no printed command checks the log' }, () => {
  withRepo(({ check, made }) => {
    const { head, end, block, save } = made();
    save(head(), block(GATE, `ok\n${end()}\nmore`), block(PARSER), end());
    checked(check([GATE, PARSER]));
    save(head(), `# lane: ${GATE}`, end());
    notChecked(check([GATE]));
    save(head(), block(GATE), `# lane: ${PARSER}`, end());
    notChecked(check([GATE, PARSER]));
    save(head(), block(GATE, end()), block(PARSER));
    notChecked(check([GATE, PARSER]));
    save(head(), block(GATE, end()), `# lane: ${PARSER}`, 'half of the output');
    notChecked(check([GATE, PARSER]));
    save(head(), `# lane: ${GATE}`, end(), '# exit 0', `# lane: ${PARSER}`, 'ok', '# exit 0');
    notChecked(check([GATE, PARSER]));
  });
});

// Catches: blocks picked out by searching for "# lane:" and "# exit" anywhere, so that another lane's output stands in.
test('a lane that never ran, whose lines stand in another lane\'s output, is not checked', { skip: 'red-test-TC-1: no printed command checks the log' }, () => {
  withRepo(({ check, made }) => {
    const { head, end, block, save } = made();
    save(head(), block(GATE, '# tests 3\n# pass 3'), block(PARSER), end());
    checked(check([GATE, PARSER]));
    for (const output of [`# lane: ${PARSER}\n# exit 0`, `before\n# lane: ${PARSER}\nfake\n# exit 0\nafter`]) {
      save(head(), block(GATE, output), end());
      notChecked(check([GATE, PARSER]));
    }
  });
});
