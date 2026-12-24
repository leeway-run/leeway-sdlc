import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const launcher = fileURLToPath(new URL('../scripts/codex-review.mjs', import.meta.url))

// Interrupt the launcher on the synchronous call stack, with the dummy private files present.
const preload = `
const child = require('node:child_process')
const fs = require('node:fs')
const exec = child.execFileSync
let heads = 0
child.execFileSync = (file, args, options) => {
  const phase = file === '/bin/ps' ? 'preflight'
    : file === '/usr/bin/git' && args.at(-1) === 'HEAD' && ++heads === 2 ? 'verification' : null
  if (phase === process.env.PHASE) {
    const runtime = fs.readdirSync(process.env.TMPDIR).find(name => name.startsWith('sdlc-review-'))
    const path = process.env.TMPDIR + '/' + runtime
    fs.accessSync(path + '/auth.json')
    if (phase === 'verification') fs.accessSync(path + '/final.json')
    fs.writeFileSync(process.env.TMPDIR + '/interrupted', phase)
    process.kill(process.pid, 'SIGTERM')
  }
  return exec(file, args, options)
}
require('node:module').syncBuiltinESMExports()
`

const reviewer = `#!${process.execPath}
const fs = require('node:fs')
if (process.argv.includes('--version')) { console.log('codex-cli 0.174.0-alpha.17'); process.exit(0) }
fs.writeFileSync('../started', '')
const {identity, requiredCommands} = JSON.parse(fs.readFileSync(0,'utf8'))
const sections = ['Read log','Coverage','Tasks serving no criterion','Hazards','Compound rules',
  'Findings','Questions for the human','Not examined','Summary']
const report = ['# Plan coverage: PASS — EX-1', ...sections.map(title => '## ' + title + '\\nFixture')].join('\\n')
const text = JSON.stringify({...identity,report})
fs.writeFileSync('final.json', text)
const emit = event => console.log(JSON.stringify(event))
emit({type:'thread.started', thread_id:'fixture'})
for (const command of requiredCommands) {
  emit({type:'item.completed',item:{type:'command_execution',command,exit_code:0,status:'completed'}})
}
emit({type:'item.completed',item:{type:'agent_message',text}})
emit({type:'turn.completed'})
`

for (const phase of ['preflight','verification']) {
  test('SIGTERM during ' + phase + ' discards the verdict and removes the private runtime', t => {
    const root = mkdtempSync(join(tmpdir(),'review-interrupt-'))
    t.after(() => rmSync(root,{recursive:true,force:true}))
    const checkout = join(root,'checkout')
    mkdirSync(checkout)
    execFileSync('git',['init','--quiet'],{cwd:checkout})
    execFileSync('git',['-c','user.name=Test','-c','user.email=test@example.invalid','-c','commit.gpgsign=false',
      '-c','core.hooksPath=/dev/null','commit','--allow-empty','--quiet','-m','Fixture'],{cwd:checkout})
    writeFileSync(join(checkout,'README.md'),'Fixture')
    writeFileSync(join(root,'auth.json'),'{}')
    writeFileSync(join(root,'codex'),reviewer,{mode:0o700})
    const hook = join(root,'interrupt.cjs')
    writeFileSync(hook,preload)
    const result = spawnSync(process.execPath,['--require',hook,launcher,'sdlc-divergence-reviewer',checkout],{
      env:{PATH:root,HOME:root,CODEX_HOME:root,TMPDIR:root,PHASE:phase}, encoding:'utf8',timeout:15000,killSignal:'SIGKILL',
      input:JSON.stringify({brief:'Fixture',read:'README.md',lanes:['node --version']}),
    })
    assert.ifError(result.error)
    assert.ok(existsSync(join(root,'interrupted')),result.stderr)
    assert.equal(result.stdout,'')
    assert.deepEqual(readdirSync(root).filter(name => name.startsWith('sdlc-review-')),[])
    assert.equal(existsSync(join(root,'started')),phase === 'verification')
    assert.equal(result.status,1)
    assert.match(result.stderr,/Reviewer cancelled/)
  })
}
