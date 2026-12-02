'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { Diary } = require('./service');
const { compact, writeAtomic } = require('./compact');
const { buildDigest } = require('./digest');
const { readHead } = require('./git');
const { diaryHome } = require('./identity');
const { ACTORS, TYPES, SETTINGS, FILES, HOOK, DECISION_SOURCES } = require('./constants');

// Project-relative POSIX path when the file is inside the working tree; otherwise the path as given.
const relative = (root, file) => {
  if (!file) return file ?? null;
  const rel = path.relative(root, file);
  return !rel.startsWith('..') && !path.isAbsolute(rel) ? rel.split(path.sep).join('/') : file;
};

// Facts read from disk after the change (DF-3): content hash and size.
function fileFacts(file) {
  try {
    const bytes = fs.readFileSync(file);
    return { sha256: crypto.createHash('sha256').update(bytes).digest('hex'), size: bytes.length };
  } catch (_) {
    return { sha256: null, size: null };
  }
}

// Tool output can be very large: up to HOOK.OUTPUT_LIMIT characters are kept (long text as a blob), and a cut is stated.
function output(diary, value) {
  if (typeof value !== 'string' || !value) return value ?? null;
  const cut = value.length > HOOK.OUTPUT_LIMIT;
  const kept = diary.store.text(cut ? value.slice(0, HOOK.OUTPUT_LIMIT) : value);
  return cut ? { text: kept, truncatedFrom: value.length } : kept;
}

// AskUserQuestion answers, from whichever observed field carries them (a map of question text → selected label(s)).
function answersOf(p) {
  for (const candidate of [p.tool_response?.answers, p.tool_input?.answers]) {
    if (candidate && typeof candidate === 'object' && Object.keys(candidate).length) return candidate;
  }
  return null;
}

function postToolUse({ diary, p, root, actor }) {
  const tool = p.tool_name;
  const input = p.tool_input || {};
  const response = p.tool_response || {};
  if (HOOK.FILE_TOOLS.includes(tool)) {
    const absolute = input.file_path || input.notebook_path || response.filePath;
    const op = tool === 'Write' ? (response.type || 'write') : tool === 'Edit' ? 'edit' : 'notebook-edit';
    return diary.record(TYPES.FILE_CHANGE, { tool, path: relative(root, absolute), op, ...fileFacts(absolute), ok: true, tool_use_id: p.tool_use_id ?? null }, actor);
  }
  if (HOOK.SHELL_TOOLS.includes(tool)) {
    return diary.record(TYPES.COMMAND, {
      tool, command: diary.store.text(input.command || ''), description: input.description ?? null, ok: true,
      stdout: output(diary, response.stdout), stderr: output(diary, response.stderr), interrupted: response.interrupted ?? null, tool_use_id: p.tool_use_id ?? null
    }, actor);
  }
  if (tool === HOOK.ASK_TOOL) {
    const questions = input.questions || [];
    const asked = diary.record(TYPES.QUESTION_ASKED, { questions, response: output(diary, typeof response === 'string' ? response : JSON.stringify(response)), tool_use_id: p.tool_use_id ?? null }, actor);
    const answers = answersOf(p);
    for (const q of answers ? questions : []) {
      if (answers[q.question] === undefined) continue;
      diary.record(TYPES.DECISION, { question: q.question, header: q.header ?? null, answer: String(answers[q.question]), source: DECISION_SOURCES.HOOK, questionEvent: asked.id }, ACTORS.USER);
    }
    return asked;
  }
  if (tool === HOOK.AGENT_TOOL) {
    const text = Array.isArray(response.content) ? response.content.filter(c => c.type === 'text').map(c => c.text).join('\n') : null;
    return diary.record(TYPES.TOOL_USE, {
      tool, delegated_agent_id: response.agentId ?? null, delegated_agent_type: response.agentType || input.subagent_type || null,
      description: input.description ?? null, prompt: diary.store.text(input.prompt || ''), status: response.status ?? null,
      toolsUsed: response.toolsUsed ?? null, result: output(diary, text), tool_use_id: p.tool_use_id ?? null
    }, actor);
  }
  return diary.record(TYPES.TOOL_USE, { tool, input: output(diary, JSON.stringify(input)), tool_use_id: p.tool_use_id ?? null }, actor);
}

// Factual note for memory.load=ask. The user chose this setting; it asks for their answer before other work (R-D9).
function memoryNote(state, setting) {
  const cp = state.lastCheckpoint;
  return [
    `agent-context-skill: this project has a diary with ${state.totals.events} recorded events from ${Object.keys(state.sessions).length} session(s) and ${state.decisions.length} decision(s) by the user${cp ? `; last checkpoint ${cp.ts} at commit ${cp.commit ? cp.commit.slice(0, 12) : 'none'}` : ''}.`,
    `The user's setting memory.load is "${setting}": the diary is not loaded until the user answers whether to load it, and this session has no answer yet.`,
    "Per that setting, the first step of this session, before working on the user's message, is to ask that question as described in the project-diary skill (/agent-context-skill:project-diary): options Load this time, Always load, Never load, Not now; then record the answer with agent-context-skill diary memory <this-time|always|never|no> --session <this session ID>.",
    'This note repeats with each message until the answer is recorded.'
  ].join('\n');
}

