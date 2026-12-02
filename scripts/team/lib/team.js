'use strict';
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { Diary } = require('../../project-diary/lib/service');
const { sha256 } = require('../../project-diary/lib/store');
const { TYPES, ACTORS, TASK_STATUSES, OPEN_TASK_STATUSES, GIT, GIT_TIMEOUT_MS, HOOK } = require('../../project-diary/lib/constants');
const { TASK_ID_PREFIX, MESSAGE_ID_PREFIX, ID_HEX_LENGTH, NAME_PATTERN, PREVIEW_LENGTH, TASK_GET_COMMAND, GIT_LIST_FILES } = require('./constants');
const { matchesAny, overlap } = require('./glob');

const newId = prefix => `${prefix}-${crypto.randomUUID().replace(/-/g, '').slice(0, ID_HEX_LENGTH)}`;
const textOf = value => (typeof value === 'string' ? value : value?.preview ?? '');

function checkName(name, what) {
  if (!name || !NAME_PATTERN.test(name)) throw new Error(`${what} must be letters, digits and dashes (got "${name ?? ''}").`);
  return name;
}

// Tasks and messages of a team, kept in the project diary (A, DF-6). Exact texts are content-addressed blobs.
class Team {
  constructor(start, options = {}) {
    this.diary = new Diary(start, options);
  }

  state() {
    return this.diary.compact();
  }

  projectFiles() {
    const result = spawnSync(GIT, GIT_LIST_FILES, { cwd: this.diary.store.identity.root, encoding: 'utf8', timeout: GIT_TIMEOUT_MS, windowsHide: true });
    return result.status === 0 ? result.stdout.split('\0').filter(Boolean) : [];
  }

  // Stores the instruction text exactly as given and returns the task with its SHA-256 (R-A5).
  createTask({ title, owner, paths, text, source = null, force = false }) {
    if (!title?.trim()) throw new Error('A task needs --title.');
    checkName(owner, '--owner');
    if (!paths?.length) throw new Error('A task needs --paths (the files it may change).');
    if (!text) throw new Error('Give the exact task instructions on stdin.');
    const open = Object.values(this.state().tasks).filter(t => OPEN_TASK_STATUSES.includes(t.status));
    const files = open.length ? this.projectFiles() : [];
    for (const task of open) {
      const found = overlap(paths, task.paths, files);
      if (found && !force) throw new Error(`Owned paths overlap open task ${task.id} (${task.owner}): ${JSON.stringify(found)}. Split the paths, or use --force.`);
    }
    const hash = this.diary.store.putBlob(text);
    const task = newId(TASK_ID_PREFIX);
    this.diary.record(TYPES.TASK_CREATED, { task, title: title.trim(), owner, paths, hash, source });
    return { task, hash, owner, paths, title: title.trim() };
  }

  // The exact instruction text; fails when it does not match the task's hash (or the hash the caller expects).
  getTask(id, { expectHash = null, as = null } = {}) {
    const task = this.state().tasks[id];
    if (!task) throw new Error(`Unknown task: ${id}.`);
    if (expectHash && expectHash !== task.hash) throw new Error(`Task ${id} has hash ${task.hash}, not the expected ${expectHash}. Do not act on it; tell the lead.`);
    const text = this.diary.store.getBlob(task.hash);
    if (sha256(text) !== task.hash) throw new Error(`Task ${id} text does not match its hash.`);
    if (as) this.diary.record(TYPES.TASK_CLAIMED, { task: id, name: checkName(as, '--as') }, ACTORS.HELPER);
    return { task, text };
  }

  updateTask(id, status, note = null) {
    if (!this.state().tasks[id]) throw new Error(`Unknown task: ${id}.`);
    if (!TASK_STATUSES.includes(status)) throw new Error(`--status must be one of: ${TASK_STATUSES.join(', ')}.`);
    return this.diary.record(TYPES.TASK_UPDATED, { task: id, status, note });
  }

