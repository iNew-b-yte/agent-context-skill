# agent-context-skill

`agent-context-skill` is a Claude skill that anyone can install. It gives Claude a
bird's-eye view of a codebase. Currently it contains one tool, **project-graph**: a
multi-language source-analysis script that writes graph JSON of a project's
structure, imports and symbol relationships. The skill runs project-graph only when
the user asks for it.

## Install

Node.js 18 or newer is required.

```bash
# npm
npm install -g agent-context-skill

# pip: a launcher that runs the same-version npm package (Node.js 18+ must be on PATH)
pip install agent-context-skill

# or run without installing
npx agent-context-skill map --structure ./my-project
```

The package must be published before these commands work from the npm and PyPI
registries. From this checkout, run `npm install` and use
`node bin/agent-context-skill.js` in place of `agent-context-skill`.

## project-graph: `agent-context-skill map`

Analysis reads the target project without building it, running its scripts,
installing its dependencies, or modifying its files.

```bash
# Folder and file hierarchy
agent-context-skill map --structure ./my-project

# Standalone file/module imports
agent-context-skill map --imports ./my-project

# Standalone symbols and their source references
agent-context-skill map --symbols ./my-project

# Combined graph
agent-context-skill map --structure --imports --symbols ./my-project

# Save the graph JSON to a file
agent-context-skill map --structure --imports --symbols ./my-project > graph.json
```

The graph JSON is always written to stdout. The path defaults to the current
directory. Quote paths containing spaces. Use `--help` for options and `--version`
for the installed version.

### Commands and options

The exact `--help` output:

```text
$ agent-context-skill --help
agent-context-skill <command> [options]

Commands:
  map    Graph JSON of a project's structure, imports and symbol relationships (project-graph)

Options:
  --help, -h       Show this help
  --version, -v    Show package version

Run "agent-context-skill <command> --help" for the options of a command.
```

```text
$ agent-context-skill map --help
project-graph — optional source analysis

  agent-context-skill map --structure [path]                Folder/file hierarchy
  agent-context-skill map --imports [path]                  File/module imports
  agent-context-skill map --symbols [path]                  Declarations and symbol references
  agent-context-skill map --structure --imports --symbols [path]

Options can be combined; path defaults to the current directory.
  --json           No effect; graph JSON is always written to stdout
  --help, -h       Show this help
  --version, -v    Show package version

Analysis reads source without building or executing the project.
Dependency directories and configured build output are excluded; hidden paths and
symbolic-link targets are included with cycle detection.
```

Errors, such as an unknown option, a missing path or no command, are printed to
stderr as `agent-context-skill: <message>`, and the exit code is 1.

### Graph JSON

The output is one JSON object (graph schema version 1):
`{ schemaVersion, project, modes, nodes, edges, diagnostics, stats, coverage, engines }`.

- `nodes` have stable path-based IDs, kind
  (folder/file/module/class/function/method/struct/interface/trait/enum/type), name,
  path, parent and optional language, source location, or unresolved status.
- `edges` have stable IDs, from, to, kind (contains/imports/references), status
  (resolved/possible/unresolved), and optional source location, specifier, evidence
  and engine. `contains` edges have no status, and an `imports` or `references` edge
  without a status is counted as resolved in `coverage`. Imports never imply symbol
  usage.
- `coverage` records file counts by language, relationship outcome counts
  (resolved/possible/unresolved/skipped) and active semantic engines.
- `diagnostics` entries are `{ code, path, message }`, some with `line`. Ambiguous, dynamic and
  unsupported resolution is reported rather than represented as a verified
  connection.
- Installed third-party dependencies are omitted from nodes and edges.

### Language and exclusion coverage

Folder/file discovery is language-independent. Source analysis supports
JavaScript/Node (including CommonJS), TypeScript/TSX, Python, Java, Go, and Rust.
Declarations include classes, functions, methods, interfaces, structs, traits,
enums, types, and Rust modules where applicable. An import relationship does not
imply that an imported symbol is used.

