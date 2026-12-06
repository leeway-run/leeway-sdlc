import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, delimiter } from 'node:path'
import { fileURLToPath } from 'node:url'

const launcher = fileURLToPath(new URL('../scripts/codex-review.mjs', import.meta.url))
const checkout = mkdtempSync(join(tmpdir(), 'codex-verdict-checkout-'))
let revision

before(() => {
  const git = (...args) => execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.invalid',
    '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...args], {cwd:checkout, encoding:'utf8'}).trim()
  git('init','--quiet')
  writeFileSync(join(checkout, 'README.md'), 'Fixture evidence')
  git('add','README.md')
  git('commit','--quiet','-m','Initial fixture')
  revision = git('rev-parse','HEAD')
  git('commit','--quiet','--allow-empty','-m','Revision under review')
})
after(() => rmSync(checkout,{recursive:true,force:true}))

const reports = {
  'sdlc-reviewer': [
    '# Review verdict: PASS — EX-1 · round 1', '---PROOF---', checkout,
    '- **Task:** EX-1 — Verify fixture', '- **Iteration:** it.1 · REVISION', '- **Review depth:** light',
    '- **Lanes run:** fixture lane', '- **Red tests:** no round 0 for this task', '- **Verified:** yes, read directly',
    '- **Not examined:** other checkouts', '## Test suite result', 'fixture evidence', '## Red-test check',
    'No changed tests.', '## Findings', 'No correctness or test quality findings.', '## Contract docs this change falsified',
    'None.', '## Proposed follow-ups', 'None.', '## Evidence check', 'The fixture passed.',
    '## Needs live verification', 'None for this fixture.', '## Summary', 'The required read and lane passed.',
    '## Round ledger', '- **Settles:** none', '- **Disputes:** none', '- **Raises:** none', '- **Escalates:** none',
    '## Rules read', 'None owed.', '## Friction', 'None.', '## Verification', 'git rev-parse HEAD: REVISION',
  ].join('\n'),
  'sdlc-divergence-reviewer': [
    '# Plan coverage: PASS — EX-1', '---PROOF---', checkout, '## Read log',
    '| Item | Kind | Title, verbatim | Read via | Criteria found |', '|---|---|---|---|---|',
    '| EX-1 | story | Verify fixture | pasted | AC-1, TC-1 |', '## Coverage',
    '| Criterion | Story | Delivered by | Proven by | Status |', '|---|---|---|---|---|',
    '| AC-1, TC-1 | EX-1 | fixture | fixture lane | covered |', '## Tasks serving no criterion', 'None.',
    '## Hazards', 'None.', '## Compound rules', 'None.', '## Findings', 'None.',
    '## Questions for the human', 'None.', '## Not examined', 'Other checkouts.',
    '## Summary', 'All fixture criteria trace to the named test.',
  ].join('\n'),
}

