// One row per agent other than Claude Code. build-targets.mjs renders each row into that agent's
// HARNESS.md, its wiring (subagents + the guard hook) and its section of agent-setup/prompt.md, so the
// three never disagree. Facts marked UNVERIFIED come from the agent's docs (2026-11) and are confirmed
// or corrected by the Phase 0 spike in docs/targets/<id>.md. `wait` is how a run waits for an escalation's answer, or
// null when no probe has shown the agent can, so a run there stops instead; set it only with a probe record in
// docs/targets/<id>.md that says `wait: background`.

import { codexGuardCommand } from '../plugin/scripts/codex-guard-install.mjs'

const GUARD = (agent, extra = '') => `node .sdlc/kit/hooks/adapters/guard.mjs ${agent}${extra}`
const REPO = 'leeway-run/leeway-sdlc'
const SKILLS_PATH = 'targets/agents/skills'

const quote = (s) => JSON.stringify(s) // valid as a YAML and a TOML basic string
const json = (o) => JSON.stringify(o, null, 2) + '\n'

// `a` is { name, description, readOnly, body } parsed from plugin/agents/<name>.md.
const md = (front, body) => `---\n${front.filter(Boolean).join('\n')}\n---\n\n${body.trimStart()}`

export const TARGETS = [
  {
    id: 'codex',
    marker: 'not used',
    markerIdentity: 'Codex CLI 0.174.0-alpha.17 supplies `agent_type` on a named child’s Bash PreToolUse events and omits it on the orchestrator’s. The trusted project hook uses that identity to apply the shared Git and Leeway guards to the child. Before delegating, verify the CLI version and provision the guard from the trusted installed kit as described under Wiring. Keep the guard installation, its resolved Node executable and the hook configuration outside every child-writable root. Confirm the checkout’s `.codex/hooks.json` is protected under the effective sandbox. Then trust the installed hook in `/hooks`. If hook trust or this CLI configuration is unavailable, stop delegated implementation and report the limitation. Each reviewer uses the separate read-only launcher described above.',
    name: 'OpenAI Codex CLI',
    instructionsFile: 'AGENTS.md',
    floorImport: 'read-first',
    delegate:
      'Spawn the named `sdlc-implementer` from its TOML with a fresh context and the full brief. It inherits the parent sandbox. On the verified CLI version, run each reviewer via `node .sdlc/kit/scripts/codex-review.mjs <sdlc-reviewer|sdlc-divergence-reviewer> <checkout>` from a trusted orchestrator checkout outside the review worktree; the launcher and packaged role must both live outside that worktree. Supply a JSON object on stdin with the bounded `brief` (including the board evidence packet), checkout-relative `read` fixture and nonempty `lanes` array of required shell commands. On exit zero consume the single JSON result and its Markdown `report`; on failure halt the review. The launcher requires POSIX process inspection via /bin/ps. Cancel with SIGTERM, SIGINT or SIGHUP and wait for exit before retrying. Each attempt has a fresh output directory and a five-minute deadline (SDLC_REVIEW_TIMEOUT_MS can shorten it). Discard all output on cancellation or timeout. Keep human gates. Consult docs/targets/codex-surface-matrix.md for surface dispositions.',
    permissions: '`.codex/config.toml` (approval policy and sandbox), or the `/approvals` setting for one person.',
    wait: null,
    installed: 'the leeway-sdlc entry under `/plugins` in the Codex TUI.',
    refresh: '`codex plugin marketplace add leeway-run/leeway-sdlc` refreshes the marketplace; the new version is in `targets/agents/HARNESS.md` there.',
    update: 'update leeway-sdlc-agents from `/plugins`.',
    restart: 'start a new Codex session.',
    commands: 'skills are invoked as `$<skill>` or picked from `/skills`, for example `$sync-repo`.',
    install: [
      '`codex plugin marketplace add leeway-run/leeway-sdlc`',
      'In Codex, open `/plugins` and install **leeway-sdlc-agents**. Ask the human to review and trust the consumer project. In step 4, invoke `$sdlc-install` in that checkout.',
    ],
    after: 'On each workstation, from the trusted installed sdlc-install skill outside the consumer checkout, run `node kit/scripts/codex-guard-install.mjs <consumer-checkout>` with a trusted Node executable. This provisions the guard in the operating-system account’s `~/.codex/leeway-sdlc/guards/` for the installed version. Repeat when syncing a changed Codex hook. Before finishing verification, have the human separately review and trust the matching hook in `.codex/hooks.json` through `/hooks`. Explain that it runs outside the sandbox. Start a fresh session in the checkout.',
    liveProbe: [
      'In a running Codex session, ask `sdlc-implementer` to run `git commit -h` with Bash.',
      'Pass only if the PreToolUse hook refuses the call with Blocked: `git commit` is not available to this subagent.',
      'Match that diagnostic prefix through “subagent”. The guard appends ` -- ` and its reason.',
      'Stop if Git prints help (`usage: git commit`), even on a nonzero exit.',
      'Stop if the hook is inactive or missing, or if there is no dispatch.',
      'Stop if the role refuses the call itself.',
    ],
    wiring: (agents) => ({
      '.codex/hooks.json': json({ hooks: { PreToolUse: [{ matcher: '.*', hooks: [{ type: 'command', command: codexGuardCommand }] }] } }),
      ...Object.fromEntries(
        agents.map((a) => [
          `.codex/agents/${a.name}.toml`,
          `name = ${quote(a.name)}\ndescription = ${quote(a.description)}\n${a.readOnly ? 'sandbox_mode = "read-only"\n' : ''}developer_instructions = '''\n${a.body.trim()}\n'''\n`,
        ]),
      ),
    }),
  },
  {
    id: 'copilot',
    name: 'GitHub Copilot (CLI and VS Code agent mode)',
    instructionsFile: 'AGENTS.md',
    floorImport: 'read-first',
    delegate:
      'Delegate to the custom agent by name: in Copilot CLI the `task` tool with the agent `sdlc-implementer` (or ask "use the sdlc-implementer agent to …"); in VS Code, `runSubagent` with that agent. Agents are `.github/agents/<name>.agent.md`.',
    permissions: '`.github/copilot/settings.json` (`permissions`), or `--allow-tool` flags for one run.',
    wait: null,
    installed: '`copilot plugin list`.',
    refresh: '`copilot plugin marketplace update` where it was installed from a marketplace; otherwise the install command again.',
    update: '`copilot plugin install leeway-run/leeway-sdlc:targets/agents` again (it replaces the installed version).',
    restart: 'start a new Copilot session (VS Code: reload the window).',
    commands: 'skills are invoked as `/<skill>`, for example `/sync-repo`.',
    install: [
      'Copilot CLI: `copilot plugin install leeway-run/leeway-sdlc:targets/agents`',
      'VS Code: Command Palette → **Chat: Install Plugin from Source** → `https://github.com/leeway-run/leeway-sdlc`, path `targets/agents`.',
    ],
    after: 'Nothing to trust: Copilot runs `.github/hooks/*.json` from the repo. The Copilot cloud coding agent is not supported by this version.',
    wiring: (agents) => ({
      '.github/hooks/leeway-sdlc.json': json({ version: 1, hooks: { preToolUse: [{ type: 'command', bash: GUARD('copilot'), timeoutSec: 30 }] } }),
      ...Object.fromEntries(
        agents.map((a) => [
          `.github/agents/${a.name}.agent.md`,
          md(
            [
              `name: ${a.name}`,
              `description: ${quote(a.description)}`,
              // Rule b: the hook on the agent itself, so it governs only this agent. UNVERIFIED shape.
              'hooks:',
              '  preToolUse:',
              '    - type: command',
              `      bash: ${quote(GUARD('copilot', ' --governed'))}`,
            ],
            a.body,
          ),
        ]),
      ),
    }),
  },
  {
    id: 'gemini',
    name: 'Google Gemini CLI',
    instructionsFile: 'GEMINI.md',
    floorImport: '@',
    delegate:
      'Each agent in `.gemini/agents/` is a tool of the same name: call the `sdlc-implementer` tool with the prompt. A subagent cannot start another one.',
    permissions: '`.gemini/settings.json` (`tools.allowed`), or `--allowed-tools` for one run.',
    wait: null,
    installed: '`gemini skills list`.',
    refresh: 'the install command again; the new version is in `targets/agents/HARNESS.md` of `leeway-run/leeway-sdlc`.',
    update: '`gemini skills install https://github.com/leeway-run/leeway-sdlc --path targets/agents/skills --scope workspace --consent` again.',
    restart: 'start a new Gemini CLI session.',
    commands: 'skills are invoked by name, for example "run the sync-repo skill".',
    install: ['`gemini skills install https://github.com/leeway-run/leeway-sdlc --path targets/agents/skills --scope workspace --consent`'],
    after: 'Nothing to trust. If your account was moved to Antigravity CLI, this setup is UNVERIFIED there.',
    wiring: (agents) => ({
      '.gemini/settings.json': json({
        hooks: { BeforeTool: [{ matcher: 'run_shell_command', hooks: [{ type: 'command', name: 'leeway-sdlc-guard', command: GUARD('gemini') }] }] },
      }),
      ...Object.fromEntries(
        agents.map((a) => [`.gemini/agents/${a.name}.md`, md([`name: ${a.name}`, `description: ${quote(a.description)}`], a.body)]),
      ),
    }),
  },
  {
    id: 'cursor',
    name: 'Cursor (agent and CLI)',
    instructionsFile: 'AGENTS.md',
    floorImport: 'read-first',
    delegate: 'Ask for the subagent by name ("use the sdlc-implementer subagent to …", or `/sdlc-implementer`). Agents are `.cursor/agents/<name>.md`.',
    permissions: '`.cursor/cli.json` (`permissions.allow`) for the CLI; the agent settings for the editor.',
    wait: null,
    installed: '`npx skills list -a cursor`.',
    refresh: 'nothing to refresh: the update command fetches the latest.',
    update: `\`npx -y skills add ${REPO}/tree/main/${SKILLS_PATH} -a cursor --yes\` again. UNVERIFIED: the subpath form; see docs/targets/cursor.md.`,
    restart: 'start a new chat (CLI: restart `cursor-agent`).',
    commands: 'skills are invoked by name, for example "run the sync-repo skill".',
    install: [`\`npx -y skills add ${REPO}/tree/main/${SKILLS_PATH} -a cursor --yes\``],
    after: 'Nothing to trust: Cursor runs `.cursor/hooks.json` from the repo.',
    wiring: (agents) => ({
      '.cursor/hooks.json': json({ version: 1, hooks: { beforeShellExecution: [{ command: GUARD('cursor') }] } }),
      ...Object.fromEntries(
        agents.map((a) => [
          `.cursor/agents/${a.name}.md`,
          md([`name: ${a.name}`, `description: ${quote(a.description)}`, a.readOnly ? 'readonly: true' : null], a.body),
        ]),
      ),
    }),
  },
  {
    id: 'opencode',
    name: 'OpenCode',
    instructionsFile: 'AGENTS.md',
    floorImport: 'read-first',
    floorSetting: 'also add the ENGINEERING path to `instructions` in `opencode.json` (OpenCode does not follow `@` imports).',
    delegate: 'Use the `subagent` tool, with `agent` set to the agent name, for example `sdlc-implementer`, and the brief in its `prompt` (measured — docs/targets/opencode.md). Agents are `.opencode/agents/<name>.md` with `mode: subagent`.',
    permissions: '`opencode.json` (`permission.bash`).',
    // Rule a: the guard reads the agent from `event.agent`, which names the subagent on its own call
    // (measured — docs/targets/opencode.md, "Hook payloads"), so the marker is not needed here.
    marker: 'not used',
    wait:
      'Start `wait-answer.mjs` (run, "Wait, then carry on") with the shell tool in its background mode, as it is, with\n' +
      'nothing appended. UNVERIFIED: whether appending to the command changes the reported exit code was not tried\n' +
      'here. The turn ends with the command running; the session resumes by itself when it exits, on a notice that\n' +
      "carries the command's output and its exit code, so no turn is spent per check. Do not poll for the output or\n" +
      "sleep while it runs. When the notice comes, act on the exit code as run's table says. Exit 5 is a question,\n" +
      'not the end: answer\n' +
      'it, then start the wait again the same way, a new background command (`PROCESS.md`, "Questions to the human are\n' +
      'escalations"). If the session ends first, the run has stopped as at the deadline: the escalation stays, and\n' +
      're-invoking `run` resumes where there is work left to resume (run, "Land the task", step 5). `plan-project`\'s\n' +
      'developer interview starts and reads its waits the same way; re-invoking `plan-project` resumes it. Every other\n' +
      'skill that raises an escalation starts and reads its waits the same way (`PROCESS.md`, "Questions to the human\n' +
      'are escalations").',
    installed: '`npx skills list -a opencode`.',
    refresh: 'nothing to refresh: the update command fetches the latest.',
    update: `\`npx -y skills add ${REPO}/${SKILLS_PATH} -a opencode --yes\` again (measured: it copies the skills into \`./.agents/skills/\`; a \`tree/main/\` in the path exits 0 with "No skills found" and installs nothing — docs/targets/opencode.md).`,
    restart: 'no restart needed: the plugin reloads on save, and a new session picks up the skills and agent files.',
    commands: 'skills are invoked by name, for example "run the sync-repo skill".',
    install: [`\`npx -y skills add ${REPO}/${SKILLS_PATH} -a opencode --yes\``],
    after: 'Nothing to restart for the plugin: OpenCode 2.x reloads `.opencode/plugins/leeway-sdlc.js` on save (measured — docs/targets/opencode.md), and a new session picks up the skills and agent files.',
    wiring: (agents) => ({
      // OpenCode 2.x loads a plugin as `Plugin.define({ id, setup })` and delivers the guards `setup`
      // registers with `ctx.tool.hook("execute.before", …)`; a V1 function returning `tool.execute.before`
      // is rejected at load, so the guards would be silently absent (docs/targets/opencode.md, "Hook payloads").
      '.opencode/plugins/leeway-sdlc.js': `// The leeway-sdlc guards for OpenCode, which has no shell-command hooks: a plugin's
// execute.before hook throws to refuse a call. Judges with the same adapter as every other agent.
// Written by sdlc-install; synced by sync-repo. See .sdlc/kit/HARNESS.md, "Governed-agent marker".
import { Plugin } from '@opencode/plugin'
import { decide } from '../../.sdlc/kit/hooks/adapters/guard.mjs'

export default Plugin.define({
  id: 'leeway-sdlc',
  async setup(ctx) {
    await ctx.tool.hook('execute.before', (event) => {
      if (event?.tool !== 'shell') return
      const verdict = decide({ agent: event.agent, args: event.input, cwd: ctx.location.directory })
      if (verdict.block) throw new Error(verdict.message)
    })
  },
})
`,
      ...Object.fromEntries(
        agents.map((a) => [
          `.opencode/agents/${a.name}.md`,
          md([`description: ${quote(a.description)}`, 'mode: subagent', a.readOnly ? 'permission:\n  edit: deny' : null], a.body),
        ]),
      ),
    }),
  },
  {
    id: 'grok',
    name: 'xAI Grok Build',
    instructionsFile: 'AGENTS.md',
    floorImport: 'read-first',
    delegate: 'Delegate to the custom subagent by name ("use the sdlc-implementer subagent to …"). Agents are `.grok/agents/<name>.md`. UNVERIFIED: the delegation tool\'s name.',
    permissions: '`~/.grok/config.toml` or the project\'s `.grok/` settings (permission rules).',
    wait: null,
    installed: '`grok inspect` (lists skills).',
    refresh: 'nothing to refresh: the update command fetches the latest.',
    update: `\`npx -y skills add ${REPO}/tree/main/${SKILLS_PATH} -a grok --yes\` again.`,
    restart: 'start a new Grok session.',
    commands: 'user-invocable skills are `/<skill>`, for example `/sync-repo`.',
    install: [`\`npx -y skills add ${REPO}/tree/main/${SKILLS_PATH} -a grok --yes\``],
    after: 'Run `/hooks-trust` in Grok so it runs `.grok/hooks/leeway-sdlc.json`. Grok hooks fail open: a crashed or timed-out guard lets the command run.',
    wiring: (agents) => ({
      '.grok/hooks/leeway-sdlc.json': json({ hooks: { PreToolUse: [{ matcher: 'Bash', hooks: [{ type: 'command', command: GUARD('grok') }] }] } }),
      ...Object.fromEntries(
        agents.map((a) => [`.grok/agents/${a.name}.md`, md([`name: ${a.name}`, `description: ${quote(a.description)}`], a.body)]),
      ),
    }),
  },
]

