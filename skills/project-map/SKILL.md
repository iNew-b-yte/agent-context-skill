---
name: project-map
description: Gives a bird's-eye view of a codebase with two bundled tools. project-graph writes graph JSON of a project's folders and files, imports and symbol relationships; project-conventions reports its coding conventions and style (indentation, quotes, naming, tests, formatter and linter settings) with counts and examples. Run them only when the user asks, for example to map a project, show its structure, imports or symbol relationships, or describe its coding style.
---

# agent-context-skill

This skill contains two tools, project-graph (`map`) and project-conventions
(`conventions`). Run them only when the user asks for them. Do not run it on your own initiative, for example at the start of a session or as a
step of another task.

## Command

```bash
agent-context-skill map --structure --imports --symbols "<project path>"
```

- Pass only the modes you need, in any combination: `--structure` (folders and files),
  `--imports` (file/module imports), `--symbols` (declarations and symbol references).
  The path defaults to the current directory.
- The graph JSON is written to stdout. On error the command prints
  `agent-context-skill: <message>` to stderr and exits with code 1.
- It needs Node.js 18 or newer and the installed package (`npm install -g agent-context-skill`
  or `pip install agent-context-skill`). If the command is not found, tell the user; do not
  install anything without their approval.
- It reads source only. It never builds, runs or installs the project and never writes
  into it.

## Large projects

Do not load a whole graph into context. Write it to a file outside the analyzed project,
then read only what you need:

1. Start with `--structure`:
   `agent-context-skill map --structure "<project path>" > "<file outside the project>"`
2. Then run `--imports` or `--symbols` the same way, and read only the nodes and edges for
   the paths that matter.

The output is a single line of JSON. Read parts of it with a small `node -e` script
(Node.js is already required) instead of opening the whole file.

## Reading the graph

Top level: `{ schemaVersion, project, modes, nodes, edges, diagnostics, stats, coverage, engines }`.

- `nodes`: `id`, `kind`, `name`, `path`, `parent`, and optional `language`, `line`,
  `column`. IDs are `project:root`, `path:<relative path>` for folders and files, and
  `symbol:<file>:<name>:<line>:<column>` for declarations. Kinds: folder, file, module,
  class, function, method, struct, interface, trait, enum, type. A `module` node with a
  `status` stands for an import target that was not resolved.
- `edges`: `id`, `from`, `to` (node IDs), `kind`, and optional `status`, `line`, `column`,
  `specifier`, `evidence`, `engine`. Kinds:
  - `contains`: parent folder or file to child.
  - `imports`: file to file, or to an unresolved `module` node.
  - `references`: the declaration or file that uses a symbol to that symbol's declaration.
- `status` on `imports` and `references` edges:
  - `resolved`: the target declaration was verified. An edge with no `status` is counted
    as resolved in `coverage`.
  - `possible`: one of several valid static targets. It is not proof.
  - `unresolved`: the target could not be determined statically. It does not mean the
    target is absent or unused.
- An import never means that a symbol is used. Only `references` edges show usage.
- `coverage`: `files` (discovered, supported, analyzed, partial, failed, unsupported,
  byLanguage), `relationships` (resolved, possible, unresolved, skipped) and `engines`.
  Check it before treating the graph as complete: unsupported files and skipped
  relationships were not analyzed, and unresolved references are counted here and listed
  in `diagnostics` even when no edge exists.
- `diagnostics`: `{ code, path, message }`, some with `line`. For example:
  - `semantic-tool-unavailable`: a language tool is missing, so that language's semantic
    engine did not run.
  - `import-external`: the import points outside the project, such as an installed package
    or a built-in module. No node or edge is created; it is counted as skipped.
  - `import-unresolved`, `reference-unresolved`: not resolved; see `status` above.
- `engines`: `active` or `unavailable-or-failed` for each language.
- Installed third-party packages never appear as nodes or edges.

## Coding conventions

```bash
agent-context-skill conventions "<project path>"
```

JSON on stdout: `{ schemaVersion, project, declared, observed, coverage, diagnostics, limits }`.

- `declared`: settings read from configuration files (`.editorconfig`, Prettier, ESLint,
  `package.json`, `tsconfig.json`, `pyproject.toml`, `setup.cfg`, `rustfmt.toml`, Checkstyle).
  Configuration written as code, and YAML files, show `"status": "present, not read"`; they
  are never executed.
- `observed.byLanguage.<language>`: indentation (style and width), line endings, final
  newline, line length (`max`, `p95`), quotes (JS/TS/Python), semicolons and module system
  (JS/TS), declaration naming per kind, and file-name style.
- `observed.tests`: test file naming patterns and whether tests sit in a separate folder.
- Each item is `{ value, share, counts, examples }`. `value` is stated only when one choice
  reaches 80% of the counted cases; otherwise it is `"mixed"`. Quote the counts and the
  `file:line` examples when you describe a convention; do not state one that has no counts.
- Single-word names fit several styles; they appear as `lowercase`/`UPPERCASE` in `counts`
  and are left out of `share`.
- Design or architecture patterns are not detected; see `limits`.
