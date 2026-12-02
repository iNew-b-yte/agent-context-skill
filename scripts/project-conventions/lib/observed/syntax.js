'use strict';
const { walk, field } = require('../../../project-graph/lib/languages/syntax');
const {
  JS_LANGUAGES, SEMICOLON_STATEMENTS, SEMICOLON_EXCLUDED_PARENTS, QUOTE_EXCLUDED_PARENTS,
  PYTHON_TRIPLE_QUOTE, PYTHON_STRING_PREFIX, MODULE_SYSTEMS
} = require('../constants');

const semicolonStatements = new Set(SEMICOLON_STATEMENTS);
const semicolonExcludedParents = new Set(SEMICOLON_EXCLUDED_PARENTS);
const quoteExcludedParents = new Set(QUOTE_EXCLUDED_PARENTS);
const at = (file, node) => `${file.path}:${node.startPosition.row + 1}`;
const QUOTE_NAMES = Object.freeze({ "'": 'single', '"': 'double' });

// A string counts as a quote-style choice only when its content has neither quote character,
// because a string containing one kind of quote is usually written with the other.
const freeChoice = content => !content.includes("'") && !content.includes('"');

function jsString(node, file, metrics) {
  if (quoteExcludedParents.has(node.parent?.type)) return;
  const quote = QUOTE_NAMES[node.text[0]];
  if (quote && freeChoice(node.text.slice(1, -1))) metrics.quotes.add(quote, at(file, node));
}

function pythonString(node, file, metrics) {
  const start = node.namedChildren.find(child => child.type === 'string_start')?.text ?? node.text.slice(0, 1);
  const delimiter = start.replace(PYTHON_STRING_PREFIX, '');
  if (PYTHON_TRIPLE_QUOTE.test(delimiter)) return;
  const quote = QUOTE_NAMES[delimiter];
  const content = node.namedChildren.filter(child => child.type === 'string_content').map(child => child.text).join('');
  if (quote && freeChoice(content)) metrics.quotes.add(quote, at(file, node));
}

function semicolon(node, file, metrics) {
  if (semicolonExcludedParents.has(node.parent?.type)) return;
  // An export of a declaration ends with that declaration, which is counted on its own.
  if (node.type === 'export_statement' && field(node, 'declaration')) return;
  metrics.semicolons.add(node.lastChild?.type === ';' ? 'yes' : 'no', at(file, node));
}

function isCommonJs(node) {
  if (node.type === 'call_expression') return field(node, 'function')?.text === 'require';
  if (node.type === 'assignment_expression') return /^(?:module\.exports|exports)\b/.test(field(node, 'left')?.text || '');
  return false;
}

// Syntax-level conventions of one parsed file. `metrics` holds quotes, semicolons and moduleSystem tallies.
function measureSyntax(file, root, metrics) {
  const js = JS_LANGUAGES.includes(file.language);
  let esm = null, commonJs = null;
  walk(root, node => {
    if (node.type === 'string') (js ? jsString : file.language === 'python' ? pythonString : () => {})(node, file, metrics);
    if (!js) return;
    if (semicolonStatements.has(node.type)) semicolon(node, file, metrics);
    if (!esm && (node.type === 'import_statement' || node.type === 'export_statement')) esm = node;
    if (!commonJs && isCommonJs(node)) commonJs = node;
  });
  if (js && (esm || commonJs)) {
    const system = esm && commonJs ? MODULE_SYSTEMS.BOTH : esm ? MODULE_SYSTEMS.ESM : MODULE_SYSTEMS.COMMONJS;
    metrics.moduleSystem.add(system, at(file, esm || commonJs));
  }
}

module.exports = { measureSyntax };
