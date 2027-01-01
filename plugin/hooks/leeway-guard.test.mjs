// Tests for leeway-guard.mjs. Run from the repo root: `node --test plugin/hooks/leeway-guard.test.mjs`.
// Each case spawns the hook as Claude Code does -- a PreToolUse payload as JSON on stdin -- and
// asserts on the exit code: 0 allows, 2 blocks.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { judge } from './leeway-guard.mjs'

const GUARD = fileURLToPath(new URL('./leeway-guard.mjs', import.meta.url))
const IMPLEMENTER = 'leeway-sdlc:sdlc-implementer'
const REVIEWER = 'leeway-sdlc:sdlc-reviewer'

const run = (stdin) => spawnSync(process.execPath, [GUARD], { input: stdin, encoding: 'utf8' })

// Pass `null` as agentType to omit the field entirely, as the orchestrator's own calls do.
const payload = (command, agentType = IMPLEMENTER) =>
  JSON.stringify({
    session_id: 'test',
    hook_event_name: 'PreToolUse',
    tool_name: 'Bash',
    tool_input: { command },
    ...(agentType === null ? {} : { agent_type: agentType }),
  })

const expectExit = (command, code, agentType) => {
  const result = run(payload(command, agentType))
  assert.equal(result.status, code, `${JSON.stringify(command)} -> exit ${result.status}; stderr: ${result.stderr}`)
  return result
}

test('a governed implementer cannot comment', () => {
  const result = expectExit('leeway comment add LWY-1 --stdin body', 2)
  assert.match(result.stderr, /only writer/)
  assert.match(result.stderr, /get\|list/)
})

test('a governed reviewer cannot record an iteration, through node and the bundle path', () => {
  expectExit('node apps/cli/dist/leeway.js iteration record LWY-1.1 abc', 2, REVIEWER)
  expectExit('node /c/Users/nick/Development/leeway/apps/cli/dist/leeway.js iteration record LWY-1.1 abc', 2, REVIEWER)
})

test('the other writes are blocked', () => {
  for (const command of [
    'leeway issue update LWY-1 --status done',
    'leeway issue create --title x',
    'leeway escalation raise LWY-1 q',
    'leeway escalation answer 3 a',
    'leeway --server https://app.leeway.run clarification answer LWY-1 e1 q1 --as a/agent --answer x',
    'leeway pr link LWY-1.1 http://x',
    'leeway dependency add LWY-1 LWY-2',
    'leeway process update --stdin',
    'leeway login',
    'leeway logout',
    'leeway --as nick comment add LWY-1 x',
  ]) expectExit(command, 2)
})

test('a governed agent cannot raise through the plugin\'s raise script, and the orchestrator can', () => {
  for (const command of [
    'leeway-sdlc-raise --server https://app.leeway.run --as a/implementer LWY-1 /r/.worktrees/.run/f.json -- leeway',
    'node .sdlc/kit/scripts/raise.mjs --server https://app.leeway.run --as a/implementer LWY-1 f.json -- leeway',
    'node /home/x/.claude/plugins/cache/m/leeway-sdlc/0.3.0/scripts/raise.mjs --server s --as a/b LWY-1 f.json -- leeway',
    'cd /w && sh -c "leeway-sdlc-raise --server s --as a/b LWY-1 f.json -- leeway"',
    'cd .sdlc/kit/scripts && node raise.mjs --server s --as a/b LWY-1 f.json -- leeway',
    'cd .sdlc/kit/scripts && node ./raise.mjs --server s --as a/b LWY-1 f.json -- leeway',
    'node --no-warnings .sdlc/kit/scripts//raise.mjs --server s --as a/b LWY-1 f.json -- leeway',
    'cd .sdlc/kit/scripts && ./raise.mjs --server s --as a/b LWY-1 f.json -- leeway',
  ]) {
    const result = expectExit(command, 2)
    assert.match(result.stderr, /raise script raises an escalation, and the orchestrator is the only writer/)
  }
  expectExit('leeway-sdlc-raise --server https://app.leeway.run --as a/agent LWY-1 /r/.worktrees/.run/f.json -- leeway', 0, null)
  expectExit('node scripts/build-targets.mjs --check', 0)
  expectExit('leeway-sdlc-wait-answer --server https://app.leeway.run LWY-1 e1 -- leeway', 0)
})

