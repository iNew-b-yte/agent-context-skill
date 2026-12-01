# Analysis architecture and compatibility contract

## CLI

`agent-context-skill map` takes `--structure`, `--imports`, and `--symbols` as composable boolean switches followed by one optional project path (default: working directory). `--imports` and `--symbols` can be used independently. The generated graph is always written to stdout; `--json` is accepted and has no effect. `--help` and `--version` do not scan. Invalid combinations fail with actionable errors.

## Boundaries

- skill CLI (`bin/agent-context-skill.js` and `cli/` at the repository root): owns the command name, the `map` subcommand, the error prefix and the package version. It calls `lib/cli/run.js` as `run(args, { version, command })`. project-graph never imports skill code: files under `scripts/project-graph/` import only each other, Node built-ins and their npm dependencies.
- cli/options: syntax and validation; no filesystem traversal.
- scanner: inventory, canonical paths, exclusions, symlink-cycle protection, recoverable diagnostics.
- configuration: reads declarative project files only; never executes build scripts or configuration code.
- languages: parser-backed adapters exposing imports, declarations, and reference candidates.
- resolver: maps imports to inventoried files and references to unambiguous declarations.
- graph: versioned data.
- service: orchestrates these components; imports parser dependencies only when analysis needs them.

Shared constants live in lib/constants.js, including the `.project-graph.json` file name and the `PROJECT_GRAPH_*` environment variable names. Language syntax rules remain in their owning adapters. Parser trees are disposed after each file. New adapters register through the language registry without modifying the CLI or scanner.

The language registry supplies both import extraction and import resolution. Language-specific resolvers live under `lib/languages/resolution`; the central resolver only owns the inventory lookup and dispatch. Symbol declaration grammar rules live in `symbol-rules.js`. New language symbol syntax may require extending the shared syntax-to-reference extractor as well as its declaration rules.

WASM parsers use the installed `web-tree-sitter` API (`Parser.init`, `Language.load`, parse and dispose), verified against its bundled README and the [upstream bindings documentation](https://github.com/tree-sitter/tree-sitter/blob/master/lib/binding_web/README.md). Parser/runtime versions are pinned and all seven grammars (including TSX) are exercised by fixtures.

## Graph v1

`{ schemaVersion, project, modes, nodes, edges, diagnostics, stats, coverage, engines }`.

Nodes have stable path-based IDs, kind (folder/file/module/class/function/method/struct/interface/trait/enum/type), name, path, parent and optional language, source location, or unresolved status. Edges have stable IDs, from, to, kind (contains/imports/references), status (resolved/possible/unresolved), and optional source location, specifier, evidence and engine. Imports never imply symbol usage. Installed third-party dependencies are omitted from nodes and edges. Coverage records file counts by language, relationship outcome counts and active semantic engines. Ambiguous, dynamic and unsupported resolution is reported rather than represented as a verified connection.

## Exclusions and safety

Include hidden paths and symlink targets. Exclude recognized dependency directories, configured output paths and generated binary artifacts. Ambiguous directory names remain source unless configuration identifies them as output. Resolve canonical targets before traversing symlinks; reject dependency/output targets even through aliases. Do not execute project code, install its dependencies, build the target, emit target artifacts or write into the analyzed project. Semantic tools run in no-emit modes: TypeScript compiler API, isolated Pyright, Javac with processing disabled, the built-in Go source binder, and rust-analyzer with Cargo build scripts/procedural macros/checks disabled. Configuration formats which require arbitrary execution remain unsupported.