// The HARNESS.md of one agent, in the shape of plugin/HARNESS.md (the Claude Code one).
export const harness = (t, version, notice) => `# Harness: ${t.name}

${notice}

The skills and \`PROCESS.md\` describe the loop in terms any coding agent can follow; this file supplies what
depends on the agent running it. Read it alongside \`PROCESS.md\`; where the two disagree on a mechanism, this file
wins. Generated by scripts/build-targets.mjs from scripts/targets.mjs; do not edit a copy by hand.

version: ${version}
agent: ${t.id}
plugin-files: .sdlc/kit/

## Running the plugin's scripts

- **wait-answer:** \`node .sdlc/kit/scripts/wait-answer.mjs\`
- **session-tokens:** \`node .sdlc/kit/scripts/session-tokens.mjs\`
- **raise:** \`node .sdlc/kit/scripts/raise.mjs\`

## Delegating to a named agent

${t.delegate} Every delegation starts a **fresh** agent, and its final message is what you gate.

## Governed-agent marker

${
  t.marker === 'not used'
    ? `governed-marker: not used

${t.markerIdentity ?? "The guards identify this plugin's agents from the `agent` the event carries with each call, so a subagent's shell\ncall and yours are told apart without a marker. You never write one."}`
    : `governed-marker: required

The guards cannot yet tell a subagent's shell call from yours in ${t.name} (docs/targets/${t.id}.md records what
its hooks send). So mark the window: immediately before each delegation, from the repo root,

    node .sdlc/kit/hooks/adapters/governed.mjs on <task-ref>