test('a verb-first write is refused as run prints it: the server first, the flags after the verb', () => {
  for (const command of [
    'leeway --server https://app.leeway.run spend record LWY-1 3 --as a/agent --json',
    'leeway --server https://app.leeway.run comment add LWY-1 --as a/implementer --json --stdin body </r/.worktrees/.run/b.md',
    'leeway --server https://app.leeway.run issue update LWY-1 --as a/agent --status done',
    'leeway --server https://app.leeway.run escalation answer LWY-1 e1 --option A --as a/agent',
    'node /opt/leeway.js --server https://app.leeway.run iteration record LWY-1.1 abc --as a/implementer',
  ]) expectExit(command, 2)
  expectExit('leeway --server https://app.leeway.run issue update LWY-1 --as a/agent', 2, REVIEWER)
  for (const command of [
    'leeway --server https://app.leeway.run issue get LWY-1 --json',
    'leeway --server https://app.leeway.run review get LWY-1 --json',
    'leeway --server https://app.leeway.run escalation list LWY --json',
  ]) expectExit(command, 0)
  expectExit('leeway --server https://app.leeway.run spend record LWY-1 3 --as a/agent --json', 0, null)
})

test('wrappers do not hide a write', () => {
  for (const command of [
    'cd x && leeway comment add LWY-1 x',
    'echo hi; leeway issue delete LWY-1 --yes',
    'cat body | leeway comment add LWY-1 --stdin',
    'bash -lc "leeway comment add LWY-1 x"',
    'sh -c \'node apps/cli/dist/leeway.js issue update LWY-1\'',
    'env FOO=1 leeway comment add LWY-1 x',
    'command leeway comment add LWY-1 x',
    'echo $(leeway comment add LWY-1 x)',
    'echo "$(leeway comment add LWY-1 x)"',
    'echo LWY-1 | xargs -n1 leeway issue delete',
  ]) expectExit(command, 2)
})

test('a governed agent may read', () => {
  for (const command of [
    'leeway --json issue get LWY-1',
    'leeway review get LWY-1.1',
    'leeway whoami',
    'leeway issue update --help',
    'leeway issue list',
    'leeway escalation list LWY',
    'leeway --server https://app.leeway.run clarification list LWY-1 e1 --json',
    'leeway help',
    'leeway version',
    'leeway --version',
    'leeway --as nick issue get LWY-1',
    'node apps/cli/dist/leeway.js process get',
  ]) expectExit(command, 0)
})

test('the orchestrator (no agent_type) may write', () => {
  expectExit('leeway comment add LWY-1 --stdin body', 0, null)
})

test('another plugin\'s agent is not governed', () => {
  expectExit('leeway comment add LWY-1 --stdin body', 0, ['ai', 'sdlc:sdlc-implementer'].join('-'))
})

test('a string argument that mentions leeway is not a call', () => {
  expectExit('echo "leeway comment add"', 0)
  expectExit('git add plugin/hooks/leeway-guard.mjs', 0)
})

test('unparsable stdin and a missing command allow', () => {
  assert.equal(run('not json').status, 0)
  assert.equal(run(JSON.stringify({ agent_type: IMPLEMENTER, tool_input: {} })).status, 0)
})

test('a 10 KiB command is judged quickly and correctly', () => {
  const filler = 'x'.repeat(10 * 1024)
  for (const [command, code] of [
    [`echo ${filler} && leeway issue get X`, 0],
    [`echo ${filler} && leeway comment add X y`, 2],
    [`echo "${filler}" && leeway comment add X y`, 2],
    [`echo '${'('.repeat(10 * 1024)}' && leeway issue get X`, 0],
  ]) {
    const started = Date.now()
    expectExit(command, code)
    assert.ok(Date.now() - started < 1000, 'took over a second')
  }
})

test('an eval chain is bounded: judged fast, and blocked rather than allowed past the limit', () => {
  const chain = (n) => Array(n).fill('eval').join(' ')
  for (const [command, code] of [
    [`${chain(30)} leeway issue get X`, 2],
    [`${chain(30)} leeway comment add X y`, 2],
    [`${chain(3)} leeway comment add X y`, 2],
    [`${chain(3)} leeway issue get X`, 0],
    [`${chain(Math.floor((10 * 1024) / 5))} leeway comment add X y`, 2],
  ]) {
    const started = Date.now()
    expectExit(command, code)
    assert.ok(Date.now() - started < 1000, `took over a second: ${command.length} bytes`)
  }
})

