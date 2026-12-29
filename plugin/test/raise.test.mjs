// Tests for plugin/scripts/raise.mjs (LWY-160.4 c2). Run from the repo root: `node --test plugin/test/raise.test.mjs`.
// A fake `leeway` records the argv it was given and answers from a plan, as in wait-answer.test.mjs.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const SCRIPT = fileURLToPath(new URL('../scripts/raise.mjs', import.meta.url))
const BIN = fileURLToPath(new URL('../bin/leeway-sdlc-raise', import.meta.url))

const FAKE = `
import { appendFileSync, readFileSync } from 'node:fs'
appendFileSync(process.env.FAKE_LOG, JSON.stringify(process.argv.slice(2)) + '\\n')
const r = JSON.parse(readFileSync(process.env.FAKE_PLAN, 'utf8'))
if (r.stdout) process.stdout.write(r.stdout)
if (r.stderr) process.stderr.write(r.stderr)
process.exitCode = r.code ?? 0
`

// Text an agent writes, quoting code: every one of these is something a shell would act on inside double quotes.
const NASTY = "Keep `rulesVersion` in the key; $HOME and $(rm -rf x) stay text, it's SCR-1.2's\nsecond line"
const FIELDS = {
  type: 'blocker',
  question: `- starts with a dash: ${NASTY}`,
  context: `- the guard is missing: ${NASTY}`,
  tradeoff: NASTY,
  advice: NASTY,
  options: [{ label: "Fix `it`", argument: NASTY, suggested: true }, { label: 'Stop', argument: "it's $x" }],
  meanwhile: NASTY,
  comment: 'c4',
}

const run = (fields, { plan = { stdout: '{"escalation":{"escalation":"e3"}}\n' }, args, bin = false } = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'raise-'))
  try {
    const log = join(dir, 'calls.jsonl')
    writeFileSync(log, '')
    writeFileSync(join(dir, 'plan.json'), JSON.stringify(plan))
    writeFileSync(join(dir, 'fake.mjs'), FAKE)
    writeFileSync(join(dir, 'leeway'), `#!/bin/sh\nexec "${process.execPath}" "${join(dir, 'fake.mjs')}" "$@"\n`)
    chmodSync(join(dir, 'leeway'), 0o755)
    const file = join(dir, 'fields.json')
    writeFileSync(file, typeof fields === 'string' ? fields : JSON.stringify(fields))
    const env = { ...process.env, PATH: `${dir}${delimiter}${process.env.PATH}`, FAKE_LOG: log, FAKE_PLAN: join(dir, 'plan.json') }
    const argv = args ?? ['--server', 'https://x.test', '--as', 'quiet-wren/agent', 'SCR-1', file, '--', 'leeway']
    const r = bin ? spawnSync(BIN, argv, { env, encoding: 'utf8' }) : spawnSync(process.execPath, [SCRIPT, ...argv], { env, encoding: 'utf8' })
    const calls = readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))
    return { ...r, calls }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

// What the CLI does with its argv: the global words, then the command's flags by node's own parseArgs, strict as the CLI's.
const asTheCliReadsIt = (argv) => {
  const at = argv.indexOf('raise')
  const string = { type: 'string' }
  return parseArgs({
    args: argv.slice(at + 2).filter((w, i, all) => w !== '--as' && all[i - 1] !== '--as'),
    options: { type: string, question: string, context: string, tradeoff: string, advice: string, options: string, meanwhile: string, comment: string },
    strict: true,
  }).values
}