for (const role of ['sdlc-reviewer', 'sdlc-divergence-reviewer']) {
  for (const outcome of ['pass', 'exit', 'role', 'revision', 'run', 'read', 'lane', 'missing', 'cancelled', 'proof-first', 'heading-in-proof', 'truncated', 'empty-last-section', 'missing-middle-section']) {
    test(role + ' / ' + outcome, () => {
      const fixture = mkdtempSync(join(tmpdir(), 'codex-verdict-'))
      try {
        const program = `#!${process.execPath}
import { readFileSync, writeFileSync } from 'node:fs'
if (process.argv.includes('--version')) { console.log('codex-cli 0.174.0-alpha.17'); process.exit(0) }
const payload = JSON.parse(readFileSync(0,'utf8'))
const args = process.argv
const required = ['--no-daemon','--ignore-user-config','--ignore-rules','--strict-config','--ephemeral',
  'approval_policy="never"','default_permissions="review"','permissions.review.network.enabled=false',
  'shell_environment_policy.inherit="none"','web_search="disabled"','mcp_servers={}']
if (required.some(value => !args.includes(value))) throw Error('Missing reviewer policy')
for (const name of ['apps','plugins','remote_plugin','hooks','multi_agent','multi_agent_v2','computer_use','browser_use']) {
  if (args[args.indexOf(name) - 1] !== '--disable') throw Error('Missing disabled feature ' + name)
}
const fs = args.find(arg => arg.startsWith('permissions.review.filesystem='))
if (!fs?.includes('":minimal"="read"') || fs.includes('"write"')) throw Error('Invalid read-only policy')
if (process.env.LEEWAY_TOKEN || process.env.LEEWAY_CONFIG_DIR) throw Error('Inherited board credentials')
if (!payload.instructions.startsWith('---') || !payload.instructions.includes('name: ' + payload.identity.role)) {
  throw Error('Bound packaged role missing')
}
const outcome = ${JSON.stringify(outcome)}
const verdict = { ...payload.identity, report: ${JSON.stringify(reports[role])}.replaceAll('REVISION',payload.identity.revision) }
const fence = String.fromCharCode(96).repeat(3)
const lines = verdict.report.split('\\n')
if (outcome === 'truncated') verdict.report = lines.slice(0, 3).join('\\n')
if (outcome === 'empty-last-section') verdict.report = lines.slice(0, -1).join('\\n')
if (outcome === 'missing-middle-section') verdict.report = lines.filter(line => line !== '## Findings').join('\\n')
if (outcome === 'proof-first') verdict.report = [fence,'---PROOF---',${JSON.stringify(checkout)},fence,'',verdict.report].join('\\n')
if (outcome === 'heading-in-proof') verdict.report = [fence,'---PROOF---',verdict.report,fence,'No verdict'].join('\\n')
if (outcome === 'role') verdict.role = verdict.role === 'sdlc-reviewer' ? 'sdlc-divergence-reviewer' : 'sdlc-reviewer'
if (outcome === 'revision') verdict.revision = ${JSON.stringify(revision)}
if (outcome === 'run') verdict.runId = 'c5cc0562-0217-4e71-89f3-13c4885cb98a'
const emit = event => console.log(JSON.stringify(event))
emit({ type:'thread.started', thread_id: 'fixture-thread' })
emit({ type:'turn.started' })
for (const [i, command] of payload.requiredCommands.entries()) {
  const failed = (i === 0 && outcome === 'read') || (i === 1 && outcome === 'lane')
  emit({type:'item.completed', item:{id:'cmd'+i,type:'command_execution',command:"/bin/sh -c '"+command+"'",exit_code:failed?1:0,status:failed?'failed':'completed',aggregated_output:'fixture evidence'}})
}
if (outcome !== 'missing') {
  writeFileSync(args[args.indexOf('--output-last-message')+1],JSON.stringify(verdict))
  emit({type:'item.completed',item:{type:'agent_message',text:JSON.stringify(verdict)}})
}
emit({type:'turn.completed'})
if (outcome === 'cancelled') process.kill(process.pid,'SIGTERM')
if (outcome === 'exit') process.exitCode = 1
`
        writeFileSync(join(fixture, 'codex'), program, {mode:0o700})
        writeFileSync(join(fixture, 'auth.json'), '{}')
        const result = spawnSync(process.execPath, [launcher, role, checkout], {
          input: JSON.stringify({brief:'Review EX-1 round 1',read:'README.md',lanes:['node --version']}),
          env:{...process.env,PATH:fixture + delimiter + process.env.PATH,CODEX_HOME:fixture,LEEWAY_TOKEN:'fixture-token',LEEWAY_CONFIG_DIR:fixture},
          encoding:'utf8', timeout:10_000
        })
        const consumed = []
        if (result.status === 0) consumed.push(JSON.parse(result.stdout))
        if (outcome === 'pass' || outcome === 'proof-first') {
          assert.equal(result.status, 0, result.stderr)
          assert.equal(consumed.length, 1)
          assert.equal(consumed[0].role, role)
          assert.match(consumed[0].report, /^# (Review verdict|Plan coverage): PASS — /m)
        } else {
          assert.notEqual(result.status, 0)
          assert.equal(result.stdout, '')
          assert.deepEqual(consumed, [])
          assert.doesNotMatch(result.stderr, /MODULE_NOT_FOUND|SyntaxError/)
        }
      } finally {
        rmSync(fixture, {recursive:true,force:true})
      }
    })
  }
}

for (const failure of ['missing executable', 'unverified version']) {
  test('review fails before delegation on ' + failure, () => {
    const bin = mkdtempSync(join(tmpdir(), 'codex-version-'))
    try {
      if (failure === 'unverified version') {
        writeFileSync(join(bin, 'codex'), '#!/bin/sh\necho unsupported-version\n', {mode:0o700})
      }
      const result = spawnSync(process.execPath, [launcher,'sdlc-reviewer',checkout], {
        encoding:'utf8', env:{PATH:bin}, input:JSON.stringify({brief:'review',read:'README.md',lanes:['node --version']}),
      })
      assert.notEqual(result.status, 0)
      assert.equal(result.stdout, '')
      assert.match(result.stderr, failure === 'missing executable' ? /executable unavailable/ : /Unverified Codex runtime/)
    } finally {
      rmSync(bin, {recursive:true,force:true})
    }
  })
}
