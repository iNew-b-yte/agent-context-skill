# EXECUTION PLAN: native `code-map` tool for `agent-context-skill`

This file is a complete, self-contained prompt. A new session needs nothing else: no earlier chat, no memory.
Read the whole file before doing anything. Then start at the first unchecked phase.

Owner: Naveen Kumar <naveenbrothers26@gmail.com>
Repository: `D:\Naveen-Projects\Skills\agent-context-skill` (local git, branch `main`, no remote)
Plan written: 2026-11-30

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
- A test that fails because a tool is missing on this machine (see section 3) is NOT a code failure. Record it and don't "fix" it by editing code or tests.
- Never download or install language toolchains (JDK, Go, Rust, rust-analyzer) without the owner's approval.

---

## 1. Goal

Build the **code-map tool** of `agent-context-skill`. It is the multi-language source-analysis engine that the owner wrote for MindTree, copied into this repo **natively** with **no UI**. It outputs graph JSON (structure, imports and symbol relationships) for any project. That gives an LLM a bird's-eye view of the code at the start of every new or old session.

`agent-context-skill` is a Claude skill that anyone can install. It will contain this tool as one of its tools.

Out of scope for this plan (separate plans later; do not start them):
- other parts of the skill: multi-agent orchestration, the standard question format, event-sourced session memory
- any UI or viewer
- publishing to npm or PyPI, and pushing to any remote

Background on the whole skill: `D:\Naveen-Projects\skills_&_ideas.txt`. Read all of it, including the "ADD-ON" sections at the end. Context only; build only what this plan asks.

---

## 2. Owner decisions already made (do not re-ask)

- **D-01:** The tool must be available natively in this skill: the owner's own analysis code is copied into this repository.
- **D-02:** This package must declare `project-mind-graph` (npm) as a dependency. The owner is NOT the owner of that project; Bharat Adhana is.
- **D-03:** Copy only code the owner wrote (commit `adc1201e`, see section 3) and leave out all UI.
- **D-04:** The tool must work on the code of anyone who installs the skill, not only the owner's projects.
- **D-05:** Distribution is planned for both npm and pip. This plan only prepares and verifies packages; publishing is a separate owner action.
- **D-06:** The skill contains this tool as one of its tools.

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
- Always read source content from the commit, not from the working tree: `git -C "D:\Naveen-Projects\Node\MindTree" show adc1201e:<path>`.

**npm registry**
- `project-mind-graph`: published versions are 1.0.0 and 1.0.1 (`latest` = 1.0.1).
  - 1.0.1 is the manual mind-map editor only. Its bin is `mindtree`. It has no runtime dependencies and none of the analysis code.
  - The owner's 1.1.0 analysis work is not published.
- Name availability: `agent-context-skill` was free on both npm and PyPI. (`agent-context-kit` is already taken on npm.)

**License of `project-mind-graph`**
- "MindTree Personal and Non-Commercial License", Copyright (c) 2026 Bharat Adhana.
- It allows personal, non-commercial use only. Commercial use needs a separate license from the creator.
- Anyone who installs this skill also installs that dependency under that license. The README must say so (Phase 4).

**Baseline in the source repository** (`npm test`, this machine, 2026-11-30)
- 42 tests: 41 passed, 1 failed.
- The failure is `tests/semantic-java.test.js`: "Java semantic analysis needs a JDK. Set JAVA_HOME or MINDTREE_JAVA." The cause is that no JDK is installed.
- The Rust test ran there because the source repository has `node_modules\.cache\mindtree-tools\rust-analyzer\rust-analyzer.exe`. This repository won't have that file, so the Rust test will be SKIPPED here.

**Toolchains on this machine**
- Node v24.18.0, npm 11.16.0, Python 3.14.6.
- `javac`, `go`, `cargo` and `rust-analyzer` are not on PATH.

**Windows shell warning**
- Copy files with Git Bash (`git show ... > file`).
- Never use PowerShell `>` / `Out-File` / `Set-Content` to write copied files. They re-encode the text or add a BOM, so the copies are no longer byte-identical.

