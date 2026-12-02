'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { tempDir, gitRepo } = require('../../project-diary/tests/helpers');
const { Team } = require('../lib/team');
const { globToRegExp, overlap } = require('../lib/glob');

const BIN = path.join(__dirname, '../../../bin/agent-context-skill.js');
const RECORD = path.join(__dirname, '../../../hooks/record.js');
const FIXTURES = path.join(__dirname, '../../project-diary/tests/fixtures/hooks');

// A captured real payload (Claude Code 2.1.318) with some values replaced for the test.
function payload(name, project, changes) {
  const text = fs.readFileSync(path.join(FIXTURES, name), 'utf8').split('{{PROJECT}}').join(project.split('\\').join('\\\\'));
  const p = JSON.parse(text);
  for (const [key, value] of Object.entries(changes)) {
    const keys = key.split('.');
    let target = p;
    for (const k of keys.slice(0, -1)) target = target[k];
    target[keys.at(-1)] = value;
  }
  return p;
}

const fire = (p, home) => spawnSync(process.execPath, [RECORD], { input: JSON.stringify(p), encoding: 'utf8', env: { ...process.env, AGENT_CONTEXT_SKILL_HOME: home } });
const cli = (args, home, input) => spawnSync(process.execPath, [BIN, 'team', ...args], { input, encoding: 'utf8', env: { ...process.env, AGENT_CONTEXT_SKILL_HOME: home } });

test('globs: folders own their contents; ** spans folders; * stays in one folder', () => {
  assert.ok(globToRegExp('src/api').test('src/api/x/y.js'));
  assert.ok(globToRegExp('src/**/*.js').test('src/a/b/c.js'));
  assert.ok(globToRegExp('src/**/*.js').test('src/c.js'));
  assert.ok(!globToRegExp('src/*.js').test('src/a/c.js'));
  assert.ok(overlap(['src/api/**'], ['src/**/*.js'], []));
  assert.equal(overlap(['web/**'], ['api/**'], ['web/a.js', 'api/b.js']), null);
  assert.ok(overlap(['*.md'], ['README.md'], ['README.md']));
});

test('task text is stored exactly and checked against its hash', async t => {
  const home = await tempDir(t), project = await gitRepo(t);
  const team = new Team(project, { home, session_id: 'lead-session' });
  const text = 'Build the API.\n  Keep "quotes", tabs\tand unicode ✓ exactly.\n';
  const created = team.createTask({ title: 'API', owner: 'api-helper', paths: ['api/**'], text });
  assert.equal(team.getTask(created.task).text, text);
  assert.equal(team.getTask(created.task, { expectHash: created.hash }).text, text);
  assert.throws(() => team.getTask(created.task, { expectHash: 'f'.repeat(64) }), /not the expected/);
  const blob = path.join(team.diary.store.blobsDir, created.hash);
  fs.writeFileSync(blob, 'tampered');
  assert.throws(() => team.getTask(created.task), /does not match its hash/);
});

test('overlapping owned paths are refused unless forced', async t => {
  const home = await tempDir(t), project = await gitRepo(t, { 'web/a.js': '', 'api/b.js': '' });
  const team = new Team(project, { home });
  team.createTask({ title: 'web', owner: 'web', paths: ['web/**'], text: 'w' });
  assert.ok(team.createTask({ title: 'api', owner: 'api', paths: ['api/**'], text: 'a' }));
  assert.throws(() => team.createTask({ title: 'more web', owner: 'x', paths: ['web/a.js'], text: 'x' }), /overlap open task/);
  assert.ok(team.createTask({ title: 'more web', owner: 'x', paths: ['web/a.js'], text: 'x', force: true }));
});

test('messages between helpers carry exact text, across sessions, and are read once', async t => {
  const home = await tempDir(t), project = await gitRepo(t);
  new Team(project, { home, session_id: 'session-A' }).send({ to: 'web', from: 'api', text: 'The endpoint is /v1/items.\n' });
  const inbox = new Team(project, { home, session_id: 'session-B' }).inbox('web');
  assert.equal(inbox.length, 1);
  assert.equal(inbox[0].text, 'The endpoint is /v1/items.\n');
  assert.equal(inbox[0].from, 'api');
  assert.equal(new Team(project, { home }).inbox('web').length, 0);
  assert.throws(() => new Team(project, { home }).send({ to: 'bad name', from: 'x', text: 'y' }), /letters, digits and dashes/);
});

test('verify lists what the claiming helper actually did, from hook records', async t => {
  const home = await tempDir(t), project = await gitRepo(t);
  const team = new Team(project, { home, session_id: '0591d874-c329-4fb5-9109-39139c9d9191' });
  const { task, hash } = team.createTask({ title: 'notes', owner: 'helper-1', paths: ['notes.txt'], text: 'Write notes.txt.\n' });
  const helper = { agent_id: 'a7650cf7bb4150f48', agent_type: 'agent-context-skill:helper' };
  // The helper fetches its task, writes its file and one file it does not own (recorded by the real hook entry).
  assert.equal(fire(payload('08-PostToolUse-Bash-subagent.json', project, { ...helper, 'tool_input.command': `agent-context-skill team task get ${task} --hash ${hash}`, 'tool_response.stdout': 'Write notes.txt.' }), home).status, 0);
  fs.writeFileSync(path.join(project, 'notes.txt'), 'beta\n');
  fs.writeFileSync(path.join(project, 'other.txt'), 'x\n');
  for (const file of ['notes.txt', 'other.txt']) {
    fire(payload('03-PostToolUse-Write.json', project, { ...helper, 'tool_input.file_path': path.join(project, file), 'tool_response.filePath': path.join(project, file) }), home);
  }
  fire(payload('10-PostToolUse-Agent.json', project, { 'tool_input.prompt': `Task ${task} (sha256 ${hash}). Fetch it with agent-context-skill team task get.`, 'tool_response.agentId': helper.agent_id }), home);
  const report = team.verify(task);
  assert.deepEqual(report.claimants.map(c => c.agent_id), [helper.agent_id]);
  assert.deepEqual(report.files.map(f => f.path).sort(), ['notes.txt', 'other.txt']);
  assert.deepEqual(report.outsideOwnedPaths, ['other.txt']);
  assert.equal(report.commands.length, 1);
  assert.deepEqual(report.delegations.map(d => d.promptHasHash), [true]);
});

test('team CLI: create from stdin, get exact bytes, list, update, errors', async t => {
  const home = await tempDir(t), project = await gitRepo(t);
  const text = 'Line one\nLine "two"\n';
  const created = JSON.parse(cli(['task', 'create', '--owner', 'h1', '--paths', 'src/**', '--title', 'Src', '--project', project], home, text).stdout);
  const got = cli(['task', 'get', created.task, '--hash', created.hash, '--as', 'h1', '--project', project], home);
  assert.equal(got.status, 0, got.stderr);
  assert.equal(got.stdout, text);
  const list = JSON.parse(cli(['task', 'list', '--open', '--project', project], home).stdout);
  assert.equal(list[0].status, 'claimed');
  assert.equal(list[0].claimedBy.name, 'h1');
  assert.equal(cli(['task', 'update', created.task, '--status', 'done', '--project', project], home).status, 0);
  assert.equal(JSON.parse(cli(['task', 'list', '--open', '--project', project], home).stdout).length, 0);
  const bad = cli(['task', 'get', created.task, '--hash', 'abc', '--project', project], home);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /^agent-context-skill: Task .* not the expected abc/);
  assert.equal(cli(['task', 'create', '--owner', 'h2', '--paths', 'x/**', '--project', project], home, 'x').status, 1);
});
