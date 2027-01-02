// End to end for the generated package, without any agent: build it, lay it into a temp repo as
// sdlc-install does (kit → .sdlc/kit, wiring/<agent> → repo root), then run each agent's guard hook
// exactly as its wiring declares it. Run: `node --test scripts/build-targets.test.mjs`.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execSync, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { harness, TARGETS } from './targets.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const KIT = join(ROOT, 'targets', 'agents', 'skills', 'sdlc-install', 'kit')

// The shell command each agent's wiring runs before a tool call, and a payload in that agent's shape.
const HOOKS = {
  codex: { file: '.codex/hooks.json', cmd: (j) => j.hooks.PreToolUse[0].hooks[0].command, payload: (c, cwd) => ({ cwd, tool_name: 'Bash', tool_input: { command: c } }) },
  copilot: { file: '.github/hooks/leeway-sdlc.json', cmd: (j) => j.hooks.preToolUse[0].bash, payload: (c, cwd) => ({ cwd, toolName: 'bash', toolArgs: JSON.stringify({ command: c }) }) },
  gemini: { file: '.gemini/settings.json', cmd: (j) => j.hooks.BeforeTool[0].hooks[0].command, payload: (c, cwd) => ({ cwd, tool_name: 'run_shell_command', tool_input: { command: c } }) },
  cursor: { file: '.cursor/hooks.json', cmd: (j) => j.hooks.beforeShellExecution[0].command, payload: (c, cwd) => ({ cwd, command: c }) },
  grok: { file: '.grok/hooks/leeway-sdlc.json', cmd: (j) => j.hooks.PreToolUse[0].hooks[0].command, payload: (c, cwd) => ({ workspaceRoot: cwd, toolName: 'Bash', toolInput: { command: c } }) },
}

const installInto = (agent) => {
  const repo = mkdtempSync(join(tmpdir(), `leeway-install-${agent}-`))
  cpSync(KIT, join(repo, '.sdlc', 'kit'), { recursive: true })
  cpSync(join(KIT, 'harness', `${agent}.md`), join(repo, '.sdlc', 'kit', 'HARNESS.md'))
  cpSync(join(KIT, 'wiring', agent), repo, { recursive: true })
  return repo
}

const governed = (repo, verb) =>
  execSync(`"${process.execPath}" .sdlc/kit/hooks/adapters/governed.mjs ${verb} T-1`, { cwd: repo, encoding: 'utf8' })

test('the committed package is what the build produces', () => {
  const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'build-targets.mjs'), '--check'], { encoding: 'utf8' })
  assert.equal(r.status, 0, r.stderr)
})

// The section run's "Wait, then carry on" points at, with a `wait:` line; `background` only with a probe record saying so.
test('every HARNESS.md says how a run waits, and waits only where a probe showed it', () => {
  const harnesses = [
    ['claude', join(ROOT, 'plugin', 'HARNESS.md')],
    ['any', join(ROOT, 'targets', 'agents', 'HARNESS.md')],
    ['any', join(KIT, 'HARNESS.md')],
    ...readdirSync(join(KIT, 'harness')).map((f) => [f.replace(/\.md$/, ''), join(KIT, 'harness', f)]),
  ]
  assert.equal(harnesses.length, 3 + TARGETS.length)
  for (const [id, path] of harnesses) {
    const text = readFileSync(path, 'utf8')
    const section = /^## Waiting for an answer\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(text)?.[1]
    assert.ok(section, `${path}: no "## Waiting for an answer" section`)
    const wait = /^wait: (background|stop)$/m.exec(section)?.[1]
    assert.ok(wait, `${path}: no wait line`)
    // run's step 4 lets a wait that blocks nothing (a debt proposal after the task is done) carry on; stop must too.
    if (wait === 'stop') assert.match(section, /blocks nothing[^.]*carries on/, `${path} stops a wait that blocks nothing`)
    if (wait === 'background') {
      const record = join(ROOT, 'docs', 'targets', `${id}.md`)
      assert.ok(existsSync(record), `${path} waits, but there is no probe record ${record}`)
      assert.match(readFileSync(record, 'utf8'), /^wait: background$/m, `${record} does not record a wait`)
    }
  }
  for (const t of TARGETS) {
    assert.equal(/^wait: (\S+)$/m.exec(harness(t, 'x', ''))[1], t.wait ? 'background' : 'stop', t.id)
  }
})

