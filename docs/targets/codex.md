# OpenAI Codex CLI — spike results

- **Version tested:** 0.174.0-alpha.17
- **Date:** 2026-12-06

## Hook payloads

The trusted CLI emitted PreToolUse events with agent_type on Bash calls from all three named child roles. The parent Bash call omitted that field. See the [surface matrix](codex-surface-matrix.md) for reproduction steps, the fixture location and the limits of the read-only reviewer observation.

## Waiting for an answer

The background waiter started, but the ephemeral command exited without delivering a completion wake. Explicit session resume recovered a synthetic marker. Keep the attended resume procedure until a live probe verifies automatic continuation.

Until automatic wake is verified, a run here stops after an escalation, and so does every other skill that raises one. In that case, a question a person asks of the agent on that escalation is handed back to them after 30 minutes.

wait: stop
