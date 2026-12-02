'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { tempDir, git, gitRepo } = require('./helpers');
const { projectIdentity } = require('../lib/identity');
const { ProjectStore } = require('../lib/store');
const { compact } = require('../lib/compact');
const { buildDigest } = require('../lib/digest');
const { Diary } = require('../lib/service');
const { TYPES, DIGEST_MAX_CHARS, INLINE_TEXT_LIMIT } = require('../lib/constants');

const BIN = path.join(__dirname, '../../../bin/agent-context-skill.js');

test('all worktrees of one repository share one project identity; git agrees on the common folder', async t => {
  const repo = await gitRepo(t);
  const worktree = path.join(await tempDir(t), 'wt');
  git(repo, 'worktree', 'add', '-q', worktree);
  t.after(() => { try { git(repo, 'worktree', 'remove', '--force', worktree); } catch (_) { /* Already gone. */ } });
  const main = projectIdentity(path.join(repo));
  const linked = projectIdentity(worktree);
  assert.equal(main.id, linked.id);
  assert.notEqual(main.root, linked.root);
  const common = git(worktree, 'rev-parse', '--path-format=absolute', '--git-common-dir');
  assert.equal(path.resolve(linked.commonDir).toLowerCase(), path.resolve(common).toLowerCase());
  fs.mkdirSync(path.join(repo, 'sub', 'deep'), { recursive: true });
  assert.equal(projectIdentity(path.join(repo, 'sub', 'deep')).id, main.id);
});

test('a folder without git gets its own identity from its path', async t => {
  const a = await tempDir(t), b = await tempDir(t);
  assert.notEqual(projectIdentity(a).id, projectIdentity(b).id);
  assert.equal(projectIdentity(a).commonDir, null);
});

test('parallel processes appending to the same and to different files never break a line', async t => {
  const home = await tempDir(t), project = await tempDir(t);
  const WRITERS = 8, EACH = 150;
  const script = `
    const { ProjectStore } = require(${JSON.stringify(path.join(__dirname, '../lib/store'))});
    const store = ProjectStore.forDirectory(process.argv[1], process.argv[2]).ensure();
    for (let i = 0; i < ${EACH}; i++) store.append({ session_id: 's', agent_id: process.argv[3], actor: 'system', type: 'command', data: { command: 'x'.repeat(300), i } });`;
  await Promise.all(Array.from({ length: WRITERS }, (_, w) => new Promise((resolve, reject) => {
    // Half of the writers share one file (agent "shared"), the rest write their own.
    const child = spawn(process.execPath, ['-e', script, project, home, w % 2 ? 'shared' : `agent-${w}`]);
    child.on('exit', code => (code === 0 ? resolve() : reject(new Error(`writer ${w} exited ${code}`))));
  })));
  const store = ProjectStore.forDirectory(project, home);
  let lines = 0;
  for (const file of store.eventFiles()) {
    for (const line of fs.readFileSync(path.join(store.eventsDir, file), 'utf8').split('\n').filter(Boolean)) { JSON.parse(line); lines++; }
  }
  assert.equal(lines, WRITERS * EACH);
  assert.equal(compact(store).state.skippedLines, 0);
});

test('incremental compaction gives the same state as a full rebuild', async t => {
  const home = await tempDir(t), project = await gitRepo(t);
  const diary = new Diary(project, { home, session_id: 's1' });
  diary.checkpoint('first');
  diary.decide('Use tabs?', 'No');
  diary.compact();
  const other = new Diary(project, { home, session_id: 's2', agent_id: 'a1', agent_type: 'helper' });
  other.record(TYPES.FILE_CHANGE, { path: 'a.js', op: 'create', sha256: 'x', size: 1 });
  other.setSetting('memory.load', 'never');
  diary.decide('Second?', 'Yes');
  const incremental = diary.compact();
  const full = diary.compact({ full: true });
  const strip = state => ({ ...state, updated: null });
  assert.deepEqual(strip(incremental), strip(full));
  assert.equal(full.decisions.length, 2);
  assert.equal(full.settings['memory.load'].value, 'never');
  assert.equal(full.artifacts['a.js'].agent_id, 'a1');
});

test('a partly written last line is left for the next compaction', async t => {
  const home = await tempDir(t), project = await tempDir(t);
  const store = ProjectStore.forDirectory(project, home).ensure();
  store.append({ session_id: 's', actor: 'system', type: 'prompt', data: { text: 'one' } });
  const file = store.eventsFile('s');
  fs.appendFileSync(file, '{"v":1,"id":"partial"');
  assert.equal(compact(store).state.totals.events, 1);
  fs.appendFileSync(file, ',"ts":"2026-01-01T00:00:00.000Z","session_id":"s","actor":"system","type":"prompt","data":{"text":"two"}}\n');
  assert.equal(compact(store).state.totals.events, 2);
});

test('settings are validated; unknown keys and values are refused', async t => {
  const diary = new Diary(await tempDir(t), { home: await tempDir(t) });
  assert.equal(diary.getSetting('memory.load').value, 'ask');
  assert.equal(diary.getSetting('memory.load').default, true);
  assert.throws(() => diary.setSetting('memory.load', 'sometimes'), /must be one of/);
  assert.throws(() => diary.setSetting('nope', 'x'), /Unknown setting/);
  assert.throws(() => diary.setSetting('question_format.confirmed', '{bad'), /JSON/);
  diary.setSetting('question_format.confirmed', '{"version":1,"sha256":"abc"}');
  assert.deepEqual(diary.getSetting('question_format.confirmed').value, { version: 1, sha256: 'abc' });
});