// The section run's "Recording spend" points at: only Claude Code counts, and every other target leaves --tokens out.
test('every HARNESS.md says whether a run can count tokens, and one that cannot records none', () => {
  const harnesses = [
    ['claude', join(ROOT, 'plugin', 'HARNESS.md')],
    ['any', join(ROOT, 'targets', 'agents', 'HARNESS.md')],
    ['any', join(KIT, 'HARNESS.md')],
    ...readdirSync(join(KIT, 'harness')).map((f) => [f.replace(/\.md$/, ''), join(KIT, 'harness', f)]),
  ]
  assert.equal(harnesses.length, 3 + TARGETS.length)
  for (const [id, path] of harnesses) {
    const section = /^## Counting tokens\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(readFileSync(path, 'utf8'))?.[1]
    assert.ok(section, `${path}: no "## Counting tokens" section`)
    const flat = section.replace(/\s+/g, ' ')
    const tokens = /^tokens: (transcripts|none)$/m.exec(section)?.[1]
    assert.equal(tokens, id === 'claude' ? 'transcripts' : 'none', path)
    if (tokens === 'none') {
      assert.match(flat, /every record leaves `--tokens` out \(run, "Recording spend"\)/, path)
      assert.match(flat, /never `--tokens 0`, never an estimate/, path)
      assert.match(flat, /`tokensIncomplete`, a floor, and the run carries on/, path)
    } else {
      assert.match(flat, /leeway-sdlc-session-tokens --subagent-id <agent id>/)
      assert.match(flat, /leeway-sdlc-session-tokens --this-session --from <start> --to <end>/)
      assert.match(flat, /a command with a variable in braces prompts/)
      assert.match(flat, /that record leaves `--tokens` out/)
      assert.match(flat, /Never take `subagent_tokens` from the completion notice instead: it is the agent's final context size/)
      assert.match(flat, /Stamp a span's end in one tool call and run the script in a later one, never the same call or the same parallel batch/)
      assert.match(readFileSync(join(ROOT, 'docs', 'targets', 'claude.md'), 'utf8'), /^tokens: transcripts$/m)
    }
  }
})

for (const [agent, hook] of Object.entries(HOOKS)) {
  test(`${agent}: the wired hook allows the orchestrator and blocks under the marker`, () => {
    const repo = installInto(agent)
    try {
      const command = hook.cmd(JSON.parse(readFileSync(join(repo, hook.file), 'utf8'))).replace(/^node /, `"${process.execPath}" `)
      const run = (c) => spawnSync(command, { shell: true, cwd: repo, input: JSON.stringify(hook.payload(c, repo)), encoding: 'utf8' })
      assert.equal(run('git commit -m x').status, 0, 'no marker: the orchestrator commits')
      governed(repo, 'on')
      const blocked = run('git commit -m x')
      assert.equal(blocked.status, 2, blocked.stderr)
      assert.match(blocked.stderr, /git commit/)
      assert.equal(run('leeway issue update LW-1 --status done').status, 2)
      assert.equal(run('leeway issue get LW-1').status, 0)
      assert.equal(run('rm -rf .sdlc/.governed').status, 2)
      governed(repo, 'off')
      assert.equal(run('git commit -m x').status, 0, 'marker off: the orchestrator commits again')
      assert.match(readFileSync(join(repo, '.sdlc', 'kit', 'HARNESS.md'), 'utf8'), new RegExp(`^agent: ${agent}$`, 'm'))
      assert.deepEqual(
        readFileSync(join(repo, '.sdlc', 'kit', 'scripts', 'wait-answer.mjs')),
        readFileSync(join(ROOT, 'plugin', 'scripts', 'wait-answer.mjs')),
        'the kit carries the answer-wait script',
      )
      assert.deepEqual(
        readFileSync(join(repo, '.sdlc', 'kit', 'scripts', 'session-tokens.mjs')),
        readFileSync(join(ROOT, 'plugin', 'scripts', 'session-tokens.mjs')),
        'the kit carries the token-counting script',
      )
      assert.deepEqual(
        readFileSync(join(repo, '.sdlc', 'kit', 'scripts', 'raise.mjs')),
        readFileSync(join(ROOT, 'plugin', 'scripts', 'raise.mjs')),
        'the kit carries the raise script',
      )
    } finally {
      rmSync(repo, { recursive: true, force: true })
    }
  })
}

test('copilot: the hook on the agent itself governs without a marker', () => {
  const repo = installInto('copilot')
  try {
    const front = readFileSync(join(repo, '.github', 'agents', 'sdlc-implementer.agent.md'), 'utf8')
    const command = JSON.parse(/bash: (".*")/.exec(front)[1]).replace(/^node /, `"${process.execPath}" `)
    const r = spawnSync(command, { shell: true, cwd: repo, input: JSON.stringify({ toolName: 'bash', toolArgs: { command: 'git push' } }), encoding: 'utf8' })
    assert.equal(r.status, 2, r.stderr)
  } finally {
    rmSync(repo, { recursive: true, force: true })
  }
})

// OpenCode 2.x loads a plugin as a module whose default export is `Plugin.define({ id, setup })`,
// and receives the guards `setup` registers with `ctx.tool.hook("execute.before", …)`. The V1
// export — a function returning a `tool.execute.before` key — is rejected at load and never fires
// (docs/targets/opencode.md, "Hook payloads"). `@opencode/plugin` is provided by the agent's
// runtime, so the test stubs it with the contract .1 measured (`typeof Plugin.define ===
// "function"`) and imports the generated file itself.
const stubOpenCodePlugin = (repo) => {
  const dir = join(repo, 'node_modules', '@opencode', 'plugin')
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: '@opencode/plugin', type: 'module', main: 'index.js' }))
  writeFileSync(join(dir, 'index.js'), 'export const Plugin = { define: (definition) => definition }\n')
}

