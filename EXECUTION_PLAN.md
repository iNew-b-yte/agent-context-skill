# EXECUTION PLAN: internal `code-map` script for `agent-context-skill`

This file is a complete, self-contained prompt. A new session needs nothing else: no earlier chat, no memory.
Read the whole file before doing anything. Then start at the first unchecked phase.

Owner: Naveen Kumar <naveenbrothers26@gmail.com>
Repository: `D:\Naveen-Projects\Skills\agent-context-skill` (local git, branch `main`, no remote)
Plan written: 2026-11-30. All owner decisions were recorded on 2026-11-30 (section 2). Nothing is waiting on the owner.

---

## 0. Owner's standing rules (verbatim; they apply to every phase)

DO EXACTLY AS ASKED AND NOTHING ELSE. NEVER ASSUME AND ALWAYS VERIFY IN THE CODE BASE.

KEEP MARKING WHAT IS DONE IN EACH PHASE FOR TRACKING OF "WORK DONE".
EACH PHASE STARTS BY WHAT WAS DONE IN THE PREVIOUS PHASE.

YOU WILL DO ONLY WHAT IS ASKED TO DO AND NOT MODIFY ANY UNNECESSARY FILES.

YOU WILL FOLLOW DESIGN PATTERNS, SOLID PRINCIPLES, LLD TO CREATE A MANITAINABLE, SCALABLE AND EXTENSIBLE CODE. YOU WILL WRITE MODULAR CODE. NOTHING SHOULD BE HARD CODE THROUGOUT THE IMPLEMENTATION AND MUST USE A CONSTANT FILE IF REQUIRED TO MAINTAIN ALL CONSTANTS AT SINGLE PLACE FOR MAINTAINABILITY.

No INVENTED. OR FALSIFIED DATA TO MAKE YOUR ARGUMENTS SOUND REAL AND TRUE.

Additional rules for this plan:
- The source repository `D:\Naveen-Projects\Node\MindTree` is READ-ONLY. Never edit, build, install, commit, checkout or stash in it.
- Never push, never publish to npm or PyPI. Commit locally only when the owner asks.
- If this plan and the code disagree, the code wins. Record the difference under "Work done" and tell the owner before building anything that depends on it.
- A test that fails because a tool is missing on this machine (section 3) is NOT a code failure. Record it and don't "fix" it by editing code or tests.
- Never download or install language toolchains (JDK, Go, Rust, rust-analyzer) without the owner's approval.

---

## 1. Goal

Add **`code-map`** to `agent-context-skill` as an **internal, standalone script**. It is the multi-language source-analysis engine the owner wrote (MindTree commit `adc1201e`), with **all UI removed** and **no dependency on MindTree / `project-mind-graph`**.

The skill uses it to build code understanding: graph JSON with structure, imports and symbol relationships for any project. That gives an LLM a bird's-eye view of the code at the start of every new or old session.

`agent-context-skill` is a Claude skill that anyone can install. `code-map` is one of its internal tools.

"Standalone" means: files under `scripts/code-map/` import nothing outside `scripts/code-map/` except their npm dependencies. The skill calls the script; the script never imports skill-level code.

Out of scope for this plan (separate plans later; do not start them):
- other parts of the skill: multi-agent orchestration, the standard question format, event-sourced session memory
- any UI or viewer
- publishing to npm or PyPI, and pushing to any remote

Background on the whole skill: `D:\Naveen-Projects\skills_&_ideas.txt`. Read all of it, including the "ADD-ON" sections at the end. Context only; build only what this plan asks.

---

## 2. Owner decisions (final; do not re-ask)

