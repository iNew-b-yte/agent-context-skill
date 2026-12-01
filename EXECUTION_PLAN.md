# EXECUTION PLAN: internal `project-graph` script for `agent-context-skill`

This file is a complete, self-contained prompt. A new session needs nothing else: no earlier chat, no memory.
Read the whole file before doing anything. Then start at the first unchecked phase.

Owner: Naveen Kumar <naveenbrothers26@gmail.com>
Repository: `D:\Naveen-Projects\Skills\agent-context-skill` (local git, branch `main`, no remote)
Plan written: 2026-11-30. All owner decisions were recorded on 2026-11-30 (section 2). Nothing is waiting on the owner.
Updated 2026-12-01: owner decisions D-10 to D-16 added (section 2). The script was renamed from `code-map` to `project-graph` (D-10).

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

Add **`project-graph`** to `agent-context-skill` as an **internal, standalone script**. It is the multi-language source-analysis engine the owner wrote (MindTree commit `adc1201e`), with **all UI removed** and **no dependency on MindTree / `project-mind-graph`**.

The skill uses it to build code understanding: graph JSON with structure, imports and symbol relationships for any project. That gives an LLM a bird's-eye view of the code at the start of every new or old session.

`agent-context-skill` is a Claude skill that anyone can install. `project-graph` is one of its internal tools.

"Standalone" means: files under `scripts/project-graph/` import nothing outside `scripts/project-graph/` except their npm dependencies. The skill calls the script; the script never imports skill-level code.

Out of scope for this plan (separate plans later; do not start them):
- other parts of the skill: multi-agent orchestration, the standard question format, event-sourced session memory
- any UI or viewer
- publishing to npm or PyPI, and pushing to any remote

Background on the whole skill: `D:\Naveen-Projects\skills_&_ideas.txt`. Read all of it, including the "ADD-ON" sections at the end. Context only; build only what this plan asks.

---

## 2. Owner decisions (final; do not re-ask)

- **D-01 Source.** Use ONLY what the owner committed into the local MindTree repository (commit `adc1201e`), minus the UI.
- **D-02 No MindTree dependency.** Do NOT depend on `project-mind-graph` or anything else from MindTree, and do NOT copy any file written by BharatAdhana.
- **D-03 Internal script.** The code is an internal standalone script of this skill, named `project-graph`, at `scripts/project-graph/`.
- **D-04 Users.** It works on the code of anyone who installs the skill, not only the owner's projects.
- **D-05 Distribution.** The skill is distributed on npm and pip. This plan prepares and verifies both packages; publishing is a separate owner action.
- **D-06 Names and version.**
  - npm package and PyPI package: `agent-context-skill`
  - CLI: `agent-context-skill map [--structure] [--imports] [--symbols] [path]`
  - first version `0.1.0`
- **D-07 No MindTree names.** Every MindTree name in the copied code is renamed to `project-graph` names. The exact mapping is in section 4.5.
- **D-08 License: MIT.**
  - `Copyright (c) 2026 Naveen Kumar`
  - open source; commercial and non-commercial use allowed, with no commercial limitation
  - every runtime dependency must also allow commercial use (section 3)
- **D-09 pip strategy: launcher.**
  - A small Python package whose `agent-context-skill` command runs the same-version npm package of this skill.
  - Needs Node 18 or newer on PATH. This is how the `pyright` PyPI package wraps npm `pyright`.

Added 2026-12-01 (during Phase 3):
- **D-10 Script name `project-graph`.** The internal script is named `project-graph`, not `code-map`, at `scripts/project-graph/`. Every name derived from it follows: config file `.project-graph.json`, env vars `PROJECT_GRAPH_*`, Java file and class `ProjectGraphBindings`, test prefixes `project-graph-test-` and `project-graph-tools`, docs and this plan. The CLI subcommand stays `map` (D-06). Work-done entries written before this decision say `code-map`, which was the name at that time.
- **D-11 On demand only.** `SKILL.md` (the written skill text) is the core of the skill. The `project-graph` script runs only when the user asks for it; otherwise it sits with the skill. This replaces "at the start of every new or old session" in section 1 and the original Phase 7 "when to use it" line. For this reason the `map --help` heading keeps the word "optional".
- **D-12 No arguments.** `agent-context-skill` with no arguments prints `agent-context-skill: Choose a command. Use --help.` to stderr and exits 1.
- **D-13 LSP grep matches.** The Phase 3 / Phase 10 grep for `server` also matches 6 language-server (LSP) lines in files that must stay identical (`lsp-client.js`, `python-server.js`, `python.js`, `rust.js`). These are accepted; they are not UI.
- **D-14 `cli.test.js` exception.** `scripts/project-graph/tests/cli.test.js` requires the root `package.json` and spawns the root bin, as Phase 3 directs. It is the one accepted exception to the standalone check (tests are not shipped).
- **D-15 SKILL.md invocation.** The one invocation documented in `SKILL.md` is `agent-context-skill map …` on PATH (after `npm install -g` or `pip install`).
- **D-16 On demand by instruction.** `SKILL.md` has no `disable-model-invocation`; its text tells Claude to run project-graph only when the user asks.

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

**Re-checked 2026-12-01 (Phases 0–10).** Everything above still holds. Facts added since:
- `tests/baseline.test.js` was added by the owner's commit `adc1201e`, not by BharatAdhana (4.3 labels it otherwise). It is still not copied: it needs BharatAdhana's `mindtree-state.js`, `public/` and `bin/mindtree.js`.
- The regenerated `package-lock.json` resolves 4 transitive packages to newer versions than the source repo has installed: `fast-xml-builder` 1.3.2, `is-unsafe` 2.0.3, `strnum` 2.5.1, `xml-naming` 0.3.1. All MIT.
- `npm audit`: 1 low-severity advisory, `fast-xml-parser <=5.11.2` (GHSA-474x-hrwr-fgx4). The fix (5.12.1) is outside the pinned version, so it is left unchanged.
- `PROJECT_GRAPH_GO` (formerly `MINDTREE_GO`) is defined in `toolchains.js`, but nothing calls `findTool('go')`, so no code reads it.
- The working copy of `EXECUTION_PLAN.md` is CRLF (checked out before `.gitattributes` existed); the committed blob is LF.

---

## 4. File map

Target layout (repository root):

```
SKILL.md                      skill entry (Phase 7)
README.md  LICENSE            (Phase 6)
package.json  package-lock.json  .gitignore  .gitattributes
bin/agent-context-skill.js    thin shim (Phase 3)
cli/                          skill-level command registry + its constants (Phase 3)
scripts/project-graph/lib/...      the copied engine (36 files)
scripts/project-graph/tests/...    the copied tests (12 files; not shipped)
scripts/project-graph/ARCHITECTURE.md   (Phase 6)
python/                       pip launcher (Phase 9)
EXECUTION_PLAN.md             this file (not shipped)
```

Copy rule: `lib/<x>` → `scripts/project-graph/lib/<x>` and `tests/<x>` → `scripts/project-graph/tests/<x>`. Relative paths inside the engine and the tests keep working because `lib/` and `tests/` stay siblings.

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