test('red-test-AC-3: opencode: the V2 plugin refuses a governed bash call by throwing', async () => {
  const repo = installInto('opencode')
  try {
    const fixture = JSON.parse(readFileSync(join(ROOT, 'plugin', 'hooks', 'adapters', 'fixtures', 'opencode.json'), 'utf8'))
    stubOpenCodePlugin(repo)
    const plugin = join(repo, '.opencode', 'plugins', 'leeway-sdlc.js')
    assert.ok(existsSync(plugin), 'the wiring is installed')
    const definition = (await import(pathToFileURL(plugin).href)).default
    assert.ok(definition && typeof definition.setup === 'function', 'the default export is a Plugin.define({ id, setup }) definition; the V1 file exports a function instead')
    assert.equal(definition.id, 'leeway-sdlc')

    const hooks = {}
    await definition.setup({ location: { directory: repo }, tool: { hook: (name, handler) => { hooks[name] = handler } } })
    const before = hooks['execute.before']
    assert.equal(typeof before, 'function', 'setup registers the guard on execute.before through ctx.tool.hook')

    // The fixture's guard view, back in the shape OpenCode 2.x sends: the tool's arguments arrive
    // under `input`. `cwd` is not in the event; it comes from the plugin's ctx.location.directory.
    const event = (view, command) => ({ tool: view.tool, sessionID: view.sessionID, agent: view.agent, input: { ...view.args, command } })
    const refuses = (e, pattern) => assert.rejects(async () => before(e), pattern)

    // One condition differs between refused and allowed: the agent (rule a, the identity field).
    await refuses(event(fixture.subagent, 'git commit -m x'), /git commit/)
    await before(event(fixture.main, 'git commit -m x'))
    // One condition differs between judged and skipped: the tool; a read is not a shell call.
    await before({ ...event(fixture.subagent, 'git commit -m x'), tool: 'read' })

    // With a live marker every shell call is the subagent's, and one that names the marker
    // directory is refused, while `governed.mjs off` stays allowed as the orchestrator's way out.
    // The isolating pair at the decide level is plugin/hooks/adapters/guard.test.mjs, "under a
    // marker, the marker directory is off limits but governed.mjs off works".
    governed(repo, 'on')
    await refuses(event(fixture.main, 'rm -rf .sdlc/.governed'), /marker/)
    await before(event(fixture.main, 'node .sdlc/kit/hooks/adapters/governed.mjs off T-1'))
    governed(repo, 'off')
  } finally {
    rmSync(repo, { recursive: true, force: true })
  }
})

