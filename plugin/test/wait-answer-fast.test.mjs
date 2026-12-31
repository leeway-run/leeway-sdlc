// Tests for plugin/scripts/wait-answer.mjs with Leeway's fast wait, in the issue form and the --plan form. Run from the repo root:
// `node --test plugin/test/wait-answer-fast.test.mjs`.
// The fake CLI answers three kinds of call (the help, the waiting `escalation get --wait`, today's reads), each from its own list,
// the last entry repeating. It sits behind a shell script that starts it as a child and does not `exec` it, as a wrapper would.
// One test waits over a minute.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SCRIPT = fileURLToPath(new URL('../scripts/wait-answer.mjs', import.meta.url))
const WRITE_VERBS = /\b(create|update|add|remove|record|raise|answer|link|unlink|login|logout|delete)\b/
const SERVER = 'https://x.test'

const FAKE = `
import { appendFileSync, readFileSync } from 'node:fs'
const log = process.env.FAKE_LOG
const argv = process.argv.slice(2)
const kind = argv.includes('--help') ? 'help' : argv.includes('--wait') ? 'wait' : 'read'
const list = JSON.parse(readFileSync(process.env.FAKE_PLAN, 'utf8'))[kind]
const n = readFileSync(log, 'utf8').split('\\n').filter(Boolean).map((l) => JSON.parse(l)).filter((c) => c.kind === kind).length
const record = (entry) => appendFileSync(log, JSON.stringify({ at: Date.now(), pid: process.pid, wrapper: Number(process.env.FAKE_WRAPPER), ...entry }) + '\\n')
const r = list[Math.min(n, list.length - 1)]
// A CLI that goes on waiting and does not stop when asked nicely; it ends itself in the end so that a failed run leaves nothing.
if (r.hang) {
  for (const s of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.on(s, () => {})
  setTimeout(() => process.exit(9), 90000)
}
record({ kind, argv })
if (!r.hang) {
  setTimeout(() => {
    if (r.stdout !== undefined) process.stdout.write(typeof r.stdout === 'string' ? r.stdout : JSON.stringify(r.stdout))
    if (r.stderr) process.stderr.write(r.stderr)
    process.exitCode = r.code ?? 0
    record({ kind: 'wrote' })
    if (r.linger) setTimeout(() => {}, r.linger)
  }, r.delay ?? 0)
}
`

const by = { userId: 'u1', userName: 'Nick', actor: null }
const answered = (label, note = '') => ({ label, note, by, answeredAt: 1 })
const asked = (number, answer = null) => ({ number, question: `question ${number}`, askedAt: 1000 + number, by, answer, answeredAt: answer === null ? null : 2000 + number, answeredBy: answer === null ? null : by })

const form = (name, args, ref, read, doc) => ({
  name,
  args,
  ref,
  read,
  // One escalation, e2 unless said otherwise.
  esc: ({ number = 2, answer = null, clarifications = [], status = 'open' } = {}) => ({ ref, number, escalation: `e${number}`, question: 'q', options: [], meanwhile: 'm', answer, status, clarifications }),
  doc,
})
const FORMS = {
  issue: form('issue', ['LWY-1'], 'LWY-1', ['issue', 'get', 'LWY-1'], (...escalations) => ({ stdout: { issue: { ref: 'LWY-1' }, comments: [], escalations } })),
  plan: form('plan', ['--plan', 'p1', 'LWY-L1'], 'LWY-L1', ['project', 'get', 'LWY', 'p1'], (...questions) => ({ stdout: { project: { id: 'p1' }, plan: { address: 'LWY-L1', body: '', updates: [], questions } } })),
}

const helpText = (description, ...options) => ({
  stdout: ['leeway escalation get <ref> <escalation> [options]', '', description, '', 'Options:', '  --ref <string>              required; also positional', '  --escalation <string>       required; also positional', ...options, '  --json                      print the raw result as JSON', '  --server <url>              the server to use', ''].join('\n'),
})
const WAIT_LINE = '  --wait                      keep running until there is nothing left to wait for, then print the result'
const FAST_HELP = helpText('Read one escalation. waiting is true while it is open and none of its questions lacks an answer.', WAIT_LINE)
const UNKNOWN_COMMAND = { stderr: 'error: unknown command\n', code: 2 }

// What `escalation get --wait` prints once it ends.
const got = (escalation) => ({ stdout: { id: 'i1', escalation, waiting: false, fingerprint: 'f', changed: true } })
const failure = (error) => ({ stdout: { error }, stderr: `error: ${error} (${error})\n`, code: 1 })
const UNREACHABLE = { stderr: `cannot reach ${SERVER}: fetch failed\n`, code: 1 }
const SIGNED_OUT = { stderr: `${SERVER} did not accept the saved token. Run: leeway login --server ${SERVER}\n`, code: 1 }
const HANG = { hang: true }

const alive = (pid) => {
  try {
    process.kill(pid, 0)
  } catch {
    return false
  }
  try {
    return !/\) Z /.test(readFileSync(`/proc/${pid}/stat`, 'utf8'))
  } catch {
    return process.platform !== 'linux'
  }
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms))

// Runs the script to its end. `signal` is sent to the script once the waiting CLI has started.
const run = async (f, { help = FAST_HELP, wait = [HANG], read, n = 'e2', args = [], first = '0.05', cap = '0.2', deadline = '10', callTimeout = '5', signal, limit = 30000 } = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'wait-answer-fast-'))
  const log = join(dir, 'calls.jsonl')
  const entries = () => readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))
  let child
  try {
    writeFileSync(log, '')
    writeFileSync(join(dir, 'plan.json'), JSON.stringify({ help: [help], wait, read: read ?? [f.doc(f.esc())] }))
    writeFileSync(join(dir, 'fake.mjs'), FAKE)
    writeFileSync(join(dir, 'leeway'), `#!/bin/sh\nFAKE_WRAPPER=$$ "${process.execPath}" "${join(dir, 'fake.mjs')}" "$@"\nexit $?\n`)
    chmodSync(join(dir, 'leeway'), 0o755)
    const env = { ...process.env, PATH: `${dir}${delimiter}${process.env.PATH}`, FAKE_LOG: log, FAKE_PLAN: join(dir, 'plan.json') }
    const timings = ['--first', first, '--cap', cap, '--deadline', deadline, '--call-timeout', callTimeout]
    const started = Date.now()
    child = spawn(process.execPath, [SCRIPT, '--server', SERVER, ...f.args, n, ...timings, ...args, '--', 'leeway'], { env })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (d) => (stdout += d))
    child.stderr.on('data', (d) => (stderr += d))
    let ended
    const closed = new Promise((resolve) => child.on('close', (status, killedBy) => resolve((ended = { status, killedBy, at: Date.now() }))))
    const watchdog = setTimeout(() => child.kill('SIGKILL'), limit)
    let signalled
    if (signal) {
      while (!ended && !entries().some((c) => c.kind === 'wait') && Date.now() - started < 5000) await pause(20)
      assert.ok(!ended && entries().some((c) => c.kind === 'wait'), `no waiting CLI was started; calls ${counted(entries().filter((c) => c.kind !== 'wrote').map((c) => c.kind))}`)
      signalled = Date.now()
      child.kill(signal)
    }
    const end = await closed
    clearTimeout(watchdog)
    const all = entries()
    const calls = all.filter((c) => c.kind !== 'wrote')
    // Both the fake CLI and the wrapper in front of it; a killed process may take a moment to go.
    const pids = calls.flatMap((c) => [c.pid, c.wrapper]).filter((pid) => pid !== child.pid)
    for (const until = Date.now() + 1000; pids.some(alive) && Date.now() < until; ) await pause(20)
    return { status: end.status, killedBy: end.killedBy, stdout, stderr, calls, wrote: all.filter((c) => c.kind === 'wrote'), left: pids.filter(alive), scriptPid: child.pid, started, signalled, ended: end.at }
  } finally {
    if (child && child.exitCode === null && child.signalCode === null) child.kill('SIGKILL')
    for (const c of entries()) {
      for (const pid of [c.pid, c.wrapper]) {
        if (pid !== child?.pid && alive(pid)) process.kill(pid, 'SIGKILL')
      }
    }
    rmSync(dir, { recursive: true, force: true })
  }
}

const helpArgv = ['--server', SERVER, 'escalation', 'get', '--help']
const waitArgv = (f, n = 'e2') => ['--server', SERVER, '--json', 'escalation', 'get', f.ref, n, '--wait']
const readArgv = (f) => ['--server', SERVER, '--json', ...f.read]
const argvs = (r) => r.calls.map((c) => c.argv)
const kinds = (r) => r.calls.map((c) => c.kind)
// Runs of one kind are counted: `help,wait,read x44`.
const counted = (list) => list.reduce((out, k) => (out.at(-1)?.[0] === k ? (out.at(-1)[1]++, out) : [...out, [k, 1]]), []).map(([k, n]) => (n > 1 ? `${k} x${n}` : k)).join(',')
const shown = (r) => `exit ${r.status} ${r.killedBy ?? ''} after ${r.ended - r.started} ms; calls ${counted(kinds(r))}; ${r.stderr} ${r.stdout}`
const none = (r) => assert.deepEqual(r.left, [], `processes left alive: ${r.left}`)

// The help was asked once and one waiting CLI was started, nothing else.
const fastOnly = (f, r, n) => assert.deepEqual(argvs(r), [helpArgv, waitArgv(f, n)], shown(r))

const exitsAnswered = async (f) => {
  const r = await run(f, { wait: [{ ...got(f.esc({ answer: answered('Yes', 'go ahead'), status: 'answered' })), delay: 1500, linger: 300 }], first: '30' })
  assert.equal(r.status, 0, shown(r))
  assert.deepEqual(JSON.parse(r.stdout), { label: 'Yes', note: 'go ahead', by })
  assert.equal(r.stderr, '')
  fastOnly(f, r)
  assert.notEqual(r.calls[1].wrapper, r.calls[1].pid, 'the fake CLI is behind a wrapper')
  // No first minute (--first 30) before the wait, and the end comes with the answer, not with a later check.
  assert.ok(r.calls[1].at - r.started < 5000, `the wait started at ${r.calls[1].at - r.started} ms`)
  const answeredAt = r.wrote.at(-1).at
  assert.ok(r.ended - answeredAt < 1300, `ended ${r.ended - answeredAt} ms after the answer, which lingered 300 ms`)
  none(r)
}
test('issue form: the fast wait is started at once and its answer ends the script within a second', { skip: 'red-test-AC-1: the script does not use the fast wait' }, () => exitsAnswered(FORMS.issue))
test('plan form: the fast wait is started at once with the address and its answer ends the script within a second', { skip: 'red-test-AC-1: the script does not use the fast wait' }, () => exitsAnswered(FORMS.plan))

const numberWithoutE = async (f) => {
  const r = await run(f, { n: '3', wait: [got(f.esc({ number: 3, answer: answered('No') }))], read: [f.doc(f.esc({ number: 3 }))] })
  assert.equal(r.status, 0, shown(r))
  fastOnly(f, r, 'e3')
}
test('issue form: a number given without the e reaches the fast wait as eN', { skip: 'red-test-TC-1: the script does not use the fast wait' }, () => numberWithoutE(FORMS.issue))
test('plan form: a number given without the e reaches the fast wait as eN', { skip: 'red-test-TC-1: the script does not use the fast wait' }, () => numberWithoutE(FORMS.plan))

const askedBack = async (f) => {
  const r = await run(f, { wait: [got(f.esc({ clarifications: [asked(1, 'yes'), asked(2), asked(3)] }))] })
  assert.equal(r.status, 5, shown(r))
  assert.deepEqual(JSON.parse(r.stdout), { clarification: 'q2', question: 'question 2', askedAt: 1002 })
  assert.equal(r.stderr, '')
  fastOnly(f, r)
  none(r)
}
test('issue form: a question asked back ends the fast wait with exit 5', { skip: 'red-test-AC-1: the script does not use the fast wait' }, () => askedBack(FORMS.issue))
test('plan form: a question asked back ends the fast wait with exit 5', { skip: 'red-test-AC-1: the script does not use the fast wait' }, () => askedBack(FORMS.plan))

const both = async (f) => {
  const r = await run(f, { wait: [got(f.esc({ answer: answered('Yes'), clarifications: [asked(1)] }))] })
  assert.equal(r.status, 0, shown(r))
  assert.deepEqual(JSON.parse(r.stdout), { label: 'Yes', note: '', by })
  fastOnly(f, r)
}
test('issue form: an answer and an unanswered question together exit 0', { skip: 'red-test-TC-1: the script does not use the fast wait' }, () => both(FORMS.issue))
test('plan form: an answer and an unanswered question together exit 0', { skip: 'red-test-TC-1: the script does not use the fast wait' }, () => both(FORMS.plan))