- **D-01 Source.** Use ONLY what the owner committed into the local MindTree repository (commit `adc1201e`), minus the UI.
- **D-02 No MindTree dependency.** Do NOT depend on `project-mind-graph` or anything else from MindTree, and do NOT copy any file written by BharatAdhana.
- **D-03 Internal script.** The code is an internal standalone script of this skill, named `code-map`, at `scripts/code-map/`.
- **D-04 Users.** It works on the code of anyone who installs the skill, not only the owner's projects.
- **D-05 Distribution.** The skill is distributed on npm and pip. This plan prepares and verifies both packages; publishing is a separate owner action.
- **D-06 Names and version.**
  - npm package and PyPI package: `agent-context-skill`
  - CLI: `agent-context-skill map [--structure] [--imports] [--symbols] [path]`
  - first version `0.1.0`
- **D-07 No MindTree names.** Every MindTree name in the copied code is renamed to `code-map` names. The exact mapping is in section 4.5.
- **D-08 License: MIT.**
  - `Copyright (c) 2026 Naveen Kumar`
  - open source; commercial and non-commercial use allowed, with no commercial limitation
  - every runtime dependency must also allow commercial use (section 3)
- **D-09 pip strategy: launcher.**
  - A small Python package whose `agent-context-skill` command runs the same-version npm package of this skill.
  - Needs Node 18 or newer on PATH. This is how the `pyright` PyPI package wraps npm `pyright`.

---

## 3. Verified facts as of 2026-11-30 (re-check all of them in Phase 0)

**Source repository**
- Path: `D:\Naveen-Projects\Node\MindTree`. Remote `origin` = `https://github.com/BharatAdhana/MindTree.git`. The working tree was clean on 2026-11-30.
- The owner's only commit is `adc1201e9ce626b923c426800ec9ee2ec3d64203`:
  - message "feat: add multi-language source analysis"
  - author Naveen Kumar, 2026-10-02
  - on branch `feature/source-code-analysis`, also at `origin/feature/source-code-analysis`
  - NOT merged into `main`. All 10 other commits are by BharatAdhana.
- That commit added 37 new files under `lib/`. It also modified 5 files that already existed: `.gitignore`, `README.md`, `bin/mindtree.js`, `package.json`, `package-lock.json`.
- The 36 lib files to copy import only each other, Node built-ins and the 7 npm packages below. They import nothing written by BharatAdhana.
- Always read source content from the commit, not from the working tree: `git -C "D:\Naveen-Projects\Node\MindTree" show adc1201e:<path>`.

**Why nothing else from MindTree may be used:** MindTree's own LICENSE is "MindTree Personal and Non-Commercial License" (c) 2026 Bharat Adhana. It conflicts with D-08.

**Runtime dependencies**
- Exact versions, from `adc1201e:package.json`. Licenses as declared in each installed `package.json`:

  | Package | Version | License |
  |---|---|---|
  | fast-xml-parser | 5.11.2 | MIT |
  | jsonc-parser | 3.3.1 | MIT |
  | pyright | 1.1.414 | MIT |
  | smol-toml | 1.9.0 | BSD-3-Clause |
  | tree-sitter-wasms | 0.1.13 | Unlicense |
  | typescript | 6.0.3 | Apache-2.0 |
  | web-tree-sitter | 0.20.8 | MIT |

- Transitive runtime packages are all MIT: `@nodable/entities`, `anynum`, `fast-xml-builder`, `is-unsafe`, `path-expression-matcher`, `strnum`, `xml-naming`.

**Name availability:** `agent-context-skill` was free on both npm and PyPI. (`agent-context-kit` is taken on npm.)

**Baseline in the source repository** (`npm test`, this machine, 2026-11-30)
- 42 tests: 41 passed, 1 failed.
- The failure is `tests/semantic-java.test.js`: "Java semantic analysis needs a JDK. Set JAVA_HOME or MINDTREE_JAVA." The cause is that no JDK is installed.
- The Rust test ran there only because that repository has `node_modules\.cache\mindtree-tools\rust-analyzer\rust-analyzer.exe`. It will be SKIPPED here.

**Toolchains on this machine**
- Node v24.18.0, npm 11.16.0, Python 3.14.6.
- `javac`, `go`, `cargo` and `rust-analyzer` are not on PATH.

