'use strict';
const fs = require('node:fs/promises');
const jsonc = require('jsonc-parser');
const { readConfig } = require('../../project-graph/lib/configuration');
const {
  DECLARED_FILES, ESLINT_STYLE_RULES, PACKAGE_SCRIPTS, PACKAGE_TOOLS, TSCONFIG_OPTIONS,
  PYPROJECT_TOOLS, SETUP_CFG_SECTIONS, NOT_READ, NOT_READ_REASONS
} = require('./constants');

const notRead = (file, reason) => ({ path: file.path, status: NOT_READ, reason });
const pick = (object, keys) => Object.fromEntries(keys.filter(key => object?.[key] !== undefined).map(key => [key, object[key]]));

// INI-style text (.editorconfig, setup.cfg): `{ section: { key: value } }`; keys before any section go under "".
function parseIni(text) {
  const sections = {};
  let current = '';
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#') || line.startsWith(';')) continue;
    const header = line.match(/^\[(.+)\]$/);
    if (header) { current = header[1].trim(); continue; }
    const pair = line.match(/^([^=:]+)[=:](.*)$/);
    if (pair) (sections[current] ||= {})[pair[1].trim()] = pair[2].trim();
  }
  return sections;
}

// Extension-less or JSON5 config files (.prettierrc, .eslintrc) may be JSON; anything else is not read.
async function readJsonLike(file, diagnostics) {
  const data = /.(?:json|toml)$/.test(file.path) ? await readConfig(file.absolute, diagnostics) : await readText(file, diagnostics);
  if (typeof data !== 'string') return data;
  const errors = [];
  const parsed = jsonc.parse(data, errors, { allowTrailingComma: true });
  return errors.length ? null : parsed;
}

async function readText(file, diagnostics) {
  try { return await fs.readFile(file.absolute, 'utf8'); } catch (error) {
    diagnostics.push({ code: 'declared-read', path: file.path, message: error.message });
    return null;
  }
}

// One reader per kind of configuration file. Each returns a finding or null.
const READERS = Object.freeze({
  async editorconfig(file, diagnostics) {
    const text = await readText(file, diagnostics);
    return text === null ? null : { path: file.path, sections: parseIni(text) };
  },
  async prettierData(file, diagnostics) {
    const data = await readJsonLike(file, diagnostics);
    return data && typeof data === 'object' ? { path: file.path, options: data } : notRead(file, NOT_READ_REASONS.format);
  },
  async prettierUnread(file) {
    return notRead(file, /\.ya?ml$/.test(file.path) ? NOT_READ_REASONS.format : NOT_READ_REASONS.code);
  },
  async eslintData(file, diagnostics) {
    const data = await readJsonLike(file, diagnostics);
    if (!data || typeof data !== 'object') return notRead(file, NOT_READ_REASONS.format);
    return { path: file.path, extends: data.extends ?? null, styleRules: pick(data.rules, ESLINT_STYLE_RULES) };
  },
  async eslintUnread(file) {
    return notRead(file, /\.ya?ml$/.test(file.path) ? NOT_READ_REASONS.format : NOT_READ_REASONS.code);
  },
  async packageJson(file, diagnostics) {
    const data = await readConfig(file.absolute, diagnostics);
    if (!data || typeof data !== 'object') return notRead(file, NOT_READ_REASONS.invalid);
    const dependencies = { ...data.dependencies, ...data.devDependencies };
    return {
      path: file.path, type: data.type ?? null, scripts: pick(data.scripts, PACKAGE_SCRIPTS),
      tools: PACKAGE_TOOLS.filter(tool => dependencies[tool] !== undefined),
      prettier: data.prettier ?? null, eslintConfig: data.eslintConfig ? pick(data.eslintConfig.rules, ESLINT_STYLE_RULES) : null
    };
  },
  async tsconfig(file, diagnostics) {
    const data = await readConfig(file.absolute, diagnostics);
    if (!data || typeof data !== 'object') return notRead(file, NOT_READ_REASONS.invalid);
    return { path: file.path, extends: data.extends ?? null, compilerOptions: pick(data.compilerOptions, TSCONFIG_OPTIONS) };
  },
  async pyproject(file, diagnostics) {
    const data = await readConfig(file.absolute, diagnostics);
    if (!data || typeof data !== 'object') return notRead(file, NOT_READ_REASONS.invalid);
    const tools = pick(data.tool, PYPROJECT_TOOLS);
    return Object.keys(tools).length ? { path: file.path, tools } : null;
  },
  async setupCfg(file, diagnostics) {
    const text = await readText(file, diagnostics);
    if (text === null) return null;
    const sections = pick(parseIni(text), SETUP_CFG_SECTIONS);
    return Object.keys(sections).length ? { path: file.path, sections } : null;
  },
  async rustfmt(file, diagnostics) {
    const data = await readConfig(file.absolute, diagnostics);
    return data && typeof data === 'object' ? { path: file.path, options: data } : notRead(file, NOT_READ_REASONS.invalid);
  },
  async checkstyle(file) {
    return { path: file.path, status: 'present' };
  }
});

// Findings grouped by kind: `{ editorconfig: [...], prettier: [...], eslint: [...], ... }`.
const GROUPS = Object.freeze({
  editorconfig: 'editorconfig', prettierData: 'prettier', prettierUnread: 'prettier', eslintData: 'eslint', eslintUnread: 'eslint',
  packageJson: 'packageJson', tsconfig: 'tsconfig', pyproject: 'pyproject', setupCfg: 'setupCfg', rustfmt: 'rustfmt', checkstyle: 'checkstyle'
});

async function readDeclared(files, diagnostics) {
  const declared = Object.fromEntries([...new Set(Object.values(GROUPS))].map(group => [group, []]));
  for (const file of files) {
    const kind = Object.keys(DECLARED_FILES).find(name => DECLARED_FILES[name].test(file.path));
    if (!kind) continue;
    const finding = await READERS[kind](file, diagnostics);
    if (finding) declared[GROUPS[kind]].push(finding);
  }
  return declared;
}

module.exports = { readDeclared, parseIni };
