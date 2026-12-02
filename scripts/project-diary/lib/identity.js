'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { HOME_ENV, HOME_DIR_NAME, PROJECT_ID_HASH_LENGTH, SLUG_MAX_LENGTH } = require('./constants');

// The diary root: AGENT_CONTEXT_SKILL_HOME, else ~/.agent-context-skill (DF-1).
function diaryHome(env = process.env) {
  return path.resolve(env[HOME_ENV] || path.join(os.homedir(), HOME_DIR_NAME));
}

const normalize = value => {
  const resolved = path.resolve(value);
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
};

// Finds the git repository that contains `start` using only the filesystem (no git process):
// `.git` is a folder (main checkout) or a file `gitdir: <path>` (worktree), whose `commondir` names the shared folder.
function findGit(start) {
  for (let dir = path.resolve(start); ; dir = path.dirname(dir)) {
    const dotGit = path.join(dir, '.git');
    let stat = null;
    try { stat = fs.statSync(dotGit); } catch (_) { /* Not here; keep walking up. */ }
    if (stat?.isDirectory()) return { root: dir, gitDir: dotGit, commonDir: dotGit };
    if (stat?.isFile()) {
      const match = fs.readFileSync(dotGit, 'utf8').match(/^gitdir:\s*(.+)\s*$/m);
      if (match) {
        const gitDir = path.resolve(dir, match[1].trim());
        let commonDir = gitDir;
        try { commonDir = path.resolve(gitDir, fs.readFileSync(path.join(gitDir, 'commondir'), 'utf8').trim()); } catch (_) { /* No commondir: not a linked worktree. */ }
        return { root: dir, gitDir, commonDir };
      }
    }
    if (path.dirname(dir) === dir) return null;
  }
}

const slug = name => (name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, SLUG_MAX_LENGTH) || 'project');

// One identity per git repository (all worktrees share it), or per folder without git (DF-2).
function projectIdentity(start) {
  const git = findGit(start);
  const key = git ? normalize(git.commonDir) : normalize(start);
  const name = git ? path.basename(path.basename(git.commonDir) === '.git' ? path.dirname(git.commonDir) : git.commonDir) : path.basename(path.resolve(start));
  const hash = crypto.createHash('sha256').update(key).digest('hex').slice(0, PROJECT_ID_HASH_LENGTH);
  return {
    id: `${slug(name)}-${hash}`,
    name,
    root: git ? git.root : path.resolve(start),
    gitDir: git ? git.gitDir : null,
    commonDir: git ? git.commonDir : null
  };
}

module.exports = { diaryHome, projectIdentity, findGit };