  listTasks({ openOnly = false } = {}) {
    const tasks = Object.values(this.state().tasks).sort((a, b) => (a.created < b.created ? -1 : 1));
    return (openOnly ? tasks.filter(t => OPEN_TASK_STATUSES.includes(t.status)) : tasks).map(t => ({ ...t, claimants: this.claimants(t.id) }));
  }

  // Agents that fetched the task, found from the hook records of their `team task get <id>` commands.
  claimants(id) {
    const agents = new Map();
    for (const event of this.diary.log({ type: TYPES.COMMAND })) {
      const match = textOf(event.data.command).match(TASK_GET_COMMAND);
      if (match && match[1] === id && !agents.has(event.agent_id ?? `session:${event.session_id}`)) {
        agents.set(event.agent_id ?? `session:${event.session_id}`, { agent_id: event.agent_id, agent_type: event.agent_type, session_id: event.session_id, ts: event.ts, event: event.id });
      }
    }
    return [...agents.values()];
  }

  send({ to, from, text }) {
    checkName(to, '--to');
    checkName(from, '--from');
    if (!text) throw new Error('Give the message text on stdin.');
    const hash = this.diary.store.putBlob(text);
    const id = newId(MESSAGE_ID_PREFIX);
    this.diary.record(TYPES.MESSAGE, { id, from, to, hash, preview: text.slice(0, PREVIEW_LENGTH) });
    return { id, hash };
  }

  // Unread messages for a name, with their exact text; reading marks them read unless `peek`.
  inbox(name, { peek = false } = {}) {
    checkName(name, '--for');
    const messages = Object.values(this.state().messages).filter(m => m.to === name && !m.readBy.includes(name)).sort((a, b) => (a.ts < b.ts ? -1 : 1));
    return messages.map(m => {
      const text = this.diary.store.getBlob(m.hash);
      if (!peek) this.diary.record(TYPES.MESSAGE_READ, { id: m.id, by: name });
      return { id: m.id, from: m.from, ts: m.ts, hash: m.hash, text };
    });
  }

  // What the diary recorded for the agent(s) that fetched the task: evidence to check a helper's report (R-A6).
  verify(id) {
    const task = this.state().tasks[id];
    if (!task) throw new Error(`Unknown task: ${id}.`);
    const claimants = this.claimants(id);
    const agentIds = new Set(claimants.map(c => c.agent_id).filter(Boolean));
    const mine = this.diary.log().filter(e => e.agent_id && agentIds.has(e.agent_id));
    const files = mine.filter(e => e.type === TYPES.FILE_CHANGE).map(e => ({ path: e.data.path, op: e.data.op, sha256: e.data.sha256, ts: e.ts, event: e.id }));
    const delegations = this.diary.log({ type: TYPES.TOOL_USE }).filter(e => e.data.tool === HOOK.AGENT_TOOL && textOf(e.data.prompt).includes(id))
      .map(e => ({ event: e.id, agent_id: e.data.delegated_agent_id, promptHasHash: textOf(e.data.prompt).includes(task.hash), status: e.data.status }));
    return {
      task: { id, title: task.title, owner: task.owner, paths: task.paths, hash: task.hash, status: task.status },
      claimants,
      delegations,
      files,
      outsideOwnedPaths: files.filter(f => !matchesAny(f.path, task.paths)).map(f => f.path),
      commands: mine.filter(e => e.type === TYPES.COMMAND).map(e => ({ command: textOf(e.data.command), stdout: textOf(e.data.stdout).slice(0, PREVIEW_LENGTH), ts: e.ts, event: e.id })),
      failures: mine.filter(e => e.type === TYPES.TOOL_FAILURE).map(e => ({ tool: e.data.tool, error: textOf(e.data.error), command: textOf(e.data.command), ts: e.ts, event: e.id })),
      note: agentIds.size ? 'Only recorded events are listed; anything a report claims beyond them is unverified.' : 'No helper agent fetched this task through the recorded hooks, so nothing can be verified for it.'
    };
  }
}

module.exports = { Team };
