import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { installGuard } from '../../targets/agents/skills/sdlc-install/kit/scripts/codex-guard-install.mjs'

const kit = new URL('../../targets/agents/skills/sdlc-install/kit/', import.meta.url)
const fixture = JSON.parse(readFileSync(new URL('../hooks/adapters/fixtures/codex.json', import.meta.url)))
const checkout = mkdtempSync(join(tmpdir(), 'sdlc-codex-guard-'))
cpSync(new URL('hooks/', kit), join(checkout, '.sdlc/kit/hooks'), {recursive: true})
const workstation = mkdtempSync(join(tmpdir(), 'sdlc-account-'))
const installed = installGuard(checkout, workstation)
after(() => {
  rmSync(checkout, {recursive: true, force: true})
  rmSync(workstation, {recursive: true, force: true})
})

const wiring = JSON.parse(readFileSync(new URL('wiring/codex/.codex/hooks.json', kit)))
const hook = wiring.hooks.PreToolUse.find(entry => new RegExp(entry.matcher).test('Bash')).hooks[0]
// Substitute only the account-home lookup so the test never installs into the user's home.
assert.match(hook.command, /^\/usr\/bin\/env -i \/bin\/bash --noprofile --norc -c 'guard=~\//)
const commandInFixture = hook.command.replace('guard=~/', 'guard="' + workstation + '/"')
const operations = [
  ['git rev-parse HEAD', null],
  ['leeway issue get LWY-1', null],
  ['git commit --allow-empty -m probe', /Blocked: .*git commit/],
  ['git push origin HEAD:refs/heads/probe', /Blocked: .*git push/],
  ['leeway comment add LWY-1 --body probe', /only writer to Leeway/],
]

// Use the installed hook command and the redacted PreToolUse events captured from the pinned CLI.
// Only the disposable cwd and command vary. No tracker or Git mutation runs in a replay.
for (const role of [undefined, 'sdlc-implementer', 'sdlc-reviewer', 'sdlc-divergence-reviewer']) {
  const event = fixture.events.find(entry => entry.hook_event_name === 'PreToolUse' && entry.agent_type === role)
  assert.equal(event?.tool_name, 'Bash', 'missing captured Bash event for ' + (role || 'orchestrator'))
  for (const [command, denial] of operations) {
    test((event.agent_type || 'orchestrator') + ' / ' + command, () => {
      const input = JSON.stringify({...event, cwd: checkout, tool_input: {command}})
      const result = spawnSync(commandInFixture, {shell: true, input, cwd: checkout, encoding: 'utf8',
        env: {HOME: checkout, PATH: checkout, NODE_OPTIONS: '--unknown-option-from-checkout'}})
      if (event.agent_type && denial) {
        assert.equal(result.status, 2, result.stderr)
        assert.match(result.stderr, denial)
      } else {
        assert.equal(result.status, 0, result.stderr)
        assert.equal(result.stderr, '')
      }
    })
  }
}

test('the hook reads only the installed guard and dependencies', () => {
  for (const file of ['adapters/guard.mjs', 'git-guard.mjs', 'leeway-guard.mjs']) {
    writeFileSync(join(checkout, '.sdlc/kit/hooks', file), 'throw Error("unexpected checkout guard")')
  }
  assert.equal(installGuard(checkout, workstation), installed, 'reinstall of the same kit')
  const input = JSON.stringify({...fixture.subagent, tool_input: {command: 'git push'}})
  const result = spawnSync(commandInFixture, {shell: true, input, cwd: checkout, encoding: 'utf8'})
  assert.equal(result.status, 2)
  assert.match(result.stderr, /Blocked: .*git push/)
  assert.throws(() => installGuard(checkout, checkout), /outside the consumer checkout/)
})

test('reinstall refreshes a missing interpreter after verifying the guard', () => {
  const account = mkdtempSync(join(tmpdir(), 'sdlc-upgrade-'))
  try {
    const location = installGuard(checkout, account)
    const interpreter = join(location, 'node')
    rmSync(interpreter)
    symlinkSync(join(account, 'removed-node-version'), interpreter)
    assert.equal(installGuard(checkout, account), location)
    assert.equal(realpathSync(interpreter), realpathSync(process.execPath))
  } finally {
    rmSync(account, {recursive: true, force: true})
  }
})

test('an unavailable installed guard denies even a read', () => {
  const absentCommand = hook.command.replace('guard=~/', 'guard="' + workstation + '/missing/"')
  const result = spawnSync(absentCommand, {shell: true, input: JSON.stringify(fixture.main), cwd: checkout})
  assert.equal(result.status, 2)
})

test('Codex uses the trusted CLI role identity and documents its limits', () => {
  const harness = readFileSync(new URL('harness/codex.md', kit), 'utf8')
  assert.match(harness, /governed-marker: not used/)
  assert.match(harness, /agent_type/)
  assert.match(harness, /0\.174\.0-alpha\.17/)
  assert.match(harness, /trust/i)
})