**Windows shell warnings**
- Copy files with Git Bash (`git show ... > file`).
- Never use PowerShell `>` / `Out-File` / `Set-Content` to write copied files. They re-encode the text or add a BOM.
- Git on this machine converts LF to CRLF on checkout. Phase 1 adds `.gitattributes` to stop that.

---

## 4. File map

Target layout (repository root):

```
SKILL.md                      skill entry (Phase 7)
README.md  LICENSE            (Phase 6)
package.json  package-lock.json  .gitignore  .gitattributes
bin/agent-context-skill.js    thin shim (Phase 3)
cli/                          skill-level command registry + its constants (Phase 3)
scripts/code-map/lib/...      the copied engine (36 files)
scripts/code-map/tests/...    the copied tests (12 files; not shipped)
scripts/code-map/ARCHITECTURE.md   (Phase 6)
python/                       pip launcher (Phase 9)
EXECUTION_PLAN.md             this file (not shipped)
```

Copy rule: `lib/<x>` → `scripts/code-map/lib/<x>` and `tests/<x>` → `scripts/code-map/tests/<x>`. Relative paths inside the engine and the tests keep working because `lib/` and `tests/` stay siblings.

### 4.1 Engine: 36 lib files (every lib file in the commit except `lib/server.js`)

```
lib/cli/options.js
lib/cli/run.js
lib/configuration-outputs.js
lib/configuration.js
lib/constants.js
lib/graph.js
lib/scanner.js
lib/service.js
lib/languages/go.js
lib/languages/index.js
lib/languages/java.js
lib/languages/javascript.js
lib/languages/python.js
lib/languages/registry.js
lib/languages/resolver.js
lib/languages/rust.js
lib/languages/symbol-rules.js
lib/languages/symbols.js
lib/languages/syntax.js
lib/languages/resolution/go-config.js
lib/languages/resolution/go.js
lib/languages/resolution/java.js
lib/languages/resolution/javascript.js
lib/languages/resolution/python.js
lib/languages/resolution/rust.js
lib/languages/semantic/go.js
lib/languages/semantic/java.js
lib/languages/semantic/java/MindTreeBindings.java
lib/languages/semantic/lsp-client.js
lib/languages/semantic/native-results.js
lib/languages/semantic/python-server.js
lib/languages/semantic/python.js
lib/languages/semantic/rust.js
lib/languages/semantic/toolchains.js
lib/languages/semantic/typescript-di.js
lib/languages/semantic/typescript.js
```

### 4.2 Tests: 12 files, 36 tests

```
tests/helpers/fixture.js
tests/cli.test.js                       (2 tests)
tests/scanner.test.js                   (4)
tests/configuration-resolution.test.js  (3)
tests/corrective.test.js                (12)
tests/coverage.test.js                  (1)
tests/imports.test.js                   (3)
tests/semantic-go.test.js               (1)
tests/semantic-java.test.js             (1)
tests/semantic-python.test.js           (2)
tests/semantic-rust.test.js             (1)
tests/symbols.test.js                   (6)
```

The source has 42 tests. 36 are kept here: the 4 baseline tests and the 2 viewer tests are dropped (section 4.3).

### 4.3 Do NOT copy