const discarded = async (f) => {
  const r = await run(f, { wait: [got(f.esc({ status: 'discarded', clarifications: [asked(1, 'yes')] }))], deadline: '1.5' })
  assert.equal(r.status, 2, shown(r))
  assert.equal(r.stdout, '')
  assert.ok(r.stderr.includes(`no answer to ${f.ref} e2 by `), shown(r))
  assert.ok(r.calls.length >= 4, shown(r))
  assert.deepEqual(argvs(r), [helpArgv, waitArgv(f), ...Array(r.calls.length - 2).fill(readArgv(f))])
  none(r)
}
test('issue form: a discarded question never exits 0, and today\'s checks go on to the deadline', { skip: 'red-test-TC-1: the script does not use the fast wait' }, () => discarded(FORMS.issue))
test('plan form: a discarded question never exits 0, and today\'s checks go on to the deadline', { skip: 'red-test-TC-1: the script does not use the fast wait' }, () => discarded(FORMS.plan))

const unknownEscalation = async (f) => {
  const r = await run(f, { wait: [failure('unknown_escalation')], deadline: '3' })
  assert.equal(r.status, 1, shown(r))
  assert.equal(r.stdout, '')
  assert.notEqual(r.stderr, '')
  fastOnly(f, r)
  none(r)
}
test('issue form: unknown_escalation from the fast wait is exit 1', { skip: 'red-test-TC-1: the script does not use the fast wait' }, () => unknownEscalation(FORMS.issue))
test('plan form: unknown_escalation from the fast wait is exit 1', { skip: 'red-test-TC-1: the script does not use the fast wait' }, () => unknownEscalation(FORMS.plan))

// `not_found` is no failed check (--max-failures 1 would end it): today's checks go on, and their exits stand.
const notFound = async (f, read, status) => {
  const r = await run(f, { wait: [failure('not_found')], read: [read], args: ['--max-failures', '1'] })
  assert.equal(r.status, status, shown(r))
  assert.deepEqual(argvs(r), [helpArgv, waitArgv(f), readArgv(f)], shown(r))
  none(r)
  return r
}
const notFoundThenChecks = async (f) => {
  await notFound(f, f.doc(f.esc({ answer: answered('Yes') })), 0)
  const missing = await notFound(f, f.doc(f.esc({ number: 1 })), 1)
  assert.ok(missing.stderr.includes(`${f.ref} has no escalation e2`), shown(missing))
}
test('issue form: not_found from the fast wait goes on with today\'s checks and their exits', { skip: 'red-test-TC-1: the script does not use the fast wait' }, () => notFoundThenChecks(FORMS.issue))
test('plan form: not_found from the fast wait goes on with today\'s checks, and a project with no plan exits 1', { skip: 'red-test-TC-1: the script does not use the fast wait' }, async () => {
  await notFoundThenChecks(FORMS.plan)
  const noPlan = await notFound(FORMS.plan, { stdout: { project: { id: 'p1' }, plan: null } }, 1)
  assert.ok(noPlan.stderr.includes('LWY-L1 has no escalation e2'), shown(noPlan))
})

const fourFailures = async (f, fail, status) => {
  const r = await run(f, { wait: [fail], first: '0.2', cap: '0.6' })
  assert.equal(r.status, status, shown(r))
  assert.equal(r.stdout, '')
  assert.deepEqual(argvs(r), [helpArgv, ...Array(4).fill(waitArgv(f))], shown(r))
  // Today's gaps: at least --first, then twice that, never more than --cap.
  const at = r.calls.slice(1).map((c) => c.at)
  const gaps = at.slice(1).map((t, i) => t - at[i])
  for (const [i, floor] of [200, 400, 600].entries()) {
    assert.ok(gaps[i] >= floor - 15 && gaps[i] < 2000, `gap ${i} was ${gaps[i]} ms, want at least ${floor}: ${gaps}`)
  }
  none(r)
  return r
}
const unreachable = async (f) => {
  const r = await fourFailures(f, UNREACHABLE, 3)
  assert.match(r.stderr, /fetch failed/)
}
const signedOut = async (f) => {
  const r = await fourFailures(f, SIGNED_OUT, 4)
  assert.match(r.stderr, /leeway login --server https:\/\/x\.test/)
}
test('issue form: 4 failures of the fast wait in a row, after today\'s gaps, exit 3', { skip: 'red-test-TC-1: the script does not use the fast wait' }, () => unreachable(FORMS.issue))
test('plan form: 4 failures of the fast wait in a row, after today\'s gaps, exit 3', { skip: 'red-test-TC-1: the script does not use the fast wait' }, () => unreachable(FORMS.plan))
test('issue form: 4 failures of the fast wait that ask for leeway login exit 4', { skip: 'red-test-TC-1: the script does not use the fast wait' }, () => signedOut(FORMS.issue))
test('plan form: 4 failures of the fast wait that ask for leeway login exit 4', { skip: 'red-test-TC-1: the script does not use the fast wait' }, () => signedOut(FORMS.plan))

// Three failures, one more after 61 s of waiting, two more, then the answer: without a new count the fourth would end it.
const longWaitResets = async (f) => {
  const wait = [UNREACHABLE, UNREACHABLE, UNREACHABLE, { ...UNREACHABLE, delay: 61000 }, UNREACHABLE, UNREACHABLE, got(f.esc({ answer: answered('Yes') }))]
  const r = await run(f, { wait, cap: '0.1', deadline: '120', callTimeout: '5', limit: 90000 })
  assert.equal(r.status, 0, shown(r))
  assert.deepEqual(argvs(r), [helpArgv, ...Array(7).fill(waitArgv(f))], shown(r))
  none(r)
}
test('both forms: a failure after a wait of over a minute starts the count again', { skip: 'red-test-TC-1: the script does not use the fast wait' }, async () => {
  await Promise.all([longWaitResets(FORMS.issue), longWaitResets(FORMS.plan)])
})

const atDeadline = async (f) => {
  const r = await run(f, { wait: [HANG], deadline: '3.5', callTimeout: '2' })
  assert.equal(r.status, 2, shown(r))
  assert.equal(r.stdout, '')
  assert.ok(r.stderr.includes(`no answer to ${f.ref} e2 by `), shown(r))
  // --call-timeout 2 does not end the waiting CLI, so there is one of it.
  fastOnly(f, r)
  assert.ok(r.ended - r.started >= 3500 && r.ended - r.started < 5500, `exited at ${r.ended - r.started} ms`)
  none(r)
}
test('issue form: the deadline exits 2 and leaves no CLI behind its wrapper', { skip: 'red-test-TC-1: the script does not use the fast wait' }, () => atDeadline(FORMS.issue))
test('plan form: the deadline exits 2 and leaves no CLI behind its wrapper', { skip: 'red-test-TC-1: the script does not use the fast wait' }, () => atDeadline(FORMS.plan))

const stopped = async (f) => {
  for (const signal of ['SIGTERM', 'SIGINT', 'SIGHUP']) {
    const r = await run(f, { wait: [HANG], signal })
    // As today: the script ends by the signal itself, and prints no answer.
    assert.equal(r.killedBy, signal, `${signal}: ${shown(r)}`)
    assert.equal(r.stdout, '')
    assert.ok(r.ended - r.signalled < 2000, `${signal}: ended ${r.ended - r.signalled} ms after it`)
    fastOnly(f, r)
    none(r)
  }
}
test('issue form: SIGTERM, SIGINT and SIGHUP end the script and leave no CLI behind its wrapper', { skip: 'red-test-TC-1: the script does not use the fast wait' }, () => stopped(FORMS.issue))
test('plan form: SIGTERM, SIGINT and SIGHUP end the script and leave no CLI behind its wrapper', { skip: 'red-test-TC-1: the script does not use the fast wait' }, () => stopped(FORMS.plan))

const noWrites = async (f) => {
  const r = await run(f, { wait: [got(f.esc({ status: 'discarded' }))], read: [f.doc(f.esc({ answer: answered('Yes') }))] })
  assert.deepEqual(kinds(r), ['help', 'wait', 'read'], shown(r))
  for (const argv of argvs(r)) {
    assert.ok(!argv.includes('--as'), argv.join(' '))
    assert.doesNotMatch(argv.join(' '), WRITE_VERBS)
  }
}
test('issue form: the help, the fast wait and the checks hold no --as and no write verb', { skip: 'red-test-TC-1: the script does not use the fast wait' }, () => noWrites(FORMS.issue))
test('plan form: the help, the fast wait and the checks hold no --as and no write verb', { skip: 'red-test-TC-1: the script does not use the fast wait' }, () => noWrites(FORMS.plan))

