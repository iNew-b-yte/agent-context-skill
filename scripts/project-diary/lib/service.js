'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { ProjectStore } = require('./store');
const { compact, writeAtomic, emptyState } = require('./compact');
const { buildDigest } = require('./digest');
const { readHead, dirtyFiles, contentHash } = require('./git');
const { ACTORS, TYPES, SETTINGS, FILES, MAP_COMMIT_LENGTH, DECISION_SOURCES, MAP_KINDS, DIRTY_HASH_LIMIT } = require('./constants');

// Operations on one project's diary. `start` is any folder inside the project; `who` names the recorder.
class Diary {
  constructor(start, { home, session_id, agent_id = null, agent_type = null } = {}) {
    this.store = ProjectStore.forDirectory(start, home);
    this.who = { session_id, agent_id, agent_type };
  }

  record(type, data, actor = ACTORS.CLAUDE) {
    this.store.ensure();
    return this.store.append({ ...this.who, actor, type, data });
  }

  git() {
    const { gitDir, commonDir, root } = this.store.identity;
    if (!gitDir) return { commit: null, branch: null, dirty: null };
    return { ...readHead(gitDir, commonDir), dirty: dirtyFiles(root) };
  }

  // Reading never creates a diary: a project without one gives an empty state and nothing is written.
  compact(options) {
    if (!this.store.exists()) return emptyState(this.store);
    this.store.ensure();
    return compact(this.store, options).state;
  }

  checkpoint(summary) {
    if (!summary?.trim()) throw new Error('A checkpoint needs a summary.');
    const { commit, branch, dirty } = this.git();
    // Hashes of files that are uncommitted now, so later sessions can tell whether they changed after this point.
    const dirtyHashes = dirty ? Object.fromEntries(dirty.slice(0, DIRTY_HASH_LIMIT).map(file => [file, contentHash(this.store.identity.root, file)])) : null;
    return this.record(TYPES.CHECKPOINT, { summary: this.store.text(summary.trim()), commit, branch, dirty, dirtyHashes });
  }

  // Fallback decision record when the hook did not capture the answer (R-C4, R-D5).
  decide(question, answer, header = null) {
    if (!question?.trim() || !answer?.trim()) throw new Error('A decision needs --question and --answer.');
    return this.record(TYPES.DECISION, { question: this.store.text(question.trim()), header, answer: this.store.text(answer.trim()), source: DECISION_SOURCES.COMMAND });
  }

  getSetting(key) {
    const spec = SETTINGS[key];
    if (!spec) throw new Error(`Unknown setting: ${key}. Known: ${Object.keys(SETTINGS).join(', ')}.`);
    const current = this.compact().settings[key];
    return { key, value: current ? current.value : spec.default, default: !current, event: current?.event ?? null, ts: current?.ts ?? null };
  }

  setSetting(key, raw) {
    const spec = SETTINGS[key];
    if (!spec) throw new Error(`Unknown setting: ${key}. Known: ${Object.keys(SETTINGS).join(', ')}.`);
    let value = raw;
    if (spec.json) { try { value = JSON.parse(raw); } catch (_) { throw new Error(`${key} needs a JSON value.`); } }
    if (spec.values && !spec.values.includes(value)) throw new Error(`${key} must be one of: ${spec.values.join(', ')}.`);
    return this.record(TYPES.SETTING_SET, { key, value }, ACTORS.USER);
  }

  // The user's choice about loading memory at session start (R-D9).
  memoryChoice(choice) {
    return this.record(TYPES.MEMORY_LOAD, { choice }, ACTORS.USER);
  }

  digest() {
    const state = this.compact();
    const text = buildDigest(this.store, state);
    if (this.store.exists()) writeAtomic(this.store.statePath(FILES.DIGEST), text);
    return text;
  }

  status() {
    const state = this.compact();
    return {
      project: { ...this.store.identity, diary: this.store.dir },
      events: state.totals.events, byType: state.totals.byType, sessions: Object.keys(state.sessions).length,
      decisions: state.decisions.length, settings: Object.fromEntries(Object.entries(state.settings).map(([k, v]) => [k, v.value])),
      lastCheckpoint: state.lastCheckpoint, lastMap: state.lastMap, skippedLines: state.skippedLines
    };
  }

  // Saves a project map or conventions report the user asked for (D-20), named by commit and modes.
  saveMap(kind, modes, report) {
    this.store.ensure();
    const { commit } = this.git();
    const name = `${(commit || 'no-commit').slice(0, MAP_COMMIT_LENGTH)}-${kind}-${modes.join('+') || 'all'}.json`;
    const file = path.join(this.store.mapsDir, name);
    writeAtomic(file, JSON.stringify(report));
    const summary = kind === MAP_KINDS.GRAPH
      ? { nodes: report.nodes.length, edges: report.edges.length, files: report.coverage?.files?.analyzed ?? report.stats?.files ?? null }
      : { languages: Object.keys(report.observed.byLanguage), files: report.coverage.analyzed };
    return this.record(TYPES.MAP_SAVED, { kind, file, commit, modes, summary });
  }

  // Events in time order, filtered (reads the raw files; for inspection, not for session start).
  log({ since = null, type = null, agent = null, limit = null } = {}) {
    const events = [];
    for (const relative of this.store.eventFiles()) {
      for (const line of fs.readFileSync(path.join(this.store.eventsDir, relative), 'utf8').split('\n')) {
        if (!line) continue;
        let event;
        try { event = JSON.parse(line); } catch (_) { continue; }
        if (type && event.type !== type) continue;
        if (agent && event.agent_id !== agent && event.agent_type !== agent) continue;
        events.push(event);
      }
    }
    events.sort((a, b) => (a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : 0));
    let start = 0;
    if (since) {
      const index = events.findIndex(e => e.id === since || e.id.startsWith(since));
      start = index >= 0 ? index + 1 : events.findIndex(e => e.ts > since);
      if (start < 0) start = events.length;
    }
    const selected = events.slice(start);
    return limit ? selected.slice(-limit) : selected;
  }

  blob(hash) {
    return this.store.getBlob(hash);
  }
}

module.exports = { Diary };
