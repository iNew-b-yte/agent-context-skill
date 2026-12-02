# EXECUTION PLAN 2: complete `agent-context-skill` (parts A, C, D, and finish B)

This file is a complete, self-contained prompt. A new session needs nothing else: no earlier chat, no memory.
Read the whole file before doing anything. Then start at the first unchecked phase.

Owner: Naveen Kumar <naveenbrothers26@gmail.com>
Repository: `D:\Naveen-Projects\Skills\agent-context-skill` (local git, branch `main`, no remote)
Plan written: 2026-12-02.

The first plan, `EXECUTION_PLAN.md` (phases 0 to 10, all done), built the `project-graph` script. Its decisions D-01 to D-16 still apply. Read its sections 2 and 3 for history. Do not redo its phases.

---

## 0. Owner's standing rules (verbatim; they apply to every phase)

DO EXACTLY AS ASKED AND NOTHING ELSE. NEVER ASSUME AND ALWAYS VERIFY IN THE CODE BASE.

KEEP MARKING WHAT IS DONE IN EACH PHASE FOR TRACKING OF "WORK DONE".
EACH PHASE STARTS BY WHAT WAS DONE IN THE PREVIOUS PHASE.

YOU WILL DO ONLY WHAT IS ASKED TO DO AND NOT MODIFY ANY UNNECESSARY FILES.

YOU WILL FOLLOW DESIGN PATTERNS, SOLID PRINCIPLES, LLD TO CREATE A MANITAINABLE, SCALABLE AND EXTENSIBLE CODE. YOU WILL WRITE MODULAR CODE. NOTHING SHOULD BE HARD CODE THROUGOUT THE IMPLEMENTATION AND MUST USE A CONSTANT FILE IF REQUIRED TO MAINTAIN ALL CONSTANTS AT SINGLE PLACE FOR MAINTAINABILITY.

No INVENTED. OR FALSIFIED DATA TO MAKE YOUR ARGUMENTS SOUND REAL AND TRUE.

