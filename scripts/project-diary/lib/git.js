'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { GIT, GIT_TIMEOUT_MS } = require('./constants');

// Read-only git helpers. HEAD is read from files (fast, for hooks); status and diff use git itself.

function readHead(gitDir, commonDir) {
  try {
    const head = fs.readFileSync(path.join(gitDir, 'HEAD'), 'utf8').trim();
    const ref = head.match(/^ref:\s*(.+)$/)?.[1];
    if (!ref) return { commit: head, branch: null };
    const branch = ref.replace(/^refs\/heads\//, '');
    for (const dir of [gitDir, commonDir]) {
      try { return { commit: fs.readFileSync(path.join(dir, ref), 'utf8').trim(), branch }; } catch (_) { /* Try the next location. */ }
    }
    const packed = fs.readFileSync(path.join(commonDir, 'packed-refs'), 'utf8');
    const line = packed.split(/\r?\n/).find(l => l.endsWith(` ${ref}`));
    return { commit: line ? line.split(' ')[0] : null, branch };
  } catch (_) {
    return { commit: null, branch: null };
  }
}

function git(root, args) {
  const result = spawnSync(GIT, args, { cwd: root, encoding: 'utf8', timeout: GIT_TIMEOUT_MS, windowsHide: true });
  return result.status === 0 ? result.stdout : null;
}

// Changed paths (uncommitted), from `git status --porcelain -z`.
function dirtyFiles(root) {
  const out = git(root, ['status', '--porcelain=v1', '-z', '--untracked-files=all']);
  if (out === null) return null;
  const files = [];
  const parts = out.split('\0').filter(Boolean);
  for (let i = 0; i < parts.length; i++) {
    const entry = parts[i];
    files.push(entry.slice(3));
    if (entry[0] === 'R' || entry[0] === 'C') i++; // Renames carry the old path as the next field.
  }
  return files;
}

// Files changed between `commit` and the working tree (committed since + uncommitted).
function changedSince(root, commit) {
  if (!commit) return null;
  const committed = git(root, ['diff', '--name-only', `${commit}`, 'HEAD']);
  const dirty = dirtyFiles(root);
  if (committed === null || dirty === null) return null;
  return [...new Set([...committed.split(/\r?\n/).filter(Boolean), ...dirty])].sort();
}

function commitsSince(root, commit) {
  if (!commit) return null;
  const out = git(root, ['rev-list', '--count', `${commit}..HEAD`]);
  return out === null ? null : Number(out.trim());
}

// SHA-256 of a file's bytes, or null when it does not exist (deleted files).
function contentHash(root, file) {
  try { return crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex'); } catch (_) { return null; }
}

// Files changed since a checkpoint (R-D4). A file that was already uncommitted at the checkpoint is left out
// when its content is still the same as then (its hash was stored with the checkpoint).
function changedSinceCheckpoint(root, checkpoint) {
  const changed = changedSince(root, checkpoint.commit);
  if (changed === null) return null;
  const before = checkpoint.dirtyHashes || {};
  return changed.filter(file => !(file in before) || before[file] !== contentHash(root, file));
}

module.exports = { readHead, dirtyFiles, changedSince, commitsSince, contentHash, changedSinceCheckpoint };