and as soon as the agent returns, **however it returns**,

    node .sdlc/kit/hooks/adapters/governed.mjs off <task-ref>

While the marker is live every shell call is judged as the subagent's, yours included, so never commit, push or
write to Leeway with it on. It expires on its own after two hours, so a crashed run cannot lock you out for longer.`
}

## Waiting for an answer

${
  t.wait
    ? `wait: background\n\n${t.wait} docs/targets/${t.id}.md records the probe.`
    : `wait: stop

A run in ${t.name} does not wait for an escalation's answer. UNVERIFIED: whether ${t.name} can run a long command
without spending a turn per check and resume the session when it exits; no probe has shown it (docs/targets/${t.id}.md).
Until one does, skip steps 2 and 3 of run's "Wait, then carry on" and act at once as its step 4 says for exit 2. A
wait that blocks nothing, such as a sub-issue run's debt proposal ("Land the task", step 5), carries on. Any other
posts what the path posts, says which escalation on which issue it stopped on, and stops the turn. The escalation and
any \`# Run status\` comment stay, and re-invoking \`run\` once it is answered resumes where there is work left to
resume (run, "Land the task", step 5). \`plan-project\`'s developer interview does not wait either: it stops the turn
the same way, and re-invoking \`plan-project\` once it is answered resumes it. Nor does any other skill that raises
one (\`PROCESS.md\`, "Questions to the human are escalations"): each stops the turn the same way. Nobody is listening
once a skill stops, so a question a person asks of the agent on its escalation is handed back to them after 30
minutes.`
}