test('a field with a backtick, a $, an apostrophe, a newline or a leading dash reaches the CLI as written, in one call', () => {
  const r = run(FIELDS)
  assert.equal(r.status, 0, r.stderr)
  assert.equal(r.calls.length, 1)
  const [argv] = r.calls
  assert.deepEqual(argv.slice(0, 8), ['--server', 'https://x.test', '--json', 'escalation', 'raise', 'SCR-1', '--as', 'quiet-wren/agent'])
  const got = asTheCliReadsIt(argv)
  for (const k of ['type', 'question', 'context', 'tradeoff', 'advice', 'meanwhile', 'comment']) assert.equal(got[k], FIELDS[k], k)
  assert.deepEqual(JSON.parse(got.options), FIELDS.options)
  assert.ok(!argv.includes('--stdin'), 'no field goes by --stdin')
})

test('prints the CLI\'s output and hands back its exit code, a refusal included', () => {
  assert.equal(run(FIELDS).stdout, '{"escalation":{"escalation":"e3"}}\n')
  const refused = run(FIELDS, { plan: { stderr: 'leeway: --context must be text of at most 1,000 characters (invalid_context)\n', code: 1 } })
  assert.equal(refused.status, 1)
  assert.match(refused.stderr, /\(invalid_context\)/)
  const old = run(FIELDS, { plan: { stderr: "Unknown option '--type'\n", code: 2 } })
  assert.equal(old.status, 2)
  assert.match(old.stderr, /Unknown option '--type'/)
})

test('the flags go in a fixed order, and an optional field left out sends no flag', () => {
  const { tradeoff, advice, comment, ...bare } = FIELDS
  const r = run(bare)
  assert.equal(r.status, 0, r.stderr)
  assert.deepEqual(r.calls[0].slice(8).map((a) => a.split('=')[0]), ['--type', '--question', '--context', '--options', '--meanwhile'])
})

test('a fields file it cannot use raises nothing and exits 2', () => {
  const { context, ...noContext } = FIELDS
  for (const [why, fields, says] of [
    ['not JSON', '{"type": "blocker",', /is not JSON/],
    ['an array', '[]', /is not one JSON object/],
    ['a field it does not know', { ...FIELDS, tradoff: 'x' }, /does not know: "tradoff"/],
    ['no context', noContext, /has no "context"/],
    ['options as a string', { ...FIELDS, options: '[]' }, /"options" .* must be an array/],
    ['a number for a text', { ...FIELDS, advice: 3 }, /"advice" .* must be a string/],
  ]) {
    const r = run(fields)
    assert.equal(r.status, 2, why)
    assert.match(r.stderr, says, why)
    assert.match(r.stderr, /nothing was raised/, why)
    assert.equal(r.calls.length, 0, `${why}: the CLI ran`)
  }
})

test('a wrong call raises nothing and exits 2', () => {
  for (const args of [
    ['--as', 'a/agent', 'SCR-1', 'f.json', '--', 'leeway'],
    ['--server', 'https://x.test', 'SCR-1', 'f.json', '--', 'leeway'],
    ['--server', 'https://x.test', '--as', 'a/agent', 'SCR-1', '--', 'leeway'],
    ['--server', 'https://x.test', '--as', 'a/agent', 'SCR-1', 'f.json'],
    ['--server', 'https://x.test', '--as', 'a/agent', '--json', 'SCR-1', 'f.json', '--', 'leeway'],
  ]) {
    const r = run(FIELDS, { args })
    assert.equal(r.status, 2, args.join(' '))
    assert.equal(r.calls.length, 0, args.join(' '))
  }
})

test('the bin wrapper runs it and hands back its exit code', { skip: process.platform === 'win32' }, () => {
  const r = run(FIELDS, { bin: true })
  assert.equal(r.status, 0, r.stderr)
  assert.equal(r.calls.length, 1)
  assert.equal(asTheCliReadsIt(r.calls[0]).advice, NASTY)
})

test('a CLI that cannot be started exits 127 or 126, not 2, so nobody is sent to fix a correct fields file (LWY-182)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'raise-'))
  try {
    const file = join(dir, 'fields.json')
    writeFileSync(file, JSON.stringify(FIELDS))
    writeFileSync(join(dir, 'not-executable'), '')
    chmodSync(join(dir, 'not-executable'), 0o644)
    for (const [cli, code] of [[join(dir, 'missing'), 127], [join(dir, 'not-executable'), 126]]) {
      const r = spawnSync(process.execPath, [SCRIPT, '--server', 'https://x.test', '--as', 'quiet-wren/agent', 'SCR-1', file, '--', cli], { encoding: 'utf8' })
      assert.equal(r.status, code, r.stderr)
      assert.match(r.stderr, /^raise: cannot run /)
      assert.match(r.stderr, /nothing was raised/)
      assert.doesNotMatch(r.stderr, /usage:/)
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

// The plan form (LWY-440.1): a question raised on a project's plan. `--plan <projectId>`, and <ref> is the product's key.

const { comment: _comment, ...NO_COMMENT } = FIELDS
const PLAN_FIELDS = { ...NO_COMMENT, body: 'Which way do we go?', covers: ['LWY-1', 'LWY-2'] }

const onPlan = (fields) => {
  const dir = mkdtempSync(join(tmpdir(), 'raise-plan-'))
  try {
    const file = join(dir, 'fields.json')
    writeFileSync(file, JSON.stringify(fields))
    return run(fields, { args: ['--server', 'https://x.test', '--as', 'quiet-wren/agent', '--plan', 'p1', 'LWY', file, '--', 'leeway'] })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

const refusedOnPlan = (fields, says) => {
  const r = onPlan(fields)
  assert.equal(r.status, 2, r.stderr)
  assert.equal(r.calls.length, 0, 'the CLI ran')
  assert.match(r.stderr, /nothing was raised/)
  assert.doesNotMatch(r.stderr, /unknown option/)
  assert.match(r.stderr, says)
}

test('K1: --plan runs `plan ask <KEY> <projectId>` once, never `escalation raise`, with --as as given', () => {
  const r = onPlan(PLAN_FIELDS)
  assert.equal(r.status, 0, r.stderr)
  assert.equal(r.calls.length, 1)
  assert.deepEqual(r.calls[0].slice(0, 9), ['--server', 'https://x.test', '--json', 'plan', 'ask', 'LWY', 'p1', '--as', 'quiet-wren/agent'])
  assert.ok(!r.calls[0].includes('escalation'))
})

test('K2: --body and --covers go before --type, covers as a JSON array, an empty one as []', () => {
  for (const [covers, sent] of [[['LWY-1', 'LWY-2'], '--covers=["LWY-1","LWY-2"]'], [[], '--covers=[]']]) {
    const r = onPlan({ ...PLAN_FIELDS, covers })
    assert.equal(r.status, 0, r.stderr)
    const flags = r.calls[0].slice(9)
    assert.deepEqual(flags, [
      '--body=Which way do we go?',
      sent,
      `--type=${FIELDS.type}`,
      `--question=${FIELDS.question}`,
      `--context=${FIELDS.context}`,
      `--tradeoff=${FIELDS.tradeoff}`,
      `--advice=${FIELDS.advice}`,
      `--options=${JSON.stringify(FIELDS.options)}`,
      `--meanwhile=${FIELDS.meanwhile}`,
    ])
  }
})

test('K3: --plan and no "body" is refused', () => {
  const { body, ...fields } = PLAN_FIELDS
  refusedOnPlan(fields, /has no "body"/)
})

test('K4: --plan and no "covers" is refused', () => {
  const { covers, ...fields } = PLAN_FIELDS
  refusedOnPlan(fields, /has no "covers"/)
})

test('K5: --plan and a "comment" is refused', () => {
  refusedOnPlan({ ...PLAN_FIELDS, comment: 'c4' }, /"comment"/)
})

test('K6: a "covers" that is not an array is refused', () => {
  refusedOnPlan({ ...PLAN_FIELDS, covers: 'LWY-1' }, /"covers" .*must be an array/)
})

test('K6b: --plan and a "body" that is not a string is refused', () => {
  refusedOnPlan({ ...PLAN_FIELDS, body: ['Which way?'] }, /"body" .*must be a string/)
})

test('K6c: --plan and a "covers" entry that is not a string is refused', () => {
  refusedOnPlan({ ...PLAN_FIELDS, covers: ['LWY-1', 3] }, /"covers" .*must be .*string/)
})

// Green before the plan form: a guard that the plain form takes on neither key.
test('K7: without --plan, a "body" or a "covers" in the file is refused', () => {
  for (const [key, value] of [['body', 'x'], ['covers', []]]) {
    const r = run({ ...FIELDS, [key]: value })
    assert.equal(r.status, 2, key)
    assert.equal(r.calls.length, 0, `${key}: the CLI ran`)
    assert.match(r.stderr, new RegExp(`does not know: "${key}"`))
    assert.match(r.stderr, /nothing was raised/)
  }
})

test('K8: a body with a backtick, a $, a newline and a leading dash reaches the CLI as written', () => {
  const body = `- starts with a dash: ${NASTY}`
  const r = onPlan({ ...PLAN_FIELDS, body })
  assert.equal(r.status, 0, r.stderr)
  assert.equal(r.calls.length, 1)
  assert.equal(r.calls[0][9], `--body=${body}`)
  assert.ok(!r.calls[0].includes('--stdin'))
})

test('K9: --plan with no value is a usage error', () => {
  const file = join(tmpdir(), 'raise-no-such-fields.json')
  const r = run(FIELDS, { args: ['--server', 'https://x.test', '--as', 'a/agent', 'LWY', file, '--plan', '--', 'leeway'] })
  assert.equal(r.status, 2, r.stderr)
  assert.equal(r.calls.length, 0)
  assert.doesNotMatch(r.stderr, /unknown option/)
  assert.match(r.stderr, /raise: .*--plan/)
  assert.match(r.stderr, /usage:/)
})

// "reader" (LWY-473.2): what a fresh reader made of the question. Each refusal case differs from a file that is taken in
// one condition only, in the plain form and in the plan form.

const UNCLEAR_LINE = 'A fresh reader could not tell:'
const UNCHECKED_LINE = 'Not checked by a fresh reader:'
const withLine = (line) => `${FIELDS.context}\n${line} zebra-context`
const BOTH_LINES = `${withLine(UNCLEAR_LINE)}\n${UNCHECKED_LINE} zebra-context`
const FORMS = [
  ['clear', FIELDS.context],
  ['unclear: zebra-unclear', withLine(UNCLEAR_LINE)],
  ['not read: zebra-unread', withLine(UNCHECKED_LINE)],
]
const BOTH_WAYS = [
  ['plain', (extra) => run({ ...FIELDS, ...extra })],
  ['plan', (extra) => onPlan({ ...PLAN_FIELDS, ...extra })],
]

// What the refusal names for an absent or invalid value: the key and its three forms. `\bclear\b` is not met by "unclear".
const THE_KEY = ['"reader"', /\bclear\b/, 'unclear: <what>', 'not read: <why>']

const refusedForReader = (extra, { names = THE_KEY, ways = BOTH_WAYS } = {}) => {
  for (const [form, send] of ways) {
    const why = `${form}: ${JSON.stringify(extra)}`
    const r = send(extra)
    assert.equal(r.status, 2, `${why}: ${r.stderr}`)
    assert.equal(r.calls.length, 0, `${why}: the CLI ran`)
    assert.match(r.stderr, /nothing was raised/, why)
    const line = r.stderr.split('\n')[0]
    for (const w of names) assert.ok(typeof w === 'string' ? line.includes(w) : w.test(line), `${why}: the refusal does not name ${w}: ${line}`)
  }
}

// The line a value needs counts in "context" only. Each case here holds it in one other field, and the context does not.
const refusedOutsideTheContext = (reader, line) => {
  const names = ['"reader"', line]
  const held = `${line} zebra-context`
  for (const key of ['question', 'tradeoff', 'advice', 'meanwhile']) refusedForReader({ reader, [key]: `${FIELDS[key]}\n${held}` }, { names })
  refusedForReader({ reader, options: [{ ...FIELDS.options[0], argument: held }, FIELDS.options[1]] }, { names })
  refusedForReader({ reader, body: held }, { names, ways: BOTH_WAYS.filter(([form]) => form === 'plan') })
}

test('a file with no reader is refused, and the CLI is not run', { skip: 'red-test-TC-4: the script does not require "reader"' }, () => {
  // An undefined value leaves the key out of the file.
  refusedForReader({ reader: undefined, context: BOTH_LINES })
})

test('a "reader" that is none of the three forms is refused', { skip: 'red-test-TC-4: the script does not check "reader"' }, () => {
  for (const reader of ['', 'yes', 'Clear', 'clear enough', 'clear: it was', 'unclear', 'not read', 'read: x', 'it was unclear: x', 'it was not read: x', 'Unclear: x', true]) {
    refusedForReader({ reader, context: BOTH_LINES })
  }
})

test('"unclear:" or "not read:" with nothing after it is refused', { skip: 'red-test-TC-4: the script does not check "reader"' }, () => {
  for (const reader of ['unclear:', 'unclear:  ', 'not read:', 'not read:  ']) refusedForReader({ reader, context: BOTH_LINES })
})

test('unclear without its line in the context is refused', { skip: 'red-test-TC-4: the script does not check "reader"' }, () => {
  for (const context of [FIELDS.context, withLine(UNCHECKED_LINE), withLine('A fresh reader could not tell')]) {
    refusedForReader({ reader: 'unclear: the pick', context }, { names: ['"reader"', UNCLEAR_LINE] })
  }
  refusedOutsideTheContext('unclear: the pick', UNCLEAR_LINE)
})

test('not read without its line in the context is refused', { skip: 'red-test-TC-4: the script does not check "reader"' }, () => {
  for (const context of [FIELDS.context, withLine(UNCLEAR_LINE), withLine('Not checked by a fresh reader')]) {
    refusedForReader({ reader: 'not read: no agent is wired', context }, { names: ['"reader"', UNCHECKED_LINE] })
  }
  refusedOutsideTheContext('not read: no agent is wired', UNCHECKED_LINE)
})

// One test for each form, so that a form refused by mistake is named.
for (const [name, [reader, context], criterion] of [
  ['"clear" is accepted', FORMS[0], { skip: 'red-test-TC-4: the script refuses "reader"' }],
  ['"unclear: <what>" with its line is accepted', FORMS[1], { skip: 'red-test-TC-3: the script refuses "reader"' }],
  ['not read: <why> with its line is accepted', FORMS[2], { skip: 'red-test-TC-3: the script refuses "reader"' }],
]) {
  test(name, criterion, () => {
    for (const [form, send] of BOTH_WAYS) {
      // The line need not be the context's last.
      for (const extra of [{ reader, context }, { reader, context: `${context}\nand 2 more findings` }]) {
        const r = send(extra)
        assert.equal(r.status, 0, `${form}: ${r.stderr}`)
        assert.equal(r.calls.length, 1, form)
      }
    }
  })
}

test('reader is never an argument of the CLI', { skip: 'red-test-TC-4: the script refuses "reader"' }, () => {
  for (const [form, send] of BOTH_WAYS) {
    for (const [reader, context] of FORMS) {
      const r = send({ reader, context })
      assert.equal(r.status, 0, `${form}: ${r.stderr}`)
      const [argv] = r.calls
      for (const a of argv) {
        assert.ok(!a.startsWith('--reader'), `${form}: ${a}`)
        assert.ok(a !== reader && !a.includes('zebra-unclear') && !a.includes('zebra-unread'), `${form}: ${a}`)
      }
    }
  }
})
