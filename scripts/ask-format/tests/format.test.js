'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { tempDir } = require('../../project-diary/tests/helpers');
const { currentFormat, status, confirm } = require('../lib/format');
const { Diary } = require('../../project-diary/lib/service');
const { FORMAT_FILE } = require('../lib/constants');

test('the shipped format has a version and fits the AskUserQuestion limits it states', () => {
  const format = currentFormat();
  assert.equal(format.version, 1);
  assert.match(format.sha256, /^[0-9a-f]{64}$/);
  assert.match(format.text, /2 to 4/);
  assert.match(format.text, /at most 12 characters/);
  assert.match(format.text, /```question/);
});

test('confirmed once: unconfirmed, confirm, then confirmed in this project', async t => {
  const home = await tempDir(t), project = await tempDir(t);
  assert.equal(status(project, { home }).confirmed, false);
  const event = confirm(project, { home, session_id: 's' });
  assert.equal(event.actor, 'user');
  const now = status(project, { home });
  assert.equal(now.confirmed, true);
  assert.equal(now.where, 'this project');
});

test('a changed format needs a new confirmation', async t => {
  const home = await tempDir(t), project = await tempDir(t);
  const file = path.join(await tempDir(t), 'FORMAT.md');
  fs.writeFileSync(file, fs.readFileSync(FORMAT_FILE, 'utf8'));
  confirm(project, { home, file });
  assert.equal(status(project, { home, file }).confirmed, true);
  fs.appendFileSync(file, '\nOne more rule.\n');
  assert.equal(status(project, { home, file }).confirmed, false);
  fs.writeFileSync(file, fs.readFileSync(FORMAT_FILE, 'utf8').replace('(version 1)', '(version 2)'));
  assert.equal(status(project, { home, file }).current.version, 2);
});

test('a confirmation in another project counts ("once ever") and can be carried over', async t => {
  const home = await tempDir(t), first = await tempDir(t), second = await tempDir(t);
  confirm(first, { home });
  new Diary(first, { home }).compact();
  const other = status(second, { home });
  assert.equal(other.confirmed, true);
  assert.equal(other.where, 'another project');
  confirm(second, { home, fromProject: other.elsewhere.project });
  const here = status(second, { home });
  assert.equal(here.where, 'this project');
  assert.equal(here.saved.carriedFrom, other.elsewhere.project);
});
