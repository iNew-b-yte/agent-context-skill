---
name: project-diary
description: The project's event-sourced diary, recorded automatically by agent-context-skill hooks (prompts, file changes, commands, helpers, questions and the user's decisions, checkpoints with git commits). Use it when a session-start note says the diary exists and memory.load is "ask", when the user wants earlier context, decisions or settings, at milestones to record a checkpoint, and to record a user decision that was not captured automatically.
allowed-tools: Bash(agent-context-skill diary *)
---

# project-diary

Every project (git repository) has one diary in the user's profile
(`~/.agent-context-skill`, or `AGENT_CONTEXT_SKILL_HOME`). The plugin's hooks record each
prompt, file change, command, helper agent, question and turn, with times. The entries are
facts about what happened. Do not change or "correct" them from memory, and do not add
anything you did not observe.

All commands below use the Bash tool. Add `--session ${CLAUDE_SESSION_ID}` so the entry is
filed under this session.

## When a session starts

A session-start note tells you the diary exists and what `memory.load` is set to.

- `memory.load` is `"ask"`: before any other work, even before answering the user's first
  message, ask the user whether to load the diary. The note repeats with each message until
  the answer is recorded.
  Use the question format from `/agent-context-skill:ask-format`, with these options:
  - "Load this time": load the diary now; ask again next session.
  - "Always load": load it now and in every new session.
  - "Never load": don't load it, and stop asking.
  - "Not now": don't load it this time.

  Then record the answer:
  `agent-context-skill diary memory <this-time|always|never|no> --session ${CLAUDE_SESSION_ID}`.
  If the answer loads the diary, run `agent-context-skill diary digest` and read it.
- `memory.load` is `"always"`: the digest was already added to your context; don't ask.
- `memory.load` is `"never"`: nothing was added; don't ask. The user can change this with
  `agent-context-skill diary setting set memory.load ask`.

## Reading the digest

`agent-context-skill diary digest` prints a short Markdown summary. Every entry carries its
event ID in brackets.

- **Settings** and **Decisions by the user**: follow them. Don't ask a question again when
  a decision already answers it, unless the user wants to change it.
- **Last checkpoint**: lists the files changed after the checkpoint's commit. Recheck only
  those files instead of re-reading the whole project. If the list is "unknown", say so and
  check with `git status` and `git diff`.
- **Open tasks** and **Last saved project map**: what the team leader and the project map
  left behind. The map is from the commit shown; it can be stale.
- For more than the digest shows, use:
  - `agent-context-skill diary log [--type <type>] [--since <id>] [--limit <n>]`
  - `agent-context-skill diary blob <sha256>`, for full long texts

## Checkpoints

Record a checkpoint at a milestone, such as a feature finished, tests passing, or before a
risky change, or when the user asks:

```bash
agent-context-skill diary checkpoint "<what is done and what is next, as facts>" --session ${CLAUDE_SESSION_ID}
```

The checkpoint stores the current commit, the branch, and the uncommitted files with their
content hashes. Next sessions then see exactly what changed after it.

## Decisions

The hooks record each question asked with AskUserQuestion. After the user answers, check
that the decision was recorded:

```bash
agent-context-skill diary log --type decision --limit 1
```

If the answer is missing, record it with the exact question and the label(s) the user
selected:

```bash
agent-context-skill diary decide --question "<question>" --answer "<selected label(s)>" --session ${CLAUDE_SESSION_ID}
```

## Saving a project map

Run this only when the user asks for a project map or coding conventions. It saves the result
with the current commit, so later sessions and the team leader can read it without running
the scan again:

```bash
agent-context-skill diary save-map --structure --imports --symbols --conventions "<project path>"
```

## Other commands

- `agent-context-skill diary status`: counts, settings, last checkpoint and map (JSON).
- `agent-context-skill diary setting get|set <key> [value]`: settings are `memory.load` and
  `question_format.confirmed`.

The diary stores prompts, commands, their output and file paths locally in the user's
profile, never contents of files. Loading is controlled by `memory.load`. Recording stops
only when the plugin is disabled.
