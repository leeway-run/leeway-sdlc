// The orchestrator invokes this installed script from its trusted kit, outside the review checkout.
import { execFileSync, spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { accessSync, constants, copyFileSync, mkdtempSync, readSync, readFileSync, realpathSync, rmSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { delimiter, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'

const args = process.argv.slice(2)
const roles = new Map([
  ['sdlc-reviewer', /^# Review verdict: (?:PASS|FAIL) — \S/],
  ['sdlc-divergence-reviewer', /^# Plan coverage: (?:PASS|PASS WITH DECISIONS|RETURN) — \S/],
])
const version = 'codex-cli 0.174.0-alpha.17'

function requireThat(ok, message) {
  if (!ok) throw new Error(message)
}

function inside(root, file) {
  const part = relative(root, file)
  return part !== '..' && !part.startsWith('..' + sep) && !isAbsolute(part)
}

function readRequest() {
  const limit = 512 * 1024
  const buffer = Buffer.alloc(limit + 1)
  let size = 0
  while (size <= limit) {
    const n = readSync(0, buffer, size, buffer.length - size)
    if (!n) break
    size += n
  }
  requireThat(size <= limit, 'Review request exceeds 512 KiB')
  return JSON.parse(buffer.toString('utf8', 0, size))
}

function findCodex() {
  for (const root of process.env.PATH.split(delimiter).filter(isAbsolute)) {
    const file = join(root, 'codex')
    try {
      accessSync(file, constants.X_OK)
      return realpathSync(file)
    } catch { /* try the next executable directory */ }
  }
  throw new Error('Codex executable unavailable')
}

function quote(word) {
  return /^[a-zA-Z0-9_./-]+$/.test(word) ? word : "'" + word.replaceAll("'", "'\\''") + "'"
}

function traceCommands(stream) {
  // Opt-in diagnostics for disposable fixtures. Omit the brief, model messages and CLI stderr.
  for (const line of stream.trim().split('\n')) {
    let event
    try { event = JSON.parse(line) } catch { continue }
    if (event.type === 'thread.started') console.error(JSON.stringify(event))
    if (event.type === 'item.completed' && event.item.type === 'command_execution') {
      const {command, exit_code, status, aggregated_output} = event.item
      console.error(JSON.stringify({command, exit_code, status, output: aggregated_output?.slice(0, 4096)}))
    }
  }
}

const sectionsByRole = {
  'sdlc-reviewer': ['Test suite result', 'Red-test check', 'Findings', 'Contract docs this change falsified',
    'Proposed follow-ups', 'Evidence check', 'Needs live verification', 'Summary', 'Round ledger', 'Friction', 'Verification'],
  'sdlc-divergence-reviewer': ['Read log', 'Coverage', 'Tasks serving no criterion', 'Hazards', 'Compound rules',
    'Findings', 'Questions for the human', 'Not examined', 'Summary'],
}

function reportSections(lines) {
  const sections = new Map()
  let current
  let fence
  for (const line of lines) {
    const delimiter = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line)
    if (fence) {
      if (delimiter && delimiter[1][0] === fence[0] && delimiter[1].length >= fence.length && !delimiter[2].trim()) {
        fence = undefined
      } else {
        current?.push(line)
      }
    } else if (delimiter) {
      fence = delimiter[1]
    } else if (line.startsWith('## ')) {
      const title = line.slice(3).trim()
      if (sections.has(title)) return null
      current = []
      sections.set(title, current)
    } else {
      current?.push(line)
    }
  }
  return fence ? null : sections
}

function validReport({role, revision}, report) {
  if (typeof report !== 'string') return false
  const lines = report.split('\n')
  let start = 0
  if (/^`{3}(?:text|console)?$/.test(lines[0])) {
    const end = lines.indexOf('```', 1)
    if (end < 0 || !lines.slice(1, end).includes('---PROOF---')) return false
    start = end + 1
    while (start < lines.length && !lines[start].trim()) start++
  }
  if (!roles.get(role).test(lines[start] || '')) return false
  const sections = reportSections(lines.slice(start + 1))
  if (!sections || !sectionsByRole[role].every(title => sections.get(title)?.some(line => line.trim()))) return false
  if (role === 'sdlc-reviewer') {
    const ledger = sections.get('Round ledger').join('\n').replaceAll('**', '')
    const completeLedger = ['Settles', 'Disputes', 'Raises', 'Escalates'].every(label =>
      new RegExp('^(?:- )?' + label + ':[ \t]*\\S', 'm').test(ledger))
    return completeLedger && sections.get('Verification').some(line => line.includes(revision))
  }
  return true
}

function verify(processResult, destination, identity, commands) {
  requireThat(!processResult.error && processResult.status === 0, 'Codex process failed or was cancelled')
  const events = processResult.stdout.trim().split('\n').map(line => JSON.parse(line))
  requireThat(events[0]?.type === 'thread.started' && events[0].thread_id &&
    events.at(-1)?.type === 'turn.completed' &&
    !events.some(event => ['error','turn.failed'].includes(event.type)), 'Incomplete reviewer turn')
  const items = events.filter(event => event.type === 'item.completed').map(event => event.item)
  for (const command of commands) {
    // The pinned CLI serializes shell argv as a display string. Accept only exact invocations.
    const expected = new Set([command])
    for (const shell of ['/bin/sh','/bin/bash','/bin/zsh']) {
      for (const flags of ['-c','-lc']) expected.add(shell + ' ' + flags + ' ' + quote(command))
    }
    const receipts = items.filter(item => item.type === 'command_execution' && expected.has(item.command))
    requireThat(receipts.length && receipts.every(item => item.exit_code === 0 && item.status === 'completed'),
      'Required command missing or failed: ' + command)
  }
  const last = readFileSync(destination, 'utf8').trim()
  requireThat(items.at(-1)?.type === 'agent_message' && items.at(-1).text.trim() === last, 'Missing final response')
  const result = JSON.parse(last)
  requireThat(Object.entries(identity).every(([key,value]) => result[key] === value), 'Reviewer identity mismatch')
  requireThat(validReport(identity, result.report), 'Invalid review report')
  return {...identity, threadId:events[0].thread_id, report:result.report}
}

function review() {
  const [role, directory] = args
  requireThat(args.length === 2 && roles.has(role), 'Expected reviewer role and checkout path')
  const checkout = realpathSync(directory)
  const roleFile = realpathSync(fileURLToPath(new URL('../agents/' + role + '.md', import.meta.url)))
  requireThat(!inside(checkout, realpathSync(fileURLToPath(import.meta.url))) && !inside(checkout, roleFile),
    'Run the launcher and packaged role from a trusted kit outside the review checkout')
  const {brief, read, lanes} = readRequest()
  requireThat(typeof brief === 'string' && brief.trim() && brief.length <= 262144, 'Expected bounded review brief')
  requireThat(typeof read === 'string' && read && read.length <= 4096 && !isAbsolute(read), 'Expected checkout-relative required read')
  const file = realpathSync(resolve(checkout, read))
  const rel = relative(checkout,file)
  requireThat(rel && rel !== '..' && !rel.startsWith('..' + sep), 'Required read outside checkout')
  requireThat(Array.isArray(lanes) && lanes.length && lanes.length <= 32 && lanes.every(lane => typeof lane === 'string' &&
    lane.trim() && lane.length <= 4096 && !/[\n\r\0]/.test(lane)), 'Expected required lane commands')
  const runtime = mkdtempSync(join(tmpdir(), 'sdlc-review-'))
  try {
    const executable = findCodex()
    const node = realpathSync(process.execPath)
    requireThat(!inside(checkout, executable) && !inside(checkout, node), 'Expected trusted runtime outside checkout')
    const env = {PATH:[dirname(node),'/usr/bin','/bin','/usr/sbin','/sbin'].join(delimiter),
      HOME:runtime, CODEX_HOME:runtime, SHELL:'/bin/sh', LANG:'en_US.UTF-8'}
    const git = (...argv) => execFileSync('/usr/bin/git', ['-C',checkout,'rev-parse',...argv], {env,encoding:'utf8'}).trim()
    requireThat(realpathSync(git('--show-toplevel')) === checkout, 'Expected checkout root')
    requireThat(execFileSync(executable,['--version'],{env,encoding:'utf8',timeout:10000}).trim() === version,
      'Unverified Codex runtime version')
    const identity = {role,revision:git('HEAD'),runId:randomUUID()}
    const instructions = readFileSync(roleFile, 'utf8')
    const requiredCommands = ['cat ' + quote(file), ...lanes.map(lane => 'cd ' + quote(checkout) + ' && ' + lane)]
    const auth = join(process.env.CODEX_HOME || join(homedir(),'.codex'), 'auth.json')
    copyFileSync(auth, join(runtime,'auth.json'))
    const paths = new Set([':minimal',checkout,node,realpathSync(resolve(checkout,git('--git-common-dir'))),
      realpathSync(resolve(checkout,git('--git-dir')))])
    if (process.platform === 'darwin') paths.add('/System/Library/OpenSSL/openssl.cnf')
    for (const root of [...paths].filter(path => isAbsolute(path))) {
      for (const secret of [runtime, auth, homedir()]) {
        requireThat(!inside(root,realpathSync(secret)), 'Review read root overlaps private files')
      }
    }
    const permissions = [...paths].map(path => JSON.stringify(path) + '="read"').join(',')
    const destination = join(runtime,'final.json')
    const config = ['approval_policy="never"','default_permissions="review"', 'permissions.review.filesystem={' + permissions + '}',
      'permissions.review.network.enabled=false', 'shell_environment_policy.inherit="none"',
      'shell_environment_policy.set={PATH=' + JSON.stringify(env.PATH) + ',HOME=' + JSON.stringify(runtime) + '}',
      'web_search="disabled"', 'mcp_servers={}', 'model_reasoning_effort="low"']
    const disabled = ['apps','plugins','remote_plugin','hooks','multi_agent','multi_agent_v2','computer_use',
      'browser_use','in_app_browser','image_generation','shell_snapshot','goals']
    const argv = ['--no-daemon','-a','never','exec','--strict-config','--ignore-user-config','--ignore-rules',
      '--ephemeral','--json','-C',checkout,'--output-last-message',destination,
      ...config.flatMap(value => ['-c',value]),...disabled.flatMap(feature => ['--disable',feature]),'-']
    // The build role's source refers to a separate template that its caller normally pastes.
    // Send only the normative template, stopping before its worked example.
    let reportTemplate
    if (role === 'sdlc-reviewer') {
      const templateFile = realpathSync(fileURLToPath(new URL('../skills/run/templates/VERDICT.md', import.meta.url)))
      requireThat(!inside(checkout, templateFile), 'Expected trusted verdict template outside checkout')
      const template = readFileSync(templateFile, 'utf8')
      reportTemplate = template.match(/^# Review verdict:[\s\S]+?(?=^---$)/m)?.[0]
      requireThat(reportTemplate?.includes('## Verification'), 'Missing packaged verdict template')
    }
    const payload = {identity,instructions,brief,requiredCommands,reportTemplate,
      protocol:'Use shell to run each requiredCommands entry verbatim in a separate call. Then perform the review. Return only a JSON object with the supplied role, revision, runId, and report (the complete Markdown verdict including every required section from the supplied reportTemplate or role instructions, and the final Verification command output when the template calls for it).'}
    const result = spawnSync(executable,argv,{cwd:runtime,env,input:JSON.stringify(payload),
      encoding:'utf8',timeout:300000,killSignal:'SIGKILL',maxBuffer:16*1024*1024})
    if (process.env.SDLC_REVIEW_TRACE === '1') traceCommands(result.stdout || '')
    const accepted = verify(result,destination,identity,requiredCommands)
    requireThat(git('HEAD') === identity.revision, 'Checkout revision changed during review')
    return accepted
  } finally {
    rmSync(runtime,{recursive:true,force:true})
  }
}

try {
  console.log(JSON.stringify(review()))
} catch (error) {
  console.error('Review failed:', error.message)
  process.exitCode = 1
}
