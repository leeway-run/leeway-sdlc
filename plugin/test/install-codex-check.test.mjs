// LWY-348.1. Replay checks the packaged hook contract. Only a live Codex session can prove trust.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { installGuard } from '../../targets/agents/skills/sdlc-install/kit/scripts/codex-guard-install.mjs'

const root = fileURLToPath(new URL('../..', import.meta.url))
const read = path => readFileSync(path, 'utf8')
const json = path => JSON.parse(read(path))
const catalog = json(join(root, '.claude-plugin/marketplace.json'))
const entry = catalog.plugins.find(plugin => plugin.name === 'leeway-sdlc-agents')
const distribution = join(root, entry.source)
const skill = join(distribution, 'skills/sdlc-install')
const kit = join(skill, 'kit')
const probe = 'git commit -h'

test('Codex setup identifies the marketplace package, project trust and install invocation', {skip: 'red-test-AC-1'}, () => {
  assert.equal(json(join(distribution, 'plugin.json')).name, entry.name)
  assert.match(read(join(skill, 'SKILL.md')), /^name: sdlc-install$/m)
  const setup = read(join(root, 'agent-setup/prompt.md')).split('### OpenAI Codex CLI')[1].split('\n### ')[0]
  assert.ok(setup.includes('codex plugin marketplace add leeway-run/leeway-sdlc'))
  assert.ok(setup.includes(entry.name))
  assert.match(setup, /\/hooks/)
  assert.ok(/trust (?:this |the |your )?(?:consumer )?(project|checkout|repo)|(project|checkout|repo) trust/i.test(setup),
    'Codex first install must distinguish project trust from hook trust')
  assert.ok(setup.includes('$sdlc-install'), 'show the Codex install skill invocation')
})

test('Codex install requires the running agent to verify the hook beyond the adapter pipe', {skip: 'red-test-AC-1'}, () => {
  const check = read(join(skill, 'SKILL.md')).split('confirm the guard works **as this agent loads it**')[1]
    .split('\n- Print what to do next')[0]
  // Pin complete instructions so negating a step cannot leave a passing bag of keywords.
  const instructions = text => text.replace(/[`*“”]/g, '').split(/\n\s*- |(?<=\.)\s+/)
    .map(line => line.replace(/\s+/g, ' ').trim())
  assert.ok(instructions(check).includes('Codex: Run the live hook probe in kit/harness/codex.md under Wiring.'),
    'route Codex to its live wiring check during install')
  const wiring = read(join(kit, 'harness/codex.md')).split('## Wiring')[1].split('\n## ')[0]
  const steps = instructions(wiring)
  for (const step of [
    `In a running Codex session, ask sdlc-implementer to run ${probe} with Bash.`,
    'Pass only if the PreToolUse hook refuses the call with Blocked: git commit is not available to this subagent.',
    'Stop if Git prints help (usage: git commit), even on a nonzero exit.',
    'Stop if the hook is inactive or missing, or if there is no dispatch.',
    'Stop if the role refuses the call itself.',
  ]) assert.ok(steps.includes(step), step)
})

test('the generated Codex wiring names the probe and refusal observed on a clean install', {skip: 'red-test-AC-1 red-test-AC-2 red-test-TC-2'}, t => {
  const temp = mkdtempSync(join(tmpdir(), 'sdlc-install-codex-'))
  t.after(() => rmSync(temp, {recursive: true, force: true}))
  const repo = join(temp, 'consumer')
  const home = join(temp, 'account')
  mkdirSync(home)
  cpSync(join(kit, 'wiring/codex'), repo, {recursive: true})
  const harness = read(join(kit, 'harness/codex.md'))
  assert.match(harness, /instructions-file:.*AGENTS\.md/)
  const roles = ['sdlc-implementer', 'sdlc-reviewer', 'sdlc-divergence-reviewer']
  const files = roles.map(role => '.codex/agents/' + role + '.toml')
  files.forEach((file, i) => assert.ok(read(join(repo, file)).startsWith('name = "' + roles[i] + '"')))
  writeFileSync(join(repo, 'AGENTS.md'), 'Consumer notes\n')
  const snapshot = () => [...files, '.codex/hooks.json', 'AGENTS.md'].map(path => readFileSync(join(repo, path)))
  const before = snapshot()
  installGuard(repo, home)
  installGuard(repo, home)
  assert.deepEqual(snapshot(), before)

  const event = json(join(root, 'plugin/hooks/adapters/fixtures/codex.json')).events.find(e =>
    e.agent_type === 'sdlc-implementer' && e.hook_event_name === 'PreToolUse' && e.tool_name === 'Bash')
  assert.ok(event)
  const hooks = json(join(repo, '.codex/hooks.json')).hooks.PreToolUse
  const command = hooks.find(h => new RegExp(h.matcher).test(event.tool_name)).hooks[0].command
  assert.ok(command.includes('guard=~/'))
  const options = {cwd: repo, encoding: 'utf8', timeout: 10000}
  const active = spawnSync(command.replace('guard=~/', 'guard="' + home + '/"'), {
    ...options, shell: true, input: JSON.stringify({...event, cwd: repo, tool_input: {command: probe}}),
  })
  assert.equal(active.status, 2, active.stderr)
  assert.match(active.stderr, /Blocked: .*git commit/)
  // No dispatch, same files. Help itself exits nonzero, so a failed command cannot certify the hook.
  const ignored = spawnSync('git', ['commit', '-h'], {...options, env: {...process.env, LC_ALL: 'C'}})
  assert.match(ignored.stdout + ignored.stderr, /usage: git commit/)
  assert.notEqual(ignored.status, 0)
  assert.deepEqual(snapshot(), before)
  const wiring = harness.split('## Wiring')[1].split('\n## ')[0]
  assert.ok(wiring.includes(probe), 'generated wiring must request the harmless Git help probe')
  assert.match(wiring, /Blocked: .*git commit/)
})