- **`docs/analysis-architecture.md`** becomes `scripts/project-graph/ARCHITECTURE.md`.
  - Keep: "CLI", "Boundaries", "Graph v1", "Exclusions and safety".
  - Drop: "Baseline", the `server` and `viewer` boundary lines, "Presentation", "Versioning".
  - Remove every MindTree name.
- **README:** use only the `+` lines the owner added in `git -C <src> show adc1201e -- README.md` (section "Source analysis (1.1.0)" and its subsections). Drop:
  - "Serve on a different port without opening a browser"
  - "Exploring a graph", which describes the viewer
  - every mention of the manual editor, server, browser, `--no-open` / `--port`, MindTree or `project-mind-graph`

### 4.5 Rename map for MindTree names (D-07). Paths are relative to `scripts/project-graph/`. Applied in Phase 4.

| Old | New | Found in (line numbers as of the commit) |
|---|---|---|
| `.mindtree.json` | `.project-graph.json` | lib/configuration.js (8, 66); lib/configuration-outputs.js (31, message); tests/corrective.test.js (16); tests/scanner.test.js (13) |
| `MINDTREE_JAVA` | `PROJECT_GRAPH_JAVA` | lib/languages/semantic/toolchains.js (5); lib/languages/semantic/java.js (13, message) |
| `MINDTREE_GO` | `PROJECT_GRAPH_GO` | lib/languages/semantic/toolchains.js (5) |
| `MINDTREE_RUST_ANALYZER` | `PROJECT_GRAPH_RUST_ANALYZER` | lib/languages/semantic/toolchains.js (5); lib/languages/semantic/rust.js (45, message); tests/semantic-rust.test.js (10, 11) |
| `MINDTREE_PYTHON` | `PROJECT_GRAPH_PYTHON` | lib/languages/semantic/python.js (17) |
| `MINDTREE_PYTHON_EXECUTABLE` | `PROJECT_GRAPH_PYTHON_EXECUTABLE` | lib/languages/semantic/python.js (19); lib/languages/semantic/python-server.js (10) |
| `MindTreeBindings` (file name AND class name) | `ProjectGraphBindings` | lib/languages/semantic/java/MindTreeBindings.java (file, line 11); lib/languages/semantic/java.js (16) |
| `mindtree-test-` | `project-graph-test-` | tests/helpers/fixture.js (5) |
| `mindtree-tools` | `project-graph-tools` | tests/semantic-rust.test.js (7) |
| `MindTree` / `mindtree` in help text, error prefix, bin path | (handled in Phase 3) | lib/cli/run.js (4-10); tests/cli.test.js (6, 26) |

The config-file name and the env-var names go into `scripts/project-graph/lib/constants.js` (owner rule: constants in one place). Use them from there, including in the messages that mention them.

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

- [x] **Phase 0: Verify facts**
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
  - Work done (2026-12-01):
    - Skill repo at start: `main`, clean, 3 commits (`5181848` HEAD), only `EXECUTION_PLAN.md`.
    - `git cat-file -t adc1201e` → `commit`. Full hash `adc1201e9ce626b923c426800ec9ee2ec3d64203`, author Naveen Kumar, 2026-10-02, "feat: add multi-language source analysis". Contained only in `feature/source-code-analysis` and `origin/feature/source-code-analysis`; not an ancestor of `main`. `git log --all`: 11 commits, the other 10 by BharatAdhana. Remote `origin` = `https://github.com/BharatAdhana/MindTree.git`. Source HEAD = `adc1201e` on `feature/source-code-analysis`; `status --porcelain` empty.
    - `diff --name-status adc1201e^ adc1201e`: 58 A, 5 M. 37 A under `lib/` (the 36 in 4.1 + `lib/server.js`). M = `.gitignore`, `README.md`, `bin/mindtree.js`, `package-lock.json`, `package.json`. The other A: `docs/analysis-architecture.md`, `playwright.config.js`, 4 `public/analysis*` files, 13 `tests/*.test.js`, `tests/helpers/fixture.js`, `tests/browser/analysis.spec.js`.
    - `adc1201e:package.json` dependencies = exactly the 7 versions in section 3.
    - `grep -in mindtree` over the 48 files (36 lib + 12 tests) matched every row and line of table 4.5 and nothing else. An extra grep for `mind-tree|project-mind-graph|mind tree|mind_tree|mind-graph` found nothing.
    - Imports of the 36 lib files: relative paths inside `lib/`, `node:` built-ins, and the 7 packages (`tree-sitter-wasms` via `require.resolve` in `lib/languages/syntax.js:9`; `pyright/langserver.index.js` in `python-server.js`). Two exceptions, both in `lib/cli/run.js` and both handled by Phase 3: `require('../../package.json')` and `require('../server')`. The dynamic `require(adapter)` in `lib/languages/index.js:58` only takes `./semantic/{python,java,go,rust}`.
    - Test counts at the commit: 42 total (baseline 4, viewer 2, and the 12 files in 4.2 with the counts stated there = 36).
    - Name availability: `npm view agent-context-skill` → E404; `https://pypi.org/pypi/agent-context-skill/json` → 404. Both free.
    - Toolchains: Node v24.18.0, npm 11.16.0, Python 3.14.6. `javac`, `java`, `go`, `cargo`, `rust-analyzer` not on PATH. `JAVA_HOME` unset. No `MINDTREE_*`/`CODE_MAP_*` env vars set.
    - Licenses read from the source repo's installed `node_modules/*/package.json`: same as section 3, including the 7 transitive packages (all MIT). Transitive versions: `@nodable/entities` 3.1.0, `anynum` 1.0.1, `fast-xml-builder` 1.3.1, `is-unsafe` 2.0.2, `path-expression-matcher` 1.6.2, `strnum` 2.4.2, `xml-naming` 0.3.0.
    - Baseline `npm test` in the source repo: 42 tests, 41 pass, 1 fail (`semantic-java`: "Java semantic analysis needs a JDK. Set JAVA_HOME or MINDTREE_JAVA."). Rust ran and passed (cached `rust-analyzer.exe` present). `git status --porcelain --ignored` was identical before and after; HEAD unchanged.
    - Section 3 confirmed; nothing in it differs.
    - **Plan vs code difference (section 4.3):** `tests/baseline.test.js` is listed under "Not the owner's code (BharatAdhana)", but git shows the owner's commit `adc1201e` added it (`git log -- tests/baseline.test.js` → only `adc1201e Naveen Kumar`). The decision not to copy it still holds: it requires `../mindtree-state`, `../public/mindtree-state.js` and `../bin/mindtree.js`, which are BharatAdhana's files and are excluded by D-02. Nothing built depends on this. Reported to the owner.

