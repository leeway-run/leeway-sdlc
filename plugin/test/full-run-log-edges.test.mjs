import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// LWY-493.1: further cases of the builder's log and its check, with the commands taken out of the texts.
// Each test names the wrong text it catches.
const plugin = process.env.PLUGIN_DIR || join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (path) => readFileSync(join(plugin, path), 'utf8').replace(/\r\n/g, '\n');
const IMPL = load('agents/sdlc-implementer.md');
const RUN = load('skills/run/SKILL.md');

const commands = (text) => [...text.matchAll(/^[ \t]*```sh[ \t]*\n([\s\S]*?)^[ \t]*```/gm)]
  .flatMap(([, body]) => body.split('\n'))
  .map((line) => line.trim());
const command = (text, ...marks) => {
  const found = commands(text).find((line) => marks.every((mark) => line.includes(mark)));
  assert.ok(found, `no printed command with ${marks.join(' and ')}`);
  return found;
};
const span = (text, start) => {
  const found = [...text.matchAll(/`([^`\n]+)`/g)].map((m) => m[1]).find((s) => s.startsWith(start));
  assert.ok(found, `no printed span "${start} ..."`);
  return found;
};
const quoted = (value) => `'${value.replaceAll("'", `'\\''`)}'`;
const fill = (text, values) => Object.entries(values).reduce((out, [name, value]) => out.replaceAll(`<${name}>`, () => value), text);

// A repository with one commit, and a PATH that holds no Leeway CLI.
function withRepo(body) {
  const dir = mkdtempSync(join(tmpdir(), 'full-run-log-edges-'));
  try {
    const wt = join(dir, 'wt');
    mkdirSync(join(dir, 'bin'));
    mkdirSync(wt);
    symlinkSync(process.execPath, join(dir, 'bin', 'node'));
    const env = {
      PATH: `${join(dir, 'bin')}:/usr/bin:/bin`, HOME: dir, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
      GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.invalid', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.invalid',
    };
    const git = (...args) => execFileSync('git', ['-C', wt, ...args], { env, encoding: 'utf8' }).trim();
    const write = (path, text) => writeFileSync(join(wt, path), text);
    const bash = (line) => {
      const r = spawnSync('/usr/bin/env', ['bash', '-c', line], { env, cwd: dir, encoding: 'utf8', timeout: 20_000 });
      assert.equal(r.status, 0, `${line}\n${r.stderr}`);
      return r.stdout.trim();
    };
    git('init', '-q');
    write('a.txt', 'one\n');
    write('b.txt', 'two\n');
    git('add', '-A');
    git('commit', '-qm', 'base');
    body({ dir, wt, env, git, write, bash });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const GATE = 'echo gate';
const UNIT = 'echo unit';
const block = (lane, exit = '0') => [`# lane: ${lane}`, 'ok', `# exit ${exit}`];
const cut = (lane) => [`# lane: ${lane}`, 'half of the output, then killed'];

const printedCheck = ({ wt, git, bash }, log, set, gate) => {
  const line = command(RUN, 'not checked')
    .replace(`'<gate command>'`, () => quoted(gate))
    .replace(`'<lane>'`, () => set.map(quoted).join(' '));
  return bash(fill(line, { log, 'task worktree': wt, sha: git('rev-parse', 'HEAD') }));
};

// The printed check on a log written by hand, between a good first and last line for the commit.
function withCheck(body) {
  withRepo((repo) => {
    const log = join(repo.dir, 'full-run.log');
    const tree = repo.git('rev-parse', 'HEAD^{tree}');
    const check = (set, gate, ...blocks) => {
      writeFileSync(log, `${[`# full run · tree ${tree} · unstaged 0`, ...blocks.flat(), `# end · tree ${tree} · unstaged 0`].join('\n')}\n`);
      return printedCheck(repo, log, set, gate);
    };
    body(check);
  });
}

// A lane that writes half a line and then kills the printed command that runs it, its parent, before the exit is written.
const KILLED = 'printf "half of the line"; kill -9 $PPID';

// The builder's printed commands, run for real, and the printed check on the log they leave.
function withWriters(body) {
  withRepo((repo) => {
    const { dir, wt, env, bash } = repo;
    const log = join(dir, 'full-run.log');
    const filled = (marks, more = {}) => Object.entries(more).reduce(
      (line, [name, value]) => line.replace(`'<${name}>'`, () => quoted(value)),
      fill(command(IMPL, ...marks), { log, worktree: wt }));
    const laneLine = (lane) => filled(['# lane:', 'spawnSync'], { lane });
    body({
      start: () => bash(filled(['# full run', '<log>'])),
      ran: (lane) => bash(laneLine(lane)),
      notRun: (lane) => bash(filled(['# lane:', '<why>'], { lane, why: 'too slow' })),
      killed: () => {
        const r = spawnSync('/usr/bin/env', ['bash', '-c', laneLine(KILLED)], { env, cwd: dir, encoding: 'utf8', timeout: 20_000 });
        assert.ok(r.signal === 'SIGKILL' || r.status === 137, `${r.status} ${r.signal}\n${r.stderr}`);
        assert.ok(readFileSync(log, 'utf8').endsWith('\nhalf of the line'), readFileSync(log, 'utf8'));
      },
      check: (set, gate) => {
        bash(filled(['# end', '<log>']));
        return printedCheck(repo, log, set, gate);
      },
    });
  });
}

// What follows the killed lane: the set, and the lanes written after it. The first of them is written by the command
// under test.
function assertKilledIsNotChecked(write) {
  withWriters((w) => {
    for (const [set, [next, ...rest]] of [
      [[KILLED, UNIT], ['echo other', UNIT]],
      [[KILLED], ['echo other']],
      [[KILLED, UNIT], [UNIT, UNIT]],
    ]) {
      w.start();
      w.killed();
      w[write](next);
      rest.forEach(w.ran);
      assert.equal(w.check(set, KILLED), `not checked: no exit for ${KILLED}`);
    }
    w.start();
    w.ran(GATE);
    w.killed();
    w[write]('echo other');
    assert.equal(w.check([GATE, KILLED], GATE), `not checked: no exit for ${KILLED}`);
  });
}

// Catches: a lane command that writes `# lane:` without first ending the line before it, so that a lane killed mid-line
// takes the exit of the next lane.
test('a lane killed in the middle of a line does not take the exit of the lane run next', () => {
  assertKilledIsNotChecked('ran');
});

// Catches: the same in the command for a lane that was not run.
test('a lane killed in the middle of a line does not take the exit of a lane marked not run next', () => {
  assertKilledIsNotChecked('notRun');
});

// Catches: a scan for a lane's exit that reads on into the next block, so that a lane that never finished takes
// another's exit.
test('a lane cut off before a later lane that has two blocks is not checked', () => {
  withCheck((check) => {
    assert.equal(check([GATE, UNIT], GATE, block(GATE), block(UNIT)), 'checked');
    assert.equal(check([GATE, UNIT], GATE, cut(GATE), block(UNIT), block(UNIT)), `not checked: no exit for ${GATE}`);
  });
});

// Catches: the same scan ended only at a line that names a lane of the set.
test('a lane cut off before a lane that is not in the set does not take its exit', () => {
  withCheck((check) => {
    assert.equal(check([GATE, UNIT], GATE, cut(GATE), block('echo other'), block(UNIT)), `not checked: no exit for ${GATE}`);
    assert.equal(check([GATE], GATE, cut(GATE), block('echo other')), `not checked: no exit for ${GATE}`);
  });
});

// Catches: a lane cut off and run again, or then marked not run, read as one block.
test('a lane cut off and then written a second time is not checked', () => {
  withCheck((check) => {
    assert.equal(check([GATE, UNIT], GATE, block(GATE), cut(UNIT), block(UNIT)), `not checked: no exit for ${UNIT}`);
    assert.equal(check([GATE, UNIT], GATE, block(GATE), cut(UNIT), [`# lane: ${UNIT}`, '# exit not run: too slow']), `not checked: no exit for ${UNIT}`);
  });
});

// Catches: the check without its refusal of a gate command that is not among the lanes, so that a mistyped gate lets
// the unrun gate pass.
test('a gate command that is not among the lanes given is not checked', () => {
  withCheck((check) => {
    const blocks = [block(GATE, 'not run: no network'), block(UNIT)];
    assert.match(check([GATE, UNIT], `${GATE} `, ...blocks), /^not checked: the gate command is not among the lanes given$/);
  });
});

// Catches: the first or the last command without --untracked-files=normal, under a user setting that hides them.
test('the first and the last command count an untracked file where the user hides untracked files', () => {
  withRepo(({ dir, wt, git, write, bash }) => {
    git('config', 'status.showUntrackedFiles', 'no');
    write('new.txt', 'x');
    const log = join(dir, 'full-run.log');
    bash(fill(command(IMPL, '# full run', '<log>'), { log, worktree: wt }));
    bash(fill(command(IMPL, '# end', '<log>'), { log, worktree: wt }));
    const lines = readFileSync(log, 'utf8').trimEnd().split('\n');
    assert.equal(lines.length, 2, lines.join('\n'));
    for (const line of lines) assert.match(line, /unstaged 1$/);
  });
});

// Catches: the builder left with this round's change, or with another base or another way of listing than the session,
// so that the two work out different sets of lanes; and a moved file listed under its new name alone.
test('the builder and the session list the same files: round 0, a first round, a repeat, one that takes a change back', () => {
  withRepo(({ wt, git, write, bash }) => {
    git('branch', 'story');
    git('checkout', '-qb', 'task');
    const values = { 'task worktree': wt, worktree: wt, 'story branch': 'story' };
    const round = (change, files) => {
      const base = bash(fill(span(RUN, 'git -C <task worktree> merge-base <story branch>'), values));
      change();
      git('add', '-A');
      const builder = bash(fill(span(IMPL, 'git -C <worktree> diff --cached --name-only'), { ...values, 'base sha': base }));
      assert.equal(bash(fill(span(RUN, 'git -C <worktree> diff --cached --name-only'), { ...values, 'base sha': base })), builder);
      git('commit', '-qm', 'round', '--allow-empty');
      const session = bash(fill(span(RUN, 'git -C <task worktree> diff --name-only'), { ...values, sha: git('rev-parse', 'HEAD') }));
      assert.equal(builder, files.join('\n'));
      assert.equal(session, builder);
    };
    round(() => write('a.test.txt', 'round 0\n'), ['a.test.txt']);
    round(() => write('a.txt', 'first\n'), ['a.test.txt', 'a.txt']);
    round(() => write('new.txt', 'repeat\n'), ['a.test.txt', 'a.txt', 'new.txt']);
    // Another task lands on the story branch, which the task branch does not merge.
    git('checkout', '-q', 'story');
    write('other.txt', 'landed\n');
    git('add', '-A');
    git('commit', '-qm', 'landed');
    git('checkout', '-q', 'task');
    round(() => write('a.txt', 'one\n'), ['a.test.txt', 'new.txt']);
    round(() => git('mv', 'b.txt', 'moved.txt'), ['a.test.txt', 'b.txt', 'moved.txt', 'new.txt']);
  });
});

// Catches: the builder's text silent on which diff decides the rows.
test('the implementer and the prompt say the rows come from the task\'s whole diff', () => {
  for (const text of [IMPL, RUN.slice(0, RUN.indexOf('### 2. Gate, commit, push, record'))]) {
    assert.match(text.replace(/\s+/g, ' '), /task's whole diff[^.]{0,20}earlier rounds' commits and this round's staged work together/);
  }
});