test('the npx package form is the CLI', () => {
  expectExit('npx @leeway-run/cli comment add LWY-1 --stdin body', 2)
  expectExit('npx -y @leeway-run/cli@1.2.3 comment add LWY-1', 2)
  expectExit('npx @leeway-run/cli issue get LWY-1', 0)
  expectExit('npm install -g @leeway-run/cli', 0)
  expectExit('npx @leeway/cli comment add LWY-1 --stdin body', 2)
  expectExit('npx -y @leeway/cli@1.2.3 comment add LWY-1', 2)
  expectExit('npx @leeway/cli issue get LWY-1', 0)
  expectExit('npx @leeway/cli --help', 0)
  expectExit('npm install -g @leeway/cli', 0)
  expectExit('npx @leeway/cli comment add LWY-1', 0, null)
})

test('quoting and extension forms are the CLI', () => {
  expectExit("$'leeway' comment add LWY-1 body", 2)
  expectExit('$"leeway" comment add LWY-1 body', 2)
  expectExit("$'leeway' issue get LWY-1", 0)
  expectExit('leeway.cmd comment add LWY-1 body', 2)
  expectExit(String.raw`"C:\tools\leeway.ps1" comment add LWY-1 body`, 2)
  expectExit('leeway.cmd issue get LWY-1', 0)
})

test('a shell reading its script from stdin is a wrapper', () => {
  expectExit('echo "leeway comment add LWY-1 body" | sh', 2)
  expectExit('echo "leeway comment add LWY-1 body" | bash -s', 2)
  expectExit('bash <<< "leeway comment add LWY-1 body"', 2)
  expectExit('echo "leeway issue get LWY-1" | sh', 0)
  expectExit('echo "leeway comment add LWY-1 body" | sh', 0, null)
})

test('xargs feeding leeway: judged by what the command names, unknown is blocked', () => {
  expectExit('echo comment add | xargs leeway', 2)
  expectExit('echo LWY-1 | xargs leeway issue', 2)
  expectExit('echo LWY-1 | xargs -n1 leeway comment add', 2)
  expectExit('echo LWY-1 | xargs -n1 leeway issue get', 0)
  expectExit('echo comment add | xargs leeway', 0, null)
})

test('more nested scripts than the budget allows are blocked, fewer are judged', () => {
  const subs = (n) => `echo "${'$(true)'.repeat(n)}"`
  expectExit(`${subs(250)} && leeway issue get X`, 2)
  expectExit(`${subs(50)} && leeway issue get X`, 0)
  expectExit(`${subs(50)} && leeway comment add X y`, 2)
})

test('naming raise.mjs without running it is not a raise (LWY-182)', () => {
  for (const command of ['cat raise.mjs', 'git diff -- plugin/test/raise.test.mjs', 'node --test plugin/test/raise.test.mjs', 'ls ./raise.mjs']) expectExit(command, 0);
});

// Guards on the project plan (LWY-440.1): green before it, and they pin what must not be loosened.

test('K21: a governed agent is refused the three plan writes, and may read the project', () => {
  for (const command of [
    'leeway plan post LWY p --tag nit --body x',
    'leeway plan edit LWY p --body x',
    'leeway plan ask LWY p --body x',
  ]) expectExit(command, 2)
  expectExit('leeway project get LWY p --json', 0)
})

test('K22: a governed agent is refused the raise script with --plan, and may wait with --plan', () => {
  const result = expectExit('leeway-sdlc-raise --server https://app.leeway.run --as a/implementer --plan p LWY f.json -- leeway', 2)
  assert.match(result.stderr, /raise script raises an escalation/)
  expectExit('leeway-sdlc-wait-answer --server https://app.leeway.run --plan p LWY-L1 e1 -- leeway', 0)
})

// LWY-478.2: `issue read` is let through, and no write rides along with it.
// Skipped tests marked "guard" already hold before the change; each pins what letting `read` through must not loosen.

const GOVERNED_THREE = [IMPLEMENTER, REVIEWER, 'leeway-sdlc:sdlc-divergence-reviewer']
const SERVER = 'https://app.leeway.run'

