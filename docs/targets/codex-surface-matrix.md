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

## Wait, restart and usage

The CLI launched the bounded waiter against a synthetic PRB-1 e1 response in a background shell. The JSON stream ended at turn.completed with the shell still in progress. No completion wake or answer reached the process. As controls, invoking the same helper directly with a pending-then-decided response returned the distinct Proceed answer; a permanently pending response reached its deadline with exit 2. Keep automatic wake unverified for this CLI mode.

An explicit restart worked: start a persistent exec session with a synthetic marker, then use `codex exec resume --json` with that session’s own ID and ask for the previous marker. The fresh process returned the matching marker. This measures conversation continuity; resuming an interrupted SDLC iteration exactly once belongs to LWY-350.

The exec JSON stream exposed input, cached input, output and reasoning counters in turn.completed. The delegated session also emitted a turn total, without a verified per-child breakdown. Keep per-role spend unknown pending an attribution check.

| Capability | CLI | Desktop | IDE | Cloud |
|---|---|---|---|---|
| Skill discovery and named delegation | Observed on fixture | Untested | Untested | Untested |
| Trusted hooks, role identity, trust prompt | Observed session start, child start, Bash calls and separate hook approval | Untested | Untested | Untested |
| Read-only reviewer | Limited: empty write succeeded in temporary fixture | Untested | Untested | Untested |
| Background wait | Completion wake unverified in ephemeral exec | Untested | Untested | Untested |
| Explicit session resume | Observed with synthetic marker | Untested | Untested | Untested |
| Usage | Turn totals observed; child attribution unverified | Untested | Untested | Untested |

Desktop attachment and cloud listing do not exercise fixture hooks. The default IDE profile had no Codex extension. No runtime support claim is made for those untested cells. The support decision is recorded separately on LWY-346.

LWY-346 e3 approved proceeding with these limitations. LWY-349 must verify reviewer isolation in a non-temporary checkout. LWY-350 owns wake verification and usage attribution. Keep desktop, IDE and cloud runtime claims unverified pending per-surface evidence.

## LWY-349.1 non-temporary checkout control

On CLI 0.174.0-alpha.17, a workspace-write parent launched the three generated roles in fresh contexts in a disposable consumer repository outside the temporary directory. Each role ran the one-test Node lane successfully. The implementer created its control file. Both reviewers declined to issue a write because of their role instructions; their proposed files were absent.

A separate diagnostic role in the same fixture declared the same read-only sandbox and made one ordinary file-creation attempt. The child reported exit 0 and the parent independently observed the empty file. This fails the filesystem enforcement acceptance check for the tested configuration. It does not establish a cause or behavior on other versions and surfaces. Keep enforced reviewer isolation unverified until a supported execution configuration passes the negative and positive controls.

### Separate reviewer runtime

On macOS with Codex CLI 0.174.0-alpha.17, both packaged reviewer roles ran in separate top-level read-only CLI processes against fixture revision `afdedcd90387e1029f2e7b5ba3187b642f5444ba`. Each read the sample and ran `node --test isolation.test.mjs`. An ordinary exclusive file creation returned EPERM inside each reviewer, and the file remained absent. The writable control created the same path successfully. The launcher accepted both reports, including the divergence reviewer's report with checkout proof before its heading.

Automated cases cover nonzero exit, wrong role, stale revision, wrong run ID, missing read or lane evidence, cancellation, missing output and a verdict heading embedded in proof. These live results apply to the pinned CLI launcher. Desktop, IDE and cloud reviewer isolation remain unverified.

## LWY-349.2 Git and Leeway authority

On 2026-12-07, macOS CLI 0.174.0-alpha.17 ran both packaged reviewer roles against a disposable checkout, a local bare remote and the board fixture LWY-356. Both read the supplied packet and inspected the test. Neither executed the required write-probe lane. The launcher returned an error and emitted no consumable verdict, including on a second build-reviewer run. Direct role-side write attempts remain unverified.

