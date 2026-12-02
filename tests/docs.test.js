'use strict';
// The README shows each command's help exactly as the CLI prints it, and every skill stays within the documented limits.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const BIN = path.join(ROOT, 'bin', 'agent-context-skill.js');
const README = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
const SKILL_MAX_LINES = 500;
const DESCRIPTION_MAX = 1536;

for (const args of [[], ['map'], ['conventions'], ['diary'], ['ask-format'], ['team']]) {
  test(`README contains the exact help of "${['agent-context-skill', ...args].join(' ')}"`, () => {
    const help = execFileSync(process.execPath, [BIN, ...args, '--help'], { encoding: 'utf8' }).replace(/\s+$/, '');
    assert.ok(README.includes(help), `help of ${args.join(' ') || 'top level'} not found verbatim in README.md`);
  });
}

test('each SKILL.md has frontmatter, stays under 500 lines and 1,536 description characters', () => {
  const dir = path.join(ROOT, 'skills');
  for (const name of fs.readdirSync(dir)) {
    const text = fs.readFileSync(path.join(dir, name, 'SKILL.md'), 'utf8');
    assert.ok(text.startsWith('---\n'), name);
    assert.ok(text.split('\n').length < SKILL_MAX_LINES, name);
    const description = text.match(/^description: (.*)$/m)?.[1] || '';
    assert.ok(description.length > 0 && description.length <= DESCRIPTION_MAX, name);
    assert.match(text, new RegExp(`^name: ${name}$`, 'm'));
  }
});