// Each form a read verb passes in today.
const FORMS = {
  plain: (c) => `leeway ${c}`,
  'server first': (c) => `leeway --server ${SERVER} ${c}`,
  json: (c) => `leeway --json ${c}`,
  'sh -c': (c) => `sh -c 'leeway ${c}'`,
  xargs: (c) => `echo LWY-1 | xargs -n1 leeway ${c}`,
  substitution: (c) => `echo $(leeway ${c})`,
  'quoted substitution': (c) => `echo "$(leeway ${c})"`,
}

// Every write of CLI 0.3.0, and the two that change the stored credential.
const WRITES = [
  'clarification answer', 'clarification ask', 'clarification seen', 'comment add', 'dependency add',
  'dependency remove', 'escalation answer', 'escalation mark', 'escalation raise', 'escalation update',
  'invite create', 'invite resend', 'invite revoke', 'issue create', 'issue delete', 'issue move', 'issue update',
  'iteration record', 'member remove', 'member update', 'organization create', 'organization update', 'plan ask',
  'plan edit', 'plan post', 'pr link', 'pr unlink', 'process update', 'product create', 'product delete',
  'product update', 'project archive', 'project create', 'project delete', 'project link', 'project unarchive',
  'project unlink', 'project update', 'spend record', 'login', 'logout',
]
const argsOf = (write) => (write.startsWith('log') ? write : `${write} LWY-1`)
// The refusal must name the write itself: a refusal of the `issue read` beside it would prove nothing.
const reasonFor = (write) => (write.startsWith('log') ? `\`${write}\` changes` : `\`${write}\` writes`)

const refusesFor = (command, write) => {
  const verdict = judge(command)
  assert.equal(verdict.block, true, `${command} was let through`)
  assert.ok(verdict.message.includes(reasonFor(write)), `${command}: refused for another reason: ${verdict.message}`)
}

test('issue read passes for each governed agent in every form a read passes in', () => {
  const commands = [
    ...Object.values(FORMS).map((form) => form('issue read LWY-1')),
    `leeway --server ${SERVER} issue read LWY-1,LWY-2 --parts fields,description --json`,
    `leeway --json issue read --productKey LWY --projectId abc --parts comments,escalations --after LWY-3`,
    `echo LWY-1 | xargs -n1 leeway --server ${SERVER} issue read --parts fields --json`,
    `sh -c "leeway --server ${SERVER} issue read LWY-1 --json"`,
  ]
  for (const agent of GOVERNED_THREE) for (const command of commands) expectExit(command, 0, agent)
})

test('escalation get passes for each governed agent in every form (guard)', () => {
  for (const agent of GOVERNED_THREE) {
    for (const form of Object.values(FORMS)) expectExit(form('escalation get LWY-1 e1'), 0, agent)
  }
})

// LWY-506.2: a subagent reads a design that is a plan, and never writes one.
test('the plan verbs: each governed agent reads with get and list, and is refused write and edit (guard)', () => {
  for (const agent of GOVERNED_THREE) {
    for (const form of Object.values(FORMS)) {
      expectExit(form('plan get LWY-1 --number 2'), 0, agent)
      expectExit(form('plan list LWY-1'), 0, agent)
    }
  }
  for (const write of ['plan write', 'plan edit']) {
    for (const form of Object.values(FORMS)) refusesFor(form(argsOf(write)), write)
  }
})

test('every write stays refused in every form (guard)', () => {
  for (const write of WRITES) {
    for (const form of Object.values(FORMS)) refusesFor(form(argsOf(write)), write)
  }
})

test('the guard is what refuses each write: an agent it does not govern runs the same command (guard)', () => {
  for (const [i, write] of WRITES.entries()) {
    const command = `leeway ${argsOf(write)}`
    expectExit(command, 2, GOVERNED_THREE[i % GOVERNED_THREE.length])
    expectExit(command, 0, null)
  }
  for (const agent of GOVERNED_THREE) {
    expectExit('leeway issue read LWY-1; leeway issue move LWY-1', 2, agent)
    expectExit('leeway issue read LWY-1; leeway issue move LWY-1', 0, null)
  }
})

