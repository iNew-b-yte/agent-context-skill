'use strict';

// Every name, limit and default of the project diary, kept in one place.
module.exports = Object.freeze({
  SCHEMA_VERSION: 1,

  // Where diaries live (D-19, DF-1): one central folder in the user's profile, one diary per project.
  HOME_ENV: 'AGENT_CONTEXT_SKILL_HOME',
  HOME_DIR_NAME: '.agent-context-skill',
  DIRS: Object.freeze({ PROJECTS: 'projects', EVENTS: 'events', BLOBS: 'blobs', MAPS: 'maps', STATE: 'state' }),
  FILES: Object.freeze({ PROJECT: 'project.json', STATE: 'state.json', DIGEST: 'digest.md', ERRORS: 'errors.log' }),
  EVENTS_EXTENSION: '.jsonl',
  MAIN_AGENT: 'main',
  CLI_SESSION: 'cli',
  PROJECT_ID_HASH_LENGTH: 16,
  SLUG_MAX_LENGTH: 40,

  // Text longer than this is kept in full as a content-addressed blob; the event keeps a reference and a preview.
  INLINE_TEXT_LIMIT: 2000,
  PREVIEW_LENGTH: 200,

  ACTORS: Object.freeze({ USER: 'user', CLAUDE: 'claude', HELPER: 'helper', SYSTEM: 'system' }),
  TYPES: Object.freeze({
    SESSION_START: 'session.start', SESSION_END: 'session.end', PROMPT: 'prompt', TURN_END: 'turn.end',
    FILE_CHANGE: 'file.change', COMMAND: 'command', TOOL_FAILURE: 'tool.failure', TOOL_USE: 'tool.use',
    SUBAGENT_START: 'subagent.start', SUBAGENT_STOP: 'subagent.stop',
    QUESTION_ASKED: 'question.asked', DECISION: 'decision', SETTING_SET: 'setting.set',
    CHECKPOINT: 'checkpoint', MAP_SAVED: 'map.saved', MEMORY_LOAD: 'memory.load',
    TASK_CREATED: 'task.created', TASK_CLAIMED: 'task.claimed', TASK_UPDATED: 'task.updated',
    MESSAGE: 'message', MESSAGE_READ: 'message.read'
  }),

  // Settings a session reads at start (R-D7). Unknown keys are refused so typos are not saved silently.
  SETTINGS: Object.freeze({
    'memory.load': Object.freeze({ default: 'ask', values: Object.freeze(['ask', 'always', 'never']) }),
    'question_format.confirmed': Object.freeze({ default: null, json: true })
  }),

  // Digest given to a new session (R-D8). It must stay below Claude Code's 10,000-character hook limit.
  DIGEST_MAX_CHARS: 8000,
  DIGEST_LIST_LIMITS: Object.freeze({ decisions: 15, changedFiles: 20, tasks: 10, recent: 10, sessions: 5 }),
  SHORT_ID_LENGTH: 8,
  RECENT_TYPES: Object.freeze(['prompt', 'checkpoint', 'decision', 'file.change', 'command', 'subagent.stop', 'task.updated', 'map.saved']),

  // state.json is replaced by rename; on Windows a reader can hold it open for a moment.
  RENAME_ATTEMPTS: 10,
  RENAME_RETRY_MS: 20,

  // Git (read-only use).
  GIT: 'git',
  GIT_TIMEOUT_MS: 10000,
  MAP_COMMIT_LENGTH: 12,
  // A checkpoint stores content hashes of at most this many uncommitted files.
  DIRTY_HASH_LIMIT: 500,

  // Hook recording (Phase 5).
  HOOK: Object.freeze({
    RAW_CAPTURE_ENV: 'AGENT_CONTEXT_SKILL_RAW_CAPTURE',
    RAW_CAPTURE_DIR: 'raw-capture',
    OUTPUT_LIMIT: 20000,
    FILE_TOOLS: Object.freeze(['Write', 'Edit', 'NotebookEdit']),
    SHELL_TOOLS: Object.freeze(['Bash', 'PowerShell']),
    ASK_TOOL: 'AskUserQuestion',
    AGENT_TOOL: 'Agent',
    // Memory choices that load the diary into a session, and the session starts that load it again in that session.
    LOADING_CHOICES: Object.freeze(['this-time', 'always']),
    RELOAD_SOURCES: Object.freeze(['compact', 'resume'])
  }),
  DECISION_SOURCES: Object.freeze({ HOOK: 'hook', COMMAND: 'diary decide' }),
  MAP_KINDS: Object.freeze({ GRAPH: 'graph', CONVENTIONS: 'conventions' }),
  GRAPH_MODES: Object.freeze(['structure', 'imports', 'symbols']),
  // The user's answer about loading memory at session start; always/never are also saved as memory.load.
  MEMORY_CHOICES: Object.freeze(['this-time', 'always', 'never', 'no']),
  SAVED_MEMORY_CHOICES: Object.freeze(['always', 'never']),

  OPEN_TASK_STATUSES: Object.freeze(['open', 'claimed', 'in-progress', 'blocked']),
  TASK_STATUSES: Object.freeze(['open', 'claimed', 'in-progress', 'blocked', 'done', 'cancelled'])
});