- [x] **Phase 1: Package skeleton**
  - Previous phase: facts verified.
  - Create `.gitattributes` containing `* text=auto eol=lf`, so copied files stay byte-identical to the commit through checkouts.
  - Create `.gitignore`. List only what later phases produce: `node_modules/`, `*.tgz`, `*.log`, `.env`; Python build output and venvs for Phase 9.
  - Create `package.json`:
    - `name` `agent-context-skill`, `version` `0.1.0`, a `description`
    - `author`: Naveen Kumar
    - `license`: `MIT`
    - `bin`: `{ "agent-context-skill": "bin/agent-context-skill.js" }`
    - `files`: `bin`, `cli`, `scripts/project-graph/lib`, `scripts/project-graph/ARCHITECTURE.md`, `README.md`, `LICENSE`, `SKILL.md`
    - `engines`: `{ "node": ">=18" }`
    - `scripts`: `{ "test": "node --test scripts/project-graph/tests/*.test.js" }`
    - `dependencies`: exactly the 7 versions read from `git -C <src> show adc1201e:package.json` (do not type them from memory). NO `project-mind-graph`.
  - Run `npm install`, then `npm ls --depth=0` (must list exactly those 7).
  - Check the license of every package in `npm ls --omit=dev --all`. Each must allow commercial use (D-08). Anything else: STOP and ask the owner.
  - Completion: clean install; dependency list and licenses verified.
  - Work done (2026-12-01):
    - Created `.gitattributes` (`* text=auto eol=lf`).
    - Created `.gitignore`: `node_modules/`, `*.tgz`, `*.log`, `.env`, plus Phase 9 entries `python/build/`, `python/dist/`, `*.egg-info/`, `__pycache__/`, `.venv/`, `venv/`.
    - Created `package.json` with the fields listed above. A node script copied `dependencies` from `git show adc1201e:package.json`, so the 7 versions were not typed by hand. No `project-mind-graph`.
    - `npm install`: "added 14 packages, and audited 15 packages", exit 0. This created `package-lock.json`.
    - `npm ls --depth=0`: exactly the 7 packages at the commit's versions.
    - `npm ls --omit=dev --all`: the 7 direct packages plus `@nodable/entities` 3.1.0, `anynum` 1.0.1, `fast-xml-builder` 1.3.2, `is-unsafe` 2.0.3, `path-expression-matcher` 1.6.2, `strnum` 2.5.1, `xml-naming` 0.3.1. Also `tree-sitter-wasms` → `tree-sitter-wasms` (self-dependency `^0.1.11`, deduped) and `UNMET OPTIONAL DEPENDENCY fsevents@~2.3.3` (pyright's macOS-only optional dependency, not installed on Windows).
    - Licenses read from all 14 installed `package.json` files: MIT ×11, BSD-3-Clause (`smol-toml`), Unlicense (`tree-sitter-wasms`), Apache-2.0 (`typescript`). `fsevents`: `npm view "fsevents@~2.3.3"` → only 2.3.3, MIT (also `"license": "MIT"` in `package-lock.json`). All allow commercial use (D-08).
    - Observation: the regenerated lock resolves 4 transitive packages to newer patch/minor versions than the source repo has installed (`fast-xml-builder` 1.3.1→1.3.2, `is-unsafe` 2.0.2→2.0.3, `strnum` 2.4.2→2.5.1, `xml-naming` 0.3.0→0.3.1). Phase 5 will show whether this changes any output.
    - Observation, not acted on: `npm audit` reports 1 low-severity advisory: `fast-xml-parser <=5.11.2`, GHSA-474x-hrwr-fgx4 ("Quadratic CPU consumption scanning unterminated stop-node tags"). The fix is 5.12.1, outside the pinned version required by this plan. Left unchanged; reported to the owner.

- [x] **Phase 2: Copy the engine and tests verbatim**
  - Previous phase: skeleton installed.
  - In Git Bash, copy every path in 4.1 and 4.2 from the commit, byte for byte, into `scripts/project-graph/`. Keep the path list in a temporary file outside the repository:
    ```bash
    SRC="/d/Naveen-Projects/Node/MindTree"; DEST="/d/Naveen-Projects/Skills/agent-context-skill/scripts/project-graph"; C=adc1201e
    while read -r f; do mkdir -p "$DEST/$(dirname "$f")"; git -C "$SRC" show "$C:$f" > "$DEST/$f"; done < paths.txt
    while read -r f; do cmp -s <(git -C "$SRC" show "$C:$f") "$DEST/$f" || echo "MISMATCH $f"; done < paths.txt
    ```
  - The verify loop must print nothing (48 files identical to the commit).
  - Run every test file except `cli.test.js`, which needs the bin from Phase 3: `node --test` with the 10 files listed explicitly. 34 tests are expected:
    - Rust is skipped.
    - Java fails if there is still no JDK.
    - Any other failure means a copy problem. STOP and investigate; do not edit engine code.
  - Completion: byte-identical copies; test results match the expected results above.
  - Work done (2026-12-01):
    - Path list (the 36 + 12 paths from 4.1 and 4.2, 48 lines) kept in the session scratchpad outside the repository as `paths.txt`.
    - Ran the copy loop from this plan in Git Bash: 48 files under `scripts/code-map/` (`find -type f` → 48).
    - The `cmp` verify loop printed nothing. Extra check: `git hash-object` of each copy equals `git rev-parse adc1201e:<path>` for all 48. No CR bytes in any copy.
    - `node --test` on the 10 files (all except `cli.test.js`): tests 34, pass 32, fail 1, skipped 1. Failed: `semantic-java` ("Java semantic analysis needs a JDK. Set JAVA_HOME or MINDTREE_JAVA."). Skipped: `semantic-rust` (no `node_modules/.cache/mindtree-tools/rust-analyzer/rust-analyzer.exe` here). Same as expected; no copy problem. No engine code edited.

- [x] **Phase 3: Remove UI coupling and add the skill CLI**
  - Previous phase: verbatim engine and tests in place.
  - `scripts/project-graph/lib/constants.js`:
    - Remove `DEFAULT_PORT`, `HOST` and `GRAPH_ENDPOINT`; only the server and port options used them. Check with grep.
  - `scripts/project-graph/lib/cli/options.js`:
    - Remove `--port` and `--no-open` and the `port` / `open` fields. Those flags must now fail with the existing "Unknown option" error.
    - Keep `--json` accepted (no effect).
    - Change the no-mode error so it no longer mentions the manual editor.
  - `scripts/project-graph/lib/cli/run.js`:
    - Always write the graph JSON to stdout, and remove the server path.
    - Help text: no manual-editor, `--no-open` or `--port` lines, no MindTree name; usage shown as `agent-context-skill map ...`.
    - Take the version from the skill CLI (passed in) instead of a deep relative `package.json` path.
  - Skill CLI (root):
    - `cli/constants.js` holds the command name, subcommand names and error prefix (`agent-context-skill`).
    - `cli/commands.js` is a registry that maps subcommands to handlers. `map` maps to the project-graph `run()`; the top-level `--help` lists the commands; `--version` prints the version. It reads the root `package.json` once and passes the version to handlers.
    - Later parts of the skill register their commands there without editing the bin.
    - `bin/agent-context-skill.js` is a thin shim (shebang `#!/usr/bin/env node`). On error it prints `agent-context-skill: <message>` to stderr and sets exit code 1.
  - Tests (adapt only these):
    - `tests/cli.test.js`: point to `../../../bin/agent-context-skill.js`, put `map` before the arguments, read the version from the root `package.json`, and expect the `agent-context-skill:` stderr prefix. Keep all 7 mode combinations.
    - `tests/scanner.test.js`: replace only the `--port oops` assertion with assertions that `--port` and `--no-open` throw /Unknown/.
  - Re-run the Phase 2 verify loop on the 43 files that must still be unchanged (all except the 3 lib and 2 test files adapted here); it must print nothing.
  - `grep -rn "server\|startServer\|public/\|--port\|no-open" scripts/project-graph/lib bin cli` must find nothing. Mentions of `dist` in configuration and scanner code are build-output detection and stay.
  - `npm test` expects 36 tests: 34 pass, Rust skipped, Java failed without a JDK. Any other result: STOP.
  - Completion: no UI code paths remain; tests pass as stated.
  - Work done (2026-12-01):
    - `lib/constants.js`: removed `DEFAULT_PORT`, `HOST`, `GRAPH_ENDPOINT`. Before removal, grep showed `HOST`/`GRAPH_ENDPOINT` used only by `lib/server.js` (not copied) and `DEFAULT_PORT` only by `options.js`. After removal, grep for them in `scripts/code-map`, `bin`, `cli` → nothing.
    - `lib/cli/options.js`: removed `--port`, `--no-open` and the `port`/`open` fields. Both flags now hit the existing `Unknown option: <flag>. Use --help.` error. `--json` is still accepted and sets `options.json` (no effect). No-mode error is now `Choose --structure, --imports or --symbols.` The engine reads only `options.root` and `options.modes` (`lib/service.js`).
    - `lib/cli/run.js`: always writes `JSON.stringify(graph)` to stdout; server path and `require('../server')` removed; `--version` prints the version passed in, instead of `require('../../package.json')`. Signature is now `run(args, { version, command })`. `command` is the caller's invocation (`agent-context-skill map`). The help usage lines use it, so the command name lives only in `cli/constants.js` and code-map imports nothing from the skill. `HELP` string export became `help(command)`; nothing imported `HELP`. Help: removed the manual-editor, `--no-open` and `--port` lines; heading `MindTree — optional source analysis` → `code-map — optional source analysis`; the `--json` line ("Write graph JSON; do not start a server or browser") became "No effect; graph JSON is always written to stdout".
    - New `cli/constants.js`: command name, error prefix (`agent-context-skill:`), help/version flags, subcommand names and summaries, help text and messages.
    - New `cli/commands.js`: `CommandRegistry` (`register`/`get`/`list`), `map` registered to the code-map `run()` (required lazily), top-level `--help`/`-h` lists the registered commands, `--version`/`-v` prints the version. Reads `../package.json` once and passes `{ version, command }` to handlers. Not specified by the plan, chosen to match the engine's existing error style: no arguments → `Choose a command. Use --help.` (exit 1); unknown command → `Unknown command: <x>. Use --help.`; unknown leading flag → `Unknown option: <x>. Use --help.`
    - New `bin/agent-context-skill.js`: shebang shim; on error prints `agent-context-skill: <message>` to stderr and sets `process.exitCode = 1`.
    - Tests: `tests/cli.test.js` → bin `../../../bin/agent-context-skill.js`, `map` before the arguments, version from `../../../package.json`, stderr `/agent-context-skill:/`; all 7 mode combinations kept. `tests/scanner.test.js` → only the `--port oops` assertion replaced with `--port 3000` and `--no-open` throwing `/Unknown/`.
    - Phase 2 verify loop on the 43 files not adapted here → printed nothing. New/edited files: no CR, no BOM.
    - `npm test`: tests 36, pass 34, fail 1 (`semantic-java`, no JDK), skipped 1 (`semantic-rust`). As expected.
    - Manual CLI checks (exit codes observed): `--help`/`-h` 0, `--version`/`-v` → `0.1.0` 0, no args 1, `nope` 1, `--nope` 1, `map --help` 0, `map --version` → `0.1.0` 0, `map` 1 (no-mode error), `map --port 3000 --structure .` 1 (Unknown option), `map --no-open --structure .` 1 (Unknown option), `map --structure a b` 1. `map --structure cli` (no `--json`) → valid JSON on stdout.
    - **Plan vs code difference (grep check):** `grep -rn "server\|startServer\|public/\|--port\|no-open" scripts/code-map/lib bin cli` is NOT empty. It finds 6 lines, all language-server (LSP) code and none UI: `lsp-client.js:13,25` ("Language server exited/timed out"), `python-server.js:3,13` (comment; `require('pyright/langserver.index.js')`), `python.js:19` (file name `python-server.js`), `rust.js:52` (`experimental/serverStatus`). These 4 files are among the 43 that this phase requires to stay byte-identical, so the grep cannot be empty as written. No UI server, `startServer`, `public/`, `--port` or `no-open` reference remains.
    - Owner decision (2026-12-01): accept the 6 language-server (LSP) matches as outside the UI check; plan grep text unchanged. Phase 3 marked complete.
    - Owner decision (2026-12-01): `tests/cli.test.js` requiring the root `package.json` and spawning the root bin (as this phase directs) is the one accepted exception to the Phase 4 standalone check.
    - After Phase 3, applying D-10 (2026-12-01): `mv scripts/code-map scripts/project-graph` (48 files). Replaced `code-map` with `project-graph` in `package.json` (description, 2 `files` entries, `test` script), `cli/commands.js` (require path), `cli/constants.js` (`map` summary) and `lib/cli/run.js` (help heading, now `project-graph — optional source analysis`). In this plan, `code-map`/`CODE_MAP_`/`CodeMapBindings` were renamed everywhere except the 6 Work-done lines written before D-10. Afterwards: grep for `code-map` outside this plan → nothing; Phase 2 verify loop on the 43 unchanged files → nothing; `npm test` → tests 36, pass 34, fail 1 (Java, no JDK), skipped 1 (Rust).

- [x] **Phase 4: Rename MindTree names (D-07)**
  - Previous phase: UI removed; skill CLI working.
  - Apply every row of the 4.5 table, including renaming the file `MindTreeBindings.java` to `ProjectGraphBindings.java` together with its class name.
  - Put the config-file name and the env-var names in `scripts/project-graph/lib/constants.js` and use them from there.
  - `grep -rni "mindtree\|mind-tree\|project-mind-graph" --exclude=EXECUTION_PLAN.md --exclude-dir=node_modules --exclude-dir=.git .` must find nothing.
  - Standalone check: no file under `scripts/project-graph/` requires a path outside `scripts/project-graph/`. Check every relative `require(` with grep and resolve it.
  - `npm test`: same expected result as Phase 3.
  - Manual checks:
    - `node bin/agent-context-skill.js map --structure --imports --symbols .` on this repository: the JSON parses, the nodes include `scripts/project-graph/lib/service.js`, and `coverage` is present.
    - A fixture folder with a `.project-graph.json` exclude is honoured.
    - Run it once on `D:\Naveen-Projects\Node\MindTree`, then confirm `git -C <src> status --porcelain` is still empty.
  - Completion: no MindTree names remain; the script is standalone; tests and manual checks pass as stated.
  - Work done (2026-12-01; new names per D-10):
    - `lib/constants.js`: added `CONFIG_FILE: '.project-graph.json'` and `ENV` (`JAVA`, `GO`, `RUST_ANALYZER`, `PYTHON`, `PYTHON_EXECUTABLE` → `PROJECT_GRAPH_*`).
    - Lib files now use these constants, including in messages: `configuration.js` (`CONFIG_FILES[0]` and `name === CONFIG_FILE`), `configuration-outputs.js` (Vite `output-unresolved` message), `semantic/toolchains.js` (`TOOL_ENV` built from `ENV`), `semantic/java.js` (JDK message), `semantic/rust.js` (rust-analyzer message), `semantic/python.js` (`process.env[ENV.PYTHON]`, `[ENV.PYTHON_EXECUTABLE]`), `semantic/python-server.js` (`process.env[ENV.PYTHON_EXECUTABLE]`). Each of these files got one `require` of the constants file where it had none.
    - `semantic/java/MindTreeBindings.java` → `ProjectGraphBindings.java`; `class MindTreeBindings` → `class ProjectGraphBindings` (the only occurrence); `java.js` path updated.
    - Tests renamed with literals (they check the public names): `.project-graph.json` (corrective:16, scanner:13), `project-graph-test-` (helpers/fixture:5), `project-graph-tools` and `PROJECT_GRAPH_RUST_ANALYZER` (semantic-rust:7,10,11).
    - `git diff --no-index` of each changed file against `adc1201e`: only the lines listed above (and the Phase 3 changes) differ. No CR bytes.
    - `grep -rni "mindtree\|mind-tree\|project-mind-graph" --exclude=EXECUTION_PLAN.md --exclude-dir=node_modules --exclude-dir=.git .` → nothing (exit 1).
    - Standalone check: 83 relative `require(`/`require.resolve(` matches under `scripts/project-graph/`. 79 resolve inside `scripts/project-graph/`. 1 resolves outside: `tests/cli.test.js:24` → root `package.json` (accepted exception D-14). 3 are not imports: `"./foo"` and `"./common"` are source text inside fixture strings (`imports.test.js:11`, `symbols.test.js:10,73`). The dynamic `require(adapter)` in `lib/languages/index.js:58` takes only `./semantic/{python,java,go,rust}`, all inside. `__dirname` paths (`java/ProjectGraphBindings.java`, `python-server.js`) are inside.
    - `npm test`: tests 36, pass 34, fail 1 (Java; message now "…Set JAVA_HOME or PROJECT_GRAPH_JAVA."), skipped 1 (Rust). Same as Phase 3.
    - Manual check on this repository (`map --structure --imports --symbols .`): exit 0, no stderr; JSON parses; keys `schemaVersion, project, modes, nodes, edges, diagnostics, stats, engines, coverage`; 245 nodes, 697 edges; includes `scripts/project-graph/lib/service.js`; `coverage` present; no `node_modules` node.
    - Manual check, fixture in the session scratchpad (`src/a.js`, `generated-custom/b.js`): without a config file, `generated-custom` is listed. With `.project-graph.json` `{"exclude":["generated-custom"]}`, it is excluded. With the same content under the old name `.mindtree.json`, it is NOT excluded. Fixture files unchanged.
    - Manual check on `D:\Naveen-Projects\Node\MindTree` (all 3 modes): exit 0, 333 nodes, 1009 edges, no `node_modules` node. `git status --porcelain` empty; `status --porcelain --ignored` identical before/after; HEAD still `adc1201e…`.
    - Observation (not changed): `tests/semantic-rust.test.js:7` resolves `../node_modules/.cache/project-graph-tools/...` relative to the tests folder. In this layout that is `scripts/project-graph/node_modules/...`, not the repository root, so the 4.1/4.2 copy-rule claim "relative paths keep working" does not hold for this one test path. The test is skipped here either way (no rust-analyzer).

- [x] **Phase 5: Behavior check against the original**
  - Previous phase: renames done.
  - For one mixed-language fixture, compare this repository's output with the original. The original is the MindTree working tree at `adc1201e`, run read-only: `node bin/mindtree.js --structure --imports --symbols <fixture> --json`.
  - Compare `nodes`, `edges`, `coverage` and diagnostic `code`s. The only allowed differences are the renamed names in diagnostic messages (4.5).
  - Completion: no behavioral difference beyond the renames.
  - Work done (2026-12-01):
    - Fixture: the owner's `sources` object from `adc1201e:tests/imports.test.js`, extracted programmatically (not retyped) and written to the session scratchpad as `fixture-mixed`. 18 files: `web/` (package.json, tsconfig.json, foo.ts, main.ts, main.js, view.tsx), `py/` (pyproject.toml, `src/pkg/` `__init__`/foo/main.py), `java/` (demo/Foo.java, app/A.java), `go/` (go.mod, foo/foo.go, main.go), `rust/` (Cargo.toml, src/foo.rs, src/main.rs).
    - Original: `node D:/Naveen-Projects/Node/MindTree/bin/mindtree.js --structure --imports --symbols <fixture> --json` → exit 0, empty stderr. Ours: `node bin/agent-context-skill.js map --structure --imports --symbols <fixture>` → exit 0, empty stderr.
    - Comparison (`util.isDeepStrictEqual`): `nodes` identical, same order (48); `edges` identical, same order (65); `coverage` identical; diagnostic `code`s identical (`semantic-tool-unavailable` ×2). Also identical: `schemaVersion`, `project`, `modes`, `stats`, `engines` (typescript/python/go `active`, java/rust `unavailable-or-failed`).
    - Diagnostics differ verbatim only in the renamed env names: "…Set JAVA_HOME or MINDTREE_JAVA." → "…PROJECT_GRAPH_JAVA."; "…Set MINDTREE_RUST_ANALYZER." → "…PROJECT_GRAPH_RUST_ANALYZER.". After applying the 4.5 renames to the original messages, the diagnostics are identical.
    - Source repo: `status --porcelain` empty; `status --porcelain --ignored` identical before/after. Fixture still 18 files.
    - Limit of this check: the fixture has no `pom.xml`, so it does not exercise `fast-xml-parser`, whose transitive packages resolved to newer versions in Phase 1. The only related evidence is that the scanner test, whose fixture has a `pom.xml` with `<build><directory>`, passes here.

- [x] **Phase 6: Docs and license**
  - Previous phase: behavior verified.
  - `README.md` covers what the skill is (one paragraph: currently only `project-graph`), install, `agent-context-skill map` commands and options, and the graph JSON summary.
    - Commands and options must match the `--help` output exactly; run it and compare.
    - Also include per-language support and tool requirements (with the new `PROJECT_GRAPH_*` env names), the `.project-graph.json` file, and analysis limits. Source text is described in 4.4.
  - `scripts/project-graph/ARCHITECTURE.md`, adapted as described in 4.4. Add the skill CLI → project-graph boundary.
  - `LICENSE`: the standard MIT license text with `Copyright (c) 2026 Naveen Kumar`.
  - Completion: no doc text mentions a viewer, server, browser, port, MindTree or `project-mind-graph`; every documented command was run and works.
  - Work done (2026-12-01):
    - `README.md`: one-paragraph skill description (only project-graph; runs only when the user asks, D-11); Install (npm, pip launcher, npx; Node 18+; note that the registries need publishing first; checkout equivalent `node bin/agent-context-skill.js`); `agent-context-skill map` examples (owner's 4 mode examples plus "save to a file", adapted from the `+` lines of `adc1201e -- README.md`); "Commands and options" with the exact `--help` and `map --help` output; error format; Graph JSON summary (from Graph v1); the owner's language table; a tool table with env names; the owner's exclusion text (path → `scripts/project-graph/lib/constants.js`, `.mindtree.json` → `.project-graph.json`); a `.project-graph.json` section; the owner's "Analysis limits" text. Dropped from the source: manual editor, the port/no-open example, "Exploring a graph", pinning/schema-2/localStorage paragraph, "Verification" (build/browser steps; not in this phase's README list).
    - Facts checked in code before documenting:
      - Java lookup order (`toolchains.js`): `JDK_HOME`, `JAVA_HOME`, `PROJECT_GRAPH_JAVA`, `PATH`, then on Windows `%ProgramFiles%\Android\Android Studio\jbr`.
      - Rust: `PROJECT_GRAPH_RUST_ANALYZER`, then `PATH`. Python: `PROJECT_GRAPH_PYTHON`, default `python`. `PROJECT_GRAPH_PYTHON_EXECUTABLE` is set internally by `python.js` for `python-server.js`.
      - `.project-graph.json` is read in every scanned folder (`scanner.js:56`) as JSON/JSONC. `include` cannot override dependency conventions or `exclude` (`scanner.js:23-24`).
      - Invalid entries: observed in a scratchpad fixture, `exit 1` with an error when the file is in the root; a `scan-read` diagnostic, and that folder's contents not scanned, when it is in a subfolder.
    - Not documented: `PROJECT_GRAPH_GO` (formerly `MINDTREE_GO`) is in `TOOL_ENV`, but nothing calls `findTool('go')`, so no code reads it. Code left unchanged (rename only); reported to the owner.
    - `scripts/project-graph/ARCHITECTURE.md`: from `adc1201e:docs/analysis-architecture.md`. Kept: title, CLI (rewritten without the legacy no-argument path, `--no-open`, `--port`, server; `--json` = no effect), Boundaries (without the server/viewer lines; "graph: versioned data" without the manual-editor clause; "without modifying the CLI or scanner" without "viewer"), Graph v1 and Exclusions and safety, both verbatim. Added the skill CLI → project-graph boundary bullet and a note that `lib/constants.js` holds the config-file and env names. Dropped: Baseline, Presentation, Versioning.
    - `LICENSE`: MIT text, `Copyright (c) 2026 Naveen Kumar`. Body compared (ignoring title, copyright line, whitespace) with installed MIT license files: identical to 9 (`anynum`, `fast-xml-builder`, `fast-xml-parser`, `is-unsafe`, `jsonc-parser`, `path-expression-matcher`, `strnum`, `web-tree-sitter`, `xml-naming`); `pyright/LICENSE.txt` differs (not the plain template).
    - Checks: `grep -i -E "viewer|server|browser|\bports?\b|--port|no-open|mindtree|mind-tree|project-mind-graph|manual editor|localhost"` on README, ARCHITECTURE, LICENSE → nothing. Both help blocks found verbatim in README (304 and 778 bytes), and help output unchanged since capture. No CR bytes.
    - Commands run (checkout equivalent, mixed fixture from Phase 5 as `./my-project`), all observed working:
      - `npm install` → exit 0.
      - `map --structure` / `--imports` / `--symbols` / all three → exit 0, valid JSON, expected modes and edge kinds; `> graph.json` → valid file.
      - `--json` is accepted. A quoted path with spaces works. The default path is the current directory.
      - `--help` 0; `--version` / `map --version` → `0.1.0`.
      - Errors (unknown option, missing path, no command) → exit 1 with the `agent-context-skill:` prefix.
    - Not runnable before publishing (environment limit, like a missing toolchain): `npm install -g agent-context-skill`, `pip install agent-context-skill`, and `npx agent-context-skill …` from the registries. Phase 8 (installed `.tgz`, `npx --offline`) and Phase 9 (installed wheel) verify their local equivalents.

- [x] **Phase 7: Skill integration (`SKILL.md`)**
  - Previous phase: docs complete.
  - Before writing, check the current Claude Code skill format (`SKILL.md` and its frontmatter) in Anthropic's official Claude Code documentation. Use what the docs say, not memory.
  - Write `SKILL.md` at the repository root. It covers ONLY `project-graph` for now:
    - when to use it: only when the user asks for it (D-11); it then gives the bird's-eye view of the code
    - the exact command
    - how to read the JSON: `nodes`, `edges`, `status`, `coverage`, `diagnostics`
    - "unresolved" does not mean "absent", and "possible" is not proof
    - for large projects, write the JSON to a file and read it selectively (start with `--structure`) instead of loading the whole graph into context
  - Document exactly one supported invocation. Phase 8 verifies it from an installed package.
  - Do not write the orchestration, question-format or memory parts; they belong to later plans.
  - Completion: `SKILL.md` matches the documented format; its command runs.
  - Work done (2026-12-01):
    - Docs checked: https://code.claude.com/docs/en/skills (fetched 2026-12-01; no "last updated" date in the text received). Characters 0–79,898 of 112,009 were read verbatim; the remainder only as a summary, which nothing below relies on. Facts used:
      - Every skill needs `SKILL.md` with YAML frontmatter between `---` markers (read only when the opening `---` is the first line), then markdown.
      - "All fields are optional. Only `description` is recommended"; `name` defaults to the directory name.
      - `description` + `when_to_use` is truncated at 1,536 characters in the listing.
      - `name` must not contain `<`, `>`, control/zero-width/private-use/direction characters or irregular blanks.
      - "Keep `SKILL.md` under 500 lines."
      - Skill locations: `~/.claude/skills/<skill-name>/SKILL.md`, `.claude/skills/<skill-name>/SKILL.md`, `<plugin>/skills/<skill-name>/SKILL.md`; an entry may be a symlink.
      - `disable-model-invocation` / `user-invocable` control who can invoke; `${CLAUDE_SKILL_DIR}` is the folder containing `SKILL.md`.
    - Owner decisions (2026-12-01, asked during this phase):
      - **D-15 Invocation:** the one documented invocation is `agent-context-skill map …` on PATH (npm `-g` or pip install).
      - **D-16 On demand by instruction only:** no `disable-model-invocation`; the SKILL.md text says to run project-graph only when the user asks.
    - Wrote `SKILL.md` (75 lines, LF, no BOM):
      - Frontmatter: `name: agent-context-skill`, `description` (304 characters).
      - Sections: on-demand rule; Command (`agent-context-skill map --structure --imports --symbols "<project path>"`, modes, stdout/stderr/exit 1, Node 18+, the "not found → tell the user, don't install" rule, read-only); Large projects (write to a file outside the project, start with `--structure`, read selectively with `node -e`; the output is one JSON line); Reading the graph (`nodes`, `edges`, `status` with "possible is not proof" and "unresolved does not mean absent or unused", imports ≠ usage, `coverage`, `diagnostics`, `engines`).
      - No orchestration, question-format or memory content.
    - Facts verified in code/output for "Reading the graph":
      - Node IDs: `project:root`, `path:…`, `symbol:<file>:<name>:<line>:<column>`.
      - `module` nodes with `status` are unresolved import targets (`languages/index.js:38-41`).
      - External imports create no node/edge and count as `skipped` (`index.js:39,47,81`).
      - `coverage.relationships.resolved` counts non-`contains` edges with no `status` (`index.js:78`); `unresolved` adds `reference-unresolved`/`semantic-unresolved`/`symbol-unresolved`/`symbol-ambiguous` diagnostics (`index.js:74,80`).
      - Observed `references` from file/function/method to class/function/method; `imports` to file or module.
    - Format check:
      - The first line is `---`; frontmatter fields `name`, `description` are both in the documented table; description 304 ≤ 1,536; `name` has no disallowed characters; 75 < 500 lines.
      - YAML: no parser installed (PyYAML missing; none in node_modules), so not parsed by a library. Both values are plain single-line scalars without `: `, ` #` or a leading indicator character.
    - Commands run (checkout bin, mixed fixture):
      - The main command → valid JSON, 1 line, 48 nodes, 65 edges.
      - `--structure > <scratchpad file>` → exit 0, then a `node -e` selective read; `--imports > <file>` → exit 0, then a selective read.
      - Fixture content hashes unchanged. The bare `agent-context-skill` on PATH is verified in Phase 8 from the installed package.
    - README corrections found while checking (Phase 6 text): diagnostics can carry `line`; `contains` edges have no status, and an `imports`/`references` edge without status is counted as resolved. Both added to README "Graph JSON". `ARCHITECTURE.md` "Graph v1" is still the owner's verbatim text, which lists `status` without saying it can be absent.

- [x] **Phase 8: npm package verification (do NOT publish)**
  - Previous phase: `SKILL.md` written.
  - Run `npm pack --dry-run`. The file list must have bin, cli, the 36 engine files (with `ProjectGraphBindings.java`), ARCHITECTURE.md, README, LICENSE and SKILL.md. It must have no tests, no UI files and no EXECUTION_PLAN.md.
  - Run `npm pack`, then install the `.tgz` into a new temporary folder outside the repository. In that folder:
    - `npx --offline --no-install agent-context-skill --version` prints `0.1.0`.
    - `... map --structure --imports --symbols <a small fixture>` produces valid JSON.
    - `npm ls --all` there shows no `project-mind-graph`.
  - Delete the temporary folder. Keep the `.tgz` for Phase 9 (it is git-ignored).
  - Completion: the installed package works offline as documented.
  - Work done (2026-12-01):
    - `npm pack --dry-run --json`: 44 entries, 37,491 bytes packed, 128,316 unpacked.
      - Present: `LICENSE`, `README.md`, `SKILL.md`, `package.json`, `bin/agent-context-skill.js`, `cli/commands.js`, `cli/constants.js`, `scripts/project-graph/ARCHITECTURE.md`, and 36 files under `scripts/project-graph/lib/`. Their set equals 4.1 with `MindTreeBindings.java` → `ProjectGraphBindings.java` (missing 0, extra 0).
      - Absent: tests (0), `lib/server.js`, `public/`, `EXECUTION_PLAN.md`, `package-lock.json`. (`python-server.js` is the Python language-server launcher, D-13, not UI.)
    - `npm pack` → `agent-context-skill-0.1.0.tgz` (37,491 bytes, 44 files), git-ignored (`!!`).
    - Installed the `.tgz` into a new folder in the session scratchpad (`npm init -y`, `npm install <tgz>`) → exit 0. There:
      - `npx --offline --no-install agent-context-skill --version` → `0.1.0` (exit 0); `--help` lists `map`.
      - `npx --offline --no-install agent-context-skill map --structure --imports --symbols <fixture-mixed>` → exit 0, empty stderr, valid JSON (48 nodes, 65 edges, `coverage` present), byte-identical to the checkout bin's output for the same fixture.
      - `npm ls --all`: the 7 dependencies and their transitive packages as in Phase 1. No `project-mind-graph`/`mindtree` (grep exit 1). No MindTree names in the installed package files.
      - `npm audit` there: the same `fast-xml-parser <=5.11.2` advisory (GHSA-474x-hrwr-fgx4) as Phase 1, now reported through `agent-context-skill`.
    - Deleted the temporary folder (verified gone). `.tgz` kept for Phase 9.
    - The bin that `npx --offline --no-install` runs is the same `agent-context-skill` bin that `npm install -g` puts on PATH (D-15 invocation).

- [x] **Phase 9: pip launcher (prepare and verify; do NOT publish)**
  - Previous phase: npm package verified.
  - In `python/`, create `pyproject.toml` (name `agent-context-skill`, license MIT) and a small Python package with an `agent-context-skill` console script that runs the same-version npm package (D-09).
  - `package.json` is the single source of the version. Add a check that fails when the Python version differs.
  - If `node` is missing or older than 18, print a clear error and exit 1.
  - The npm package spec the launcher runs must be overridable by an environment variable (name kept in the Python package's constants). Verification uses the local `.tgz` from Phase 8, because nothing is published yet.
  - Build the sdist and wheel in a temporary venv, install them into a fresh venv, then run `agent-context-skill --version` and one `map` command through the launcher.
  - Delete the temporary venvs, the build output and the `.tgz`.
  - Completion: the wheel installs and runs as documented; versions match.
  - Work done (2026-12-01):
    - Files (LF, no CR):
      - `python/pyproject.toml`: setuptools>=77 backend; `name = "agent-context-skill"`, `dynamic = ["version"]` from `agent_context_skill.constants.VERSION`, `description`, `authors` Naveen Kumar, `license = "MIT"`, console script `agent-context-skill = agent_context_skill.cli:main`.
      - `python/src/agent_context_skill/`: `constants.py` (all names and messages, incl. `VERSION = "0.1.0"`, `NPM_SPEC_ENV = "AGENT_CONTEXT_SKILL_NPM_SPEC"`, `MIN_NODE_MAJOR = 18`), `errors.py`, `node_runtime.py`, `npm_package.py`, `cli.py`, `__init__.py`.
      - `python/tests/test_version.py`.
    - Launcher behavior (D-09):
      - `find_node()` uses `node` from PATH and requires major ≥ 18.
      - The spec is `AGENT_CONTEXT_SKILL_NPM_SPEC`, else `agent-context-skill@<VERSION>`; an existing local path is made absolute.
      - The spec is installed once with `npm install --no-save --no-audit --no-fund --omit=dev --prefix <cache>/<sha256(spec)[:16]>`. The cache is `%LOCALAPPDATA%` on Windows, else `$XDG_CACHE_HOME` or `~/.cache`, then `/agent-context-skill/npm/`. npm's stdout goes to stderr so stdout stays graph JSON.
      - The installed `package.json` version must equal `VERSION`.
      - Then `node <cache>/node_modules/agent-context-skill/bin/agent-context-skill.js <args>` runs with the arguments passed directly, no shell. The exit code is passed through.
      - Errors print `agent-context-skill: <message>` and exit 1; Ctrl+C exits 130.
    - Version check (`python -m unittest discover -s python/tests`, `PYTHONDONTWRITEBYTECODE=1`): OK on this repo. On a scratchpad copy whose `package.json` had `9.9.9` → `AssertionError: '0.1.0' != '9.9.9'`, FAILED, exit 1.
    - Build: a temporary venv in the session scratchpad with `build` 1.6.1 (+ packaging 26.4, pyproject_hooks 1.3.3, colorama 0.4.6, pip 26.1.2); `python -m build --outdir <scratchpad>/py-dist python` → `agent_context_skill-0.1.0.tar.gz` (4,022 bytes) and `agent_context_skill-0.1.0-py3-none-any.whl` (5,540 bytes).
      - Wheel: the 6 package modules + dist-info. METADATA `Name: agent-context-skill`, `Version: 0.1.0`, `License-Expression: MIT`, `Author: Naveen Kumar`; entry point as above.
      - sdist: also contains `tests/test_version.py` (it needs the repo's `package.json`, so it only works from the repository).
    - `%LOCALAPPDATA%\agent-context-skill` did not exist before the runs.
    - Wheel → fresh venv (`pip install <whl>` exit 0), with `AGENT_CONTEXT_SKILL_NPM_SPEC` = the Phase 8 `.tgz`:
      - The first command, `agent-context-skill map --structure --imports --symbols <fixture-mixed> > file`, ran the install (stderr: "added 15 packages in 10s"). Exit 0. stdout was pure JSON (48 nodes, 65 edges), byte-identical to the checkout bin's output.
      - `agent-context-skill --version` → `0.1.0` (exit 0); `map --version` → `0.1.0`. The second (cached) `map` run had empty stderr. The cached package version is `0.1.0`.
    - Error paths through the installed launcher, each exit 1:
      - no `node` on PATH → "agent-context-skill: Node.js 18 or newer is required on PATH; 'node' was not found."
      - a fake `node.cmd` printing `v16.20.2` → "…found v16.20.2."
      - spec `agent-context-skill@0.0.0-does-not-exist` → npm E404, then "agent-context-skill: npm could not install … (exit code 1)."
    - sdist → another fresh venv (`pip install <tar.gz>` exit 0): `--version` → `0.1.0`; `map --structure --imports --symbols <fixture>` → valid JSON (48 nodes, 65 edges).
    - Tested on Python 3.14.6 only (no `requires-python` set, so no other version is claimed).
    - Deleted (verified gone): the 3 temporary venvs, the scratchpad `py-dist`, `python/src/agent_context_skill.egg-info` (`python/build` was not created), the repo's `agent-context-skill-0.1.0.tgz`, and the launcher cache `%LOCALAPPDATA%\agent-context-skill` that these runs created.
    - Not done (not asked): no `LICENSE` file inside `python/`, so the wheel/sdist carry `License-Expression: MIT` but not the license text. Reported to the owner.

- [x] **Phase 10: Final verification and report**
  - Previous phase: pip launcher verified.
  - Run `npm test` (expected results as in Phase 3) and repeat the Phase 8 and Phase 9 checks.
  - Re-run the greps from Phases 3 and 4 and the standalone check.
  - Confirm the source repository is untouched: `git -C <src> status --porcelain` is empty and HEAD is unchanged.
  - Update section 3 with anything that changed and mark every completed phase.
  - Report to the owner: what was built, exact test numbers, what was skipped and why. Commit locally only if the owner asks; never push or publish.
  - Completion: every check observed passing (or the environment cause recorded), and the report delivered.
  - Work done (2026-12-01): all checks ran from one script in the session scratchpad (`phase10-checks.sh`).
    - `npm test`: tests 36, pass 34, fail 1, skipped 1. The failure is `semantic-java` (no JDK on this machine). The skip is `semantic-rust` (no rust-analyzer at the test's path). Both are environment causes, as expected.
    - Phase 3 grep: only the 6 language-server lines accepted by D-13. Phase 4 grep: nothing (exit 1).
    - Standalone check: 79 relative requires resolve inside `scripts/project-graph/`. The only real import outside is `tests/cli.test.js:24` → root `package.json` (D-14). `./foo` ×2 and `./common` are fixture source text, not imports.
    - Phase 8 repeated:
      - Dry run: 44 entries; 36 engine files, missing 0, extra 0. bin, cli, ARCHITECTURE.md, README, LICENSE and SKILL.md present. No tests, `lib/server.js`, `public/`, `EXECUTION_PLAN.md` or `python/`.
      - `npm pack`, then install into a temp folder → exit 0. `npx --offline --no-install agent-context-skill --version` → `0.1.0`. `map --structure --imports --symbols <fixture>` → valid JSON (48 nodes, 65 edges). `npm ls --all` matches for project-mind-graph/mindtree: 0. Temp folder deleted.
    - Phase 9 repeated:
      - The version unittest passes. The build venv produced `agent_context_skill-0.1.0.tar.gz` and `agent_context_skill-0.1.0-py3-none-any.whl`.
      - Each was installed into its own fresh venv (exit 0), with the spec env set to the local `.tgz`: `--version` → `0.1.0` and `map …` → valid JSON (48/65) for both.
      - No `node` on PATH → exit 1 with the Node message; fake Node v16 → exit 1 "found v16.20.2".
      - Cleaned up venvs, build output, `egg-info`, the `.tgz` and `%LOCALAPPDATA%\agent-context-skill` (verified gone).
    - Source repository: `status --porcelain` empty; `status --porcelain --ignored` identical to the Phase 0 snapshot; HEAD `adc1201e9ce626b923c426800ec9ee2ec3d64203`.
    - Section 3 updated ("Re-checked 2026-12-01"). Phases 0–10 marked.
    - Skill repo: nothing committed (owner: "DO NOT COMMIT"). Untracked: `.gitattributes`, `.gitignore`, `LICENSE`, `README.md`, `SKILL.md`, `bin/`, `cli/`, `package.json`, `package-lock.json`, `python/`, `scripts/`. Modified: `EXECUTION_PLAN.md`. Ignored: `node_modules/`.
    - Report delivered to the owner in the session on 2026-12-01.