// The note applies while memory.load is "ask", other sessions left events, and this session has not answered.
function pendingMemoryNote(state, sessionId) {
  const setting = state.settings['memory.load']?.value ?? SETTINGS['memory.load'].default;
  const mine = state.sessions[sessionId] || { events: 0, memory: null };
  return setting === 'ask' && !mine.memory && state.totals.events - mine.events > 0 ? memoryNote(state, setting) : null;
}

// SessionStart: records the start, then follows memory.load (DF-4, R-D9). Returns context text or null.
function sessionStart({ diary, p }) {
  diary.record(TYPES.SESSION_START, { source: p.source ?? null, model: p.model ?? null, permission_mode: p.permission_mode ?? null }, ACTORS.SYSTEM);
  const state = compact(diary.store).state;
  const setting = state.settings['memory.load']?.value ?? SETTINGS['memory.load'].default;
  const mine = state.sessions[p.session_id] || { events: 0 };
  const loadedHere = HOOK.LOADING_CHOICES.includes(mine.memory) && HOOK.RELOAD_SOURCES.includes(p.source);
  if (setting === 'always' || loadedHere) {
    const digest = buildDigest(diary.store, state);
    writeAtomic(diary.store.statePath(FILES.DIGEST), digest);
    return digest;
  }
  if (setting === 'never') return null;
  return pendingMemoryNote(state, p.session_id);
}

const raw = ({ diary, p }) => diary.record(TYPES.TOOL_USE, { tool: p.hook_event_name, input: output(diary, JSON.stringify(p)) }, ACTORS.SYSTEM);

const HANDLERS = Object.freeze({
  SessionStart: sessionStart,
  UserPromptSubmit: ({ diary, p }) => {
    diary.record(TYPES.PROMPT, { text: diary.store.text(p.prompt || ''), prompt_id: p.prompt_id ?? null, permission_mode: p.permission_mode ?? null }, ACTORS.USER);
    return pendingMemoryNote(compact(diary.store).state, p.session_id);
  },
  PostToolUse: postToolUse,
  PostToolUseFailure: ({ diary, p, root, actor }) => {
    const input = p.tool_input || {};
    return diary.record(TYPES.TOOL_FAILURE, {
      tool: p.tool_name, error: output(diary, p.error ?? null), interrupted: p.is_interrupt ?? null,
      command: input.command ? diary.store.text(input.command) : null, path: relative(root, input.file_path), tool_use_id: p.tool_use_id ?? null
    }, actor);
  },
  SubagentStart: ({ diary, p }) => diary.record(TYPES.SUBAGENT_START, { agent_id: p.agent_id, agent_type: p.agent_type }, ACTORS.SYSTEM),
  SubagentStop: ({ diary, p }) => diary.record(TYPES.SUBAGENT_STOP, { agent_id: p.agent_id, agent_type: p.agent_type, last: output(diary, p.last_assistant_message), transcript: p.agent_transcript_path ?? null }, ACTORS.SYSTEM),
  Stop: ({ diary, p }) => {
    const { gitDir, commonDir } = diary.store.identity;
    return diary.record(TYPES.TURN_END, { ...(gitDir ? readHead(gitDir, commonDir) : { commit: null, branch: null }), last: output(diary, p.last_assistant_message) }, ACTORS.SYSTEM);
  },
  SessionEnd: ({ diary, p }) => { diary.record(TYPES.SESSION_END, { reason: p.reason ?? null }, ACTORS.SYSTEM); compact(diary.store); },
  TaskCreated: raw,
  TaskCompleted: raw,
  TeammateIdle: raw
});

// Handles one hook payload. Returns the context text to add (SessionStart only), or null.
function handle(p, env = process.env) {
  const handler = HANDLERS[p.hook_event_name];
  if (!handler) return null;
  const start = p.cwd || env.CLAUDE_PROJECT_DIR || process.cwd();
  const diary = new Diary(start, { home: diaryHome(env), session_id: p.session_id, agent_id: p.agent_id ?? null, agent_type: p.agent_type ?? null });
  // Tool events inside a subagent are the helper's own actions; elsewhere they are Claude's.
  const actor = p.agent_id ? ACTORS.HELPER : ACTORS.CLAUDE;
  const result = handler({ diary, p, root: diary.store.identity.root, actor });
  return typeof result === 'string' ? result : null;
}

function logError(error, env = process.env) {
  try {
    const home = diaryHome(env);
    fs.mkdirSync(home, { recursive: true });
    fs.appendFileSync(path.join(home, FILES.ERRORS), `${new Date().toISOString()} ${error.stack || error.message}\n`);
  } catch (_) { /* Nothing else can be done; recording must never block Claude. */ }
}

module.exports = { handle, logError };