test('long text is kept in full as a blob with a preview', async t => {
  const diary = new Diary(await tempDir(t), { home: await tempDir(t) });
  const long = 'y'.repeat(INLINE_TEXT_LIMIT + 50);
  const event = diary.decide('Long?', long);
  assert.equal(typeof event.data.answer, 'object');
  assert.equal(diary.blob(event.data.answer.blob), long);
});

test('checkpoint records the commit; the digest lists only files changed after it', async t => {
  const home = await tempDir(t);
  const project = await gitRepo(t, { 'a.txt': 'a\n', 'b.txt': 'b\n' });
  fs.writeFileSync(path.join(project, 'a.txt'), 'a changed before\n');
  const diary = new Diary(project, { home, session_id: 's' });
  const cp = diary.checkpoint('before edits');
  assert.equal(cp.data.commit, git(project, 'rev-parse', 'HEAD'));
  assert.deepEqual(cp.data.dirty, ['a.txt']);
  let digest = diary.digest();
  assert.match(digest, /no file changed after it/);
  fs.writeFileSync(path.join(project, 'b.txt'), 'b changed after\n');
  fs.writeFileSync(path.join(project, 'c.txt'), 'new\n');
  digest = diary.digest();
  assert.match(digest, /2 file\(s\) changed after it/);
  assert.match(digest, /^ {2}- b\.txt$/m);
  assert.match(digest, /^ {2}- c\.txt$/m);
  assert.doesNotMatch(digest, /^ {2}- a\.txt$/m);
});

test('the digest stays under its cap and says how many items it left out', async t => {
  const home = await tempDir(t), project = await tempDir(t);
  const diary = new Diary(project, { home, session_id: 's' });
  for (let i = 0; i < 40; i++) diary.decide(`Question ${i} ${'q'.repeat(400)}?`, `Answer ${i} ${'a'.repeat(400)}`);
  const state = diary.compact();
  const digest = buildDigest(diary.store, state);
  assert.ok(digest.length <= DIGEST_MAX_CHARS, `${digest.length}`);
  assert.match(digest, /Decisions by the user \(40, last 15 shown\)/);
  assert.match(digest, /… \d+ more: agent-context-skill diary log --type decision/);
  const small = buildDigest(diary.store, state, { max: 600 });
  assert.ok(small.length <= 600);
});

test('every digest line that names an entry carries its event ID', async t => {
  const diary = new Diary(await tempDir(t), { home: await tempDir(t), session_id: 's' });
  const d = diary.decide('Q?', 'A');
  const digest = diary.digest();
  assert.match(digest, new RegExp(`Q: Q\\? → A: A \\[${d.id.slice(0, 8)}\\]`));
});

test('log filters by type, agent and since', async t => {
  const diary = new Diary(await tempDir(t), { home: await tempDir(t), session_id: 's' });
  const first = diary.decide('1?', 'a');
  diary.checkpoint('cp');
  diary.decide('2?', 'b');
  assert.equal(diary.log({ type: TYPES.DECISION }).length, 2);
  assert.equal(diary.log({ since: first.id }).length, 2);
  assert.equal(diary.log({ limit: 1 })[0].data.question, '2?');
});

test('save-map stores the analysis with the commit and the digest shows it', async t => {
  const home = await tempDir(t);
  const project = await gitRepo(t, { 'src/a.js': 'const b = require("./b");\n', 'src/b.js': 'module.exports = 1;\n' });
  const result = require('node:child_process').spawnSync(process.execPath, [BIN, 'diary', 'save-map', '--structure', '--imports', '--conventions', project], { encoding: 'utf8', env: { ...process.env, AGENT_CONTEXT_SKILL_HOME: home }, cwd: project });
  assert.equal(result.status, 0, result.stderr);
  const saved = JSON.parse(result.stdout);
  assert.equal(saved.length, 2);
  assert.equal(saved[0].data.commit, git(project, 'rev-parse', 'HEAD'));
  assert.ok(fs.existsSync(saved[0].data.file));
  assert.equal(JSON.parse(fs.readFileSync(saved[0].data.file, 'utf8')).edges.filter(e => e.kind === 'imports').length, 1);
  const digest = new Diary(project, { home }).digest();
  assert.match(digest, /## Last saved project map/);
});

test('diary CLI: help, errors with the prefix, memory choice saves always/never', async t => {
  const home = await tempDir(t), project = await tempDir(t);
  const run = args => require('node:child_process').spawnSync(process.execPath, [BIN, 'diary', ...args, '--project', project], { encoding: 'utf8', env: { ...process.env, AGENT_CONTEXT_SKILL_HOME: home } });
  assert.match(run(['--help']).stdout, /agent-context-skill diary checkpoint/);
  const bad = run(['checkpoint']);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /^agent-context-skill: A checkpoint needs a summary\./);
  assert.equal(run(['memory', 'never']).status, 0);
  assert.equal(JSON.parse(run(['setting', 'get', 'memory.load']).stdout).value, 'never');
  assert.equal(run(['memory', 'maybe']).status, 1);
});

test('reading (status, digest, settings) never creates a diary', async t => {
  const home = await tempDir(t), project = await tempDir(t);
  const diary = new Diary(project, { home });
  diary.status();
  diary.digest();
  assert.equal(diary.getSetting('memory.load').value, 'ask');
  assert.deepEqual(fs.readdirSync(home), []);
});
