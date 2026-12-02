# project-diary architecture

Event-sourced memory of one project. Internal script of agent-context-skill, used by the
plugin's hooks (`hooks/record.js`) and by `agent-context-skill diary`.

## Boundaries

- `lib/identity.js`: diary home (`AGENT_CONTEXT_SKILL_HOME` or `~/.agent-context-skill`) and
  project identity. The git repository is found by walking up to `.git` with filesystem reads
  only. A worktree's `.git` file leads to its `commondir`, so all worktrees share one ID:
  `<slug>-<first 16 hex of SHA-256 of the common git folder>`. A folder without git uses its
  own path.
- `lib/store.js`: `ProjectStore`, one project's folder.
  - `events/<session>/<agent>.jsonl`: append-only, one line per event, written with a single
    append.
  - `blobs/<sha256>`: exact texts, written once and checked against their hash on read.
  - `maps/`: saved project maps.
  - `state/`: `state.json` and `digest.md`.
  - `project.json`: every working-tree root seen.
- `lib/compact.js`: incremental reducer. It reads only complete lines after each file's saved
  byte offset, sorts them by time and applies them to `state.json`:
  - totals, sessions (events, prompts, helper agents, memory choice)
  - settings (last write wins, by time)
  - decisions and the last checkpoint
  - artifacts (latest record per path)
  - tasks and messages, the last saved map, recent activity

  `state.json` and its offsets are replaced together, with retries for Windows rename errors.
  `--full` rebuilds from zero; the tests check that it equals the incremental result.
- `lib/digest.js`: the session-start digest. A character budget (8,000) keeps it below Claude
  Code's 10,000-character hook limit. Items that do not fit are counted with a pointer to the
  full log. Changed files are computed with git at build time (`changedSinceCheckpoint`).
- `lib/git.js`: read-only git. HEAD comes from files (fast, used by hooks); status, diff and
  rev-list run as git processes.
- `lib/service.js`: `Diary`. It covers checkpoint (commit, branch, uncommitted files and their
  hashes), decide, settings (known keys only, validated), the memory choice, digest, status,
  saved maps, log and blob. Reading never creates a diary.
- `lib/hooks.js`: one handler per hook event, built from payloads captured in a real Claude Code
  2.1.318 session (fixtures in `tests/fixtures/hooks/`). Events inside a subagent get actor
  `helper` and the subagent's `agent_id`.
- `lib/cli/run.js`: the `diary` command.

## Event (schema v1, one JSON object per line)

`{ v, id, ts, project, session_id, agent_id, agent_type, actor, type, data }`

- `id` is a UUID and `ts` is an ISO-8601 UTC time with milliseconds.
- Order is `ts`, then the append order within a file. There is no `seq` field: counting lines
  on every append is not safe with concurrent writers.
- Text longer than 2,000 characters is stored as a blob and referenced as
  `{ blob, chars, preview }`.

## Rules

- Hooks always exit 0. A recording error goes to `<home>/errors.log` and never blocks Claude.
- No content is invented. Every value comes from a hook payload, a file on disk, or git.
- The digest is built by code; no language model summarizes the diary.