| Language | Import/config resolution | Symbol binding engine and verified cases |
| --- | --- | --- |
| JavaScript / TypeScript / TSX | Relative modules, CommonJS, `baseUrl`, `paths`, local workspace packages and supported package entries | Bundled TypeScript checker; constructor, instance, static and inherited calls, aliases, interfaces, unions, and explicit Nest/Angular DI registrations |
| Python | Relative/absolute source packages and configured setuptools package roots | Bundled Pyright plus an installed Python interpreter; receiver/inherited methods and Protocol-annotated dependencies |
| Java | Declared packages/types, including types whose filename differs | Installed JDK 17+ compiler API with processing and emission disabled; constructors, receiver methods, inheritance and interfaces |
| Go | Local modules, `go.work`, and local `replace` precedence | Built-in conservative source binder; explicit concrete receivers and interface-typed dependencies. No Go installation or target build is required |
| Rust | File modules, Cargo workspaces, local path dependencies and custom library roots | Installed `rust-analyzer`; receiver/trait calls. Cargo build scripts, procedural macros, checks, sysroot discovery and target execution are disabled |

Tool requirements and how each tool is found:

| Language | Tool | Lookup |
| --- | --- | --- |
| JavaScript / TypeScript / TSX | TypeScript (bundled) | Nothing to install |
| Python | Pyright (bundled) and a Python interpreter | `PROJECT_GRAPH_PYTHON` (interpreter command or path), otherwise `python` |
| Java | JDK 17 or newer | `JDK_HOME`, `JAVA_HOME`, `PROJECT_GRAPH_JAVA` (path to the `java` executable), then `java` on `PATH`; on Windows, also Android Studio's bundled JBR |
| Go | Built-in source binder | Nothing to install |
| Rust | `rust-analyzer` | `PROJECT_GRAPH_RUST_ANALYZER` (path to the executable), then `rust-analyzer` on `PATH` |

If a tool is missing, the graph gets a `semantic-tool-unavailable` diagnostic,
`engines` marks that language `unavailable-or-failed`, and the rest of the analysis
still runs. `PROJECT_GRAPH_PYTHON_EXECUTABLE` is set internally for the bundled
Pyright process; it is not a user setting.

Installed third-party packages are never graph nodes or edges. Type/declaration
metadata may inform a project-owned relationship, while only project-owned files,
classes and interfaces appear in the graph.

Dependency conventions are centralized in `scripts/project-graph/lib/constants.js`,
including `node_modules`, virtual environments, `site-packages`, package caches and
generated binary extensions. Ambiguous names such as `build`, `out`, and `target`
remain source unless a declarative project configuration identifies them as output.
The scanner reads TypeScript, Cargo, Maven, literal Gradle, Python, and literal Vite
output settings without executing configuration code. `.project-graph.json` can
declare literal `include` and `exclude` paths for other outputs. Hidden
source/configuration directories and symbolic-link targets are included; repeated
directory targets are represented once with aliases.

### `.project-graph.json`

```json
{ "exclude": ["generated-custom"], "include": ["src/build"] }
```

- Optional. It is read in every scanned folder, as JSON or JSONC.
- `exclude`: paths that are never analyzed.
- `include`: paths kept as source even when a project configuration marks them as
  build output. It does not override dependency directories or `exclude`.
- Each entry is a literal child path relative to the folder that contains the file:
  no `*` or `?`, not the folder itself, and not outside it.
- An invalid file in the project root stops the analysis with an error. In a
  subfolder, it is reported as a `scan-read` diagnostic and that folder's contents
  are not scanned.

### Analysis limits

This is static source analysis, so it cannot prove every runtime target. Resolved
edges have a verified source declaration, possible edges preserve multiple valid
static targets, and unresolved/skipped counts remain visible. Reflection,
runtime-computed imports, monkey patching, native/plugin loading, generated source
that is absent during scanning, and dispatch decided only at runtime can remain
unresolved. Rust macro expansion is intentionally disabled. Syntax errors and read
failures are reported. There is no fixed source or configuration file-size cutoff.

Resolution supports relative imports, TypeScript `baseUrl`/`paths` and relative
configuration inheritance, local package entries/exports, Python package roots,
Java package imports, scanned Go modules and file-based Rust modules. Conditional
exports use the supported types/import/require/default entries. Package-based
TypeScript configuration inheritance is not loaded from excluded dependencies.
Executable configuration is not run; output paths and aliases that exist only as
runtime configuration cannot be discovered automatically. Unknown language files
remain visible in the structure and are counted as unsupported for relationship
analysis. External dependencies are omitted from the graph and counted as skipped;
unresolved local imports and ambiguous symbols are explicitly reported.

The implementation boundaries and graph contract are documented in
[ARCHITECTURE.md](scripts/project-graph/ARCHITECTURE.md).