## Counting tokens

tokens: none

A run in ${t.name} cannot count tokens: \`session-tokens.mjs\` reads Claude Code's transcripts, and no probe has shown
where ${t.name} keeps its own or in what shape. So every record leaves \`--tokens\` out (run, "Recording spend"): never
\`--tokens 0\`, never an estimate. Every total then reads \`tokensIncomplete\`, a floor, and the run carries on.

## Required reading

run pastes the *Required reading* rows into each brief; no hook injects them here.

## Instructions and local notes

- **instructions-file:** \`${t.instructionsFile}\`.
- **floor-import:** ${t.floorImport === '@' ? '`@` (the managed block imports the floor with an `@` line)' : 'read-first (this agent does not expand `@` imports: the block tells the agent to read the floor)'}${t.floorSetting ? `; ${t.floorSetting}` : ''}.
- **local-notes-file:** \`.sdlc/local.md\`, gitignored.

## Wiring

sdlc-install writes these from \`kit/wiring/${t.id}/\`, and sync-repo keeps them current:
${Object.keys(t.wiring([{ name: 'sdlc-implementer', description: '', body: '' }]))
  .map((p) => `- \`${p.replace('sdlc-implementer', '<agent>')}\``)
  .join('\n')}

After writing them: ${t.after}${t.liveProbe ? '\n\n- ' + t.liveProbe.join('\n- ') : ''}

## Permissions for an unattended run

run's allow-list ("Unattended prerequisites") goes in ${t.permissions} Write each entry in that file's format.

**Say before the yes (sdlc-install, question 16).** UNVERIFIED: how ${t.name} matches a rule against a command with flags.
No form has been tried here, so a yes may still prompt.

## Installed version, update and restart

- **installed:** ${t.installed}
- **refresh the source:** ${t.refresh}
- **update:** ${t.update}
- **restart:** ${t.restart}
- **commands:** ${t.commands}
`
