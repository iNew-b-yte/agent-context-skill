# team architecture

Tasks and messages for the team leader (`/agent-context-skill:team-lead`) and its helpers
(`agents/helper.md`). Internal script of agent-context-skill, used through
`agent-context-skill team`. Everything is stored in the project diary (project-diary), so it
works across parallel subagents, git worktrees and separate sessions of the same project.

## Boundaries

- `lib/team.js`, `Team`:
  - `createTask`: stores the instruction text as a content-addressed blob and records
    `task.created` with its SHA-256. It refuses owned paths that overlap an open task, unless
    forced.
  - `getTask`: returns the exact text. It refuses a blob that does not match the task's hash,
    or a hash other than the one the helper expects. With `--as`, it also records
    `task.claimed`.
  - `updateTask`, `listTasks`.
  - `claimants`: the agent IDs whose hook-recorded command was `team task get <id>`.
  - `send` and `inbox`: exact text, with read state.
  - `verify`: the recorded evidence for a task's claimants: files, commands, failures, files
    outside the owned paths, and whether the delegation prompt had the hash.
- `lib/glob.js`: owned-path globs (`**`, `*`, `?`; a folder owns its contents). Two sets overlap
  when an existing file (`git ls-files -co --exclude-standard`) matches both, or when one fixed
  base folder contains the other. This is conservative.
- `lib/cli/run.js`: the `team` command. Task and message text is read from stdin.

Dependency direction: team → project-diary. The CLI process cannot know which agent runs it,
so claims are linked through the hook record of the command, which carries the agent ID.
