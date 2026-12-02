'use strict';
// package.json is the single source of the version; the plugin manifest and the pip launcher must match it.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const PYTHON_CONSTANTS = path.join(ROOT, 'python', 'src', 'agent_context_skill', 'constants.py');
const PYTHON_VERSION_PATTERN = /^VERSION = "([^"]+)"$/m;

const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');
const npmVersion = JSON.parse(read('package.json')).version;

test('plugin.json version equals package.json version', () => {
  assert.equal(JSON.parse(read('.claude-plugin/plugin.json')).version, npmVersion);
});

test('pip launcher version equals package.json version', () => {
  const match = fs.readFileSync(PYTHON_CONSTANTS, 'utf8').match(PYTHON_VERSION_PATTERN);
  assert.ok(match, `VERSION not found in ${PYTHON_CONSTANTS}`);
  assert.equal(match[1], npmVersion);
});

test('plugin and npm package share one name', () => {
  assert.equal(JSON.parse(read('.claude-plugin/plugin.json')).name, JSON.parse(read('package.json')).name);
});
