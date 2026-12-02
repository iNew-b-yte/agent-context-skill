# project-conventions architecture

Reports the coding conventions of a project as JSON. It is an internal script of
agent-context-skill, called through `agent-context-skill conventions [path]`.

## Boundaries

- `lib/cli/run.js`: option parsing and help; writes the report to stdout. It receives the
  command name and version from the skill CLI and imports nothing from it.
- `lib/service.js`: orchestration. It scans with project-graph's `scanner` (same exclusion
  rules: dependency folders, configured build output, symlink cycle protection), reads each
  supported source file once, parses it with project-graph's `languages/syntax`, and
  disposes the tree after each file.
- `lib/declared.js`: one reader per kind of configuration file, chosen by file name
  (`DECLARED_FILES` in `constants.js`). Data formats (JSON/JSONC, TOML, INI, XML) are read
  with project-graph's `readConfig` or a small INI parser. Configuration that is code, and
  YAML, is reported as `present, not read`.
- `lib/observed/text.js`: indentation, line endings, final newline, line length.
- `lib/observed/syntax.js`: quotes (JS/TS/Python), semicolons and module system (JS/TS),
  from tree-sitter nodes.
- `lib/observed/naming.js`: declaration names per kind, from project-graph's
  `languages/symbols` extraction, and file-name style.
- `lib/observed/tests.js`: test file patterns and locations.
- `lib/aggregate.js`: `Tally` (counts, up to 3 examples per value, threshold rule) and
  `LengthStats`.
- `lib/constants.js`: every threshold, pattern and file list.

Dependency direction: project-conventions → project-graph (scanner, configuration reader,
syntax parser, symbol extraction). project-graph imports nothing from project-conventions.

## Report v1

`{ schemaVersion, project, declared, observed: { byLanguage, tests }, coverage, diagnostics, limits }`.

Each observed item is `{ value, share, counts, examples }`. `share` is the top value's share of
the counted cases (values listed as ambiguous are left out). `value` is the top value when
`share >= 0.8`, otherwise `"mixed"`, and `null` when nothing was counted. Line length is
`{ max, p95, lines, examples }`.

## Safety

The target project is only read. No configuration is executed, nothing is installed or built,
and nothing is written into the project.
