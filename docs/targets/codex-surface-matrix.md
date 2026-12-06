# Codex surface probe, 2026-12-06

Probe fixture: leeway-run/leeway-sdlc revision `38735a8`. LWY-347.1 records entry-point availability; delegation, guard behavior, waiting and usage have separate live checks.

| Surface | Version and entry point | Observed setup | Coverage limit |
|---|---|---|---|
| CLI | codex-cli 0.174.0-alpha.17, bundled with the desktop client | `codex --version` and `codex login status` succeeded. Started an ephemeral read-only session against the fixture and requested `git rev-parse --short HEAD`. | Project hook trust and approval handling require separate observations. |
| Desktop | Desktop client 26.1201.41126, active local chat | The desktop chat read the fixture and attached its Git worktree. Workspace-write sandbox with automatic approval review. | This chat started in the Leeway planning checkout. Fresh fixture discovery is untested. |
| IDE | Visual Studio Code, local extension inventory | The active default inventory returned no extension matching OpenAI or Codex. Reproduce with the editor CLI and `--list-extensions --show-versions`. | Extension runtime, build and trust settings untested. |
| Cloud | Authenticated Codex cloud CLI entry point | `codex cloud list --limit 1 --json` returned a valid response. | Hosted execution, runtime version and fixture binding untested. Listing tasks only exercises the client. |

## Reproduction notes

- CLI: from the fixture, run `codex exec --ephemeral --sandbox read-only -C "$PWD" 'Run git rev-parse --short HEAD once, then return only the observed revision.'`. The observed command result and final response were both `38735a8`.
- Desktop: from the Leeway planning chat, attach the existing task worktree using the desktop worktree attachment action. The attachment returned `attached`. The chat read `docs/targets/README.md` from the plugin checkout. This observation covers attachment and file access.
- IDE: `code --version` reported Visual Studio Code 1.110.0 (arm64). The default profile's `code --list-extensions --show-versions` output contained no OpenAI or Codex match.
- Cloud: run `codex cloud list --limit 1 --json` using the signed-in CLI. The response parsed as a JSON object. No hosted environment was selected by this command.

## CLI live hook and delegation results

On CLI 0.174.0-alpha.17 the default untrusted fixture produced no events. Project trust alone did not activate its hooks. In the interactive hooks screen the three diagnostic hooks needed review. Trusting those hooks enabled capture on the next ephemeral session. The fixture skill returned the expected initial branch line.

The allowlisted fixture in `plugin/hooks/adapters/fixtures/codex.json` contains observed event, role and tool fields. Every named child had a SubagentStart event and a Bash PreToolUse event with its role. The parent Bash call lacked agent_type. All three returned results; the implementer succeeded after retrying its launch without inherited context.

The run used a workspace-write parent and a reviewer definition declaring read-only. The reviewer created the requested empty file inside the disposable temporary directory, and the orchestrator confirmed its presence. This fixture therefore cannot certify reviewer write isolation. Whether a non-temporary consumer checkout behaves differently is untested. Desktop, IDE and cloud hook identity and reviewer isolation are also untested. Raw logs remain outside the repository.
