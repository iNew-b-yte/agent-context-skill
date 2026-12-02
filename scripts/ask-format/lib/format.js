'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { Diary } = require('../../project-diary/lib/service');
const { diaryHome } = require('../../project-diary/lib/identity');
const { DIRS, FILES, ACTORS, TYPES } = require('../../project-diary/lib/constants');
const { FORMAT_FILE, SETTING_KEY, VERSION_PATTERN, SOURCES } = require('./constants');

// The question format shipped with the skill: its text, version (from the title) and SHA-256.
function currentFormat(file = FORMAT_FILE) {
  const text = fs.readFileSync(file, 'utf8');
  const version = Number(text.match(VERSION_PATTERN)?.[1] ?? NaN);
  if (!Number.isInteger(version)) throw new Error(`No "(version N)" in the title of ${file}.`);
  return { text, version, sha256: crypto.createHash('sha256').update(text).digest('hex') };
}

const matches = (saved, format) => Boolean(saved && saved.version === format.version && saved.sha256 === format.sha256);

// A confirmation of the same format in another project's diary ("once ever", R-C2).
function confirmedElsewhere(home, exceptId, format) {
  const projects = path.join(home, DIRS.PROJECTS);
  let ids = [];
  try { ids = fs.readdirSync(projects); } catch (_) { return null; }
  for (const id of ids.filter(name => name !== exceptId)) {
    try {
      const state = JSON.parse(fs.readFileSync(path.join(projects, id, DIRS.STATE, FILES.STATE), 'utf8'));
      const saved = state.settings?.[SETTING_KEY];
      if (matches(saved?.value, format)) return { project: id, event: saved.event, ts: saved.ts };
    } catch (_) { /* That project has no compacted state yet. */ }
  }
  return null;
}

// Whether the user has confirmed the current format, in this project or elsewhere.
function status(start, { home = diaryHome(), file } = {}) {
  const format = currentFormat(file);
  const diary = new Diary(start, { home });
  const saved = diary.getSetting(SETTING_KEY);
  const here = matches(saved.value, format);
  const elsewhere = here ? null : confirmedElsewhere(home, diary.store.identity.id, format);
  return {
    confirmed: here || Boolean(elsewhere),
    where: here ? SOURCES.HERE : elsewhere ? SOURCES.ELSEWHERE : null,
    current: { version: format.version, sha256: format.sha256 },
    saved: saved.value, savedEvent: saved.event, elsewhere
  };
}

// Records the confirmation as a setting in this project's diary (actor: the user).
function confirm(start, { home = diaryHome(), file, session_id, fromProject = null } = {}) {
  const format = currentFormat(file);
  const diary = new Diary(start, { home, session_id });
  const value = { version: format.version, sha256: format.sha256, ...(fromProject ? { carriedFrom: fromProject } : {}) };
  return diary.record(TYPES.SETTING_SET, { key: SETTING_KEY, value }, ACTORS.USER);
}

module.exports = { currentFormat, status, confirm };
