'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { SCHEMA_VERSION, FILES, TYPES, RECENT_TYPES, DIGEST_LIST_LIMITS, RENAME_ATTEMPTS, RENAME_RETRY_MS } = require('./constants');

const KEEP_CHECKPOINTS = DIGEST_LIST_LIMITS.decisions;
const byTime = (a, b) => (a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : 0);
const newer = (current, event) => !current || current.ts <= event.ts;

function emptyState(store) {
  return {
    v: SCHEMA_VERSION, project: { id: store.identity.id, name: store.identity.name }, updated: null, offsets: {},
    totals: { events: 0, byType: {} }, sessions: {}, settings: {}, decisions: [], questions: 0,
    checkpoints: [], lastCheckpoint: null, artifacts: {}, tasks: {}, messages: {}, lastMap: null, recent: [], skippedLines: 0
  };
}

// Text for the "recent activity" list, taken from the event's own fields.
function recentText(event) {
  const d = event.data || {};
  const text = value => (typeof value === 'string' ? value : value?.preview ?? '');
  switch (event.type) {
    case TYPES.PROMPT: return text(d.text);
    case TYPES.CHECKPOINT: return text(d.summary);
    case TYPES.DECISION: return `${text(d.question)} → ${text(d.answer)}`;
    case TYPES.FILE_CHANGE: return `${d.op || 'change'} ${d.path}`;
    case TYPES.COMMAND: return text(d.command);
    case TYPES.SUBAGENT_STOP: return `${event.agent_type || d.agent_type || 'subagent'} finished`;
    case TYPES.TASK_UPDATED: return `${d.task} → ${d.status}`;
    case TYPES.MAP_SAVED: return `${(d.modes || []).join(', ')} at ${d.commit || 'no commit'}`;
    default: return '';
  }
}

// Applies one event to the state. Events may arrive slightly out of time order, so "latest" values compare timestamps.
function apply(state, event) {
  const d = event.data || {};
  state.totals.events++;
  state.totals.byType[event.type] = (state.totals.byType[event.type] || 0) + 1;
  const session = (state.sessions[event.session_id] ||= { first: event.ts, last: event.ts, agents: {}, prompts: 0, events: 0, memory: null });
  session.events++;
  if (event.ts < session.first) session.first = event.ts;
  if (event.ts > session.last) session.last = event.ts;
  if (event.agent_id) session.agents[event.agent_id] = event.agent_type;
  const ref = { event: event.id, ts: event.ts, session_id: event.session_id, agent_id: event.agent_id };

  switch (event.type) {
    case TYPES.PROMPT: session.prompts++; break;
    case TYPES.MEMORY_LOAD: session.memory = d.choice; break;
    case TYPES.SETTING_SET:
      if (newer(state.settings[d.key], event)) state.settings[d.key] = { value: d.value, ...ref };
      break;
    case TYPES.QUESTION_ASKED: state.questions++; break;
    case TYPES.DECISION: state.decisions.push({ ...ref, question: d.question, header: d.header ?? null, answer: d.answer, source: d.source }); break;
    case TYPES.CHECKPOINT: {
      const checkpoint = { ...ref, summary: d.summary, commit: d.commit, branch: d.branch, dirty: d.dirty, dirtyHashes: d.dirtyHashes ?? null };
      state.checkpoints.push(checkpoint);
      if (newer(state.lastCheckpoint, event)) state.lastCheckpoint = checkpoint;
      break;
    }
    case TYPES.FILE_CHANGE:
      if (d.path && newer(state.artifacts[d.path], event)) state.artifacts[d.path] = { ...ref, op: d.op, sha256: d.sha256 ?? null, size: d.size ?? null, ok: d.ok !== false };
      break;
    case TYPES.MAP_SAVED:
      if (newer(state.lastMap, event)) state.lastMap = { ...ref, file: d.file, commit: d.commit, modes: d.modes, summary: d.summary };
      break;
    case TYPES.TASK_CREATED:
      state.tasks[d.task] = { id: d.task, title: d.title, owner: d.owner, paths: d.paths, hash: d.hash, status: 'open', created: event.ts, updated: event.ts, claimedBy: null, source: d.source ?? null, event: event.id };
      break;
    case TYPES.TASK_CLAIMED: {
      const task = state.tasks[d.task];
      if (task && !task.claimedBy) { task.claimedBy = { name: d.name ?? null, agent_id: d.agent_id ?? event.agent_id, session_id: d.session_id ?? event.session_id, ts: event.ts }; if (task.status === 'open') task.status = 'claimed'; }
      break;
    }
    case TYPES.TASK_UPDATED: {
      const task = state.tasks[d.task];
      if (task && task.updated <= event.ts) { task.status = d.status; task.updated = event.ts; task.note = d.note ?? null; }
      break;
    }
    case TYPES.MESSAGE: state.messages[d.id] = { id: d.id, from: d.from, to: d.to, hash: d.hash, ts: event.ts, readBy: [] }; break;
    case TYPES.MESSAGE_READ: { const m = state.messages[d.id]; if (m && !m.readBy.includes(d.by)) m.readBy.push(d.by); break; }
    default: break;
  }
  if (RECENT_TYPES.includes(event.type)) state.recent.push({ ...ref, type: event.type, actor: event.actor, agent_type: event.agent_type, text: recentText(event) });
}

