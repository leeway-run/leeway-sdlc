#!/usr/bin/env node
// Waits for the answer to one escalation, reading Leeway through the CLI and never writing to it.
//
//   node wait-answer.mjs --server <url> <ref> <eN> [options] -- <cli command...>
//
//   <eN>                   the escalation's number on <ref>: e3 or 3
//   <cli command...>       how to run the CLI, for example `leeway` or `node /path/leeway.js`
//   --first <s>            seconds before the first check or retry (default 60); each gap after it doubles
//   --cap <s>              the longest gap between checks or retries (default 900)
//   --deadline <s>         give up this long after the script started (default 57600, 16 hours)
//   --call-timeout <s>     the longest the help call or one check may take (default 60); not the fast wait
//   --max-failures <n>     give up after this many failed checks in a row (default 4)
//
// First it runs `<cli> --server <url> escalation get --help` once. The fast wait exists when that exits 0 and a line of it starts with
// spaces and `--wait`; the checks below then happen only where "With the fast wait" says so.
//
// With the fast wait, it starts `<cli> --server <url> --json escalation get <ref> <eN> --wait` at once, in both forms (<ref> being the
// plan's address in the plan form), and reads `escalation` from what it prints: exit 0 and 5 as below. An `escalation` with neither (the
// question was discarded) or `not_found` goes on with the checks below, to the same deadline. `unknown_escalation` exits 1. Any other
// failure is a failed check: the wait is started again after the gaps of --first and --cap, and <max-failures> in a row exit 3 or 4.
// A wait that ran over a minute starts the count and the gaps again.
//
// Each call runs in a process group of its own, which is killed when the call is cut off and when the script gets SIGTERM, SIGINT,
// SIGHUP or SIGQUIT; on Windows only the CLI itself is killed.
//
// Without the fast wait, each check runs `<cli> --server <url> --json issue get <ref>` and reads `escalations[]`, the entry whose `ref` is <ref> and `number` is N:
// a parent's list also holds its sub-issues', oldest first, with numbers that collide.
// Only its `answer` ends the wait as answered; a comment, a status change or another escalation's answer does not.
// A question asked about it, an entry of its `clarifications` whose `answer` is null, stops the wait early with exit 5, so the caller
// can answer it and wait again; it is read from the same check. The escalation's answer wins, so an answered escalation exits 0 with a
// question still open, and an answered question does not stop the wait.
//
// The plan form waits on a question on a project's plan:
//
//   node wait-answer.mjs --server <url> --plan <projectId> <address> <eN> [options] -- <cli command...>
//
//   <address>              the plan's address, `<KEY>-<project key>`, in place of <ref>
//
// Each check runs `<cli> --server <url> --json project get <KEY> <projectId>`, <KEY> being the address up to its first `-`, and reads
// `plan.questions[]`, the entry whose `ref` is the address and `number` is N. `"plan": null` or no such entry exits 1; output with no
// `plan` key is a failed check. Everything else is as above.
//
// Exit codes, with a line on stderr for every one but 0 and 5:
//   0  answered: prints {"label","note","by"} as JSON on stdout
//   1  usage, or <ref> has no escalation eN
//   2  gave up: no answer by the deadline
//   3  Leeway unreachable: the last <max-failures> checks failed
//   4  unauthorised: the last <max-failures> checks failed and the CLI asked for `leeway login`
//   5  a question is waiting: prints {"clarification":"qN","question","askedAt"} as JSON on stdout, the oldest unanswered one
//
// No dependencies.

import { spawn } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const EXIT = { answered: 0, usage: 1, gaveUp: 2, unreachable: 3, unauthorised: 4, question: 5 }

const usage = (msg) => {
  process.stderr.write(`wait-answer: ${msg}\nusage: node wait-answer.mjs --server <url> <ref> <eN> [--first s] [--cap s] [--deadline s] [--call-timeout s] [--max-failures n] -- <cli...>\nexits: 0 answered, 1 usage or no such escalation, 2 gave up, 3 unreachable, 4 unauthorised, 5 a question is waiting\n`)
  process.exit(EXIT.usage)
}