const asksOnce = async (f) => {
  const r = await run(f, { help: UNKNOWN_COMMAND, read: [f.doc(f.esc()), f.doc(f.esc()), f.doc(f.esc({ answer: answered('Yes') }))] })
  assert.equal(r.status, 0, shown(r))
  assert.deepEqual(argvs(r), [helpArgv, readArgv(f), readArgv(f), readArgv(f)], shown(r))
}
test('issue form: the help is asked once, before the first check', { skip: 'red-test-AC-3: the script does not ask for the help' }, () => asksOnce(FORMS.issue))
test('plan form: the help is asked once, before the first check', { skip: 'red-test-AC-3: the script does not ask for the help' }, () => asksOnce(FORMS.plan))

// Guards from here on: they hold today and must go on holding. A CLI or a Leeway without the fast wait changes no check, exit or
// time. Each would answer at once if the script started a wait with it, so a wrong look at the help shows.
const WITHOUT_FAST_WAIT = {
  'an older CLI (the help exits 2)': UNKNOWN_COMMAND,
  'a help with no --wait option': helpText('Read one escalation.'),
  'a help whose description, not its options, names --wait': helpText('Read one escalation. With --wait it keeps running until there is nothing left to wait for.'),
  'a help that lists --wait and fails': { ...FAST_HELP, code: 1 },
  'a help that hangs': HANG,
}

// Today's calls, without the help; --call-timeout 1 is what cuts a help that hangs.
const todays = async (f, help, options) => {
  const r = await run(f, { help, wait: [got(f.esc({ answer: answered('Fast') }))], callTimeout: '1', ...options })
  const checks = r.calls.filter((c) => c.kind !== 'help')
  assert.deepEqual(checks.map((c) => c.argv), checks.map(() => readArgv(f)), shown(r))
  // A help that hangs is cut like a check is, which ends the wrapper only, so what stays behind it is not bound.
  if (!help.hang) none(r)
  return { ...r, checks }
}

const keepsToday = async (f, help) => {
  const r = await todays(f, help, { first: '0.5', cap: '1', read: [f.doc(f.esc()), f.doc(f.esc({ answer: answered('Yes') }))] })
  assert.equal(r.status, 0, shown(r))
  assert.deepEqual(JSON.parse(r.stdout), { label: 'Yes', note: '', by })
  assert.equal(r.checks.length, 2, shown(r))
  // The first check still waits --first, and the second twice that.
  assert.ok(r.checks[0].at - r.started >= 500, `first check at ${r.checks[0].at - r.started} ms`)
  assert.ok(r.checks[1].at - r.checks[0].at >= 985, `gap ${r.checks[1].at - r.checks[0].at} ms`)
}

const keepsTodaysExits = async (f) => {
  const question = await todays(f, UNKNOWN_COMMAND, { read: [f.doc(f.esc({ clarifications: [asked(1)] }))] })
  assert.equal(question.status, 5, shown(question))
  assert.deepEqual(JSON.parse(question.stdout), { clarification: 'q1', question: 'question 1', askedAt: 1001 })
  const gaveUp = await todays(f, UNKNOWN_COMMAND, { deadline: '1' })
  assert.equal(gaveUp.status, 2, shown(gaveUp))
  for (const [fail, status] of [[UNREACHABLE, 3], [SIGNED_OUT, 4]]) {
    const r = await todays(f, UNKNOWN_COMMAND, { read: [fail] })
    assert.equal(r.status, status, shown(r))
    assert.equal(r.checks.length, 4, shown(r))
  }
}

for (const f of Object.values(FORMS)) {
  for (const [name, help] of Object.entries(WITHOUT_FAST_WAIT)) {
    test(`guard, ${f.name} form: ${name}: today's calls, answer and gaps`, { skip: 'red-test-AC-3: guard, holds today' }, () => keepsToday(f, help))
  }
  test(`guard, ${f.name} form: an older CLI keeps today's exits 5, 2, 3 and 4`, { skip: 'red-test-AC-3: guard, holds today' }, () => keepsTodaysExits(f))
}