// Reads only complete lines after the saved byte offset of each events file.
function readNew(store, state) {
  const events = [];
  for (const relative of store.eventFiles()) {
    const file = path.join(store.eventsDir, relative);
    const offset = state.offsets[relative] || 0;
    const size = fs.statSync(file).size;
    if (size <= offset) continue;
    const fd = fs.openSync(file, 'r');
    const buffer = Buffer.alloc(size - offset);
    try { fs.readSync(fd, buffer, 0, buffer.length, offset); } finally { fs.closeSync(fd); }
    const end = buffer.lastIndexOf(0x0a) + 1; // A line still being written is left for the next run.
    if (!end) continue;
    for (const line of buffer.subarray(0, end).toString('utf8').split('\n')) {
      if (!line) continue;
      try { events.push(JSON.parse(line)); } catch (_) { state.skippedLines++; }
    }
    state.offsets[relative] = offset + end;
  }
  return events.sort(byTime);
}

function loadState(store) {
  try { return JSON.parse(fs.readFileSync(store.statePath(FILES.STATE), 'utf8')); } catch (_) { return emptyState(store); }
}

// Incremental compaction (R-D8): applies only events written since the last run, then saves state.json.
function compact(store, { full = false } = {}) {
  const state = full ? emptyState(store) : loadState(store);
  const events = readNew(store, state);
  for (const event of events) apply(state, event);
  state.decisions.sort(byTime);
  state.checkpoints.sort(byTime);
  state.checkpoints = state.checkpoints.slice(-KEEP_CHECKPOINTS);
  state.recent.sort(byTime);
  state.recent = state.recent.slice(-DIGEST_LIST_LIMITS.recent);
  state.updated = new Date().toISOString();
  if (events.length || full || !fs.existsSync(store.statePath(FILES.STATE))) {
    fs.mkdirSync(store.stateDir, { recursive: true });
    writeAtomic(store.statePath(FILES.STATE), JSON.stringify(state));
  }
  return { state, applied: events.length };
}

// State and offsets are replaced together. On Windows a rename can briefly fail while another process reads the file.
function writeAtomic(target, text) {
  const temp = `${target}.${process.pid}.tmp`;
  fs.writeFileSync(temp, text);
  for (let attempt = 1; ; attempt++) {
    try { fs.renameSync(temp, target); return; } catch (error) {
      if (!['EPERM', 'EBUSY', 'EACCES'].includes(error.code) || attempt >= RENAME_ATTEMPTS) { fs.rmSync(temp, { force: true }); throw error; }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, RENAME_RETRY_MS);
    }
  }
}

module.exports = { compact, loadState, emptyState, apply, writeAtomic };
