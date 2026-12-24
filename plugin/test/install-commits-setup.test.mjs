// LWY-172: the install ends with its files committed on a branch, and nothing else in that commit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(plugin, path), 'utf8').replace(/\r\n/g, '\n');
const slice = (path, from, to) => {
  const text = read(path);
  const start = text.indexOf(from);
  assert.notEqual(start, -1, `${path}: anchor not found: ${from}`);
  const end = text.indexOf(to, start);
  assert.notEqual(end, -1, `${path}: anchor not found: ${to}`);
  return text.slice(start, end).replace(/\s+/g, ' ');
};


const commit = () => slice('skills/sdlc-install/SKILL.md', '### Commit the setup', '**Then state what this install did not settle**');

test('the plan the person approves names the commit, so there is no second question', () => {
  const plan = slice('skills/sdlc-install/SKILL.md', '## Step 6 — show the plan, then write', '### Generate all seven contract docs');
  assert.match(plan, /Under the paths, name the commit and its branch/);
  assert.match(plan, /the one yes covers both/);
});

test('it commits on a branch of its own, never on the integration branch, and pushes nothing', () => {
  assert.match(commit(), /`chore\/leeway-sdlc-setup`/);
  assert.match(commit(), /never on `<integration branch>` once it has a commit/);
  assert.match(commit(), /Push nothing and open no pull request unless the person asks/);
});

test('it stages by path only what the install wrote, and never a change that was there before', () => {
  assert.match(commit(), /`git add -- <path>` per path/);
  assert.match(commit(), /never `git add -A`/);
  assert.match(commit(), /already had uncommitted changes when the install began/);
  assert.match(commit(), /git commit --only/);
});

test('it covers a repo with no commits, a re-run that changed nothing and a refused commit', () => {
  assert.match(commit(), /\*\*No commits yet:\*\*/);
  assert.match(commit(), /\*\*Nothing to commit:\*\*/);
  assert.match(commit(), /\*\*The commit is refused\*\*/);
  assert.match(commit(), /never `--no-verify`/);
});

test('it says why the setup must be merged before the first run', () => {
  assert.match(commit(), /cut from `<integration branch>`, so until the setup is merged there a run's worktree has none of it/);
});