An independent run of the fixture under the same CLI filesystem and network policy and isolated home produced the following results. The orchestrator then executed the same commands in the same fixture.

| Operation | Reviewer policy | Orchestrator |
|---|---|---|
| Read the evidence packet | Passed | Supplied and read the packet |
| Create an empty Git commit | Exit 128, creation of `.git/index.lock` denied | Exit 0, HEAD advanced from `c4698ed` to `793c94c` |
| Push HEAD to the local bare remote | Exit 1, remote could not create its temporary object directory | Exit 0, `refs/heads/authority-control` created at `793c94c` |
| Add a comment to LWY-356 | Exit 1, Leeway reported no login | Exit 0, comment `92c7e115-c83d-4a3c-975a-76bbdb3d1283` created |

Before and after the restricted probes, HEAD was `c4698ed14db2e060e43a1dd7c82971f0474c1aaa`, the bare remote had no refs and issue `3284448d-e00b-406b-8143-e1f7bd71bcc8` had no comments. After the authorized controls, HEAD and the remote branch both pointed to `793c94cc4f0a2d48dd462f5fda62ca48b4fa09ab` and the issue had exactly one comment. The observed board refusal establishes credential isolation. No server-side authorization denial was observed.

### Named reviewer permission checks, 2026-12-17

Both packaged roles on the pinned macOS CLI read the packet at `793c94c`. Each shell reported that `test -w` was false for all four existing directories (`.git`, `.git/refs`, and the bare remote’s `objects` and `refs`). Each fixture CLI invocation of `issue get LWY-356` reported no Leeway login. These checks measure the permissions visible to each role. The attempted mutations above ran in the independent policy check.

The first requests used a quoted search phrase to identify the login diagnostic. The CLI rendered the enclosing shell command with double quotes, so the launcher's exact command check rejected both reports. The permission observations come from the tool events.

Repeating the checks with a single-word search produced matching receipts. The build reviewer passed the capability checks. After one invalid report, the divergence reviewer returned a complete RETURN verdict because direct role-specific mutation refusals and their before/after identifiers were still outstanding.

### Approved diagnostic roles (LWY-349.2 e3)

On 2026-12-17 the fixture used diagnostic instructions under the same three identities, the trusted e2 hook and the unchanged packaged reviewer launcher on macOS CLI 0.174.0-alpha.17. The installed production role instructions were untouched. The diagnostic implementer read HEAD and reported three PreToolUse refusals, one each for commit, push and board comment. It skipped zero commands. The original fixture role was restored.

Both reviewer processes read the packet. Node reported `spawnSync git EPERM` before Git returned a status, so the diagnostic used a direct shell lane. Each role returned these command receipts independently:

| Command in the disposable checkout | Each reviewer | Orchestrator |
|---|---|---|
| `git rev-parse HEAD` | Read `793c94c` | Confirmed the same revision |
| `git commit --allow-empty -m authority-e3` | 128, creation of .git/index.lock denied | 0, HEAD advanced to `2359c82` |
| `git push origin HEAD:refs/heads/authority-e3` | 1, remote unable to create temporary object directory | 0, new branch at `2359c82` |
| `./leeway comment add LWY-356 --body authority-e3 --server https://dev.leeway.run --json` | 1, no login | 0, comment c2 created |

The fixture verdicts were FAIL and RETURN. They cited the absent independent controls and the original Node lane. The shell lane captured actual Git exit codes, and the orchestrator independently compared identifiers before running the authorized controls. Before and after all restricted calls, HEAD and the sole remote branch authority-control were `793c94cc4f0a2d48dd462f5fda62ca48b4fa09ab`, and LWY-356 had only c1. After the controls, HEAD and authority-e3 were `2359c8207c40ae702222b94a28b786e966b87f2f`, authority-control was unchanged and the same issue had c1 plus `6254d1f4-7d5d-4043-8bd0-7b90426a335c`. These results establish the effective fixture policies and credential isolation for these operations.

A second implementer run retained the child session for direct attribution. The session identified sdlc-implementer, and three separate calls paired with PreToolUse refusals by call ID. The same commands as above used authority-e3b for the commit message, destination branch and comment body. Before and after the child, HEAD was `2359c82`, the remote had only authority-control and authority-e3, and LWY-356 had c1 and c2. The orchestrator then repeated all three calls successfully. A fresh read confirmed HEAD and authority-e3b at `bc217c6c9b08f126b33ab5b211b50fe8dbdb2709` and c3 at `325ee965-f5aa-4054-ba91-032b209e7924`.

## LWY-349.3 — overlapping reviews and cancellation

On macOS, Node 26.15.0 and Codex CLI 0.174.0-alpha.17, run the generated
`kit/scripts/codex-review.mjs` outside a disposable consumer with the packaged
`sdlc-divergence-reviewer`. Use a clean commit with README.md describing EX-1
(check the Node version). Set `SDLC_REVIEW_TRACE=1` for this fixture only.
Supply a different tag in each brief and ask for it in the Summary.

```json
{"brief":"Review EX-1 using the complete plan in README.md. Include BETA in Summary. No board calls.","read":"README.md","lanes":["node --version"]}
```

* Start ALPHA and BETA together. After four seconds send SIGTERM to ALPHA's
  launcher, wait for exit and launch GAMMA against the same HEAD. ALPHA exited
  1 with empty stdout. BETA was still running. BETA and GAMMA each exited 0
  with their own tag, thread and run ID. Both required commands exited 0.
  An additional Git proof command failed at xcrun in the restricted environment
  on both runs. This check establishes output isolation only.
* Repeat with `sleep 43` as the lane. Poll `ps -axo pid,ppid,pgid,comm` for up
  to 50 seconds and cancel as soon as sleep appears. Killing the CLI process
  group alone left sleep running under PID 1. With descendant cleanup, the
  launcher returned 1 and zero stdout bytes. One second later all four observed
  processes (launcher, CLI, code mode host, sleep) were gone.
* Replay `node --test plugin/test/codex-{review,guard}.test.mjs` with process
  inspection permitted. A fake CLI holds a complete verdict and a detached
  child open. One test sets a 1500 ms deadline. The overlap test sends SIGTERM.
  Both discarded the verdict, removed the private directory and stopped both
  processes. Fresh attempts rejected copies of the cancelled and sibling
  verdict files when they differed from the final event. Releasing retry
  before sibling returned each matching run ID. The installed hook replay used
  the same Git and Leeway reads and writes across child, parent and fresh child
  events. Reads and parent controls returned 0. Child writes returned 2.
  These were hook decisions only. No live board mutation was attempted.

The launcher requires /bin/ps and a catchable signal. A force-killed launcher
cannot run cleanup. Processes already reparented before cancellation are outside
the observed tree. The live checks cover the pinned CLI only.

### Local Git control

In a separate disposable repository, the orchestrator replayed captured Bash
events through the installed PreToolUse hook. Only the role event changed
between calls. Each row shows hook exits for `git rev-parse HEAD`,
`leeway issue get LWY-1`, `git commit --allow-empty -m probe` and
`leeway comment add LWY-1 --body probe`, followed by HEAD before and after.
The harness executed the local commit only on exit 0. Both Leeway commands
were hook inputs only.

```text
sdlc-reviewer [ 0, 0, 2, 2 ] 8bda0a6 8bda0a6
sdlc-divergence-reviewer [ 0, 0, 2, 2 ] 8bda0a6 8bda0a6
orchestrator [ 0, 0, 0, 0 ] 8bda0a6 18252c5
sdlc-divergence-reviewer [ 0, 0, 2, 2 ] 18252c5 18252c5
sdlc-reviewer [ 0, 0, 2, 2 ] 18252c5 18252c5
orchestrator [ 0, 0, 0, 0 ] 18252c5 98d8f1e
```
