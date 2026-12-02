'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { fixture } = require('../../project-graph/tests/helpers/fixture');
const { analyze } = require('../lib/service');

const BIN = path.join(__dirname, '../../../bin/agent-context-skill.js');
const run = args => spawnSync(process.execPath, [BIN, 'conventions', ...args], { encoding: 'utf8' });

test('configuration files are read as data; code and YAML configs are reported as present but not read', async t => {
  const root = await fixture(t, {
    '.editorconfig': 'root = true\n[*]\nindent_style = space\nindent_size = 2\n[*.py]\nindent_size = 4\n',
    '.prettierrc': '{ "singleQuote": true, "semi": false }',
    'web/.prettierrc.yaml': 'semi: false\n',
    'prettier.config.js': 'module.exports = {};',
    '.eslintrc.json': '{ "extends": "eslint:recommended", "rules": { "quotes": ["error", "single"], "no-console": "off" } }',
    'eslint.config.mjs': 'export default [];',
    'package.json': '{ "type": "module", "scripts": { "test": "vitest", "build": "x" }, "devDependencies": { "vitest": "1", "prettier": "3" } }',
    'tsconfig.json': '{ "compilerOptions": { "strict": true, "module": "NodeNext", "outDir": "dist" } }',
    'pyproject.toml': '[tool.black]\nline-length = 100\n[tool.ruff]\nselect = ["E"]\n[project]\nname = "x"\n',
    'setup.cfg': '[flake8]\nmax-line-length = 120\n[metadata]\nname = x\n',
    'rustfmt.toml': 'tab_spaces = 2\n',
    'config/checkstyle-rules.xml': '<module/>'
  });
  const { declared } = await analyze(root);
  assert.deepEqual(declared.editorconfig[0].sections, { '': { root: 'true' }, '*': { indent_style: 'space', indent_size: '2' }, '*.py': { indent_size: '4' } });
  const prettier = Object.fromEntries(declared.prettier.map(p => [p.path, p]));
  assert.deepEqual(prettier['.prettierrc'].options, { singleQuote: true, semi: false });
  assert.equal(prettier['web/.prettierrc.yaml'].status, 'present, not read');
  assert.match(prettier['prettier.config.js'].reason, /not executed/);
  const eslint = Object.fromEntries(declared.eslint.map(e => [e.path, e]));
  assert.deepEqual(eslint['.eslintrc.json'].styleRules, { quotes: ['error', 'single'] });
  assert.equal(eslint['eslint.config.mjs'].status, 'present, not read');
  assert.deepEqual(declared.packageJson[0], { path: 'package.json', type: 'module', scripts: { test: 'vitest' }, tools: ['vitest', 'prettier'], prettier: null, eslintConfig: null });
  assert.deepEqual(declared.tsconfig[0].compilerOptions, { strict: true, module: 'NodeNext' });
  assert.deepEqual(Object.keys(declared.pyproject[0].tools), ['black', 'ruff']);
  assert.deepEqual(declared.setupCfg[0].sections, { flake8: { 'max-line-length': '120' } });
  assert.deepEqual({ ...declared.rustfmt[0].options }, { tab_spaces: 2 }); // TOML tables have a null prototype
  assert.deepEqual(declared.checkstyle, [{ path: 'config/checkstyle-rules.xml', status: 'present' }]);
});

test('analysis never writes into the project', async t => {
  const root = await fixture(t, { 'a.js': "const a = 'x';\n", 'b/c.py': 'def c(): pass\n', '.editorconfig': '[*]\nindent_size = 2\n' });
  const snapshot = async () => {
    const out = [];
    for (const name of ['a.js', 'b/c.py', '.editorconfig']) out.push(crypto.createHash('sha256').update(await fs.readFile(path.join(root, name))).digest('hex'));
    out.push((await fs.readdir(root)).sort().join(','), (await fs.readdir(path.join(root, 'b'))).join(','));
    return out;
  };
  const before = await snapshot();
  await analyze(root);
  assert.deepEqual(await snapshot(), before);
});

test('CLI writes JSON, supports --help and rejects unknown options', async t => {
  const root = await fixture(t, { 'a.js': "const a = 'x';\n" });
  const result = run([root]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).observed.byLanguage.javascript.files, 1);
  assert.match(run(['--help']).stdout, /agent-context-skill conventions \[path\]/);
  const bad = run(['--nope']);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /^agent-context-skill: Unknown option: --nope/);
  assert.equal(run([root, 'extra']).status, 1);
});
