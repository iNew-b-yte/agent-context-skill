# ask-format architecture

The one question format (`skills/ask-format/FORMAT.md`) and the user's one-time confirmation.
Internal script of agent-context-skill, used through `agent-context-skill ask-format`.

- `lib/format.js`:
  - `currentFormat()`: the text, the version from the title "(version N)", and its SHA-256.
  - `status(project)`: compares the project's setting `question_format.confirmed`
    (`{ version, sha256 }`) with the current format. If they differ, it looks in other
    projects' compacted state for the same confirmation ("once ever").
  - `confirm(project)`: records the setting as an event by the user.
- `lib/cli/run.js`: `show`, `status`, `confirm`.

Dependency direction: ask-format → project-diary.