test('a write after an issue read on the same line is refused for the write', () => {
  const read = 'leeway issue read LWY-1'
  for (const write of WRITES) {
    const w = argsOf(write)
    for (const command of [
      `${read}; leeway ${w}`,
      `${read} && leeway ${w}`,
      `${read} | leeway ${w}`,
      `${read}\nleeway ${w}`,
      `${read} && leeway --server ${SERVER} ${w}`,
      `${read}; sh -c 'leeway ${w}'`,
      `${read} | xargs -n1 leeway ${w}`,
      `${read}; echo $(leeway ${w})`,
      `echo $(${read}); leeway ${w}`,
      `sh -c '${read}; leeway ${w}'`,
    ]) refusesFor(command, write)
  }
})

test('the word read in a write\'s arguments does not make it a read (guard)', () => {
  refusesFor('leeway comment add LWY-1 read', 'comment add')
  refusesFor('leeway comment add LWY-1 --body "issue read"', 'comment add')
  refusesFor('leeway issue update LWY-1 --status read', 'issue update')
  refusesFor('leeway issue update read', 'issue update')
  refusesFor('leeway --as read issue delete LWY-1', 'issue delete')
})

// The read verbs are written in four places. READ_VERBS is not exported, so it is read from the guard's source;
// the message is the one the guard gives; the two documents are read as text.
const root = process.env.PLUGIN_DIR || fileURLToPath(new URL('..', import.meta.url))
const fileText = (path) => readFileSync(`${root}/${path}`, 'utf8').replace(/\r\n/g, '\n')
const sorted = (verbs) => [...new Set(verbs)].sort()

const fromCode = () => {
  const set = /const READ_VERBS = new Set\(\[([^\]]*)\]\)/.exec(fileText('hooks/leeway-guard.mjs'))
  assert.ok(set, 'READ_VERBS is not a set literal in leeway-guard.mjs')
  return sorted([...set[1].matchAll(/'([a-z]+)'/g)].map((m) => m[1]))
}
const fromMessage = () => {
  const line = judge('leeway comment add LWY-1').message.split('\n').find((l) => l.startsWith('You may read:'))
  assert.ok(line, 'the block message has no "You may read:" line')
  const words = line.slice('You may read:'.length).replace(/--help on any command/, '').replace(/<resource>/g, '')
  return sorted(words.match(/[a-z]+/g).filter((w) => !['leeway', 'issue', 'and', 'or'].includes(w)))
}
// The `a|b|c` list in the one paragraph of `text` that names leeway-guard and says what it blocks.
const listIn = (text, where) => {
  const paragraph = text.split('\n\n').find((p) => p.includes('leeway-guard') && /\boutside\b/.test(p))
  assert.ok(paragraph, `${where} has no paragraph saying which verbs leeway-guard lets through`)
  const list = /outside\s+`([a-z]+(?:\|[a-z]+)+)`/.exec(paragraph)
  assert.ok(list, `${where} gives no list of verbs after "outside"`)
  return sorted(list[1].split('|'))
}
const fromProcess = () => {
  const cast = /\n## The cast\n([\s\S]*?)\n## /.exec(fileText('PROCESS.md'))
  assert.ok(cast, 'PROCESS.md has no section "The cast"')
  return listIn(cast[1], 'PROCESS.md, "The cast"')
}
const fromRun = () => listIn(fileText('skills/run/SKILL.md'), 'skills/run/SKILL.md')

test('the list of read verbs is the same in the guard, its message, PROCESS.md and run (guard)', () => {
  const code = fromCode()
  assert.deepEqual(fromMessage(), code, 'the block message differs from READ_VERBS')
  assert.deepEqual(fromProcess(), code, 'PROCESS.md, "The cast", differs from READ_VERBS')
  assert.deepEqual(fromRun(), code, 'run differs from READ_VERBS')
  for (const verb of code) assert.equal(judge(`leeway thing ${verb}`).block, false, `${verb} is in READ_VERBS and is refused`)
})

for (const [place, verbs] of [
  ['READ_VERBS', fromCode],
  ['the block message', fromMessage],
  ['PROCESS.md, "The cast"', fromProcess],
  ['the run skill', fromRun],
]) {
  test(`${place} names read among the read verbs`, () => {
    assert.ok(verbs().includes('read'), `${place} lists ${verbs().join('|')}`)
  })
}
