// Edge cases of the fast wait in plugin/scripts/wait-answer.mjs. Run from the repo root:
// `node --test plugin/test/wait-answer-edges.test.mjs`.
// A smaller copy of the stand-in in wait-answer-fast.test.mjs, which exports nothing: a fake CLI behind a shell wrapper that answers the
// help, the fast wait and the reads each from its own list, the last entry repeating, and a clock that runs faster in the script only.

import { describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const SCRIPT = fileURLToPath(new URL('../scripts/wait-answer.mjs', import.meta.url))
const SERVER = 'https://x.test'

// Output that holds a `€` is written in two parts, cut after the first of its bytes.
const FAKE = `
import { appendFileSync, readFileSync } from 'node:fs'
const log = process.env.FAKE_LOG
const argv = process.argv.slice(2)
const kind = argv.includes('--help') ? 'help' : argv.includes('--wait') ? 'wait' : 'read'
const list = JSON.parse(readFileSync(process.env.FAKE_PLAN, 'utf8'))[kind]
const n = readFileSync(log, 'utf8').split('\\n').filter(Boolean).filter((l) => JSON.parse(l).kind === kind).length
const r = list[Math.min(n, list.length - 1)]
if (r.hang) setTimeout(() => process.exit(9), 90000)
appendFileSync(log, JSON.stringify({ at: Date.now(), pid: process.pid, wrapper: Number(process.env.FAKE_WRAPPER), kind }) + '\\n')
const write = (stream, text) => {
  const bytes = Buffer.from(text)
  const cut = bytes.indexOf('€') + 1
  if (!cut) return stream.write(bytes)
  stream.write(bytes.subarray(0, cut))
  setTimeout(() => stream.write(bytes.subarray(cut)), 300)
}
if (!r.hang) {
  setTimeout(() => {
    if (r.stdout !== undefined) write(process.stdout, typeof r.stdout === 'string' ? r.stdout : JSON.stringify(r.stdout))
    if (r.stderr) write(process.stderr, r.stderr)
    process.exitCode = r.code ?? 0
  }, r.delay ?? 0)
}
`

// Time passes 20 times as fast in the script's process.
const SPEED = 20
const FAST_CLOCK = `
for (const clock of [Date, performance]) {
  const real = clock.now.bind(clock)
  const start = real()
  clock.now = () => Math.floor(start + (real() - start) * ${SPEED})
}
const timeout = globalThis.setTimeout
globalThis.setTimeout = (f, ms, ...args) => timeout(f, ms / ${SPEED}, ...args)
`

const by = { userId: 'u1', userName: 'Nick', actor: null }
const answered = (label, note = '') => ({ label, note, by, answeredAt: 1 })
const form = (name, args, ref) => ({ name, args, esc: (answer = null) => ({ ref, number: 2, question: 'q', answer, clarifications: [] }) })
const ISSUE = form('issue', ['LWY-1'], 'LWY-1')
const PLAN = form('plan', ['--plan', 'p1', 'LWY-L1'], 'LWY-L1')

const help = (description, ...options) => ({ stdout: ['leeway escalation get <ref> <escalation> [options]', '', description, '', 'Options:', ...options, '  --json', ''].join('\n') })
const FAST_HELP = help('Read one escalation.', '  --wait                      keep running')
const got = (escalation) => ({ stdout: { escalation } })
const UNREACHABLE = { stderr: `cannot reach ${SERVER}: fetch failed\n`, code: 1 }
const HANG = { hang: true }

const alive = (pid) => {
  try {
    process.kill(pid, 0)
  } catch {
    return false
  }
  try {
    return !/\) [ZX] /.test(readFileSync(`/proc/${pid}/stat`, 'utf8'))
  } catch {
    return process.platform !== 'linux'
  }
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms))