---

## 4. File map for commit `adc1201e`

### 4.1 Copy verbatim: 36 lib files, all non-UI, all written by the owner (every lib file in the commit except `lib/server.js`)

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

Only these 3 of the 36 are changed later (Phase 3), and only to remove UI coupling:
- `lib/constants.js`
- `lib/cli/options.js`
- `lib/cli/run.js`

### 4.2 Copy the tests: 12 files, 36 tests

```
tests/helpers/fixture.js
tests/cli.test.js                       (2 tests, adapted in Phase 3)
tests/scanner.test.js                   (4 tests, one assertion adapted in Phase 3)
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

- **UI (owner's code, excluded by D-03):**
  - `lib/server.js`
  - `public/analysis.html`, `public/analysis.js`, `public/analysis.css`, `public/analysis-model.js`
  - `tests/viewer.test.js`, `tests/browser/analysis.spec.js`
  - `playwright.config.js`
  - the `@playwright/test` and `vite` devDependencies
- **Not the owner's code (BharatAdhana):**
  - `index.html`, `mindtree-state.js`, `native_scrollbars.js`
  - everything else in `public/`
  - `LICENSE`
  - the original body of `bin/mindtree.js`
  - `tests/baseline.test.js`, which tests the manual editor
- **`bin/mindtree.js`:** the owner only added a 7-line dispatcher inside Bharat's file. Write a new bin instead (Phase 3).
- **`package-lock.json`:** regenerate it with `npm install` (Phase 1).

### 4.4 Text to adapt, not copy as-is

- **`docs/analysis-architecture.md`** (owner's file) becomes `docs/code-map-architecture.md`.
  - Keep: "CLI", "Boundaries", "Graph v1", "Exclusions and safety".
  - Drop: "Baseline" (it describes Bharat's launcher), the `server` and `viewer` boundary lines, "Presentation", and "Versioning" (that was the MindTree 1.1.0 release).
- **README:** use only the lines the owner added in the commit (`git -C <src> show adc1201e -- README.md`, the `+` lines; section "Source analysis (1.1.0)" and its subsections). Drop:
  - "Serve on a different port without opening a browser"
  - "Exploring a graph", which describes the viewer
  - every mention of the manual editor, server, browser or `--no-open` / `--port`

### 4.5 Behavior that must not change (it comes from the copied engine; verify it is preserved)

- Never execute, build or install the analyzed project, and never write into it.
- Installed third-party packages never appear as graph nodes or edges.
- Edge status keeps resolved, possible, unresolved and skipped separate. "Possible" is never shown as proven, and "unresolved" never silently means "absent".
- Imports never imply symbol usage.
- Hidden paths and symlink targets are included, with cycle detection. Dependency directories and configured build output are excluded.
- `--structure`, `--imports` and `--symbols` stay independent, and any combination works.

---

## 5. Owner decisions still needed: ask ALL of them in ONE round in Phase 0, record the answers here, then continue

| ID | Question | Default / recommendation | Answer (fill in) |
|---|---|---|---|
| Q-1 | Names and first version | Folder, npm package and PyPI package: `agent-context-skill`. CLI: `agent-context-skill map [--structure] [--imports] [--symbols] [path]`. The subcommand lets later parts of the skill add their own commands, and it avoids clashing with the `mindtree` command that `project-mind-graph` installs. First version `0.1.0`. | |
| Q-2 | MindTree names inside the copied code: config file `.mindtree.json`; env vars `MINDTREE_JAVA`, `MINDTREE_GO`, `MINDTREE_RUST_ANALYZER`, `MINDTREE_PYTHON_EXECUTABLE` (and the other `MINDTREE_PYTHON*` uses in `semantic/python.js`); `MindTreeBindings.java`; the `MindTree:` text in messages; test temp prefix `mindtree-test-`. Keep or rename? | Default: keep them as they are (no change to engine code). If renamed, it's a separate, fully tested phase. | |
| Q-3 | License for this repository's own code | No default. The owner must choose. | |
| Q-4 | pip packaging strategy | (a) **Launcher (recommended):** a small Python package whose command runs the same-version npm package. Needs Node 18 or newer on PATH. This is how the `pyright` PyPI package wraps npm `pyright`. (b) **Bundle:** ship the JS and its `node_modules` inside the wheel. Works offline, but measure the wheel size against PyPI's file-size limit first. | |
| Q-5 | Dependency spec for `project-mind-graph` | `"project-mind-graph": "1.0.1"`, an exact pin like every other dependency. It is declared only: the native code does not import it, and no code is copied from it. | |

---

## 6. Phases

Use the format below. Fill in "Work done" with facts: commands run, numbers seen, files touched. Change `[ ]` to `[x]` only when "Completion" is actually met.

- [ ] **Phase 0: Verify facts and collect owner decisions**
  - Previous phase: none. The repository contains only this file (initial commit).
  - Re-run every check in section 3:
    - `git -C "D:\Naveen-Projects\Node\MindTree" cat-file -t adc1201e` must print `commit`. If the folder or commit is missing, STOP and ask the owner. (A fallback source is branch `feature/source-code-analysis` of the origin above, cloned into a temporary folder.)
    - `git -C <src> diff --name-status adc1201e^ adc1201e` must match section 4 (37 A under `lib/`; the 5 M files).
    - `npm view project-mind-graph versions dist-tags license --json`
      - If a version newer than 1.0.1 exists, check whether its tarball contains the owner's analysis code (for example `lib/service.js`).
      - If it does, STOP and ask the owner whether to keep the native copy or import from `project-mind-graph`.
    - Check name availability for the Q-1 names: `npm view <name>`, and `https://pypi.org/pypi/<name>/json` (404 means free).
    - `node --version` (must be 18 or newer), `npm --version`, `python --version`; check whether `javac`, `go`, `cargo` and `rust-analyzer` are present.
  - Update section 3 if anything differs.
  - Ask Q-1 to Q-5 in one round and write the answers into section 5.
  - Completion: section 3 confirmed or corrected; all five answers recorded.
  - Work done:

- [ ] **Phase 1: Package skeleton**
  - Previous phase: facts verified; decisions Q-1 to Q-5 recorded.
  - Create `.gitattributes` containing `* text=auto eol=lf`. Git on this machine converts LF to CRLF on checkout (seen on 2026-11-30), which would make the copied files differ from the commit and break the byte-for-byte checks in Phases 2, 3 and 8.
  - Create `.gitignore`. List only what later phases produce: `node_modules/`, `*.tgz`, `*.log`, `.env`; Python build output and venvs if Phase 7 needs them.
  - Create `package.json`:
    - `name` and `version` from Q-1, and a `description`
    - `author`: Naveen Kumar
    - `license` from Q-3
    - `bin`: `{ "<cli name>": "bin/<cli name>.js" }`
    - `files`: `bin`, `lib`, `docs`, `README.md`, `LICENSE`, `SKILL.md`
    - `engines`: `{ "node": ">=18" }`
    - `scripts`: `{ "test": "node --test tests/*.test.js" }`
    - `dependencies`: the 7 exact versions read from `git -C <src> show adc1201e:package.json` (do not type them from memory), plus `project-mind-graph` as answered in Q-5.
  - Run `npm install`, then `npm ls --depth=0`. It must list exactly those 8 dependencies.
  - Check that `node_modules/project-mind-graph/package.json` shows the pinned version and that its bin `mindtree` is a different name from this package's bin.
  - Completion: clean install; dependency list verified.
  - Work done:

- [ ] **Phase 2: Copy the analysis engine verbatim**
  - Previous phase: skeleton installed.
  - In Git Bash, copy every path in 4.1 and 4.2 from the commit, byte for byte. Keep each path list in a temporary file outside the repository:
    ```bash
    SRC="/d/Naveen-Projects/Node/MindTree"; DEST="/d/Naveen-Projects/Skills/agent-context-skill"; C=adc1201e
    while read -r f; do mkdir -p "$DEST/$(dirname "$f")"; git -C "$SRC" show "$C:$f" > "$DEST/$f"; done < paths.txt
    while read -r f; do cmp -s <(git -C "$SRC" show "$C:$f") "$DEST/$f" || echo "MISMATCH $f"; done < paths.txt
    ```
  - The verify loop must print nothing (36 lib files + 12 test files identical to the commit).
  - Run every test file except `tests/cli.test.js`, which needs the bin from Phase 3: `node --test` with the 10 test files listed explicitly. 34 tests are expected:
    - Rust is skipped (no analyzer at the test's path).
    - Java fails if there is still no JDK.
    - Any other failure means a copy problem. STOP and investigate; do not edit engine code.
  - Completion: byte-identical copies; test results match the expected results above.
  - Work done:

- [ ] **Phase 3: Remove UI coupling and add the CLI entry**
  - Previous phase: verbatim engine and tests in place.
  - `lib/constants.js`:
    - Remove `DEFAULT_PORT`, `HOST` and `GRAPH_ENDPOINT`; only the server and port options used them. Check with grep.
    - Add the CLI constants this phase needs (command name, subcommand names, error-message prefix), using the Q-1 and Q-2 answers.
  - `lib/cli/options.js`:
    - Remove `--port` and `--no-open` and the `port` / `open` fields. Those flags must now fail with the existing "Unknown option" error.
    - Keep `--json` accepted so commands written for MindTree 1.1.0 still work.
    - Change the no-mode error to not mention the manual editor.
  - `lib/cli/run.js`:
    - Always write the graph JSON to stdout.
    - Remove the `require('../server')` path.
    - Help text: remove the manual-editor, `--no-open` and `--port` lines, and describe `--json` as accepted for compatibility (JSON is always written).
    - `--version` keeps reading this package's `package.json`.
  - Command dispatch:
    - Create a small command registry in `lib/cli/` that maps subcommands to handlers. `map` maps to `run()`; the top-level `--help` lists the commands; `--version` prints the version.
    - Later parts of the skill register their commands there without editing the bin.
    - `bin/<cli name>.js` is a thin shim (shebang `#!/usr/bin/env node`). On error it prints `<prefix>: <message>` to stderr and sets exit code 1, the same behavior as the owner's original dispatcher.
  - Tests:
    - `tests/cli.test.js`: point to the new bin, put `map` before the arguments, and change the expected stderr prefix to the Phase 3 prefix. Keep all 7 mode combinations.
    - `tests/scanner.test.js`: replace only the `--port oops` assertion with assertions that `--port` and `--no-open` throw /Unknown/.
  - Re-run the Phase 2 verify loop on the 43 copied files that must stay unchanged (all except the 3 lib files and 2 test files adapted here); it must print nothing.
  - `grep -rn "server\|startServer\|public/\|--port\|no-open" lib bin` must find nothing. Mentions of `dist` in configuration and scanner code are build-output detection and stay.
  - `npm test` expects 36 tests: 34 pass, Rust skipped, Java failed without a JDK. Any other result: STOP.
  - Manual checks:
    - `node bin/<cli name>.js map --structure --imports --symbols .` on this repository: the JSON parses, the nodes include `lib/service.js`, and `coverage` is present.
    - Run it once on `D:\Naveen-Projects\Node\MindTree`, then confirm `git -C <src> status --porcelain` is still empty.
  - Completion: no UI code paths remain; tests and manual checks pass as stated.
  - Work done:

- [ ] **Phase 4: Docs, attribution, license**
  - Previous phase: CLI working; tests verified.
  - `README.md`: what the tool does, install, commands and options (they must match `--help` output exactly; run it and compare), graph JSON summary, per-language support and tool requirements, the configuration file (per Q-2), and analysis limits. Source text is described in 4.4.
  - `docs/code-map-architecture.md`, adapted as described in 4.4. Update the module boundaries for the new `lib/cli/` command registry.
  - README "Attribution and dependency" section, facts only:
    - The analysis code was written by Naveen Kumar in commit `adc1201e` on branch `feature/source-code-analysis` of github.com/BharatAdhana/MindTree.
    - This package depends on `project-mind-graph` by Bharat Adhana. That license permits personal, non-commercial use only.
    - No code from `project-mind-graph` is copied here.
  - `LICENSE` per Q-3.
  - Completion: no doc text mentions a viewer, server, browser or port; every documented command was run and works.
  - Work done:

- [ ] **Phase 5: Skill integration (`SKILL.md`)**
  - Previous phase: docs complete.
  - Before writing, check the current Claude Code skill format (`SKILL.md` and its frontmatter) in Anthropic's official Claude Code documentation. Use what the docs say, not memory.
  - Write `SKILL.md` at the repository root. It covers ONLY the code-map tool for now:
    - when to use it: at the start of a session, or before working in an unfamiliar codebase, to get the bird's-eye view
    - the exact command
    - how to read the JSON: `nodes`, `edges`, `status`, `coverage`, `diagnostics`
    - "unresolved" does not mean "absent", and "possible" is not proof
    - for large projects, write the JSON to a file and read it selectively (start with `--structure`) instead of loading the whole graph into context
  - Document exactly one supported invocation. Phase 6 verifies it from an installed package.
  - Do not write the orchestration, question-format or memory parts; they belong to later plans.
  - Completion: `SKILL.md` matches the documented format; its command runs.
  - Work done:

- [ ] **Phase 6: npm package verification (do NOT publish)**
  - Previous phase: `SKILL.md` written.
  - Run `npm pack --dry-run`. The file list must have bin, all 36 lib files (including `MindTreeBindings.java`), docs, README, LICENSE and SKILL.md, and must have no tests and no UI files.
  - Run `npm pack`, then install the `.tgz` into a new temporary folder outside the repository. In that folder:
    - `npx --offline --no-install <cli name> --version` prints the Q-1 version.
    - `... map --structure --imports --symbols <a small fixture>` produces valid JSON.
    - `project-mind-graph` is installed at the pinned version, and its `mindtree` command is separate.
  - Delete the temporary folder and the `.tgz`.
  - Completion: the installed package works offline as documented.
  - Work done:

- [ ] **Phase 7: pip package (prepare and verify; do NOT publish)**
  - Previous phase: npm package verified.
  - Implement the strategy chosen in Q-4 in a `python/` folder: `pyproject.toml`, the package, and a console script with the same command name.
  - `package.json` is the single source of the version. Add a check that fails when the Python version differs.
  - If `node` is missing or older than 18, the Python command prints a clear error and exits 1.
  - For launcher (a): verify against the local `.tgz` from Phase 6 (rebuild it if deleted), not the registry, because nothing is published yet.
  - Build the sdist and wheel in a temporary venv, install them into a fresh venv, run `--version` and one `map` command, and record the wheel size.
  - Delete the temporary venvs and build output.
  - Completion: the wheel installs and runs as documented; versions match.
  - Work done:

- [ ] **Phase 8: Final verification and report**
  - Previous phase: pip package verified.
  - Run `npm test` (expected results as in Phase 3) and repeat the Phase 6 and Phase 7 checks.
  - Re-run the grep from Phase 3.
  - Confirm the source repository is untouched: `git -C <src> status --porcelain` is empty and HEAD is unchanged.
  - Update section 3 with anything that changed and mark every completed phase.
  - Report to the owner: what was built, exact test numbers, what was skipped and why, and the remaining open items. Commit locally only if the owner asks; never push or publish.
  - Completion: every check observed passing (or the environment cause recorded), and the report delivered.
  - Work done:
