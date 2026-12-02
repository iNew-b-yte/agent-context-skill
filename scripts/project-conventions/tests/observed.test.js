'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { fixture } = require('../../project-graph/tests/helpers/fixture');
const { analyze } = require('../lib/service');

const lang = (report, language) => report.observed.byLanguage[language];

test('indentation style and width, line endings, final newline and line length are measured with examples', async t => {
  const root = await fixture(t, {
    'a.py': 'def a():\n    if True:\n        return 1\n',
    'b.py': 'def b():\n    return 2\n',
    'c.js': 'function c() {\r\n\treturn 3;\r\n}',
    'd.js': 'function d() {\n\treturn 4;\n}\n'
  });
  const report = await analyze(root);
  const py = lang(report, 'python'), js = lang(report, 'javascript');
  assert.equal(py.indentation.style.value, 'spaces');
  assert.equal(py.indentation.width.value, '4');
  assert.deepEqual(py.indentation.width.counts, { 4: 3 });
  assert.equal(js.indentation.style.value, 'tabs');
  assert.deepEqual(js.lineEndings.counts, { CRLF: 1, LF: 1 });
  assert.equal(js.lineEndings.value, 'mixed');
  assert.deepEqual(js.finalNewline.counts, { no: 1, yes: 1 });
  assert.equal(py.lineLength.max, 16);
  assert.deepEqual(py.lineLength.examples, ['a.py:3']);
});

test('a value below the threshold is reported as mixed, with counts', async t => {
  const root = await fixture(t, { 'a.js': "const a = 'x';\nconst b = \"y\";\n" });
  const quotes = lang(await analyze(root), 'javascript').quotes;
  assert.equal(quotes.value, 'mixed');
  assert.equal(quotes.share, 0.5);
  assert.deepEqual(quotes.counts, { double: 1, single: 1 });
});

test('JS quotes skip strings that contain a quote and JSX attribute values', async t => {
  const root = await fixture(t, {
    'a.jsx': "const a = 'x'; const b = 'y'; const c = \"it's\"; const d = <div className=\"z\" />;\n"
  });
  const quotes = lang(await analyze(root), 'javascript').quotes;
  assert.deepEqual(quotes.counts, { single: 2 });
  assert.equal(quotes.value, 'single');
});

test('semicolons are counted per statement and ASI style is detected', async t => {
  const root = await fixture(t, {
    'semi.js': 'const a = 1;\nlet b = 2;\nfor (let i = 0; i < 1; i++) {}\nexport const c = 3;\n',
    'asi.ts': 'const a = 1\nconst b = 2\nconst c = 3\nconst d = 4\nexport { a }\n'
  });
  const report = await analyze(root);
  assert.deepEqual(lang(report, 'javascript').semicolons.counts, { yes: 3 });
  assert.deepEqual(lang(report, 'typescript').semicolons.counts, { no: 5 });
  assert.equal(lang(report, 'typescript').semicolons.value, 'no');
});

test('module system is classified per file', async t => {
  const root = await fixture(t, {
    'esm.js': 'import a from "./a.js";\nexport default a;\n',
    'cjs.js': 'const a = require("./a");\nmodule.exports = a;\n',
    'both.js': 'import a from "./a.js";\nmodule.exports = a;\n',
    'none.js': 'const x = 1;\n'
  });
  assert.deepEqual(lang(await analyze(root), 'javascript').moduleSystem.counts, { both: 1, commonjs: 1, esm: 1 });
});

test('Python quotes ignore docstrings and allow prefixes; 5 of 6 reaches the threshold', async t => {
  const root = await fixture(t, { 'a.py': '"""Doc."""\nA = "x"\nB = f"y"\nC = \'z\'\nD = "e"\nE = "f"\nF = "g"\n' });
  const quotes = lang(await analyze(root), 'python').quotes;
  assert.deepEqual(quotes.counts, { double: 5, single: 1 });
  assert.equal(quotes.share, 0.833);
  assert.equal(quotes.value, 'double');
});

test('declaration naming is per kind; single words are counted but left out of the share; dunders are skipped', async t => {
  const root = await fixture(t, {
    'a.py': 'class FooBar:\n    def __init__(self): pass\n    def get_value(self): pass\n    def run(self): pass\n\ndef make_thing(): pass\n',
    'b.js': 'class HttpClient {}\nfunction sendRequest() {}\nfunction go() {}\n',
    'c.go': 'package main\ntype FooBar struct{}\nfunc DoThing() {}\nfunc doOther() {}\n',
    'd.rs': 'struct FooBar;\nfn do_thing() {}\n'
  });
  const report = await analyze(root);
  const py = lang(report, 'python').naming;
  assert.equal(py.class.value, 'PascalCase');
  assert.deepEqual(py.method.counts, { lowercase: 1, snake_case: 1 });
  assert.equal(py.method.value, 'snake_case');
  assert.equal(py.function.value, 'snake_case');
  const js = lang(report, 'javascript').naming;
  assert.equal(js.class.value, 'PascalCase');
  assert.deepEqual(js.function.counts, { camelCase: 1, lowercase: 1 });
  assert.equal(lang(report, 'go').naming.function.share, 0.5);
  assert.equal(lang(report, 'rust').naming.function.value, 'snake_case');
});

test('file names, test patterns and test locations', async t => {
  const root = await fixture(t, {
    'src/user-service.js': '', 'src/order-service.js': '', 'src/user-service.test.js': '',
    'tests/api.spec.ts': '', 'tests/helpers/setup.ts': '',
    'pkg/test_models.py': '', 'pkg/models_test.go': '', 'rs/lib.rs': '#[cfg(test)]\nmod t {}\n'
  });
  const report = await analyze(root);
  assert.equal(lang(report, 'javascript').fileNames.value, 'kebab-case');
  assert.deepEqual(report.observed.tests.patterns.counts, { '*.spec.*': 1, '*.test.*': 1, '*_test.go': 1, 'inline #[cfg(test)]': 1, 'test_*.py': 1 });
  assert.deepEqual(report.observed.tests.locations.counts, { 'next to source': 4, 'separate test folder': 1 });
});

test('a project without supported source files gives empty, non-invented results', async t => {
  const root = await fixture(t, { 'README.md': '# x\n' });
  const report = await analyze(root);
  assert.deepEqual(report.observed.byLanguage, {});
  assert.equal(report.observed.tests.patterns.value, null);
  assert.equal(report.coverage.supported, 0);
  assert.ok(report.limits.some(text => /not detected/.test(text)));
});
