'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { tempDir, gitRepo } = require('./helpers');
const { Diary } = require('../lib/service');
const { TYPES, FILES } = require('../lib/constants');

const RECORD = path.join(__dirname, '../../../hooks/record.js');
const FIXTURES = path.join(__dirname, 'fixtures', 'hooks');
// 01-12: headless session; 13: AskUserQuestion answered by the owner in an interactive session.
const fixtureNames = fs.readdirSync(FIXTURES).filter(f => f.endsWith('.json') && !f.startsWith('13-')).sort();

// Real payloads captured from a Claude Code 2.1.318 session (personal paths replaced by placeholders).
function load(name, project, overrides = {}) {
  const text = fs.readFileSync(path.join(FIXTURES, name), 'utf8')
    .split('{{PROJECT}}').join(project.split('\\').join('\\\\'));
  return { ...JSON.parse(text), ...overrides };
}

function fire(payload, home) {
  const started = process.hrtime.bigint();
  const result = spawnSync(process.execPath, [RECORD], { input: typeof payload === 'string' ? payload : JSON.stringify(payload), encoding: 'utf8', env: { ...process.env, AGENT_CONTEXT_SKILL_HOME: home } });
  return { ...result, ms: Number(process.hrtime.bigint() - started) / 1e6 };
}

const events = (project, home) => new Diary(project, { home }).log();

test('every captured hook payload is recorded as the expected event', async t => {
  const home = await tempDir(t);
  const project = await gitRepo(t);
  fs.writeFileSync(path.join(project, 'notes.txt'), 'beta\n');
  const times = [];
  for (const name of fixtureNames) {
    const result = fire(load(name, project), home);
    assert.equal(result.status, 0, `${name}: ${result.stderr}`);
    times.push(result.ms);
  }
  assert.ok(!fs.existsSync(path.join(home, FILES.ERRORS)), fs.existsSync(path.join(home, FILES.ERRORS)) ? fs.readFileSync(path.join(home, FILES.ERRORS), 'utf8') : '');
  const log = events(project, home);
  assert.deepEqual(log.map(e => e.type).sort(), [
    'command', 'command', 'file.change', 'file.change', 'prompt', 'session.end', 'session.start',
    'subagent.start', 'subagent.stop', 'tool.failure', 'tool.use', 'turn.end'
  ]);
  const files = log.filter(e => e.type === TYPES.FILE_CHANGE);
  assert.deepEqual(files.map(e => [e.data.path, e.data.op]), [['notes.txt', 'create'], ['notes.txt', 'edit']]);
  assert.equal(files[1].data.sha256, crypto.createHash('sha256').update('beta\n').digest('hex'));
  const helperCommand = log.find(e => e.type === TYPES.COMMAND && e.agent_id);
  assert.equal(helperCommand.agent_id, 'a7650cf7bb4150f48');
  assert.equal(helperCommand.actor, 'helper');
  assert.equal(helperCommand.data.stdout, 'helper-ran');
  const failure = log.find(e => e.type === TYPES.TOOL_FAILURE);
  assert.equal(failure.data.error, 'Exit code 3');
  assert.equal(failure.data.command, 'exit 3');
  const delegation = log.find(e => e.type === TYPES.TOOL_USE);
  assert.equal(delegation.data.delegated_agent_id, 'a7650cf7bb4150f48');
  assert.equal(delegation.data.prompt, load('10-PostToolUse-Agent.json', project).tool_input.prompt);
  const prompt = log.find(e => e.type === TYPES.PROMPT);
  assert.equal(prompt.actor, 'user');
  assert.match(prompt.data.text, /^This is a test of tool hooks/);
  t.diagnostic(`hook process times (ms): ${times.map(ms => Math.round(ms)).join(', ')}; max ${Math.round(Math.max(...times))}`);
});

test('session start follows memory.load: ask gives a note, always gives the digest, never gives nothing', async t => {
  const home = await tempDir(t);
  const project = await gitRepo(t);
  const start = session => fire(load('01-SessionStart.json', project, { session_id: session }), home);
  assert.equal(start('first').stdout, '', 'an empty diary adds nothing');
  new Diary(project, { home, session_id: 'first' }).decide('Use the diary?', 'Yes');
  const ask = JSON.parse(start('second').stdout);
  assert.equal(ask.hookSpecificOutput.hookEventName, 'SessionStart');
  assert.match(ask.hookSpecificOutput.additionalContext, /memory\.load is "ask"/);
  assert.match(ask.hookSpecificOutput.additionalContext, /\/agent-context-skill:project-diary/);
  new Diary(project, { home }).setSetting('memory.load', 'always');
  const always = JSON.parse(start('third').stdout).hookSpecificOutput.additionalContext;
  assert.match(always, /^# Project diary:/);
  assert.match(always, /Q: Use the diary\? → A: Yes/);
  assert.ok(always.length < 10000);
  new Diary(project, { home }).setSetting('memory.load', 'never');
  assert.equal(start('fourth').stdout, '');
});

test('a session that chose to load the diary gets it again after compaction or resume', async t => {
  const home = await tempDir(t);
  const project = await gitRepo(t);
  new Diary(project, { home, session_id: 'old' }).checkpoint('earlier work');
  new Diary(project, { home, session_id: 'now' }).memoryChoice('this-time');
  const compacted = fire(load('01-SessionStart.json', project, { session_id: 'now', source: 'compact' }), home);
  assert.match(JSON.parse(compacted.stdout).hookSpecificOutput.additionalContext, /earlier work/);
  const other = fire(load('01-SessionStart.json', project, { session_id: 'someone-else', source: 'compact' }), home);
  assert.match(JSON.parse(other.stdout).hookSpecificOutput.additionalContext, /memory\.load is "ask"/);
});

test('a broken payload never blocks Claude: exit 0 and an errors.log entry', async t => {
  const home = await tempDir(t);
  const result = fire('{not json', home);
  assert.equal(result.status, 0);
  assert.equal(result.stdout, '');
  assert.match(fs.readFileSync(path.join(home, FILES.ERRORS), 'utf8'), /JSON/);
});

test("the owner's real AskUserQuestion answer becomes a question.asked and a decision by the user", async t => {
  const home = await tempDir(t), project = await gitRepo(t);
  assert.equal(fire(load('13-PostToolUse-AskUserQuestion.json', project), home).status, 0);
  const log = events(project, home);
  assert.equal(log.filter(e => e.type === TYPES.QUESTION_ASKED).length, 1);
  const decision = log.find(e => e.type === TYPES.DECISION);
  assert.equal(decision.actor, 'user');
  assert.equal(decision.data.question, 'Should I use this format for every question I ask you?');
  assert.equal(decision.data.answer, 'Use this format (Recommended)');
  assert.equal(decision.data.source, 'hook');
});