export const parse = (argv) => {
  const dash = argv.indexOf('--')
  if (dash === -1 || dash === argv.length - 1) usage('no CLI command after --')
  const cli = argv.slice(dash + 1)
  const opts = { first: 60, cap: 900, deadline: 57600, callTimeout: 60, maxFailures: 4 }
  const names = { '--first': 'first', '--cap': 'cap', '--deadline': 'deadline', '--call-timeout': 'callTimeout', '--max-failures': 'maxFailures' }
  const positional = []
  let server
  const words = argv.slice(0, dash)
  for (let i = 0; i < words.length; i++) {
    const w = words[i]
    if (w === '--server') server = words[++i]
    else if (w === '--plan') {
      opts.plan = words[++i]
      if (!opts.plan) usage('--plan needs a project id')
    } else if (w in names) {
      const n = Number(words[++i])
      if (!(n > 0)) usage(`${w} needs a positive number`)
      opts[names[w]] = n
    } else if (w.startsWith('--')) usage(`unknown option ${w}`)
    else positional.push(w)
  }
  if (!server) usage('--server is required')
  if (positional.length !== 2) usage('give the ref and the escalation number')
  const m = /^e?(\d+)$/i.exec(positional[1])
  if (!m) usage(`not an escalation number: ${positional[1]}`)
  return { ...opts, server, ref: positional[0], number: Number(m[1]), cli }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// The process group of the call in progress is killed; Windows has none, so there only the child is.
let running
const stop = () => {
  if (!running?.pid) return
  try {
    if (process.platform === 'win32') running.kill('SIGKILL')
    else process.kill(-running.pid, 'SIGKILL')
  } catch {
    // It ended in the meantime.
  }
}

// One call of the CLI, ended after `limit` ms. Resolves { code, out, err } or { timedOut: true }.
const call = (o, words, limit) =>
  new Promise((resolve) => {
    const child = spawn(o.cli[0], [...o.cli.slice(1), '--server', o.server, ...words], {
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: process.platform !== 'win32',
    })
    running = child
    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    let out = ''
    let err = ''
    let done = false
    const finish = (r) => {
      if (done) return
      done = true
      clearTimeout(timer)
      running = undefined
      resolve(r)
    }
    // Our own timer, not spawn's `timeout`: a wrapper's grandchild can hold the pipes open, and `close` waits for them.
    // A delay over 2^31 - 1 would fire at once.
    const timer = setTimeout(() => {
      stop()
      child.stdout.destroy()
      child.stderr.destroy()
      finish({ timedOut: true })
    }, Math.min(limit, 2 ** 31 - 1))
    child.stdout.on('data', (d) => (out += d))
    child.stderr.on('data', (d) => (err += d))
    child.on('error', (e) => finish({ out, err: e.message }))
    child.on('close', (code) => finish({ code, out, err }))
  })

const json = (text) => {
  try {
    return JSON.parse(text)
  } catch {}
}

// The CLI ends both "not logged in" and "did not accept the saved token" with "Run: leeway login --server <url>".
const failed = ({ out, err }) => ({ failure: /leeway login/.test(err) ? 'unauthorised' : 'unreachable', detail: err.trim() || out.trim() })

const tooManyFailures = (o, failures, r) => {
  const login = r.failure === 'unauthorised' ? `; the login has expired or is missing, run: leeway login --server ${o.server}` : ''
  return { code: EXIT[r.failure], message: `${failures} checks in a row failed${login}\n${r.detail}` }
}

// How one escalation ends the wait, or undefined while it does not.
const ending = (esc) => {
  if (esc.answer) return { code: EXIT.answered, json: { label: esc.answer.label, note: esc.answer.note, by: esc.answer.by } }
  const open = Array.isArray(esc.clarifications) ? esc.clarifications.find((c) => c.answer === null) : undefined
  if (open) return { code: EXIT.question, json: { clarification: `q${open.number}`, question: open.question, askedAt: open.askedAt } }
}

const gaveUp = (o, deadline) => ({ code: EXIT.gaveUp, message: `no answer to ${o.ref} e${o.number} by ${new Date(deadline).toISOString()}` })

const hasFastWait = async (o, deadline) => {
  const r = await call(o, ['escalation', 'get', '--help'], Math.min(o.callTimeout * 1000, deadline - Date.now()))
  return r.code === 0 && /^[ \t]+--wait\b/m.test(r.out)
}

// Resolves how the script ends, or undefined to go on with the checks.
const fastWait = async (o, deadline) => {
  let gap = o.first * 1000
  let failures = 0
  for (;;) {
    const started = Date.now()
    const r = await call(o, ['--json', 'escalation', 'get', o.ref, `e${o.number}`, '--wait'], deadline - started)
    if (r.timedOut) return gaveUp(o, deadline)
    const doc = json(r.out)
    if (r.code === 0 && doc?.escalation) return ending(doc.escalation)
    if (doc?.error === 'unknown_escalation') return { code: EXIT.usage, message: `${o.ref} has no escalation e${o.number}` }
    if (doc?.error === 'not_found') return
    if (Date.now() - started > 60_000) {
      failures = 0
      gap = o.first * 1000
    }
    if (++failures >= o.maxFailures) {
      const failure = r.code === 0 ? { failure: 'unreachable', detail: 'escalation get did not print one JSON document with an escalation' } : failed(r)
      return tooManyFailures(o, failures, failure)
    }
    const last = Date.now() + gap >= deadline
    await sleep(Math.max(0, Math.min(gap, deadline - Date.now())))
    if (last) return gaveUp(o, deadline)
    gap = Math.min(gap * 2, o.cap * 1000)
  }
}

// One read. Resolves { escalations } or { failure: 'unreachable' | 'unauthorised', detail }.
const check = async (o) => {
  const read = o.plan ? ['project', 'get', o.ref.split('-')[0], o.plan] : ['issue', 'get', o.ref]
  const name = `${read[0]} ${read[1]}`
  const r = await call(o, ['--json', ...read], o.callTimeout * 1000)
  if (r.timedOut) return { failure: 'unreachable', detail: `${name} took longer than ${o.callTimeout}s` }
  if (r.code !== 0) return failed(r)
  const doc = json(r.out)
  // A project with no plan yet has `"plan": null`, which holds no escalation.
  const escalations = !o.plan ? doc?.escalations : doc?.plan === null ? [] : doc?.plan?.questions
  const wanted = o.plan ? 'a plan key' : 'an escalations array'
  if (!Array.isArray(escalations)) return { failure: 'unreachable', detail: `${name} did not print one JSON document with ${wanted}` }
  return { escalations }
}

const wait = async (o) => {
  const deadline = Date.now() + o.deadline * 1000
  if (await hasFastWait(o, deadline)) {
    const end = await fastWait(o, deadline)
    if (end) return end
  }
  let gap = o.first * 1000
  let failures = 0
  for (;;) {
    const last = Date.now() + gap >= deadline
    await sleep(Math.max(0, Math.min(gap, deadline - Date.now())))
    const r = await check(o)
    if (r.failure) {
      if (++failures >= o.maxFailures) return tooManyFailures(o, failures, r)
    } else {
      failures = 0
      const esc = r.escalations.find((e) => e.ref === o.ref && e.number === o.number)
      if (!esc) return { code: EXIT.usage, message: `${o.ref} has no escalation e${o.number}` }
      const end = ending(esc)
      if (end) return end
    }
    if (last) return gaveUp(o, deadline)
    gap = Math.min(gap * 2, o.cap * 1000)
  }
}

// Run only as a script, so a test can import `parse` without starting a wait.
if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  // A group of its own does not get the terminal's signals: end it, then end by the same signal, as with no handler.
  for (const signal of ['SIGTERM', 'SIGINT', 'SIGHUP', 'SIGQUIT']) {
    process.once(signal, () => {
      stop()
      process.kill(process.pid, signal)
    })
  }
  const result = await wait(parse(process.argv.slice(2)))
  if (result.json) process.stdout.write(JSON.stringify(result.json) + '\n')
  else process.stderr.write(`wait-answer: ${result.message}\n`)
  process.exit(result.code)
}