// Runs the script to its end. `signal` is sent to the script once the fake CLI has been asked to wait.
const run = async (f, { help = FAST_HELP, wait = [HANG], read, fastClock = false, first = '0.05', cap = '0.2', deadline = '10', callTimeout = '5', args = [], signal } = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'wait-answer-edges-'))
  const log = join(dir, 'calls.jsonl')
  const entries = () => readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))
  let child
  try {
    writeFileSync(log, '')
    writeFileSync(join(dir, 'plan.json'), JSON.stringify({ help: [help], wait, read: read ?? [{ stdout: { escalations: [f.esc()], plan: { questions: [f.esc()] } } }] }))
    writeFileSync(join(dir, 'fake.mjs'), FAKE)
    writeFileSync(join(dir, 'clock.mjs'), FAST_CLOCK)
    writeFileSync(join(dir, 'leeway'), `#!/bin/sh\nFAKE_WRAPPER=$$ "${process.execPath}" "${join(dir, 'fake.mjs')}" "$@"\nexit $?\n`)
    chmodSync(join(dir, 'leeway'), 0o755)
    const env = { ...process.env, PATH: `${dir}${delimiter}${process.env.PATH}`, FAKE_LOG: log, FAKE_PLAN: join(dir, 'plan.json') }
    const preload = fastClock ? ['--import', pathToFileURL(join(dir, 'clock.mjs')).href] : []
    const timings = ['--first', first, '--cap', cap, '--deadline', deadline, '--call-timeout', callTimeout]
    const started = Date.now()
    // In `dir`, so that a core file from SIGQUIT goes with it.
    child = spawn(process.execPath, [...preload, SCRIPT, '--server', SERVER, ...f.args, 'e2', ...timings, ...args, '--', 'leeway'], { env, cwd: dir })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (d) => (stdout += d))
    child.stderr.on('data', (d) => (stderr += d))
    const closed = new Promise((resolve) => child.on('close', (status, killedBy) => resolve({ status, killedBy, ms: Date.now() - started })))
    const watchdog = setTimeout(() => child.kill('SIGKILL'), 30000)
    if (signal) {
      while (Date.now() - started < 5000 && !entries().some((c) => c.kind === 'wait')) await pause(20)
      child.kill(signal)
    }
    const end = await closed
    clearTimeout(watchdog)
    const calls = entries()
    const pids = calls.flatMap((c) => [c.pid, c.wrapper])
    for (const until = Date.now() + 1000; pids.some(alive) && Date.now() < until; ) await pause(20)
    return { ...end, stdout, stderr, calls, kinds: calls.map((c) => c.kind), left: pids.filter(alive) }
  } finally {
    if (child && child.exitCode === null && child.signalCode === null) child.kill('SIGKILL')
    for (const pid of entries().flatMap((c) => [c.pid, c.wrapper])) {
      if (alive(pid)) process.kill(pid, 'SIGKILL')
    }
    rmSync(dir, { recursive: true, force: true })
  }
}

const shown = (r) => `exit ${r.status} ${r.killedBy ?? ''} after ${r.ms} ms; calls ${r.kinds}; ${r.stderr} ${r.stdout}`

describe('wait-answer, edges of the fast wait', { concurrency: 4 }, () => {
  for (const f of [ISSUE, PLAN]) {
    test(`${f.name} form: after a wait of over a minute fails, the gaps start again`, async () => {
      // Gaps of 10, 20 and 40 s, a failure after 62 s of waiting, then --first again, not 80 s.
      const wait = [UNREACHABLE, UNREACHABLE, UNREACHABLE, { ...UNREACHABLE, delay: 3100 }, got(f.esc(answered('Yes')))]
      const r = await run(f, { wait, fastClock: true, first: '10', cap: '900', deadline: '600', callTimeout: '100' })
      assert.equal(r.status, 0, shown(r))
      assert.deepEqual(r.kinds, ['help', 'wait', 'wait', 'wait', 'wait', 'wait'], shown(r))
      const gap = r.calls[5].at - r.calls[4].at - 3100
      assert.ok(gap < 2000, `the retry after the long wait came ${gap} ms after it failed`)
    })
  }

  test('a help that hangs is cut at the deadline', async () => {
    const r = await run(ISSUE, { help: HANG, deadline: '1' })
    assert.equal(r.status, 2, shown(r))
    assert.ok(r.ms < 4000, shown(r))
    assert.deepEqual(r.left, [])
  })

  test('SIGQUIT ends the script and leaves no CLI behind its wrapper', async () => {
    const r = await run(ISSUE, { signal: 'SIGQUIT' })
    assert.equal(r.killedBy, 'SIGQUIT', shown(r))
    assert.deepEqual(r.kinds, ['help', 'wait'], shown(r))
    assert.deepEqual(r.left, [])
  })

  test('a description that starts with --wait is no --wait option', async () => {
    const yes = ISSUE.esc(answered('Yes'))
    const r = await run(ISSUE, { help: help('--wait is not an option of this command.'), wait: [got(yes)], read: [{ stdout: { escalations: [yes] } }] })
    assert.equal(r.status, 0, shown(r))
    assert.deepEqual(r.kinds, ['help', 'read'], shown(r))
  })

  test('a character split between two writes of the answer is printed whole', async () => {
    const r = await run(ISSUE, { wait: [got(ISSUE.esc(answered('Yes', 'at most €5')))] })
    assert.equal(r.status, 0, shown(r))
    assert.equal(JSON.parse(r.stdout).note, 'at most €5')
  })

  test('a character split between two writes of an error is printed whole', async () => {
    const r = await run(ISSUE, { wait: [{ stderr: 'over the €5 limit\n', code: 1 }], args: ['--max-failures', '1'] })
    assert.equal(r.status, 3, shown(r))
    assert.ok(r.stderr.includes('over the €5 limit'), shown(r))
  })
})
