'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const { scan } = require('../../project-graph/lib/scanner');
const { parse } = require('../../project-graph/lib/languages/syntax');
const { Tally, LengthStats } = require('./aggregate');
const { readDeclared } = require('./declared');
const { measureText } = require('./observed/text');
const { measureSyntax } = require('./observed/syntax');
const { measureDeclarations, measureFileName } = require('./observed/naming');
const { measureTests } = require('./observed/tests');
const { SCHEMA_VERSION, JS_LANGUAGES, QUOTE_LANGUAGES, AMBIGUOUS_NAME_STYLES, LIMITS } = require('./constants');

const tallyFor = (group, key) => (group[key] ||= new Tally());

function languageMetrics() {
  return {
    files: 0,
    indentStyle: new Tally(), indentWidth: new Tally(), lineEndings: new Tally(), finalNewline: new Tally(),
    lineLength: new LengthStats(), quotes: new Tally(), semicolons: new Tally(), moduleSystem: new Tally(),
    naming: {}, fileNames: new Tally()
  };
}

// Turns the tallies of one language into report values; checks that do not apply to the language are left out.
function summarizeLanguage(language, metrics) {
  const ambiguous = { ignore: AMBIGUOUS_NAME_STYLES };
  const result = {
    files: metrics.files,
    indentation: { style: metrics.indentStyle.summary(), width: metrics.indentWidth.summary() },
    lineEndings: metrics.lineEndings.summary(),
    finalNewline: metrics.finalNewline.summary(),
    lineLength: metrics.lineLength.summary(),
    naming: Object.fromEntries(Object.entries(metrics.naming).sort(([a], [b]) => a.localeCompare(b)).map(([kind, tally]) => [kind, tally.summary(ambiguous)])),
    fileNames: metrics.fileNames.summary(ambiguous)
  };
  if (QUOTE_LANGUAGES.includes(language)) result.quotes = metrics.quotes.summary();
  if (JS_LANGUAGES.includes(language)) {
    result.semicolons = metrics.semicolons.summary();
    result.moduleSystem = metrics.moduleSystem.summary();
  }
  return result;
}

// Reads a project's coding conventions without building, running or writing anything in it.
async function analyze(root) {
  const inventory = await scan(root);
  const diagnostics = [...inventory.diagnostics];
  const declared = await readDeclared(inventory.files, diagnostics);
  const byLanguage = {};
  const tests = { patterns: new Tally(), locations: new Tally() };
  const coverage = { discovered: inventory.files.length, supported: 0, analyzed: 0, failed: 0, byLanguage: {} };

  for (const file of inventory.files.filter(f => f.language)) {
    coverage.supported++;
    const counts = (coverage.byLanguage[file.language] ||= { supported: 0, analyzed: 0, partial: 0, failed: 0 });
    counts.supported++;
    let parsed;
    try {
      const source = await fs.readFile(file.absolute, 'utf8');
      const metrics = (byLanguage[file.language] ||= languageMetrics());
      metrics.files++;
      measureText(file, source, metrics);
      measureFileName(file, metrics.fileNames);
      measureTests(file, source, tests);
      parsed = await parse(file.language, source);
      const tree = parsed.tree.rootNode;
      if (tree.hasError()) {
        counts.partial++;
        diagnostics.push({ code: 'parse-error', path: file.path, message: 'Syntax could not be fully parsed; syntax-based counts may be incomplete.' });
      }
      measureSyntax(file, tree, metrics);
      measureDeclarations(file, tree, metrics.naming, tallyFor);
      counts.analyzed++;
      coverage.analyzed++;
    } catch (error) {
      counts.failed++;
      coverage.failed++;
      diagnostics.push({ code: 'source-read', path: file.path, message: error.message });
    } finally {
      parsed?.dispose();
    }
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    project: { name: path.basename(inventory.root), root: inventory.root },
    declared,
    observed: {
      byLanguage: Object.fromEntries(Object.entries(byLanguage).sort(([a], [b]) => a.localeCompare(b)).map(([language, metrics]) => [language, summarizeLanguage(language, metrics)])),
      tests: { patterns: tests.patterns.summary(), locations: tests.locations.summary() }
    },
    coverage,
    diagnostics,
    limits: LIMITS
  };
}

module.exports = { analyze };