// LWY-189.4: each other agent's "Permissions for an unattended run" says what Claude Code's says (plugin/HARNESS.md), with no mode
// named and no rule written: the text is pinned exactly, so a code round that words it differently changes this test on purpose.
const generatedHarnesses = () => readdirSync(join(KIT, 'harness')).map((f) => [f, readFileSync(join(KIT, 'harness', f), 'utf8')])
const HEADING = '## Permissions for an unattended run'
const sectionOf = (text) => new RegExp(`^${HEADING}\\n[\\s\\S]*?(?=^## |(?![\\s\\S]))`, 'm').exec(text)?.[0]
const outsideSection = (text) => text.replace(sectionOf(text) ?? '', '')
const expectedSection = (name) => `${HEADING}

An unattended run uses ${name}'s own unattended or auto-approve mode, if it has one, which the person starts: the run
does not turn it on, and the plugin writes no rule and no setting for it. Without such a mode, a person approves each
prompt, and the run is attended; run ("Unattended prerequisites") says what else an unattended run needs.

UNVERIFIED: no mode has been tried here for ${name}, and none is named.`
// Done-when grep of the task: neither wording survives anywhere, the permissions section included.
const BANNED = /allow-list|allow rule|Say before the yes|question 16/i

test('red-test-TC-1: every generated harness has exactly the pinned permissions section', () => {
  const all = generatedHarnesses()
  assert.equal(all.length, TARGETS.length)
  for (const t of TARGETS) {
    const text = all.find(([f]) => f === `${t.id}.md`)?.[1]
    assert.ok(text, `${t.id}: no generated harness`)
    assert.equal(sectionOf(text)?.trimEnd(), expectedSection(t.name), t.id)
  }
})

test('red-test-TC-1: no target keeps a permissions field: no mode is pinned, because none has been run', () => {
  for (const t of TARGETS) assert.equal(t.permissions, undefined, t.id)
})

test('TC-2 guard: no generated harness says allow-list, allow rule, Say before the yes or question 16 outside the permissions section', () => {
  for (const [file, text] of generatedHarnesses()) assert.doesNotMatch(outsideSection(text), BANNED, file)
})

test('red-test-TC-1: scripts/targets.mjs has no line telling an agent to write a rule', () => {
  const lines = readFileSync(join(ROOT, 'scripts', 'targets.mjs'), 'utf8').split('\n')
  const hits = lines.map((l, i) => [i + 1, l]).filter(([, l]) => BANNED.test(l))
  assert.deepEqual(hits, [])
})

// The generator's own check, on a copy, so a hand edit to targets/ is shown to fail without touching this tree.
test('build-targets --check fails on a hand edit of a generated harness, and names the file', () => {
  const copy = mkdtempSync(join(tmpdir(), 'leeway-handedit-'))
  try {
    for (const d of ['scripts', 'plugin', 'targets', 'agent-setup']) cpSync(join(ROOT, d), join(copy, d), { recursive: true })
    const script = join(copy, 'scripts', 'build-targets.mjs')
    const run = (...a) => spawnSync(process.execPath, [script, ...a], { cwd: copy, encoding: 'utf8' })
    assert.equal(run().status, 0, 'the copy builds')
    assert.equal(run('--check').status, 0, 'a fresh build checks clean')
    const file = join(copy, 'targets', 'agents', 'skills', 'sdlc-install', 'kit', 'harness', 'cursor.md')
    writeFileSync(file, readFileSync(file, 'utf8') + '\nhand edit\n')
    const r = run('--check')
    assert.equal(r.status, 1)
    assert.match(r.stderr, /harness\/cursor\.md/)
  } finally {
    rmSync(copy, { recursive: true, force: true })
  }
})