- **UI (owner's code, excluded):**
  - `lib/server.js`
  - `public/analysis.html`, `public/analysis.js`, `public/analysis.css`, `public/analysis-model.js`
  - `tests/viewer.test.js`, `tests/browser/analysis.spec.js`
  - `playwright.config.js`
  - the `@playwright/test` and `vite` devDependencies
- **Not the owner's code (BharatAdhana), never copied (D-02):**
  - `index.html`, `mindtree-state.js`, `native_scrollbars.js`
  - everything else in `public/`
  - `LICENSE`
  - `bin/mindtree.js`
  - `tests/baseline.test.js`
- **`package-lock.json`:** regenerated by `npm install` (Phase 1).

### 4.4 Text to adapt (written by the owner in `adc1201e`)

- **`docs/analysis-architecture.md`** becomes `scripts/code-map/ARCHITECTURE.md`.
  - Keep: "CLI", "Boundaries", "Graph v1", "Exclusions and safety".
  - Drop: "Baseline", the `server` and `viewer` boundary lines, "Presentation", "Versioning".
  - Remove every MindTree name.
- **README:** use only the `+` lines the owner added in `git -C <src> show adc1201e -- README.md` (section "Source analysis (1.1.0)" and its subsections). Drop:
  - "Serve on a different port without opening a browser"
  - "Exploring a graph", which describes the viewer
  - every mention of the manual editor, server, browser, `--no-open` / `--port`, MindTree or `project-mind-graph`

### 4.5 Rename map for MindTree names (D-07). Paths are relative to `scripts/code-map/`. Applied in Phase 4.

| Old | New | Found in (line numbers as of the commit) |
|---|---|---|
| `.mindtree.json` | `.code-map.json` | lib/configuration.js (8, 66); lib/configuration-outputs.js (31, message); tests/corrective.test.js (16); tests/scanner.test.js (13) |
| `MINDTREE_JAVA` | `CODE_MAP_JAVA` | lib/languages/semantic/toolchains.js (5); lib/languages/semantic/java.js (13, message) |
| `MINDTREE_GO` | `CODE_MAP_GO` | lib/languages/semantic/toolchains.js (5) |
| `MINDTREE_RUST_ANALYZER` | `CODE_MAP_RUST_ANALYZER` | lib/languages/semantic/toolchains.js (5); lib/languages/semantic/rust.js (45, message); tests/semantic-rust.test.js (10, 11) |
| `MINDTREE_PYTHON` | `CODE_MAP_PYTHON` | lib/languages/semantic/python.js (17) |
| `MINDTREE_PYTHON_EXECUTABLE` | `CODE_MAP_PYTHON_EXECUTABLE` | lib/languages/semantic/python.js (19); lib/languages/semantic/python-server.js (10) |
| `MindTreeBindings` (file name AND class name) | `CodeMapBindings` | lib/languages/semantic/java/MindTreeBindings.java (file, line 11); lib/languages/semantic/java.js (16) |
| `mindtree-test-` | `code-map-test-` | tests/helpers/fixture.js (5) |
| `mindtree-tools` | `code-map-tools` | tests/semantic-rust.test.js (7) |
| `MindTree` / `mindtree` in help text, error prefix, bin path | (handled in Phase 3) | lib/cli/run.js (4-10); tests/cli.test.js (6, 26) |

The config-file name and the env-var names go into `scripts/code-map/lib/constants.js` (owner rule: constants in one place). Use them from there, including in the messages that mention them.

### 4.6 Behavior that must not change (it comes from the copied engine; verify it is preserved)

- Never execute, build or install the analyzed project, and never write into it.
- Installed third-party packages never appear as graph nodes or edges.
- Edge status keeps resolved, possible, unresolved and skipped separate. "Possible" is never shown as proven, and "unresolved" never silently means "absent".
- Imports never imply symbol usage.
- Hidden paths and symlink targets are included, with cycle detection. Dependency directories and configured build output are excluded.
- `--structure`, `--imports` and `--symbols` stay independent, and any combination works.

---

## 5. Phases

Use the format below. Fill in "Work done" with facts: commands run, numbers seen, files touched. Change `[ ]` to `[x]` only when "Completion" is actually met.

- [ ] **Phase 0: Verify facts**
  - Previous phase: none. The repository contains only this file.
  - Re-run every check in section 3:
    - `git -C "D:\Naveen-Projects\Node\MindTree" cat-file -t adc1201e` must print `commit`. If it's missing, STOP and ask the owner. (A fallback source is branch `feature/source-code-analysis` of the origin above, cloned into a temporary folder.)
    - `git -C <src> diff --name-status adc1201e^ adc1201e` must match section 4 (37 A under `lib/`; the 5 M files).
    - `git -C <src> show adc1201e:package.json` must have the 7 versions in section 3.
    - Every MindTree name in the 36 + 12 files must match the 4.5 table. Run `git show adc1201e:<file> | grep -in mindtree` for each file.
    - Name availability: `npm view agent-context-skill`, and `https://pypi.org/pypi/agent-context-skill/json` (404 means free). If a name is taken, STOP and ask the owner.
    - `node --version` (must be 18 or newer), `npm --version`, `python --version`; check whether `javac`, `go`, `cargo` and `rust-analyzer` are present.
  - Update section 3 if anything differs.
  - Completion: section 3 confirmed or corrected.
  - Work done:

- [ ] **Phase 1: Package skeleton**
  - Previous phase: facts verified.
  - Create `.gitattributes` containing `* text=auto eol=lf`, so copied files stay byte-identical to the commit through checkouts.
  - Create `.gitignore`. List only what later phases produce: `node_modules/`, `*.tgz`, `*.log`, `.env`; Python build output and venvs for Phase 9.
  - Create `package.json`:
    - `name` `agent-context-skill`, `version` `0.1.0`, a `description`
    - `author`: Naveen Kumar
    - `license`: `MIT`
    - `bin`: `{ "agent-context-skill": "bin/agent-context-skill.js" }`
    - `files`: `bin`, `cli`, `scripts/code-map/lib`, `scripts/code-map/ARCHITECTURE.md`, `README.md`, `LICENSE`, `SKILL.md`
    - `engines`: `{ "node": ">=18" }`
    - `scripts`: `{ "test": "node --test scripts/code-map/tests/*.test.js" }`
    - `dependencies`: exactly the 7 versions read from `git -C <src> show adc1201e:package.json` (do not type them from memory). NO `project-mind-graph`.
  - Run `npm install`, then `npm ls --depth=0` (must list exactly those 7).
  - Check the license of every package in `npm ls --omit=dev --all`. Each must allow commercial use (D-08). Anything else: STOP and ask the owner.
  - Completion: clean install; dependency list and licenses verified.
  - Work done:

- [ ] **Phase 2: Copy the engine and tests verbatim**
  - Previous phase: skeleton installed.
  - In Git Bash, copy every path in 4.1 and 4.2 from the commit, byte for byte, into `scripts/code-map/`. Keep the path list in a temporary file outside the repository:
    ```bash
    SRC="/d/Naveen-Projects/Node/MindTree"; DEST="/d/Naveen-Projects/Skills/agent-context-skill/scripts/code-map"; C=adc1201e
    while read -r f; do mkdir -p "$DEST/$(dirname "$f")"; git -C "$SRC" show "$C:$f" > "$DEST/$f"; done < paths.txt
    while read -r f; do cmp -s <(git -C "$SRC" show "$C:$f") "$DEST/$f" || echo "MISMATCH $f"; done < paths.txt
    ```
  - The verify loop must print nothing (48 files identical to the commit).
  - Run every test file except `cli.test.js`, which needs the bin from Phase 3: `node --test` with the 10 files listed explicitly. 34 tests are expected:
    - Rust is skipped.
    - Java fails if there is still no JDK.
    - Any other failure means a copy problem. STOP and investigate; do not edit engine code.
  - Completion: byte-identical copies; test results match the expected results above.
  - Work done:

- [ ] **Phase 3: Remove UI coupling and add the skill CLI**
  - Previous phase: verbatim engine and tests in place.
  - `scripts/code-map/lib/constants.js`:
    - Remove `DEFAULT_PORT`, `HOST` and `GRAPH_ENDPOINT`; only the server and port options used them. Check with grep.
  - `scripts/code-map/lib/cli/options.js`:
    - Remove `--port` and `--no-open` and the `port` / `open` fields. Those flags must now fail with the existing "Unknown option" error.
    - Keep `--json` accepted (no effect).
    - Change the no-mode error so it no longer mentions the manual editor.
  - `scripts/code-map/lib/cli/run.js`:
    - Always write the graph JSON to stdout, and remove the server path.
    - Help text: no manual-editor, `--no-open` or `--port` lines, no MindTree name; usage shown as `agent-context-skill map ...`.
    - Take the version from the skill CLI (passed in) instead of a deep relative `package.json` path.
  - Skill CLI (root):
    - `cli/constants.js` holds the command name, subcommand names and error prefix (`agent-context-skill`).
    - `cli/commands.js` is a registry that maps subcommands to handlers. `map` maps to the code-map `run()`; the top-level `--help` lists the commands; `--version` prints the version. It reads the root `package.json` once and passes the version to handlers.
    - Later parts of the skill register their commands there without editing the bin.
    - `bin/agent-context-skill.js` is a thin shim (shebang `#!/usr/bin/env node`). On error it prints `agent-context-skill: <message>` to stderr and sets exit code 1.
  - Tests (adapt only these):
    - `tests/cli.test.js`: point to `../../../bin/agent-context-skill.js`, put `map` before the arguments, read the version from the root `package.json`, and expect the `agent-context-skill:` stderr prefix. Keep all 7 mode combinations.
    - `tests/scanner.test.js`: replace only the `--port oops` assertion with assertions that `--port` and `--no-open` throw /Unknown/.
  - Re-run the Phase 2 verify loop on the 43 files that must still be unchanged (all except the 3 lib and 2 test files adapted here); it must print nothing.
  - `grep -rn "server\|startServer\|public/\|--port\|no-open" scripts/code-map/lib bin cli` must find nothing. Mentions of `dist` in configuration and scanner code are build-output detection and stay.
  - `npm test` expects 36 tests: 34 pass, Rust skipped, Java failed without a JDK. Any other result: STOP.
  - Completion: no UI code paths remain; tests pass as stated.
  - Work done:

- [ ] **Phase 4: Rename MindTree names (D-07)**
  - Previous phase: UI removed; skill CLI working.
  - Apply every row of the 4.5 table, including renaming the file `MindTreeBindings.java` to `CodeMapBindings.java` together with its class name.
  - Put the config-file name and the env-var names in `scripts/code-map/lib/constants.js` and use them from there.
  - `grep -rni "mindtree\|mind-tree\|project-mind-graph" --exclude=EXECUTION_PLAN.md --exclude-dir=node_modules --exclude-dir=.git .` must find nothing.
  - Standalone check: no file under `scripts/code-map/` requires a path outside `scripts/code-map/`. Check every relative `require(` with grep and resolve it.
  - `npm test`: same expected result as Phase 3.
  - Manual checks:
    - `node bin/agent-context-skill.js map --structure --imports --symbols .` on this repository: the JSON parses, the nodes include `scripts/code-map/lib/service.js`, and `coverage` is present.
    - A fixture folder with a `.code-map.json` exclude is honoured.
    - Run it once on `D:\Naveen-Projects\Node\MindTree`, then confirm `git -C <src> status --porcelain` is still empty.
  - Completion: no MindTree names remain; the script is standalone; tests and manual checks pass as stated.
  - Work done:

- [ ] **Phase 5: Behavior check against the original**
  - Previous phase: renames done.
  - For one mixed-language fixture, compare this repository's output with the original. The original is the MindTree working tree at `adc1201e`, run read-only: `node bin/mindtree.js --structure --imports --symbols <fixture> --json`.
  - Compare `nodes`, `edges`, `coverage` and diagnostic `code`s. The only allowed differences are the renamed names in diagnostic messages (4.5).
  - Completion: no behavioral difference beyond the renames.
  - Work done:

- [ ] **Phase 6: Docs and license**
  - Previous phase: behavior verified.
  - `README.md` covers what the skill is (one paragraph: currently only `code-map`), install, `agent-context-skill map` commands and options, and the graph JSON summary.
    - Commands and options must match the `--help` output exactly; run it and compare.
    - Also include per-language support and tool requirements (with the new `CODE_MAP_*` env names), the `.code-map.json` file, and analysis limits. Source text is described in 4.4.
  - `scripts/code-map/ARCHITECTURE.md`, adapted as described in 4.4. Add the skill CLI → code-map boundary.
  - `LICENSE`: the standard MIT license text with `Copyright (c) 2026 Naveen Kumar`.
  - Completion: no doc text mentions a viewer, server, browser, port, MindTree or `project-mind-graph`; every documented command was run and works.
  - Work done:

- [ ] **Phase 7: Skill integration (`SKILL.md`)**
  - Previous phase: docs complete.
  - Before writing, check the current Claude Code skill format (`SKILL.md` and its frontmatter) in Anthropic's official Claude Code documentation. Use what the docs say, not memory.
  - Write `SKILL.md` at the repository root. It covers ONLY `code-map` for now:
    - when to use it: at the start of a session, or before working in an unfamiliar codebase, to get the bird's-eye view
    - the exact command
    - how to read the JSON: `nodes`, `edges`, `status`, `coverage`, `diagnostics`
    - "unresolved" does not mean "absent", and "possible" is not proof
    - for large projects, write the JSON to a file and read it selectively (start with `--structure`) instead of loading the whole graph into context
  - Document exactly one supported invocation. Phase 8 verifies it from an installed package.
  - Do not write the orchestration, question-format or memory parts; they belong to later plans.
  - Completion: `SKILL.md` matches the documented format; its command runs.
  - Work done:

- [ ] **Phase 8: npm package verification (do NOT publish)**
  - Previous phase: `SKILL.md` written.
  - Run `npm pack --dry-run`. The file list must have bin, cli, the 36 engine files (with `CodeMapBindings.java`), ARCHITECTURE.md, README, LICENSE and SKILL.md. It must have no tests, no UI files and no EXECUTION_PLAN.md.
  - Run `npm pack`, then install the `.tgz` into a new temporary folder outside the repository. In that folder:
    - `npx --offline --no-install agent-context-skill --version` prints `0.1.0`.
    - `... map --structure --imports --symbols <a small fixture>` produces valid JSON.
    - `npm ls --all` there shows no `project-mind-graph`.
  - Delete the temporary folder. Keep the `.tgz` for Phase 9 (it is git-ignored).
  - Completion: the installed package works offline as documented.
  - Work done:

- [ ] **Phase 9: pip launcher (prepare and verify; do NOT publish)**
  - Previous phase: npm package verified.
  - In `python/`, create `pyproject.toml` (name `agent-context-skill`, license MIT) and a small Python package with an `agent-context-skill` console script that runs the same-version npm package (D-09).
  - `package.json` is the single source of the version. Add a check that fails when the Python version differs.
  - If `node` is missing or older than 18, print a clear error and exit 1.
  - The npm package spec the launcher runs must be overridable by an environment variable (name kept in the Python package's constants). Verification uses the local `.tgz` from Phase 8, because nothing is published yet.
  - Build the sdist and wheel in a temporary venv, install them into a fresh venv, then run `agent-context-skill --version` and one `map` command through the launcher.
  - Delete the temporary venvs, the build output and the `.tgz`.
  - Completion: the wheel installs and runs as documented; versions match.
  - Work done:

- [ ] **Phase 10: Final verification and report**
  - Previous phase: pip launcher verified.
  - Run `npm test` (expected results as in Phase 3) and repeat the Phase 8 and Phase 9 checks.
  - Re-run the greps from Phases 3 and 4 and the standalone check.
  - Confirm the source repository is untouched: `git -C <src> status --porcelain` is empty and HEAD is unchanged.
  - Update section 3 with anything that changed and mark every completed phase.
  - Report to the owner: what was built, exact test numbers, what was skipped and why. Commit locally only if the owner asks; never push or publish.
  - Completion: every check observed passing (or the environment cause recorded), and the report delivered.
  - Work done:
