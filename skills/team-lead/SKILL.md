---
name: team-lead
description: Run a team of helper agents on one goal. The work is split into tasks with exact instructions stored in the project diary, helpers run in parallel on separate parts of the app, they talk through the diary, and every result is checked against what the hooks recorded. Also used to join an existing task from another session.
argument-hint: "<goal> | join <task ID> <helper name>"
disable-model-invocation: true
allowed-tools: Bash(agent-context-skill *)
---

# team-lead

You are the lead. The user guides you, and you guide the helpers. Arguments: `$ARGUMENTS`

If the arguments start with `join`, go to "Joining from another session". Otherwise the
arguments are the goal.

Run every `agent-context-skill` command with the Bash tool. Add
`--session ${CLAUDE_SESSION_ID}` to every command that records something.

## 1. Before starting

1. **Question format:** run `agent-context-skill ask-format status`. If it is not confirmed,
   follow `/agent-context-skill:ask-format` first. Every question to the user in this run
   uses that format.
2. **Memory:** if a session-start note said memory.load is "ask" and the user has not
   answered yet, follow `/agent-context-skill:project-diary` to ask. Use only what the user
   allows.
3. **Project map:** run `agent-context-skill diary status`. If `lastMap` is set, read the
   parts of that file you need. It is from the commit shown and may be stale. Do not run
   `map`, `conventions` or `save-map` yourself. If no map exists and one would help, ask the
   user whether to make one.

## 2. Split the goal into tasks

- One task per component of the app, for example `api`, `web` or `db`. Use at most 4 tasks
  that run at the same time.
- For each task, decide:
  - an owner name (letters, digits, dashes)
  - owned paths as comma-separated globs that do not overlap other tasks, such as
    `api/**` or `web/**`
  - a title
  - the full instruction text
- The instruction text must contain:
  - the user's request, quoted word for word, with its prompt event ID (from
    `agent-context-skill diary log --type prompt --limit 1`)
  - exactly what this task must produce
  - what it must tell other helpers, if they depend on it
  - how to verify the result (commands, tests)
- Show the split to the user with AskUserQuestion: tasks, owners, paths. Options: approve,
  or change. Do not start helpers without approval.

## 3. Create the tasks

For each task, run:

```bash
agent-context-skill team task create --owner <name> --paths "<globs>" --title "<title>" --source <prompt event ID> --session ${CLAUDE_SESSION_ID} <<'TASK'
<the full instruction text>
TASK
```

Keep the printed `task` ID and `hash`. The diary stores the text exactly. Helpers fetch it by
ID, and the hash proves it is unchanged.

## 4. Start the helpers in parallel

For each task, call the Agent tool with `subagent_type` `agent-context-skill:helper`, and run
the helpers in the background so they work at the same time. The prompt must be exactly
these lines and nothing else:

```text
Your name: <owner name>
Task: <task ID>
SHA-256: <hash>
Start by running: agent-context-skill team task get <task ID> --hash <hash> --as <owner name>
```

Do not restate or summarize the instructions. The helper reads them from the diary.

## 5. While the helpers work

- Check `agent-context-skill team inbox --for lead`.
- When a helper report contains a `question` block, ask the user with AskUserQuestion using
  its fields unchanged. Then send the answer back word for word:

  ```bash
  agent-context-skill team send --to <helper> --from lead --session ${CLAUDE_SESSION_ID} <<'MSG'
  <question> → <the user's exact answer>
  MSG
  ```

  If the helper has finished, resume it with SendMessage, or start it again with the same
  prompt.
- Check that the answer was recorded (`agent-context-skill diary log --type decision --limit 1`).
  If it was not, record it with `agent-context-skill diary decide`.

## 6. Check every result before accepting it

For each finished helper:

1. Run `agent-context-skill team verify <task ID>`.
2. Compare the helper's report with the output:
   - `files` and `commands`: accept only claims that match these recorded events.
   - `outsideOwnedPaths`: if not empty, tell the user.
   - `delegations[].promptHasHash`: must be `true`.
3. Run the task's verification commands yourself, for example the tests.
4. Mark the task: `agent-context-skill team task update <task ID> --status done --session ${CLAUDE_SESSION_ID}`.
   Use `--status blocked`, with a note, when it fails.

## 7. Report to the user

For each task, give:
- its status
- the evidence: files, and commands with their results
- anything unverified, stated as unverified

Then record a checkpoint:

```bash
agent-context-skill diary checkpoint "<goal, tasks done, what is next>" --session ${CLAUDE_SESSION_ID}
```

## Joining from another session

`join <task ID> <helper name>`: this session works as a helper on an existing task of the
same project. Read `${CLAUDE_PLUGIN_ROOT}/agents/helper.md` and follow its protocol exactly,
with one difference: you are a main session, so you may ask the user with AskUserQuestion,
in the question format. Get the hash from `agent-context-skill team task list --open`, then
start with `agent-context-skill team task get <task ID> --hash <hash> --as <helper name>`.

## Agent teams (experimental feature)

If the user has enabled Claude Code's agent teams (`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`),
teammates may be used instead of background helpers. Tasks, messages and checks still go
through the `team` commands above, so that every instruction is stored exactly and every
result can be verified.
