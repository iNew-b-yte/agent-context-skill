'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { diaryHome, projectIdentity } = require('./identity');
const {
  SCHEMA_VERSION, DIRS, FILES, EVENTS_EXTENSION, MAIN_AGENT, CLI_SESSION, INLINE_TEXT_LIMIT, PREVIEW_LENGTH
} = require('./constants');

const sha256 = text => crypto.createHash('sha256').update(text).digest('hex');
// File-name-safe form of an ID that came from outside (session or agent identifiers).
const safeName = value => String(value).replace(/[^A-Za-z0-9._-]/g, '_');

// One project's diary folder: events, blobs, saved maps and compacted state.
class ProjectStore {
  constructor(identity, home = diaryHome()) {
    this.identity = identity;
    this.dir = path.join(home, DIRS.PROJECTS, identity.id);
    this.eventsDir = path.join(this.dir, DIRS.EVENTS);
    this.blobsDir = path.join(this.dir, DIRS.BLOBS);
    this.mapsDir = path.join(this.dir, DIRS.MAPS);
    this.stateDir = path.join(this.dir, DIRS.STATE);
  }

  static forDirectory(start, home) {
    return new ProjectStore(projectIdentity(start), home);
  }

  exists() {
    return fs.existsSync(this.eventsDir);
  }

  // Creates the folders and project.json once; records every working-tree root seen (worktrees).
  ensure() {
    for (const dir of [this.eventsDir, this.blobsDir, this.mapsDir, this.stateDir]) fs.mkdirSync(dir, { recursive: true });
    const file = path.join(this.dir, FILES.PROJECT);
    let project = null;
    try { project = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_) { /* First use of this project. */ }
    if (!project || !project.roots.includes(this.identity.root)) {
      const next = project || { v: SCHEMA_VERSION, id: this.identity.id, name: this.identity.name, commonDir: this.identity.commonDir, roots: [], created: new Date().toISOString() };
      next.roots = [...new Set([...next.roots, this.identity.root])];
      fs.writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`);
    }
    return this;
  }

  // Content-addressed text: written once, verified on read.
  putBlob(text) {
    const hash = sha256(text);
    fs.mkdirSync(this.blobsDir, { recursive: true });
    try { fs.writeFileSync(path.join(this.blobsDir, hash), text, { flag: 'wx' }); } catch (error) { if (error.code !== 'EEXIST') throw error; }
    return hash;
  }

  getBlob(hash) {
    const text = fs.readFileSync(path.join(this.blobsDir, safeName(hash)), 'utf8');
    if (sha256(text) !== hash) throw new Error(`Blob ${hash} does not match its hash.`);
    return text;
  }

  // Short text stays inline; long text becomes a blob reference with a preview (nothing is cut away).
  text(value) {
    if (typeof value !== 'string' || value.length <= INLINE_TEXT_LIMIT) return value;
    return { blob: this.putBlob(value), chars: value.length, preview: value.slice(0, PREVIEW_LENGTH) };
  }

  eventsFile(session, agent) {
    return path.join(this.eventsDir, safeName(session || CLI_SESSION), `${safeName(agent || MAIN_AGENT)}${EVENTS_EXTENSION}`);
  }

  // Appends one event as one line with a single write. One file per session and agent keeps writers apart.
  append({ session_id, agent_id = null, agent_type = null, actor, type, data = {} }) {
    const event = {
      v: SCHEMA_VERSION, id: crypto.randomUUID(), ts: new Date().toISOString(), project: this.identity.id,
      session_id: session_id || CLI_SESSION, agent_id, agent_type, actor, type, data
    };
    const file = this.eventsFile(event.session_id, agent_id);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.appendFileSync(file, `${JSON.stringify(event)}\n`);
    return event;
  }

  // Every events file, relative to the events folder.
  eventFiles() {
    if (!fs.existsSync(this.eventsDir)) return [];
    return fs.readdirSync(this.eventsDir, { recursive: true })
      .map(entry => String(entry))
      .filter(entry => entry.endsWith(EVENTS_EXTENSION))
      .sort();
  }

  statePath(name) {
    return path.join(this.stateDir, name);
  }
}

module.exports = { ProjectStore, sha256, safeName };
