#!/usr/bin/env node
// Raises one escalation from a file of its fields, so no text of it passes through a shell.
//
//   node raise.mjs --server <url> --as <alias>/<role> <ref> <fields file> -- <cli command...>
//
//   <ref>                  the issue the escalation goes on
//   <fields file>          one JSON object: "type", "question", "context", "options", "meanwhile" and "reader", and where
//                          the asker has them "tradeoff", "advice" and "comment" (the cN it is tied to). Every value is a
//                          string but "options", an array of {"label","argument"[,"suggested":true]}. Any other key is
//                          refused.
//                          "reader" is what a fresh reader made of the question: "clear", "unclear: <what>" or
//                          "not read: <why>". With "unclear: <what>" the context must hold the line
//                          `A fresh reader could not tell:`, and with "not read: <why>" the line
//                          `Not checked by a fresh reader:`. It is checked here and never sent to Leeway.
//   <cli command...>       how to run the CLI, for example `leeway` or `node /path/leeway.js`
//
// It runs `<cli> --server <url> --json escalation raise <ref> --as <alias>/<role> --type=… --question=… …` once, each
// field one argument of its own and none through a shell, so a backtick, a `$`, an apostrophe or a newline in a field
// reaches Leeway as written. `--name=value` keeps a value that starts with a dash a value.
//
// The plan form raises a question on a project's plan:
//
//   node raise.mjs --server <url> --as <alias>/<role> --plan <projectId> <KEY> <fields file> -- <cli command...>
//
//   <KEY>                  the product's key, in place of <ref>
//   <fields file>          also holds "body", a string, the text of the update the question is posted as, and "covers",
//                          an array of the refs of the stories it covers, which may be empty. It holds no "comment".
//
// It runs `<cli> --server <url> --json plan ask <KEY> <projectId> --as <alias>/<role> --body=… --covers=<JSON array>
// --type=… --question=… …` once, and is otherwise as above.
//
// Exit codes: the CLI's own, with its stdout (the raised escalation as JSON) and its stderr passed through unchanged;
// or 2 before anything is sent, with a line on stderr, for a wrong call or a fields file that is unreadable, not JSON,
// missing a field or holding one it does not know; or 127 (not found) or 126 (any other reason) when the CLI could not be
// started, as a shell says it: the fields file is not at fault.
//
// No dependencies. It writes nothing itself: its one write is the raise the CLI makes.

import { spawn } from 'node:child_process'
import { readFileSync, realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const USAGE = 2
const REQUIRED = ['type', 'question', 'context', 'options', 'meanwhile']
const OPTIONAL = ['tradeoff', 'advice', 'comment']
// The order the flags go in, fixed so a log of two raises reads the same.
const ORDER = ['body', 'covers', 'type', 'question', 'context', 'tradeoff', 'advice', 'options', 'meanwhile', 'comment']
// What only one of the two forms takes.
const PLAN_ONLY = ['body', 'covers']
const PLAIN_ONLY = ['comment']
// "reader" is in neither list above nor in ORDER, so it is never a flag. The context line each of its forms needs:
const READER_LINE = { unclear: 'A fresh reader could not tell:', 'not read': 'Not checked by a fresh reader:' }

const refuse = (msg) => {
  process.stderr.write(`raise: ${msg}\nusage: node raise.mjs --server <url> --as <alias>/<role> <ref> <fields file> -- <cli...>\nnothing was raised\n`)
  process.exit(USAGE)
}

export const parse = (argv) => {
  const dash = argv.indexOf('--')
  if (dash === -1 || dash === argv.length - 1) refuse('no CLI command after --')
  const cli = argv.slice(dash + 1)
  const words = argv.slice(0, dash)
  const positional = []
  let server
  let as
  let plan
  for (let i = 0; i < words.length; i++) {
    const w = words[i]
    if (w === '--server') server = words[++i]
    else if (w === '--as') as = words[++i]
    else if (w === '--plan') {
      plan = words[++i]
      if (!plan) refuse('--plan needs a project id')
    } else if (w.startsWith('--')) refuse(`unknown option ${w}`)
    else positional.push(w)
  }
  if (!server) refuse('--server is required')
  if (!as) refuse('--as <alias>/<role> is required')
  if (positional.length !== 2) refuse('give the ref and the fields file')
  return { server, as, ref: positional[0], file: positional[1], cli, ...(plan && { plan }) }
}

// The fields file, checked for shape only: what Leeway accepts (lengths, a context that is only a reference) is the server's to say.
export const fields = (text, file = 'the fields file', plan) => {
  let f
  try {
    f = JSON.parse(text)
  } catch (e) {
    refuse(`${file} is not JSON: ${e.message}`)
  }
  if (!f || typeof f !== 'object' || Array.isArray(f)) refuse(`${file} is not one JSON object`)
  const otherForm = plan ? PLAIN_ONLY : PLAN_ONLY
  const required = plan ? [...REQUIRED, ...PLAN_ONLY] : REQUIRED
  for (const k of Object.keys(f)) if ((!ORDER.includes(k) && k !== 'reader') || otherForm.includes(k)) refuse(`${file} has a field raise does not know: "${k}"`)
  for (const k of required) if (!(k in f)) refuse(`${file} has no "${k}"`)
  for (const k of [...required, ...OPTIONAL]) {
    if (!(k in f)) continue
    if (k === 'options') {
      if (!Array.isArray(f[k])) refuse(`"${k}" in ${file} must be an array`)
    } else if (k === 'covers') {
      if (!Array.isArray(f[k]) || !f[k].every((ref) => typeof ref === 'string')) refuse(`"${k}" in ${file} must be an array of strings`)
    } else if (typeof f[k] !== 'string') refuse(`"${k}" in ${file} must be a string`)
  }
  const read = typeof f.reader === 'string' && /^(?:clear$|(unclear|not read):\s*\S)/.exec(f.reader)
  if (!read) refuse(`"reader" in ${file} must be "clear", "unclear: <what>" or "not read: <why>"`)
  const line = READER_LINE[read[1]]
  if (line && !f.context.includes(line)) refuse(`"reader" in ${file} is "${read[1]}: …", so "context" must hold the line "${line}"`)
  return f
}

export const argsFor = (o, f) => [
  ...o.cli.slice(1),
  '--server',
  o.server,
  '--json',
  ...(o.plan ? ['plan', 'ask', o.ref, o.plan] : ['escalation', 'raise', o.ref]),
  '--as',
  o.as,
  ...ORDER.filter((k) => k in f).map((k) => `--${k}=${typeof f[k] === 'string' ? f[k] : JSON.stringify(f[k])}`),
]

// Run only as a script, so a test can import the parts without raising anything.
if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const o = parse(process.argv.slice(2))
  let text
  try {
    text = readFileSync(o.file, 'utf8')
  } catch (e) {
    refuse(`cannot read ${o.file}: ${e.message}`)
  }
  const child = spawn(o.cli[0], argsFor(o, fields(text, o.file, o.plan)), { stdio: ['ignore', 'inherit', 'inherit'] })
  child.on('error', (e) => {
    process.stderr.write(`raise: cannot run ${o.cli[0]}: ${e.message}\nnothing was raised\n`)
    process.exit(e.code === 'ENOENT' ? 127 : 126)
  })
  child.on('close', (code) => process.exit(code ?? 1))
}