Additional rules for this plan:
- Never push, never publish to npm, PyPI or any plugin marketplace. Commit locally only when the owner asks.
- `D:\Naveen-Projects\Node\MindTree` is READ-ONLY.
- If this plan, the code or the Claude Code docs disagree, the code and the docs win. Record the difference under "Work done" and tell the owner before building anything that depends on it.
- Any fact about Claude Code that is not in section 5 must be checked in the official docs (https://code.claude.com/docs/en/...) or observed in a real run before you rely on it. Never rely on memory.
- A test that fails because a tool is missing on this machine (no JDK, no rust-analyzer) is not a code failure.
- Never install language toolchains without the owner's approval.
- Never change the owner's real Claude Code configuration (`~/.claude/settings.json`, installed plugins, marketplaces) without asking first. Development testing uses `claude --plugin-dir` and a scratch diary folder (Phase 5 explains how).
- The diary must never store invented content. Everything in it comes from a recorded event, a file on disk, or git. Summaries are built by code, never by a language model.

---

## 1. Goal and scope

Finish Project 2 from `D:\Naveen-Projects\skills_&_ideas.txt` ("A Claude toolkit anyone can install") as one Claude Code plugin named `agent-context-skill`:

- **A. Team leader:** multi-agent orchestration.
- **B. Project map:** already built as `project-graph`. Finish it here with coding patterns and style, and with installation into Claude Code.
- **C. One standard way of asking questions.**
- **D. Project diary:** event-sourced memory.

"Done" means every requirement in section 4 is implemented and verified with evidence (Phase 12).

Out of scope:
- Project 1 (the eye-scroll Chrome extension). The owner keeps it separate.
- Publishing anything.

---

## 2. Owner decisions

D-01 to D-16 are in `EXECUTION_PLAN.md` section 2. They still apply:
- `project-graph` is only the owner's commit, minus the UI.
- There is no MindTree dependency.
- MIT license.
- pip is a launcher.
- `project-graph` runs only when the user asks.

New decisions, 2026-12-02 (answered by the owner in chat):

- **D-17 Scope.** Build all of A, B, C and D in this plan. Project 1 stays separate.
- **D-18 Packaging: Claude Code plugin.**
  - One plugin contains the skills, the hooks that record the diary automatically, the helper-agent definition, and a `bin/` command on PATH.
  - The npm and pip packages stay as command-line installs.
- **D-19 Diary location: one central folder in the user's profile, one diary per project.**
  - Helpers working in separate copies of the same repository (git worktrees) write to the same diary.
  - Project folders stay clean.
- **D-20 Project map stays on demand.**
  - `project-graph` (and the new conventions scan) run only when the user asks. D-11 stays.
  - A and D use the last map the user asked for. The diary saves it with its git commit, so new sessions can read it (if the user allows memory) without re-running the script.
- **D-21 Security update.** Update `fast-xml-parser` from 5.11.2 to 5.12.1 (advisory GHSA-474x-hrwr-fgx4), but only if every test still passes. Record it.

---

## 3. Defaults chosen by this plan

The owner was told about these on 2026-12-02. In Phase 0, show this list once and ask in ONE question whether to keep them all. Record the answer and use it.

- **DF-1 Diary root:** `~/.agent-context-skill/` (on Windows `C:\Users\<user>\.agent-context-skill\`). It can be overridden with the env var `AGENT_CONTEXT_SKILL_HOME`. It is not inside `${CLAUDE_PLUGIN_DATA}`, because that folder is deleted when the plugin is uninstalled (section 5).
- **DF-2 Project identity:** one diary per git repository.
  - The ID comes from the absolute `git rev-parse --path-format=absolute --git-common-dir`, which is the same for every worktree of a repository.
  - On Windows the path is normalized to lowercase.
  - Without git, the ID comes from the absolute project folder.
  - Folder name: `<folder-slug>-<first 16 hex of SHA-256>`.
- **DF-3 Artifacts:** the diary stores each produced or changed file as a record: path, operation, size, SHA-256 of the content after the change, the agent and the git commit. It does not store copies of file contents; git holds the contents.
- **DF-4 Memory at session start:** the setting `memory.load` is `ask` (default), `always` or `never`.
  - `ask`: Claude asks the user (in the C format) whether to load the diary before doing anything else. The answer can be "this time", "always" or "never". "Always" and "never" are saved.
- **DF-5 Team leader runs only when the user starts it** (`/agent-context-skill:team-lead <goal>`); `disable-model-invocation: true`.
- **DF-6 Helper channel:** helpers and the lead exchange tasks and messages through the diary (the `team` commands).
  - This works without the experimental agent-teams feature, works across sessions of the same project, and is recorded for checking.
  - If the user has agent teams enabled, the lead may also use native teammates, but tasks still go through the diary (Phase 9).
- **DF-7 Helpers never spawn agents themselves** (`disallowedTools: Agent`). At most 4 helpers at once by default (constant).
- **DF-8 "Patterns and coding way"** means coding conventions and style that can be measured or read from configuration (Phase 3). It does not mean guessing design patterns.
- **DF-9 Skill names:** `project-map`, `ask-format`, `project-diary`, `team-lead`, invoked as `/agent-context-skill:<name>`. Agent: `helper` (`agent-context-skill:helper`).
- **DF-10 Version:** 0.2.0 for the npm package, the pip launcher and `plugin.json`, all kept equal by a check.

---

## 4. Requirements (traceability: every item must be verified in Phase 12)

Sources: `skills_&_ideas.txt` lines 10–22, the "ADD-ON: CLARIFICATIONS" points 1–8, and the "ADD-ON: PROJECT DESCRIPTION" parts A–D and "The rule".

**A. Team leader** (line 11; add-on 5; description A)
- **R-A1** The main agent splits work among helpers that work in parallel on components of the same application.
- **R-A2** If possible, it also coordinates separate sessions on the same project.
- **R-A3** Helpers can talk to each other.
- **R-A4** The human guides the main agent and stays in charge.
- **R-A5** Instructions reach every helper word for word, unchanged.
- **R-A6** The team works without hallucination and does not invent anything.
- **R-A7** It involves the project map (B) to understand the code structure.

**B. Project map** (lines 11, 22; add-ons 1, 4; description B)
- **R-B1** Recursive, code-level structure understanding. Done in plan 1: `project-graph`.
- **R-B2** Works on the code of anyone who installs it. Done in plan 1.
- **R-B3** Coding patterns and "coding way" (style).
- **R-B4** A bird's-eye view for each old and new session, so context stays the same across sessions. Delivered through D's saved map and digest; running the scan stays on demand (D-20).
- **R-B5** Packaged for npm and pip, and included in the skill as a tool. Publishing is the owner's action (D-05).

**C. Question format** (line 14; add-ons 3, 8; description C)
- **R-C1** When Claude or a helper must ask the human something because of an ambiguity, it always uses the same format.
- **R-C2** The user confirms the format once ever, at first skill load. It is saved as a setting in D, and later sessions don't ask again.
- **R-C3** It holds across sessions.
- **R-C4** Every question and answer is saved as a human decision in D.

**D. Project diary** (lines 14, 16; add-ons 2, 7; description D)
- **R-D1** A single point of storage (D-19).
- **R-D2** Checkpoints stored as event sourcing. A new session reads them and gets the entire context.
- **R-D3** Stores artifacts and the complete trail of who did what and when, in sequence, with time.
- **R-D4** Context without re-verifying, hallucinating or digressing. Each checkpoint stores its git commit; recheck only what changed since then.
- **R-D5** The chain of questions and answers is stored as decisions made by humans.
- **R-D6** Usable by different sessions and agents without explaining things again.
- **R-D7** Decisions and settings are noted, so a new session just reads them.
- **R-D8** Reading is fast even when the diary grows large: a script processes it into a structured format.
- **R-D9** The user decides whether a new session reads the memory.

**Rule and fit**
- **R-X1** No invented or falsified data (applies to everything).
- **R-F1** C's answers are stored in D. B gives A and D the picture of the code. A uses all of them.

---

## 5. Verified facts (Claude Code docs fetched 2026-12-02; re-check in Phase 0)

Sources:
- [PL] https://code.claude.com/docs/en/plugins
- [PR] https://code.claude.com/docs/en/plugins-reference
- [MK] https://code.claude.com/docs/en/plugin-marketplaces
- [LD] https://code.claude.com/docs/en/plugins/loading
- [HK] https://code.claude.com/docs/en/hooks
- [HG] https://code.claude.com/docs/en/hooks-guide
- [SA] https://code.claude.com/docs/en/sub-agents
- [AT] https://code.claude.com/docs/en/agent-teams
- [SK] https://code.claude.com/docs/en/skills

**Plugins**
- **Layout** [PR]:
  - `.claude-plugin/plugin.json` holds only the manifest. Everything else goes at the plugin root:
    - `skills/<name>/SKILL.md`
    - `agents/*.md`
    - `hooks/hooks.json`, which needs a top-level `"hooks"` key or it fails to load
    - `bin/`, whose files are "on the Bash tool's `PATH` while the plugin is enabled"
  - A root `SKILL.md` loads as a single skill only when there is no `skills/` folder.
- **Manifest:** `name` is the only required field (kebab-case).
  - Names starting with `claude-`, `anthropic-` or `cc-plugin-` are refused.
  - The validator warns without `version`, `description` or `author`.
  - `license` takes an SPDX identifier.
  - `dependencies` lists other plugins, not npm packages. [PR]
- **Variables** [PR]:
  - `${CLAUDE_PLUGIN_ROOT}` is the installed version's folder. Don't write state there; it changes on update.
  - `${CLAUDE_PLUGIN_DATA}` is `~/.claude/plugins/data/<id>/`. It is kept across updates and deleted on uninstall unless `--keep-data` is used.
  - `${CLAUDE_PROJECT_DIR}` is the project root.
  - All three are exported to hook processes. They are NOT in the environment of commands Claude runs through the Bash tool. They are substituted inline in skill and agent bodies.
- **Namespacing:** plugin skills run as `/agent-context-skill:<skill>`; plugin agents are `agent-context-skill:<agent>`. [PR, SK]
- **Plugin subagents** ignore their own frontmatter `hooks`, `mcpServers` and `permissionMode`. [SA]
- **npm dependencies** [LD]:
  - On install or update, Claude Code installs packages from the plugin's own `package.json`, but only when a supported lockfile is present (`package-lock.json` with lockfileVersion 2 or 3).
  - Every dependency must be a registry package pinned to an exact version.
  - The install uses `--ignore-scripts` and has a 60-second timeout.
  - Plugins loaded in place (`--plugin-dir`, local-path marketplaces) are NOT installed: install them yourself.
  - Fallback: install from a hook into `${CLAUDE_PLUGIN_DATA}`.
- **Testing:** `claude --plugin-dir <folder>`, `/reload-plugins`, `claude plugin validate <folder>` (`--strict`), `claude plugin details <name>`. [PR, LD]
- **Marketplace:** `.claude-plugin/marketplace.json` needs `name`, `owner` and `plugins` (each entry `name` + `source`). A relative source looks like `"./plugins/x"`.
  - Add one with `claude plugin marketplace add <path or owner/repo>`; install with `claude plugin install <plugin>@<marketplace>`.
  - The entry name must equal the manifest name.
  - The exact source string for a plugin at the marketplace root was not stated in what was read (see the marketplace-reference page). [MK]

**Hooks** [HK, HG]
- **Events used here:**
  - `SessionStart` (matchers `startup`, `resume`, `clear`, `compact`, `fork`; accepts only `command` and `mcp_tool` hooks, so use `command`)
  - `UserPromptSubmit`
  - `PostToolUse` and `PostToolUseFailure` (matcher = tool name)
  - `SubagentStart`, `SubagentStop`, `Stop`, `SessionEnd`
  - `TaskCreated`, `TaskCompleted`, `TeammateIdle`
- **Common input on stdin:** `session_id`, `transcript_path`, `cwd`, `hook_event_name`, `permission_mode` (not on every event), `prompt_id`.
  - Inside a subagent there are also `agent_id` and `agent_type`.
  - There is no timestamp and no user field; the hook must add the time itself.
  - Plugin hooks also run inside subagents.
- **Event fields:**
  - `PostToolUse`: `tool_name`, `tool_input`, `tool_response` (schema depends on the tool), `tool_use_id`, optional `duration_ms`.
  - `UserPromptSubmit`: `prompt`. It also fires for scheduled tasks, background-subagent reports and cross-session messages, so the prompt is not always typed by a human.
  - `SubagentStop`: `agent_id`, `agent_type`, `agent_transcript_path`, `last_assistant_message`.
  - `Stop`: `last_assistant_message`, `stop_hook_active`.
  - `SessionStart`: `source`.
  - `SessionEnd`: `reason`.
- **AskUserQuestion:**
  - `tool_input.questions` holds 1–4 questions, each with `question`, `header`, `options` (`label`, `description`) and `multiSelect`.
  - `tool_input.answers` is not set by Claude.
  - The `PostToolUse` `tool_response` for AskUserQuestion is NOT stated in the docs, so it must be observed (Phase 5).
- **Adding context:**
  - `{"hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"..."}}`, or plain stdout on exit 0 for `SessionStart` / `UserPromptSubmit`.
  - Cap: 10,000 characters. Above that, Claude gets only a file path and a 2,000-character preview.
  - Write context as factual statements, not "system commands".
- **Exit codes:** 0 = success. 2 = block (only on events that can block). Anything else = a non-blocking error.
- **Configuration:**
  - Exec form `{"type":"command","command":"node","args":["${CLAUDE_PLUGIN_ROOT}/..."]}` runs with no shell. On Windows exec form needs a real `.exe` (`node.exe` qualifies).
  - Default timeout is 600 s. `SessionEnd` hooks share a 1.5 s budget, which a per-hook `timeout` can raise up to 60 s.
  - Matching hooks run in parallel. `async: true` exists for command hooks.
- **Security:** command hooks run with the user's full permissions.

**Subagents** [SA]
- Definition: a Markdown file with frontmatter. `name` and `description` are required. Other fields include `tools`, `disallowedTools`, `model`, `skills`, `isolation: worktree`, `background`, `maxTurns`, `effort` and `color`.
- The task a subagent receives is "the delegation prompt Claude writes": Claude "composes" and "summarizes" it. The body of the agent file is its system prompt, delivered as written.
- `AskUserQuestion` is removed from subagents even if listed.
- Subagents may spawn subagents up to 3 levels deep; this is disabled by omitting or disallowing `Agent`.
- "At least 20" can run at once by default (`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` changes it).
- `SendMessage` between named subagents needs agent teams enabled.
- Worktree isolation branches from the default branch, not the parent's HEAD.

**Agent teams** [AT]
- Experimental and disabled by default. Enabled with env `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`.
- Interactive only (no `-p`). One team per session. No nested teams.
- Teammates message by name with `SendMessage`. There is a shared task list.
- "Two teammates editing the same file leads to overwrites."

**Skills** [SK]
- Useful frontmatter: `name`, `description`, `when_to_use`, `disable-model-invocation`, `user-invocable`, `allowed-tools`, `arguments`, `shell`, `hooks`.
- Substitutions: `$ARGUMENTS`, `${CLAUDE_SESSION_ID}`, `${CLAUDE_SKILL_DIR}`, `${CLAUDE_PROJECT_DIR}`, `${CLAUDE_PLUGIN_ROOT}`, `${CLAUDE_PLUGIN_DATA}`.
- Dynamic injection with `` !`command` ``:
  - A failing command aborts the whole skill invocation (append `|| true`).
  - Commands that aren't allowed abort unless pre-approved via `allowed-tools`.
  - On Windows, `shell: bash` needs Git Bash.
- Keep `SKILL.md` under 500 lines.

**This machine (2026-12-01, `EXECUTION_PLAN.md` section 3):** Node v24.18.0, npm 11.16.0, Python 3.14.6, Git Bash present; no JDK, Go, Cargo or rust-analyzer.

**Repository at plan time:** commit `266b124` (all of plan 1), clean tree; 36 project-graph tests (34 pass; Java fails without a JDK; Rust skipped).

---

## 6. Target design

### 6.1 Repository layout (repo root = npm package root = plugin root)

```
.claude-plugin/plugin.json         plugin manifest (Phase 2)
.claude-plugin/marketplace.json    local marketplace for testing (Phase 11)
skills/project-map/SKILL.md        B (moved from root SKILL.md, plus conventions) (Phases 2-3)
skills/ask-format/SKILL.md         C (Phase 7)
skills/ask-format/FORMAT.md        C: the question format, versioned (Phase 7)
skills/project-diary/SKILL.md      D (Phase 6)
skills/team-lead/SKILL.md          A (Phase 9)
agents/helper.md                   A: helper agent (Phase 9)
hooks/hooks.json                   D: automatic recording (Phase 5)
hooks/record.js                    D: single hook entry point (Phase 5)
bin/agent-context-skill            POSIX launcher on the Bash tool PATH (Phase 2)
bin/agent-context-skill.js         existing npm bin
cli/                               existing command registry (+ new commands)
scripts/project-graph/             existing (B), unchanged except D-21
scripts/project-conventions/       B: patterns and style (Phase 3)
scripts/project-diary/             D: store, events, compaction, digest, settings (Phase 4)
scripts/team/                      A: tasks, messages, verification (Phase 8)
python/                            pip launcher (version/LICENSE updates only)
```

Dependency direction (one-way):
- `cli` → `scripts/*`
- `project-conventions` → `project-graph` (scanner and parser reuse)
- `team` → `project-diary`
- `hooks/record.js` → `project-diary`
- `project-graph` imports nothing outside itself (D-03 stays).

### 6.2 Diary store (D-19, DF-1, DF-2)

```
<AGENT_CONTEXT_SKILL_HOME or ~/.agent-context-skill>/
  projects/<project-id>/
    project.json                     id, display name, roots seen, git common dir, created
    events/<session_id>/<agent>.jsonl   append-only; <agent> = agent_id or "main"
    blobs/<sha256>                   exact texts (task instructions, messages), content-addressed
    maps/<commit>-<modes>.json       saved project-graph / conventions outputs (D-20)
    state/state.json                 compacted state + per-file read offsets
    state/digest.md                  precomputed digest for session start (size-capped)
```

- One file per session and agent avoids concurrent writers on one file. Phase 4 must still prove that parallel appends never corrupt lines on Windows. If they do, use a lock file (exclusive create) and record the change.

### 6.3 Event record (schema version 1; one JSON object per line)

```
{ "v":1, "id":"<uuid>", "ts":"<ISO-8601 UTC with ms>", "seq":<n per file>,
  "project":"<project-id>", "session_id":"...", "agent_id":null|"...", "agent_type":null|"...",
  "actor":"user"|"claude"|"helper"|"system", "type":"<type>", "data":{...} }
```

Types:
- `session.start`, `session.end`, `prompt`, `turn.end`
- `file.change` (artifact record, DF-3), `command`, `tool.failure`
- `subagent.start`, `subagent.stop`
- `question.asked`, `decision`, `setting.set`
- `checkpoint` (with `commit`, `branch`, `dirty` files)
- `map.saved`
- `task.created`, `task.claimed`, `task.updated`, `message`
- `memory.load` (the user's choice)

Rules for the record:
- The `data` fields come only from the hook input, git or the filesystem.
- Long text is stored in full in `blobs/` and referenced by hash. The size limit is a constant.

### 6.4 Commands (registered in `cli/commands.js`; all JSON on stdout, errors as `agent-context-skill: <message>`)

Existing:
- `map`

New:
- **B:** `conventions [path]`
- **D, `diary` group:**
  - `status`, `digest`, `compact`
  - `checkpoint "<summary>"`
  - `decide` (fallback decision record)
  - `setting get|set <key> [value]`
  - `save-map [--structure] [--imports] [--symbols] [--conventions] [path]` (runs only when the user asked, D-20)
  - `log [--since <time|event>] [--type <t>] [--agent <id>]`
- **A, `team` group:**
  - `task create --owner <name> --paths <globs>`, reading the exact instruction text from stdin
  - `task get <id>`, which prints the exact text and verifies its SHA-256
  - `task update <id> --status <s>`
  - `send --to <name>` (text from stdin)
  - `inbox --for <name>`
  - `verify <task-id>`, which lists the recorded events of the agent that claimed the task

### 6.5 How each requirement is met (summary; details in the phases)

- **R-A5 (word for word):**
  - The lead stores the instruction text with `team task create`; the diary keeps it immutable, addressed by hash.
  - The helper's delegation prompt only names the task ID and hash.
  - The helper's fixed system prompt (`agents/helper.md`) makes it run `team task get <id>`, check the hash, and act only on that text.
- **R-A6 (no hallucination):**
  - Helpers must report evidence (files, commands, outputs).
  - The lead runs `team verify <task-id>` and compares the helper's claims with what the hooks recorded for that helper's `agent_id`.
  - Anything not recorded is reported as unverified.
- **R-A2 and R-A3 (sessions, talking):** the `team` channel lives in the central diary, so helpers in the same session, in worktrees, and in other sessions on the same project all reach it.
- **R-C1 and R-C4:**
  - Subagents cannot use AskUserQuestion. Helpers return questions to the lead in the C format, and the lead asks the user with AskUserQuestion in the same format.
  - The answer is recorded as a `decision`, by the hook if the observed `tool_response` contains it (Phase 5), else by `diary decide`.
- **R-D9 and DF-4:** the `SessionStart` hook follows the `memory.load` setting.
- **R-D8:**
  - Compaction is incremental: it reads only bytes after the saved offsets.
  - The digest is precomputed and capped below the 10,000-character hook limit.
  - Phase 4 measures this with a large synthetic event set, clearly labelled as test data.

---

## 7. Phases

Use the format below. Fill in "Work done" with facts: commands run, numbers seen, files touched. Change `[ ]` to `[x]` only when "Completion" is actually met.

- [x] **Phase 0: Verify facts and confirm defaults**
  - Previous phase: plan 1 complete (`266b124`).
  - `git status` must be clean and HEAD `266b124`, or later commits explained in Work done. `npm test` must give the section 5 result.
  - Re-read the docs pages in section 5 and confirm every fact used. Also read the marketplace-reference page (source string for a plugin at the marketplace root) and the `hooks` part of the plugins components page. Record differences.
  - Record `claude --version`, and check that `claude plugin validate` exists.
  - Ask the owner ONE question: keep defaults DF-1 to DF-10 as written (yes, or list changes). Record the answer.
  - Completion: facts confirmed or corrected; owner answer recorded.
  - Work done (2026-12-02):
    - Repo: HEAD `266b124`, clean except the untracked `EXECUTION_PLAN_2.md`. `npm test`: 36 tests, 34 pass, 1 fail (Java, no JDK), 1 skipped (Rust). Matches section 5.
    - Docs: the section 5 pages were fetched earlier on 2026-12-02 in the session that wrote this plan. Also read: plugins/marketplace-reference and plugins/components.
      - A plugin at the marketplace root uses `"source": "./"` ("`\".\"` on its own means the root itself").
      - `bin/` files are on the PATH of the Bash tool and of the PowerShell tool outside the sandbox.
      - Plugin agents ignore `permissionMode`, `hooks`, `mcpServers` and `initialPrompt`.
      - Marketplace entry `strict` (default true) only matters if the entry declares components.
      - Hook exec form `{"command":"node","args":["${CLAUDE_PLUGIN_ROOT}/..."]}` is documented for Node scripts.
    - `claude --version` → `2.1.318 (Claude Code)`. `claude plugin validate` exists. Not usable on this version: manifest `engines` (needs 2.1.323) and `network` (needs 2.1.328).
    - Defaults DF-1..DF-10: they were listed to the owner in chat, and the owner replied "OK START BUILDING IT" (2026-12-02). Recorded as confirmed, unchanged.


- [x] **Phase 1: Leftovers from plan 1**
  - Previous phase: Phase 0.
  - D-21: set `fast-xml-parser` to `5.12.1` (exact) in `package.json`, then run `npm install` and `npm audit`. `npm test` must equal the section 5 result. If any test result changes, revert and tell the owner.
  - Phase 5 of plan 1 (behavior check) used a fixture without `pom.xml`. Add one (from the owner's test sources, not invented) and confirm identical output before and after the update.
  - Add `python/LICENSE` (the same MIT text as the root) and make sure the wheel and sdist include it.
  - Completion: update verified, or reverted with the reason recorded.
  - Work done (2026-12-02):
    - D-21: `fast-xml-parser` 5.11.2 → 5.12.1 (exact). `npm install` → "changed 1 package"; `npm audit` → 0 vulnerabilities (was 1 low).
    - `npm test`: 36 tests, 34 pass, 1 fail (Java), 1 skipped (Rust), the same as before.
    - Behavior check with `pom.xml`: the fixture is the object literal of the owner's test "scanner includes hidden/source files…" in `scripts/project-graph/tests/scanner.test.js` (19 files, including `java/pom.xml` with `<build><directory>compiled`), extracted by a script, not retyped. `map --structure --imports --symbols` output before and after the update is byte-identical (`cmp`): 11 nodes, 10 edges.
    - `python/LICENSE` = copy of the root MIT `LICENSE`. `python/pyproject.toml` got `license-files = ["LICENSE"]`. `pip wheel ./python --no-deps` → `agent_context_skill-0.1.0-py3-none-any.whl` contains `agent_context_skill-0.1.0.dist-info/licenses/LICENSE`. The sdist check is in Phase 11. Build leftovers were removed.


- [x] **Phase 2: Plugin skeleton and install path (R-B5)**
  - Previous phase: Phase 1.
  - Create `.claude-plugin/plugin.json`:
    - `name` `agent-context-skill`, `version` 0.2.0 (DF-10), `description`
    - `author` `{ "name": "Naveen Kumar" }`, `license` `MIT`, `keywords`
  - Bump `package.json` and the pip launcher to 0.2.0. Add one version check covering all three files.
  - Move the root `SKILL.md` to `skills/project-map/SKILL.md` and set its frontmatter `name: project-map`. Keep the D-11 / D-16 on-demand text. Update the npm `files` list.
  - Create `bin/agent-context-skill`: a POSIX `sh` launcher that runs `node "<dir of this script>/agent-context-skill.js" "$@"`.
    - Verify it works from Git Bash on this machine with the executable bit set in git (`git update-index --chmod=+x`).
    - `bin/agent-context-skill.js` will also be on PATH; that is acceptable, so record it.
  - Measure Claude Code's dependency install conditions: run `npm ci --ignore-scripts` in a fresh temp copy with an empty npm cache, time it, then run the tests there.
    - If the time is over 45 s (constant margin under the 60 s limit), or the tests fail without install scripts, STOP and ask the owner. The fallback from section 5 is a hook install into `${CLAUDE_PLUGIN_DATA}`.
  - Run `claude plugin validate .` (and `--strict`); it must pass.
  - Ask the owner to run `claude --plugin-dir "D:\Naveen-Projects\Skills\agent-context-skill"` and confirm:
    - `/agent-context-skill:project-map` is listed
    - the Bash tool can run `agent-context-skill --version` (→ 0.2.0)
  - Completion: plugin validates, and the skill and command are available in a real session.
  - Work done (2026-12-02):
    - `.claude-plugin/plugin.json`: `name` agent-context-skill, `version` 0.2.0, `description`, `author` (name, email), `license` MIT, `keywords`. `package.json` and `python/.../constants.py` were set to 0.2.0.
    - New `tests/version.test.js` (root) checks that plugin.json, package.json and the pip constant share one version and name. `npm test` now runs `tests/*.test.js scripts/*/tests/*.test.js`.
    - `git mv SKILL.md skills/project-map/SKILL.md`; frontmatter `name: project-map` (body unchanged). npm `files`: removed `SKILL.md`; added `.claude-plugin` and `skills`.
    - `bin/agent-context-skill`: `sh` launcher (`exec node "$(dirname "$0")/agent-context-skill.js" "$@"`), executable bit set in git (`update-index --chmod=+x`).
    - Added `bin/agent-context-skill.cmd` (CRLF) for the PowerShell tool, which the docs say also gets `bin/` on PATH outside the sandbox. `.gitattributes` got `*.cmd text eol=crlf`.
    - Both launchers print `0.2.0` (Git Bash and `cmd /c`). `bin/agent-context-skill.js` is also on PATH; this was accepted and recorded.
    - `npm test`: 39 tests, 37 pass, 1 fail (Java), 1 skipped (Rust). The Python version unittest is OK.
    - `claude plugin validate .`: "✔ Validation passed", with one listing warning (`ICON_MISSING`: an icon is only for the plugin directory listing) and advice to add a marketplace install line to the README (Phase 10). `--strict`: passed.
    - Install conditions: in a temp copy without `node_modules`, `npm ci --ignore-scripts` with an empty npm cache → exit 0 in 12.1 s (limit 45 s), 105 MB. Tests there: 39 / 37 pass / 1 fail (Java) / 1 skipped.
    - `claude --plugin-dir <repo> plugin details agent-context-skill` → `Skills (1) project-map`, about 112 tokens always-on.
    - Real session, headless instead of an owner-run session: `claude -p --plugin-dir <repo> --allowedTools "Bash(agent-context-skill *)" --output-format stream-json`, run in a scratch folder. The init event lists the skill `agent-context-skill:project-map`. The transcript shows `TOOL_USE Bash {"command":"agent-context-skill --version"}` → `TOOL_RESULT "0.2.0"`.


- [x] **Phase 3: Coding patterns and style (R-B3)**
  - Previous phase: plugin skeleton working.
  - New internal script `scripts/project-conventions/` and command `agent-context-skill conventions [path]`. It reuses project-graph's scanner, exclusions and tree-sitter parsing through their existing modules; it doesn't copy them.
  - Output JSON: `{ schemaVersion, project, declared, observed, coverage, limits }`.
  - **`declared`:** facts read from configuration files, never executed. Unparseable or code-based configs are reported as "present, not read".
    - `.editorconfig`
    - Prettier config files and the `prettier` key in `package.json`
    - ESLint config file presence
    - `package.json` `type`, test script, and test/lint/format tools in dependencies
    - `tsconfig.json` `strict` and `module`
    - `pyproject.toml` `[tool.black]`, `[tool.ruff]`, `[tool.isort]`, `[tool.pytest]`; `setup.cfg` `[flake8]`
    - `rustfmt.toml`
    - Java `checkstyle*.xml` presence
  - **`observed`:** measured per language over scanned source files:
    - indentation (tabs/spaces and most common width), line endings, final newline
    - line length (max and 95th percentile)
    - JS/TS quote style and semicolons
    - module system (`import` vs `require` counts)
    - declaration naming style per kind (camelCase, PascalCase, snake_case, UPPER_CASE)
    - file-name style
    - test file naming and location
  - Each observed item reports: `value`, `share`, `counts`, and up to 3 `file:line` examples.
  - If the top share is below a threshold (constant, default 0.8), `value` is `"mixed"`. Never state a convention without counts.
  - `limits` says plainly that design or architecture patterns are not detected (DF-8).
  - Tests: fixtures for each language and each check, including "mixed" and "no files" cases. Behavior is read-only, like project-graph (never writes into the project).
  - Update `skills/project-map/SKILL.md`: `conventions` also runs only when the user asks (D-20), with how to read its output. Update the README and an `ARCHITECTURE.md` for the new script.
  - Completion: tests pass; running it on this repository and on `D:\Naveen-Projects\Node\MindTree` (read-only) gives output whose numbers you check by hand on 2 items each.
  - Work done (2026-12-02):
    - New `scripts/project-conventions/lib/`:
      - `constants.js`: all thresholds, patterns and file lists.
      - `aggregate.js`: `Tally` with counts, up to 3 examples per value and the 0.8 threshold; `LengthStats`.
      - `declared.js`: one reader per configuration kind. Uses project-graph `readConfig`, `jsonc-parser` for extension-less `.prettierrc`/`.eslintrc`, and a small INI parser.
      - `observed/text.js`, `observed/syntax.js`, `observed/naming.js`, `observed/tests.js`, `service.js`, `cli/run.js`.
      - Reuse through existing modules, nothing copied: project-graph `scanner.scan`, `configuration.readConfig`, `languages/syntax` (`parse`, `walk`, `field`) and `languages/symbols.extract`.
      - project-graph files are unchanged.
    - The `conventions` command is registered in `cli/commands.js`; its summary is in `cli/constants.js`.
    - Tests: `scripts/project-conventions/tests/observed.test.js` (9) and `declared.test.js` (3), 12/12 pass.
      - Covered: indentation, line endings, final newline, line length, `mixed` below the threshold, JS quotes (skipping strings that contain quotes and JSX attributes), semicolons (for-loop heads and exported declarations handled), module system, Python quotes (docstrings skipped, prefixes allowed), naming per kind in Python/JS/Go/Rust (dunders skipped, single words left out of the share), file names, test patterns and locations, an empty project, all declared readers, read-only (hashes and listings unchanged), and the CLI.
    - Full `npm test`: 51 tests, 49 pass, 1 fail (Java, no JDK), 1 skipped (Rust).
    - Run on this repository (68 supported files: JS 60, Python 7, Java 1). Hand checks:
      - JS quotes `{single: 1799, double: 1}`. The one double-quoted example, `cli/constants.js:16`, was a string written in this phase; it was changed to single quotes to match the repo.
      - Python indentation width `{4: 27}`, example `python/src/agent_context_skill/cli.py:13`; confirmed by `cat -A` (4 spaces).
    - Run on `D:Naveen-ProjectsNodeMindTree` (read-only; `git status --porcelain --ignored` identical before and after, HEAD `adc1201e`). Hand checks:
      - Max line length 624 at `public/analysis.js:123`; `awk` gives length 624.
      - Module system `{commonjs: 57}` out of 58 JS files. `git ls-files` + grep: no file has ESM `import`/`export`, and only `public/analysis.js` has no `require`/`module.exports`.
    - Docs:
      - `skills/project-map/SKILL.md`: description covers both tools (463 characters); new "Coding conventions" section (on demand, D-20; how to read `value`/`share`/`counts`/`examples`; quote counts, never state a convention without them); 98 lines.
      - README section with the exact `conventions --help` output.
      - New `scripts/project-conventions/ARCHITECTURE.md`.
      - npm `files` adds `scripts/project-conventions/lib` and its ARCHITECTURE.md.


- [x] **Phase 4: Diary core (R-D1 to R-D3, R-D7, R-D8)**
  - Previous phase: conventions done.
  - `scripts/project-diary/`: store layout (6.2), project identity (DF-2), event writer (6.3), blobs, settings, checkpoints, the decision fallback, compaction, digest and log query. Plus the `diary` commands (6.4).
  - **Checkpoint:** records HEAD commit, branch and dirty files. `diary status` and the digest list the files changed since the last checkpoint (`git diff --name-only <commit>..HEAD` plus uncommitted), so a session rechecks only those (R-D4).
  - **Compaction:**
    - Incremental, using byte offsets per events file.
    - Builds `state.json`: decisions in order, current settings, last checkpoint, open tasks, an artifact index (latest record per path), the last saved map, and session list.
    - Builds `digest.md`:
      - Capped at a constant below 10,000 characters (default 8,000).
      - Most important first: settings, decisions, last checkpoint and changes since then, open tasks, last map summary, recent activity.
      - Every line names its event ID or source, so a reader can trace it.
      - No language-model summarizing.
  - **Tests:**
    - Concurrency: N parallel processes appending to the same and to different files; no broken lines.
    - Worktree identity: two worktrees of a temp repository map to one project ID.
    - Non-git folder.
    - Digest cap.
    - Incremental compaction gives the same result as a full rebuild.
  - **Performance:** generate a large synthetic event set (labelled synthetic, for example 100,000 events) and measure full compaction, incremental compaction after 100 new events, and digest read. Record the numbers. Incremental plus read must be under 1 s (constant); otherwise STOP and report.
  - Completion: all tests pass; performance numbers recorded.
  - Work done (2026-12-02):
    - New `scripts/project-diary/lib/`:
      - `constants.js`
      - `identity.js`: diary home from `AGENT_CONTEXT_SKILL_HOME`, else `~/.agent-context-skill`. Project identity is found by walking up to `.git` with plain filesystem reads (folder, or worktree `gitdir:` file + `commondir`); no git process is started.
      - `store.js`: `ProjectStore` with `ensure` (`project.json` lists every working-tree root seen), content-addressed blobs (exclusive create; verified on read), inline text vs blob (2,000-character limit, 200-character preview), and `append` (one `appendFileSync` per event line into `events/<session>/<agent>.jsonl`).
      - `git.js`: HEAD read from files; `status --porcelain -z`, `diff --name-only`, `rev-list --count`; content hashes.
      - `compact.js`: incremental by byte offset, complete lines only; events sorted by time; "latest" values compared by timestamp; atomic `state.json` replace with retries on Windows rename errors.
      - `digest.js`: character budget, nothing dropped silently ("… N more: <command>"); each entry line carries its 8-character event ID.
      - `service.js`: the `Diary` class.
      - `cli/run.js`.
    - The `diary` command is registered in `cli/commands.js` and `cli/constants.js`. Actions: status, digest, compact [--full], checkpoint, decide, setting get|set, memory, save-map, log, blob.
    - **Plan vs code differences:**
      - (a) Event records have no `seq` field. Counting lines on every append would grow with file size and is not safe with concurrent writers. Order is `ts`, then the append order within a file.
      - (b) Added `checkpoint.dirtyHashes`: SHA-256 of up to 500 files that are uncommitted at the checkpoint. Without them, the "changed since" list wrongly included files that were already uncommitted and unchanged since the checkpoint. (Seen in a smoke test on this repo: 35 files listed, all unchanged after the checkpoint → 0 after the fix.)
      - (c) Added `memory` and `blob` actions: the R-D9 choice recorder and full text of long entries.
      - (d) The repository branch is `feat/project-graph` (created by plan 1's session; `main` is at `5181848`), not `main` as section 5 / the header say.
    - Bug found by the tests: a long text could be stored before the diary folders existed (ENOENT). `putBlob` now creates its folder.
    - Tests: `scripts/project-diary/tests/diary.test.js`, 13/13 pass.
      - Real `git worktree add`: same ID; the common folder matches `git rev-parse --path-format=absolute --git-common-dir`; subfolder → same ID.
      - Folders without git.
      - 8 parallel processes × 150 appends, half into one shared file: 1,200 lines, all parse, 0 skipped.
      - Incremental equals a full rebuild (two sessions, a helper agent, setting last-write-wins).
      - A partial last line is held for the next run.
      - Settings validation.
      - Blobs.
      - Checkpoint commit equals `git rev-parse HEAD`; the digest lists only files changed after the checkpoint (a file already uncommitted and unchanged is left out).
      - Digest cap 8,000 and a 600-character budget; "40, last 15 shown"; "… N more".
      - Event IDs present; log filters; `save-map` (graph + conventions saved with the commit; the digest shows them).
      - CLI errors and the memory choice.
    - Full `npm test`: 64 tests, 62 pass, 1 fail (Java, no JDK), 1 skipped (Rust).
    - Performance with SYNTHETIC test events (a script in the session scratchpad; not project data): 100,100 events in 51 files, 26.1 MB.
      - Full compaction 175 ms.
      - After 100 new events: incremental 28 ms + digest 1 ms = 29 ms (limit 1,000 ms; folder without git, so no git time).
      - `state.json` 3,202 KB; digest 2,726 characters.


- [x] **Phase 5: Hooks: automatic recording and memory at session start (R-D2, R-D3, R-D6, R-D9)**
  - Previous phase: diary core done.
  - `hooks/record.js`: one entry point that reads stdin JSON and dispatches on `hook_event_name`.
    - Loads only Node built-ins and the diary modules.
    - Exits 0 on its own errors, writing them to a diary `errors.log`, so recording problems never block Claude.
    - Exec form in `hooks/hooks.json`: `command: "node"`, `args: ["${CLAUDE_PLUGIN_ROOT}/hooks/record.js"]`.
  - **Events and records:**

    | Event | Record |
    |---|---|
    | SessionStart | `session.start`, then memory handling below |
    | UserPromptSubmit | `prompt` (actor `user`, but flagged when it may not be human, per section 5) |
    | PostToolUse / PostToolUseFailure on `Write`, `Edit`, `NotebookEdit` | `file.change` (DF-3; the hash is read from disk after the change) |
    | PostToolUse / PostToolUseFailure on `Bash`, `PowerShell` | `command` |
    | PostToolUse on `Agent` | `subagent.start` details |
    | PostToolUse on `AskUserQuestion` | `question.asked` + `decision` |
    | PostToolUse on `Skill` | skill use |
    | SubagentStart / SubagentStop | `subagent.start` / `subagent.stop` |
    | Stop | `turn.end` with the git state |
    | SessionEnd | `session.end`, then compaction (timeout raised, within 60 s) |
    | TaskCreated / TaskCompleted / TeammateIdle | task events |

  - **Observe before parsing (no guessing):**
    - Add a raw-capture mode (env `AGENT_CONTEXT_SKILL_RAW_CAPTURE=1`, off by default) that saves each stdin payload to the scratch diary.
    - Ask the owner to start a test session with a scratch diary root, for example in PowerShell:
      `$env:AGENT_CONTEXT_SKILL_HOME="<scratch>"; $env:AGENT_CONTEXT_SKILL_RAW_CAPTURE="1"; claude --plugin-dir "D:\Naveen-Projects\Skills\agent-context-skill"`
    - In it, trigger each event: a prompt, a Write, an Edit, a Bash command, a failing command, a subagent, one AskUserQuestion answered by the owner, then a session end.
    - Save the payloads as test fixtures, with secrets and personal paths removed.
    - Write the parsers against these real fixtures. Record exactly where AskUserQuestion's answer appears. If it doesn't appear anywhere, decisions use `diary decide` (Phase 7), and the docs say so.
  - **SessionStart memory handling (DF-4):**
    - Run incremental compaction.
    - `never`: inject nothing.
    - `always`: inject the digest as `additionalContext`.
    - `ask` with a non-empty diary: inject a short factual note: the diary exists, with N events, the last checkpoint, and the setting `memory.load=ask`. The `project-diary` skill tells Claude to ask the user with AskUserQuestion in the C format before other work. If the answer is load, Claude runs `agent-context-skill diary digest`. "Always" and "never" are saved with `diary setting set` (recorded as `setting.set`). The choice is recorded as `memory.load`.
    - Measure hook time per event. Recording must stay under 200 ms (constant) on this machine; record the numbers.
  - Tests: feed every fixture through `record.js` and check the resulting events.
  - Manual check in a real session: the owner's session (scratch root) produces the expected event files, and a second session follows `ask`, `always` and `never` correctly.
  - Completion: every event type recorded from real payloads; memory choice works in a real session.
  - Work done (2026-12-02; NOT complete, see the last item):
    - Raw capture first: `hooks/hooks.json` registers SessionStart, UserPromptSubmit, PostToolUse / PostToolUseFailure (Write|Edit|NotebookEdit|Bash|PowerShell|Agent|AskUserQuestion|Skill[|TaskCreate|TaskUpdate]), SubagentStart / SubagentStop, Stop, SessionEnd, TaskCreated / TaskCompleted / TeammateIdle. All are exec form: `node ${CLAUDE_PLUGIN_ROOT}/hooks/record.js`.
      - A headless session (`claude -p --plugin-dir <repo>`, scratch git repo, scratch diary home, `AGENT_CONTEXT_SKILL_RAW_CAPTURE=1`) did Write, Edit, Bash, a failing Bash (`exit 3`) and a general-purpose subagent that ran Bash. It captured 12 payloads.
      - Observed: Bash `tool_response` = `{stdout, stderr, interrupted, isImage, noOutputExpected}`, with no exit code. A failure arrives as `PostToolUseFailure` with `error: "Exit code 3"`. Write gives `type: "create"`; Edit gives `oldString`/`newString`/`structuredPatch`. Agent `tool_response` has `agentId`, `agentType`, `status`, `toolsUsed`, `content[]`, and `tool_input.prompt` is the exact delegation text. Tool events inside the subagent carry `agent_id` and `agent_type`. SessionStart has `source`; SessionEnd `reason: "other"`.
      - Saved as fixtures in `scripts/project-diary/tests/fixtures/hooks/` (`01`..`12`), with personal paths replaced by `{{PROJECT}}`, `{{HOME}}` and `{{PROJECT_SLUG}}`. Grep for the user name → 0 files.
    - Recorder:
      - `hooks/record.js` (thin entry; exit 0 always; errors go to `<diary home>/errors.log`).
      - `scripts/project-diary/lib/hooks.js` (handlers built from the observed shapes):
        - file.change: project-relative path, op, SHA-256 and size read from disk.
        - command: command, description, stdout/stderr, at most 20,000 characters with a truncation note.
        - tool.failure.
        - tool.use for Agent: delegation prompt, delegated agent id/type, result.
        - question.asked + decision for AskUserQuestion, if answers appear.
        - subagent.start/stop; turn.end with HEAD from files; session.end + compaction.
      - Actor is `helper` when `agent_id` is present.
      - HOOK constants were added to `constants.js`. compact.js now tracks events and the memory choice per session.
    - SessionStart memory handling: `never` → nothing; `always` → digest; `ask` with events from elsewhere → a 3-line factual note pointing to `/agent-context-skill:project-diary`. A session that chose `this-time` or `always` gets the digest again on `compact` or `resume`.
    - `UserPromptSubmit` prompts are recorded with actor `user`. Plan difference: no reliable field marks non-human prompts (scheduled tasks, background reports, cross-session messages), so they are not flagged. The skill and README state that prompt events include those.
    - Tests: `scripts/project-diary/tests/hooks.test.js`, 4/4 pass.
      - All 12 real fixtures through the real `record.js`: expected event types, relative path, hash of `beta
`, the helper command attributed to `a7650cf7bb4150f48` as `helper`, the failure text, the delegation prompt equal to the fixture, and no errors.log.
      - ask / always / never at session start; reload after compaction only for the session that chose to load.
      - A broken payload exits 0 and is logged.
      - Hook process time per event: 47–56 ms (limit 200 ms).
    - Real headless sessions (scratch repo and home):
      - (1) Write + `diary checkpoint` → session.start, prompt, file.change (create plan.txt), checkpoint (commit `f0ea96b`), command, turn.end, session.end. errors.log not created.
      - (2) With `memory.load=ask` (default), Claude quoted the 3-line note verbatim from "SessionStart hook additional context".
      - (3) After `diary memory always`, Claude quoted the digest, including the checkpoint "wrote plan.txt with marker kiwi-42". That text exists only in the diary; tools were disabled.
    - NOT DONE: AskUserQuestion. The PostToolUse payload with the user's answer can only be produced in an interactive session where the owner answers. The answer parser (`answersOf`: `tool_response.answers` or `tool_input.answers`) is not yet confirmed by a real payload. It is in the owner session list (Phase 9).


    - Owner session (2026-12-02, interactive, `--plugin-dir`, scratch project `owner-test/proj` and scratch home; raw capture on), evidence from the diary:
      - The real AskUserQuestion PostToolUse payload has `tool_response` keys `questions, answers, annotations`; `tool_response.answers` and `tool_input.answers` map question text → selected label (raw capture `1796228071494-…`). `answersOf` reads it as written.
        - Saved as fixture `13-PostToolUse-AskUserQuestion.json` (scrubbed). New test: becomes `question.asked` plus `decision` by the user, source `hook`.
        - Decisions recorded by the hook: format confirmation, task split approval, currency question, memory choice.
      - Gap found by the owner: with `memory.load=ask`, Claude answered the first message without asking about the diary. The SessionStart note only described the setting.
        - Fix: the note now states that, by the user's setting, the first step is to ask (options and record command included), and `UserPromptSubmit` repeats it until this session records a choice (`pendingMemoryNote`). Test added.
        - Headless re-check on a copy of the owner's diary: Claude asked "Should I load the project diary for this session?" first.
        - Owner retest: session `846b5ea3` asked first; the owner chose "Always load" → `memory.load=always` (16:25:19Z). The next session `46d35076` got the digest automatically (`digest.md` written 16:25:39Z, its start) and asked nothing.
    - `npm test`: 87 tests, 85 pass, 1 fail (Java, no JDK), 1 skipped (Rust).
- [x] **Phase 6: `project-diary` skill (R-D2, R-D4, R-D7)**
  - Previous phase: hooks working.
  - Write `skills/project-diary/SKILL.md`:
    - It is model-invocable.
    - It says when to make a checkpoint (at milestones, or when the user asks), how to read the digest, and to recheck only the files changed since the last checkpoint.
    - It says that diary entries are facts recorded by hooks and must not be "corrected" from memory.
    - It covers how to save a map only when the user asked for one (D-20).
    - It handles the `memory.load=ask` flow from Phase 5.
  - Use `allowed-tools` for `Bash(agent-context-skill diary *)` only if the docs confirm the syntax. Use dynamic injection only with `|| true`.
  - Completion: in a real session (scratch root) the skill makes a checkpoint, a new session shows the changes since that checkpoint, and nothing in the digest lacks a source.
  - Work done (2026-12-02):
    - `skills/project-diary/SKILL.md`:
      - frontmatter: `name`, `description` (model-invocable), `allowed-tools: Bash(agent-context-skill diary *)` (syntax from the skills docs example).
      - Sections: the memory.load ask flow (4 options; `diary memory <choice> --session ${CLAUDE_SESSION_ID}`; then `diary digest`); reading the digest (follow decisions; recheck only the files changed after the checkpoint); checkpoints; decisions (check, then the `diary decide` fallback); save-map only when the user asks (D-20); other commands; privacy.
      - No dynamic injection is used.
    - `claude plugin validate .` → passed.
    - Real headless session: `/agent-context-skill:project-diary Record a checkpoint ...`. The transcript shows Bash `agent-context-skill diary checkpoint "skill checkpoint: fruit.txt added" --session f79ee0fa-…`, so `${CLAUDE_SESSION_ID}` was substituted. The result is a checkpoint event at commit `f0ea96b`.
    - Then `fruit.txt` was changed outside Claude. The digest's "Last checkpoint" lists `fruit.txt` (and `s4.jsonl`, which that session was still writing) as changed after it. Each digest entry carries its event ID.


- [x] **Phase 7: Question format (R-C1 to R-C4)**
  - Previous phase: diary skill working.
  - `skills/ask-format/FORMAT.md`, version 1. It must fit AskUserQuestion's limits (1–4 questions; 2–4 options; header ≤ 12 characters; short labels).
  - Each question has:
    - **context:** what is ambiguous, and the evidence as `file:line` or event ID
    - **question:** one sentence ending with "?"
    - **options:** each with its consequence; the recommended one first, marked "(Recommended)"
    - **what happens next** for each answer
  - Helpers (which cannot ask the user) return questions to the lead as a fenced block in the same structure, so the lead can pass them to AskUserQuestion unchanged.
  - `skills/ask-format/SKILL.md`:
    - On load, read the setting `question_format.confirmed`, which stores the FORMAT version and its SHA-256.
    - If it is missing or the hash differs: show FORMAT.md to the user, ask for confirmation once (AskUserQuestion), and save it with `diary setting set` (R-C2). Otherwise go straight on.
    - Every question to the user uses the format.
    - After each answer, make sure a `decision` event exists. If the Phase 5 hook doesn't capture answers, run `diary decide` with the question and the exact selected label(s).
  - Reference the ask-format skill from `project-diary`, `team-lead` and `helper`.
  - Completion: in real sessions, the format is shown and confirmed once, a second session doesn't ask again, an edited FORMAT.md triggers one new confirmation, and every answer becomes a `decision` event.
  - Work done (2026-12-02; NOT complete, see the last item):
    - `skills/ask-format/FORMAT.md`, version 1 (title "(version 1)"): context with evidence; one-sentence question; header of at most 12 characters; 2–4 options, each stating its consequence, recommended option first; `multiSelect`; a `question` block for helpers; checking and recording the decision afterwards.
    - New `scripts/ask-format/lib/` (`constants.js`, `format.js`, `cli/run.js`). Command `agent-context-skill ask-format show | status | confirm [--from-project <id>]`.
      - The status compares the saved setting `question_format.confirmed` = `{version, sha256}` with the current FORMAT.md.
      - Plan difference ("once ever"): the diary is per project, so a confirmation of the same version and hash in another project's compacted state also counts (`where: "another project"`). The skill then records it in this project with `confirm --from-project`.
    - `skills/ask-format/SKILL.md`: status check, then confirmation (`ask-format show`, one AskUserQuestion, then `confirm`); every question follows FORMAT.md; helper blocks are passed through unchanged; decisions are checked or recorded after each answer.
    - Finding: the first SKILL.md used dynamic injection (``!`agent-context-skill ask-format status || true` ``). In a real session where Bash was denied, Claude Code aborted the whole skill ("Shell command permission check failed … Permission to use Bash has been denied"), as the docs describe. The injection was replaced by an explicit "run `agent-context-skill ask-format status`" step.
      - Re-run (headless, scratch): the skill loaded; Claude ran `agent-context-skill ask-format status` → `{"confirmed":false,…,"current":{"version":1,"sha256":"366b1b32…"}}`.
    - Side effect found and fixed: running `ask-format status` without the scratch home created an empty diary in the owner's real profile (`~/.agent-context-skill`: project.json plus state.json with 0 events). It was inspected and removed.
      - Reads (status, digest, settings) no longer create a diary: `Diary.compact()` returns an empty state for a project without one.
      - New test "reading … never creates a diary".
    - Tests: `scripts/ask-format/tests/format.test.js`, 4/4 pass: version and limits text; unconfirmed → confirm → confirmed; an edited or new-version FORMAT.md needs a new confirmation; confirmed in another project and carried over.
    - NOT DONE (needs the owner, interactive; Phase 9 owner session):
      - the confirmation question answered by the owner, and a second session not asking again
      - answers becoming `decision` events, which depends on the Phase 5 AskUserQuestion payload


    - Owner session (2026-12-02, interactive, `--plugin-dir`, scratch project `owner-test/proj` and scratch home; raw capture on), evidence from the diary:
      - `/agent-context-skill:ask-format` → `ask-format status` → `ask-format show` → AskUserQuestion; the owner answered "Use this format (Recommended)" → `decision` (hook) and `setting.set question_format.confirmed` (16:14:34Z).
      - Later session `5e3e65c3`: asked two questions in the format without asking for confirmation again. Each answer became a `decision` (16:21:44Z, 16:22:06Z).
- [x] **Phase 8: Team commands (R-A2, R-A3, R-A5, R-A6 groundwork)**
  - Previous phase: question format working.
  - `scripts/team/` and the `team` commands (6.4) on top of the diary.
  - Tasks:
    - The instruction text is stored as a blob. `task get` prints it byte for byte and fails if the SHA-256 differs.
    - Owned paths: a list of globs. Creating a task whose paths overlap an open task's paths is refused unless forced, with the overlap shown.
    - Claiming: the first `task get` by an agent is recorded as `task.claimed`, linked to that agent's `agent_id` through the `PostToolUse` record of the command.
  - Messages: text stored as blobs. `inbox` shows unread messages for a name; read state is recorded.
  - `verify <task-id>`:
    - Lists every recorded event for the claiming `agent_id`: files changed with hashes, commands with their recorded results, and failures.
    - Then compares them with the paths owned by the task.
    - Files changed outside the owned paths are flagged.
  - Tests: hash mismatch, overlap, claim linking (from Phase 5 fixtures), messages between two names across two simulated sessions, and verify output.
  - Completion: tests pass.
  - Work done (2026-12-02):
    - New `scripts/team/lib/`:
      - `constants.js`
      - `glob.js`: `**`, `*`, `?`; a folder pattern owns its contents. Overlap = an existing file (`git ls-files -co --exclude-standard`) matching both, or nested fixed base folders; conservative.
      - `team.js`: the `Team` class on top of `Diary`.
      - `cli/run.js`.
    - The `team` command is registered.
    - Tasks: the instruction text is read from stdin and stored as a content-addressed blob. `task get` prints the exact bytes and fails on a hash mismatch, or when `--hash` differs from the stored hash. `--as <name>` records `task.claimed` with the name (compact and digest now show the claimer's name). Overlapping open tasks are refused unless `--force`.
    - Claim linking: `claimants(id)` finds the hook-recorded `command` events whose text is `agent-context-skill team task get <id>` and takes their `agent_id` (the CLI itself cannot know the agent).
    - Messages: blobs plus `message` events. `inbox --for <name>` returns unread messages with exact text and records `message.read` (unless `--peek`). Names: letters, digits and dashes.
    - `verify <task-id>` lists, for the claiming agent IDs, the recorded file changes (with SHA-256), commands (with stdout preview) and failures; files outside the owned paths; and the Agent delegations whose prompt mentions the task, with `promptHasHash`. Anything else is stated as unverified.
    - Tests: `scripts/team/tests/team.test.js`, 6/6 pass.
      - Globs.
      - Exact text with quotes, tab and unicode; hash mismatch; a tampered blob is refused.
      - Overlap refused and forced.
      - Messages across two sessions, read once.
      - Verify: real captured payload shapes (fixtures 08, 03, 10) with the command, paths and prompt values replaced, fired through the real `hooks/record.js`. Result: claimant `a7650cf7bb4150f48`, files `notes.txt` + `other.txt`, outside owned paths `[other.txt]`, 1 command, delegation `promptHasHash: true`.
      - CLI: stdin bytes, list, claim name, update, errors with the prefix.
    - Full `npm test`: 79 tests, 77 pass, 1 fail (Java, no JDK), 1 skipped (Rust).


- [x] **Phase 9: Team leader and helper (R-A1 to R-A7, R-F1)**
  - Previous phase: team commands working.
  - **`agents/helper.md`:**
    - frontmatter: `name: helper`, `description`, `tools` including Read, Grep, Glob, Edit, Write and Bash; `disallowedTools: Agent` (DF-7); `model: inherit`
    - body = the fixed protocol:
      - First run `agent-context-skill team task get <id>` and check the hash. Act only on that text.
      - Change only owned paths.
      - Check `team inbox` before each step and before finishing. Message other helpers with `team send`.
      - Never ask the user directly: return questions in the C format.
      - End with a report: what was done, with evidence (paths, commands, outputs), and what was not verified.
  - **`skills/team-lead/SKILL.md`** (`disable-model-invocation: true`, DF-5; argument = the goal):
    1. Make sure the question format is confirmed (C).
    2. Read the diary digest, if memory is allowed (D).
    3. Use the last saved map and conventions if present. Never run them unless the user asks (D-20).
    4. Split the goal into tasks by component, with owned paths that don't overlap. Show the split to the user in the C format and get approval (R-A4).
    5. Create the tasks (`team task create`, the user's words quoted with their prompt event ID).
    6. Start up to 4 helpers (DF-7) with the Agent tool, `subagent_type` `agent-context-skill:helper`. The prompt contains only the task ID and hash.
    7. Relay helper questions to the user unchanged. Send answers back with `team send`, recorded as decisions.
    8. Before accepting any result, run `team verify` and accept only claims backed by recorded events. Report the rest as unverified (R-A6).
    9. Checkpoint when done.
  - **Cross-session (R-A2):**
    - A helper can also be started by the user as a separate session on the same project: `claude --plugin-dir ...`, then "work on task <id>". It uses the same `team` commands.
    - Test it. If it works, document it; if not, record why ("only if possible").
  - **Agent teams (DF-6):**
    - If `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` is set, check whether teammates can run the `team` commands and whether AskUserQuestion is available to them. The docs don't say, so observe it.
    - Document what works. Do not enable the feature in the owner's settings.
  - **End-to-end run:**
    - Ask the owner for a small sample project in a scratch folder with git. Use a scratch diary root.
    - Run `/agent-context-skill:team-lead` with a goal that has two independent components.
    - Evidence to record: two helpers ran in parallel; each fetched its exact task (hash checked); at least one helper-to-helper message; one helper question reached the owner in the C format and the answer became a decision; `team verify` output; a final checkpoint.
  - Completion: the end-to-end evidence is recorded.
  - Work done (2026-12-02; NOT complete, see the last item):
    - `agents/helper.md`:
      - frontmatter: `name: helper`, description, `tools: Read, Grep, Glob, Edit, Write, Bash`, `disallowedTools: Agent` (DF-7), `model: inherit`.
      - body = the fixed protocol: fetch with `task get <id> --hash <sha> --as <name>` first and act only on that text; change only owned paths; check the inbox before each step; send exact text with `team send`; return questions as `question` blocks (no AskUserQuestion); no invented results; `task update` and a fixed report format.
    - `skills/team-lead/SKILL.md`:
      - frontmatter: `disable-model-invocation: true` (DF-5), `argument-hint`, `allowed-tools: Bash(agent-context-skill *)`.
      - Steps: format check (C); memory (D); saved map only, never run (D-20); split with owners, non-overlapping paths and instruction text that quotes the user's prompt with its event ID; approval via AskUserQuestion; `team task create` with a heredoc; Agent `agent-context-skill:helper` in the background with a 4-line prompt (name, task, SHA-256, start command); relaying questions; `team verify` before accepting; checkpoint.
      - A `join <task> <name>` mode lets another session work as a helper, reading `${CLAUDE_PLUGIN_ROOT}/agents/helper.md`.
      - An agent-teams note.
    - `claude plugin validate .` → passed. `plugin details` → Skills (4) ask-format, project-diary, project-map, team-lead; Agents (1) helper; Hooks (11).
    - End-to-end, headless (scratch git repo and home):
      - Setup: ask-format confirmed by CLI in the scratch home; memory.load=never. Goal: a 2-part fruit app (api/items.js listItems(); web/render.js render()), where the api helper must send the web helper the exact function name and path.
      - Because the run was headless, approval was given in the prompt and AskUserQuestion was disallowed. Cost reported by Claude Code: $0.506.
      - Diary evidence, from the recorded events rather than the lead's report:
        - Tasks T-8aa40d (api, `api/**`) and T-b83d82 (web, `web/**`) were created with hashes.
        - Both helpers (`agent-context-skill:helper`) ran in parallel: subagent.start at 16:01:06.964 and 16:01:08.858, subagent.stop at 16:01:24.776 and 16:01:29.818.
        - Each helper's first command was `team task get <id> --hash <full sha>` under its own agent_id.
        - Message M-ab28aa api → web: "function: listItems, path: api/items.js …". `message.read` by web at 16:01:20.376, then web created `web/render.js` at 16:01:22.881. The file contains `require('../api/items.js')` and `listItems().join(', ')`.
        - `team verify`: both claimants correct; files `api/items.js` and `web/render.js` only; `outsideOwnedPaths` empty; `promptHasHash` true for both delegations. Both tasks are done; there is a checkpoint.
        - `node -e "console.log(require('./web/render.js').render())"` → `apple, pear`.
    - Cross-session (R-A2), headless:
      - Task T-e6d108 (docs, `docs/**`) was created by CLI; a separate `claude -p` session ran `/agent-context-skill:team-lead join T-e6d108 docs`.
      - Its recorded events (session 6c802a19, main session, no agent_id): `team task get T-e6d108 --hash …`, file.change `docs/USAGE.md`, and message M-57cdce to lead.
      - `team inbox --for lead`, run from another session, returned that message with the exact text, which equals the file content.
      - Diary sessions: 3.
    - NOT DONE (needs the owner, interactive):
      - (1) The lead asks for approval of the split with AskUserQuestion, and the answer is recorded as a decision.
      - (2) A helper's `question` block is relayed to the owner, and the answer is sent back with `team send` and recorded as a decision.
      - (3) Agent teams: `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` is not set on this machine (env and `~/.claude/settings.json`), so it is untested. It is not enabled by this plan.


    - Owner session (2026-12-02, interactive, `--plugin-dir`, scratch project `owner-test/proj` and scratch home; raw capture on), evidence from the diary:
      - (1) `/agent-context-skill:team-lead` asked to approve the split with AskUserQuestion; the answer was recorded as a `decision` (16:15:40Z). Two tasks were created, and two helpers started at the same second (16:15:59Z); each ran `team task get <id> --hash …`.
      - (2) A helper's currency question came back to the lead; the lead asked the owner ("Which currency should the fruit shop web page display prices in?" → `decision` 16:16:24Z), then `team send` (message 16:16:29Z). The web helper read it (`message.read` 16:16:36Z) and changed `web/render.js` (16:16:44Z). `team verify`; tasks done; checkpoint (16:17:04Z).
      - (3) Agent teams remain untested, because the feature is not enabled on this machine and the plan does not enable it.
- [x] **Phase 10: Docs**
  - Previous phase: team working.
  - README:
    - what the plugin is, with the four parts
    - plugin install (local marketplace now; GitHub later when the owner publishes)
    - CLI install (npm and pip)
    - every command, matching `--help` exactly
    - where the diary is and what it stores (prompts, commands and file paths are stored locally in the user profile)
    - how to turn memory off
    - limits
  - An `ARCHITECTURE.md` for each new script.
  - Each `SKILL.md` stays under 500 lines and its `description` under 1,536 characters together with `when_to_use`.
  - Completion: every documented command was run and works.
  - Work done (2026-12-02):
    - `README.md` was regenerated by a script, so the help blocks are the real CLI output.
      - New top: what the plugin is, with a table of the 4 parts and their skills.
      - Install: plugin (`claude plugin marketplace add <path>` + `claude plugin install agent-context-skill@agent-context`; `--plugin-dir` for one session; GitHub later) and CLI only (npm, pip, npx; publishing needed).
      - "Commands" with the exact top-level help.
      - The existing project-graph and conventions sections. The stale plan-1 top-level help block, which listed only `map`, was removed.
      - New sections: project-diary (exact help, where, what is recorded including the prompt caveat, memory.load, digest, speed numbers from Phase 4, privacy), ask-format (exact help, setting, "once ever"), team (exact help, exact text, globs, verify, cross-session), license.
    - New `scripts/project-diary/ARCHITECTURE.md`, `scripts/team/ARCHITECTURE.md`, `scripts/ask-format/ARCHITECTURE.md`.
    - `.claude-plugin/marketplace.json`: name `agent-context`, owner Naveen Kumar, one plugin `agent-context-skill` with `"source": "./"` (Phase 0 docs).
    - npm `files`: adds `agents`, `hooks`, and the lib folder and ARCHITECTURE.md of project-diary, ask-format and team.
    - New `tests/docs.test.js`:
      - the README contains, verbatim, the `--help` output of the top level, `map`, `conventions`, `diary`, `ask-format` and `team`
      - each SKILL.md starts with frontmatter, has `name` equal to its folder, is under 500 lines, and has a description of 1–1,536 characters
    - `npm test`: 86 tests, 84 pass, 1 fail (Java, no JDK), 1 skipped (Rust).
    - Every documented CLI action was run in a scratch git repo and home, and all exited 0: --version, map, conventions; diary status, checkpoint, decide, setting set/get, memory, save-map, compact --full, digest, log, blob; team task create (2,100-character text) / get --hash / list / update, send, inbox --peek, inbox, verify; ask-format show, status, confirm.
    - The plugin install commands are run in Phase 11, with the owner's approval.


- [ ] **Phase 11: Packaging verification (do NOT publish)**
  - Previous phase: docs complete.
  - `claude plugin validate . --strict` passes.
  - Local marketplace: create `.claude-plugin/marketplace.json` (source string as confirmed in Phase 0). Ask the owner before running `claude plugin marketplace add` and `claude plugin install`, since this changes their Claude Code configuration.
    - After install, in a new session: all 4 skills and the helper agent are listed, the hooks record into the diary, and `agent-context-skill` is on the Bash PATH.
    - Then uninstall and remove the marketplace if the owner wants (keep the diary data: it's outside the plugin, DF-1).
  - npm: `npm pack --dry-run` shows the expected files (no tests, no plan files). Install the `.tgz` into a temp folder; `--version` → 0.2.0; one command from each group runs.
  - pip: the launcher wheel and sdist build, install into a fresh venv, and run against the local `.tgz`. Both include `LICENSE`.
  - Completion: all three install paths verified.
  - Work done (2026-12-02; NOT complete, see the last item):
    - `claude plugin validate . --strict` → "✔ Validation passed". Directory-listing notes only: `ICON_MISSING`, and "this folder also holds a marketplace manifest".
    - npm:
      - `npm pack --dry-run`: 84 entries, 81,805 bytes packed, 266,189 unpacked. Groups: .claude-plugin 2, agents 1, bin 3, cli 2, hooks 2, skills 5, scripts/project-graph 37, project-conventions 10, project-diary 10, ask-format 4, team 5, README, LICENSE, package.json. Tests 0, plan files 0, python 0, UI server/public 0.
      - `npm pack` → `agent-context-skill-0.2.0.tgz`, installed into a temp folder ("added 15 packages in 12s"). There, through `npx --offline --no-install agent-context-skill`:
        - `--version` → 0.2.0; `map --structure` → 10 nodes; `conventions` → javascript; `diary status`, `ask-format status` and `team task list` all run.
        - The installed package has `skills/` (4) and `hooks/` (2).
        - `npm ls --all` matches for mindtree/project-mind-graph: 0.
    - pip:
      - In a build venv, `python -m build` → `agent_context_skill-0.2.0.tar.gz` and `agent_context_skill-0.2.0-py3-none-any.whl`. The wheel has `dist-info/licenses/LICENSE`; the sdist has `LICENSE`. METADATA: Name agent-context-skill, Version 0.2.0, License-Expression MIT, License-File LICENSE.
      - Installed into a fresh venv, with `AGENT_CONTEXT_SKILL_NPM_SPEC` = the local .tgz and the launcher cache in the scratchpad: `agent-context-skill --version` → 0.2.0; `team --help` works; `conventions` analyzed 4 files.
    - Removed: build and run venvs, py-dist, the temp npm install and the launcher cache. Removed from the repo: `python/build` and `egg-info`.
    - NOT DONE (needs the owner's approval, because it changes their Claude Code configuration): `claude plugin marketplace add <repo>` and `claude plugin install agent-context-skill@agent-context`, then checking that the installed plugin lists 4 skills, 1 agent and 11 hooks, records into the diary, and has the command on PATH. The same components were already verified with `--plugin-dir` (Phases 2, 5–9).


- [x] **Phase 12: Final verification against `skills_&_ideas.txt`**
  - Previous phase: packaging verified.
  - Run every test (all scripts). Expected: everything passes except the environment cases (Java, Rust), which are recorded.
  - Write a table: each requirement R-A1 … R-F1 → where it is implemented (files) → the evidence (test name, or Work-done entry with numbers). Any requirement without evidence is listed as NOT DONE, with the reason.
  - Confirm `D:\Naveen-Projects\Node\MindTree` is untouched.
  - Report to the owner: what was built, exact test numbers, what was skipped and why, and the requirement table. Commit locally only if the owner asks.
  - Completion: table complete and report delivered.
  - Work done (2026-12-02):
    - Final runs:
      - `npm test`: 87 tests, 85 pass, 1 fail (`semantic-java`: no JDK), 1 skipped (`semantic-rust`: no rust-analyzer). Both are environment causes.
      - Python version unittest: OK. `claude plugin validate . --strict`: passed.
      - MindTree: HEAD `adc1201e…`, `status --porcelain` empty.
      - Real profile: `~/.agent-context-skill` does not exist (all testing used scratch homes).
    - Requirement table (R → implementation → evidence):
      - R-A1 parallel helpers by component → skills/team-lead, agents/helper.md, scripts/team → Phase 9 headless run (helpers overlapped 16:01:06–16:01:29) and owner session (both started 16:15:59Z).
      - R-A2 separate sessions on the same project → central diary + `team-lead join` → Phase 9 cross-session: session 6c802a19 joined T-e6d108; its message was read from another session.
      - R-A3 helpers talk to each other → `team send` / `inbox` → message M-ab28aa api → web, read, then used in web/render.js.
      - R-A4 human guides the lead and stays in charge → split approval via AskUserQuestion; helper questions relayed → owner session decisions at 16:15:40Z and 16:16:24Z.
      - R-A5 word-for-word instructions → blob plus SHA-256, `task get --hash` → tests (exact bytes, tampering refused); every helper's first command was `task get <id> --hash <sha>`; `promptHasHash: true`.
      - R-A6 no hallucination → `team verify` against hook records → test (outside-path file caught); E2E verify output; lead accepted only recorded claims.
      - R-A7 involves the project map → team-lead reads the saved map (D-20) → skill step 1.3; `diary save-map` tested.
      - R-B1 / R-B2 → plan 1 (project-graph), unchanged; its tests pass.
      - R-B3 patterns and coding way → `conventions` → Phase 3 tests and hand checks.
      - R-B4 bird's-eye view for every session → saved map summary in the digest; scan on demand (D-20) → test "save-map … digest shows it"; digest delivered at session start (always).
      - R-B5 npm, pip and in the skill → Phases 2 and 11 (tarball install, wheel install, plugin bin on the Bash PATH). Publishing is not done (owner action).
      - R-C1 one format → FORMAT.md + ask-format skill → owner session questions used it.
      - R-C2 confirmed once, saved, not re-asked → `question_format.confirmed` → owner session (confirmed 16:14:34Z, not re-asked later); tests (changed format → reconfirm; other project counts).
      - R-C3 across sessions → the setting lives in the diary → second owner session.
      - R-C4 every answer saved as a decision → AskUserQuestion hook (real payload) → fixture 13 test; owner decisions recorded.
      - R-D1 single point of storage → `~/.agent-context-skill/projects/<id>`, shared by worktrees → worktree test.
      - R-D2 event sourcing; a new session gets the context → events + compaction + digest → headless "kiwi-42" check; owner "Always load" session.
      - R-D3 artifacts and the who/what/when trail → file.change (hash, size), command, prompt, subagent events with actor, agent and time → fixture tests; owner diary (87+ events).
      - R-D4 recheck only what changed since the git commit → checkpoint commit + dirtyHashes → test; digest "Recheck only these" in real sessions.
      - R-D5 Q&A chain as human decisions → decision events (hook or `diary decide`) → owner decisions.
      - R-D6 no re-explaining across sessions and agents → digest, settings and decisions read at start → owner sessions.
      - R-D7 decisions and settings read by new sessions → digest Settings/Decisions sections → tests.
      - R-D8 fast when large → incremental compaction → 100,100 synthetic events: 29 ms; hooks 47–56 ms.
      - R-D9 user decides whether memory loads → memory.load ask/always/never + per-message note → owner retest (Always load).
      - R-X1 no invented data → digest built by code, every line with an event ID; verify uses only records; fixtures are real payloads; synthetic test data is labelled → tests and Work done.
      - R-F1 parts fit together → C answers stored in D; B map saved in D for A; A uses C and D → owner session (format → decisions → team).
    - NOT DONE: (1) Phase 11 plugin install from the local marketplace into the owner's Claude Code (optional; awaits the owner's approval). (2) Agent-teams mode, untested (feature not enabled). (3) Publishing to npm, PyPI or GitHub (owner action, outside this plan).
    - Nothing committed: the owner has not asked for a commit.