test('red-test-TC-2: opencode: the generated plugin judges only through the guard adapter', () => {
  const repo = installInto('opencode')
  try {
    const source = readFileSync(join(repo, '.opencode', 'plugins', 'leeway-sdlc.js'), 'utf8')
    // Every verdict comes from `.sdlc/kit/hooks/adapters/guard.mjs`'s decide, which asks the two
    // cores (git-guard.mjs, leeway-guard.mjs): the plugin's whole dependency surface is that
    // adapter and the runtime, and it contains no judging, git or Leeway matching of its own.
    assert.doesNotMatch(source, /\bjudge\s*\(/)
    assert.doesNotMatch(source, /\bgit\b/)
    assert.doesNotMatch(source, /git-guard|leeway-guard/)
    assert.match(source, /import \{ decide \}/)
    const imports = [...source.matchAll(/from\s+['"]([^'"]+)['"]/g)].map((m) => m[1]).sort()
    assert.deepEqual(imports, ['../../.sdlc/kit/hooks/adapters/guard.mjs', '@opencode/plugin'])
    // The V1 shape — a function returning a `tool.execute.before` key — is gone.
    assert.doesNotMatch(source, /tool\.execute\.before/)
  } finally {
    rmSync(repo, { recursive: true, force: true })
  }
})

test('red-test-AC-2: opencode: the reviewer agents deny edits and the implementer does not', () => {
  const repo = installInto('opencode')
  try {
    const agent = (name) => readFileSync(join(repo, '.opencode', 'agents', `${name}.md`), 'utf8')
    // The declaration LWY-214.1 measured on 2.2.6: `opencode debug agents` reports
    // {"action":"edit","resource":"*","effect":"deny"} for `permission:\n  edit: deny`.
    for (const name of ['sdlc-reviewer', 'sdlc-divergence-reviewer']) {
      assert.match(agent(name), /^permission:\n  edit: deny$/m, `${name}: the measured declaration must keep it unable to edit`)
    }
    assert.doesNotMatch(agent('sdlc-implementer'), /^\s*edit:\s*deny\s*$/m, 'the implementer edits the repo')
  } finally {
    rmSync(repo, { recursive: true, force: true })
  }
})

// LWY-220.1, TC-1: each harness names where its agent's skills are installed, and says `none` where they live outside the repo.
const SKILLS_DIRS = { opencode: '.agents/skills/', cursor: '.agents/skills/', grok: '.grok/skills/', gemini: null, codex: null, copilot: null }
const skillsDirLine = (text) => /^- \*\*skills-dir:\*\* (.*)$/m.exec(text)?.[1]

test('red-test-TC-1: every HARNESS.md names its skills-dir, and none where the skills live outside the repo', () => {
  assert.deepEqual(TARGETS.map((t) => t.id).sort(), Object.keys(SKILLS_DIRS).sort())
  for (const t of TARGETS) {
    const want = SKILLS_DIRS[t.id]
    assert.equal(t.skillsDir, want, `${t.id}: skillsDir`)
    const expected = want ? `\`${want}\`, gitignored; \`skills-lock.json\` is committed.` : 'none (the skills are installed outside the repo).'
    for (const [where, text] of [['harness()', harness(t, 'x', '')], ['generated', readFileSync(join(KIT, 'harness', `${t.id}.md`), 'utf8')]]) {
      assert.equal(skillsDirLine(text), expected, `${t.id} ${where}`)
      // The ignore line is the directory itself: never its parent, and never a pattern that takes skills-lock.json with it.
      if (want) assert.doesNotMatch(text, /^- \*\*skills-dir:\*\* `(?:\.agents\/?|\.grok\/?|\*+[^`]*)`/m, `${t.id} ignores more than its skills directory`)
      else assert.doesNotMatch(skillsDirLine(text), /`/, `${t.id} renders a path for a null skillsDir`)
    }
  }
  assert.equal(skillsDirLine(readFileSync(join(ROOT, 'plugin', 'HARNESS.md'), 'utf8')), 'none (the skills are installed outside the repo).')
})

// LWY-537.1: the OpenCode slash commands. The build derives one command file per skill directory of
// plugin/skills/ that holds a SKILL.md, and writes them under .opencode/commands/leeway-sdlc/ in the kit's
// opencode wiring (design: docs/archive/lwy-537-give-opencode-a-slash-command-per-skill.md, sections 1 and 5).
// The skill list is derived here the same way the build derives it, never a constant, so a skill added,
// renamed or dropped moves the pins with it.
const SKILLS_DIR = join(ROOT, 'plugin', 'skills')
const skillDirs = () =>
  readdirSync(SKILLS_DIR)
    .filter((n) => statSync(join(SKILLS_DIR, n)).isDirectory() && existsSync(join(SKILLS_DIR, n, 'SKILL.md')))
    .sort()
// The description parse skill-descriptions.test.mjs uses: the value of the single-line frontmatter `description:`.
const descriptionAt = (path) => /^---\r?\n[\s\S]*?^description: (.*)$/m.exec(readFileSync(path, 'utf8'))?.[1]
const COMMANDS_ROOT = join(KIT, 'wiring', 'opencode', '.opencode', 'commands')
const NAMESPACE = join(COMMANDS_ROOT, 'leeway-sdlc')
const relFiles = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? relFiles(join(dir, e.name)).map((r) => `${e.name}/${r}`) : [e.name]))
    : []

test('red-test-AC-1: every skill directory with a SKILL.md gets exactly one command file, and the namespace holds nothing else', { skip: 'red-test-AC-1: the build does not write the command files yet, so the namespace holds none' }, () => {
  assert.ok(existsSync(NAMESPACE), `${NAMESPACE}: no command files are built yet`)
  // Set equality: a stray file inside the namespace — a directory without a SKILL.md, a doubled file — fails it.
  assert.deepEqual(relFiles(NAMESPACE).sort(), skillDirs().map((n) => `${n}.md`), 'one .md per skill directory that holds a SKILL.md, nothing more: no skill left out, none doubled, no stray file, no recursion below leeway-sdlc/')
  assert.deepEqual(readdirSync(COMMANDS_ROOT), ['leeway-sdlc'], 'nothing is written outside leeway-sdlc/')
})

test('red-test-TC-2: each command file carries the skill own description, character for character', { skip: 'red-test-TC-2: the command files do not exist yet, so nothing carries the skill description' }, () => {
  for (const name of skillDirs()) {
    const file = join(NAMESPACE, `${name}.md`)
    assert.ok(existsSync(file), `${file}: no command file for the ${name} skill`)
    assert.equal(descriptionAt(file), descriptionAt(join(SKILLS_DIR, name, 'SKILL.md')), `${file}: the menu description is not the skill own, verbatim`)
  }
})

test('red-test-TC-1: the opencode wiring holds a command path per skill, and nothing outside the plugin, the agents and the namespace', { skip: 'red-test-TC-1: the wiring does not hold the command paths yet' }, () => {
  const rels = relFiles(join(KIT, 'wiring', 'opencode')).sort()
  const allowed = (p) =>
    p === '.opencode/plugins/leeway-sdlc.js' ||
    /^\.opencode\/agents\/[^/]+\.md$/.test(p) ||
    /^\.opencode\/commands\/leeway-sdlc\/[^/]+\.md$/.test(p)
  assert.deepEqual(rels.filter((p) => !allowed(p)), [], 'a generated path outside the guard plugin, the agents and the leeway-sdlc namespace')
  const missing = skillDirs().filter((n) => !rels.includes(`.opencode/commands/leeway-sdlc/${n}.md`))
  assert.deepEqual(missing, [], 'the wiring does not hold a command path for every skill')
})

test('red-test-TC-3: each command file body is the design template, byte for byte', { skip: 'red-test-TC-3: the command files do not exist yet, so no body carries the template' }, () => {
  for (const name of skillDirs()) {
    const file = join(NAMESPACE, `${name}.md`)
    assert.ok(existsSync(file), `${file}: no command file for the ${name} skill`)
    const text = readFileSync(file, 'utf8')
    const end = text.indexOf('\n---\n', 4)
    assert.ok(end >= 0, `${file}: no frontmatter closing the description block`)
    assert.equal(
      text.slice(end + 5),
      `Load the \`${name}\` skill with the skill tool, and carry on as it says for the task at hand. Its argument, unchanged:\n$ARGUMENTS\n`,
      `${file}: the body is not section 1 of the design, byte for byte`,
    )
  }
})

test('red-test-TC-4: the five other generated rows are byte for byte what they were, with or without the skills argument', { skip: 'red-test-TC-4: the build change is not in yet; this guard pins the bytes the change must not alter' }, () => {
  // The real agents, parsed as build-targets.mjs parses them: the committed wiring files are built from them.
  const agents = readdirSync(join(ROOT, 'plugin', 'agents'))
    .filter((n) => n.endsWith('.md'))
    .sort()
    .map((n) => {
      const text = readFileSync(join(ROOT, 'plugin', 'agents', n), 'utf8').replace(/\r\n/g, '\n')
      const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text)
      assert.ok(m, `${n}: no frontmatter`)
      const front = Object.fromEntries(
        m[1].split('\n').map((l) => {
          const i = l.indexOf(':')
          return [l.slice(0, i).trim(), l.slice(i + 1).trim()]
        }),
      )
      const tools = (front.tools ?? '').split(',').map((t) => t.trim())
      return { name: front.name, description: front.description, readOnly: !tools.includes('Edit') && !tools.includes('Write'), body: m[2] }
    })
  const stubSkills = [{ name: 'run', description: 'Run a Leeway ref through the implement-review loop.' }]
  const version = JSON.parse(readFileSync(join(ROOT, 'plugin', '.claude-plugin', 'plugin.json'), 'utf8')).version
  // The preview notice every non-OpenCode harness carries, byte for byte as build-targets.mjs writes it.
  const notice =
    '> **Tested with Claude Code only.** Support for other agents is built in but has not been verified yet. ' +
    'Verified support will come later. If you run into an issue, let us know: https://github.com/leeway-run/leeway-sdlc/issues'
  for (const t of TARGETS.filter((t) => t.id !== 'opencode')) {
    assert.equal(
      harness(t, version, notice, stubSkills),
      readFileSync(join(KIT, 'harness', `${t.id}.md`), 'utf8'),
      `${t.id}: the generated harness is not the bytes it was before the skills argument`,
    )
    const wired = t.wiring(agents, stubSkills)
    assert.deepEqual(Object.keys(wired).sort(), Object.keys(t.wiring(agents)).sort(), `${t.id}: the wiring keys changed with the skills argument`)
    for (const [path, content] of Object.entries(wired)) {
      assert.equal(content, readFileSync(join(KIT, 'wiring', t.id, path), 'utf8'), `${t.id} ${path}: the generated wiring is not the bytes it was before the skills argument`)
    }
  }
})

// The generator check on a command file, the way it does for every generated file (TC-6): a hand edit fails
// --check and is named, and the restored file checks clean again.
test('red-test-TC-6: build-targets --check fails on a hand edit of a generated command file, and names it', { skip: 'red-test-TC-6: the build does not write the command files yet, so there is none to hand edit' }, () => {
  const copy = mkdtempSync(join(tmpdir(), 'leeway-handedit-cmd-'))
  try {
    for (const d of ['scripts', 'plugin', 'targets', 'agent-setup']) cpSync(join(ROOT, d), join(copy, d), { recursive: true })
    const script = join(copy, 'scripts', 'build-targets.mjs')
    const run = (...a) => spawnSync(process.execPath, [script, ...a], { cwd: copy, encoding: 'utf8' })
    assert.equal(run().status, 0, 'the copy builds')
    const file = join(copy, 'targets', 'agents', 'skills', 'sdlc-install', 'kit', 'wiring', 'opencode', '.opencode', 'commands', 'leeway-sdlc', 'run.md')
    assert.ok(existsSync(file), 'the build does not write the command files, so there is no command file to hand edit')
    const original = readFileSync(file, 'utf8')
    writeFileSync(file, original + '\nhand edit\n')
    const r = run('--check')
    assert.equal(r.status, 1)
    assert.match(r.stderr, /commands\/leeway-sdlc\/run\.md/)
    writeFileSync(file, original)
    assert.equal(run('--check').status, 0, 'restored: a fresh build checks clean')
  } finally {
    rmSync(copy, { recursive: true, force: true })
  }
})
