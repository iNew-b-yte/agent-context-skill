'use strict';

// Every name, threshold and pattern of project-conventions, kept in one place.
module.exports = Object.freeze({
  SCHEMA_VERSION: 1,

  // A convention is stated only when its share of the counted cases reaches this value; otherwise "mixed".
  CONVENTION_THRESHOLD: 0.8,
  MAX_EXAMPLES: 3,
  LINE_LENGTH_PERCENTILE: 0.95,
  MIXED: 'mixed',

  // Languages whose syntax-based checks are implemented (tree-sitter language names from project-graph).
  JS_LANGUAGES: Object.freeze(['javascript', 'typescript', 'tsx']),
  QUOTE_LANGUAGES: Object.freeze(['javascript', 'typescript', 'tsx', 'python']),

  // JS/TS statements that end with ";" unless the author relies on automatic semicolon insertion.
  SEMICOLON_STATEMENTS: Object.freeze([
    'expression_statement', 'lexical_declaration', 'variable_declaration', 'return_statement', 'throw_statement',
    'break_statement', 'continue_statement', 'import_statement', 'debugger_statement', 'export_statement'
  ]),
  // A declaration that is the head of a for-loop carries the loop's own ";".
  SEMICOLON_EXCLUDED_PARENTS: Object.freeze(['for_statement', 'for_in_statement']),
  // String literals that are JSX attribute values follow a separate convention.
  QUOTE_EXCLUDED_PARENTS: Object.freeze(['jsx_attribute']),
  PYTHON_TRIPLE_QUOTE: /("""|''')$/,
  PYTHON_STRING_PREFIX: /^[a-zA-Z]*/,

  // Lines whose first non-blank character continues a block comment are not indentation evidence.
  COMMENT_CONTINUATION: /^\s*\*/,

  NAME_STYLES: Object.freeze([
    Object.freeze(['UPPER_CASE', /^[A-Z0-9]+(?:_[A-Z0-9]+)+$/]),
    Object.freeze(['snake_case', /^[a-z0-9]+(?:_[a-z0-9]+)+$/]),
    Object.freeze(['kebab-case', /^[a-z0-9]+(?:-[a-z0-9]+)+$/]),
    Object.freeze(['camelCase', /^[a-z][a-z0-9]*(?:[A-Z][a-z0-9]*)+$/]),
    Object.freeze(['PascalCase', /^[A-Z](?=[A-Za-z0-9]*[a-z])[A-Za-z0-9]*$/]),
    Object.freeze(['lowercase', /^[a-z][a-z0-9]*$/]),
    Object.freeze(['UPPERCASE', /^[A-Z][A-Z0-9]*$/])
  ]),
  // A single lowercase or uppercase word fits several styles, so it is counted but not used for the share.
  AMBIGUOUS_NAME_STYLES: Object.freeze(['lowercase', 'UPPERCASE']),
  OTHER_NAME_STYLE: 'other',
  // Python special methods (__init__) are fixed by the language, not chosen by the author.
  DUNDER_NAME: /^__\w+__$/,
  EDGE_UNDERSCORES: /^_+|_+$/g,

  TEST_FILE_PATTERNS: Object.freeze([
    Object.freeze({ pattern: '*.test.*', languages: ['javascript', 'typescript', 'tsx'], test: /\.test\.[cm]?[jt]sx?$/ }),
    Object.freeze({ pattern: '*.spec.*', languages: ['javascript', 'typescript', 'tsx'], test: /\.spec\.[cm]?[jt]sx?$/ }),
    Object.freeze({ pattern: 'test_*.py', languages: ['python'], test: /(?:^|\/)test_[^/]*\.py$/ }),
    Object.freeze({ pattern: '*_test.py', languages: ['python'], test: /_test\.py$/ }),
    Object.freeze({ pattern: '*_test.go', languages: ['go'], test: /_test\.go$/ }),
    Object.freeze({ pattern: '*Test.java', languages: ['java'], test: /(?:Test|Tests|IT)\.java$/ }),
    Object.freeze({ pattern: 'tests/*.rs', languages: ['rust'], test: /(?:^|\/)tests\/[^/]+\.rs$/ })
  ]),
  TEST_FOLDERS: Object.freeze(['test', 'tests', '__tests__', 'spec', 'specs']),
  RUST_INLINE_TESTS: /#\[cfg\(test\)\]/,
  TEST_LOCATION: Object.freeze({ FOLDER: 'separate test folder', BESIDE: 'next to source' }),

  MODULE_SYSTEMS: Object.freeze({ ESM: 'esm', COMMONJS: 'commonjs', BOTH: 'both' }),

  // Declared conventions: configuration files are read, never executed.
  DECLARED_FILES: Object.freeze({
    editorconfig: /(?:^|\/)\.editorconfig$/,
    prettierData: /(?:^|\/)\.prettierrc(?:\.json|\.json5|\.toml)?$/,
    prettierUnread: /(?:^|\/)(?:\.prettierrc\.(?:ya?ml|js|cjs|mjs|ts)|prettier\.config\.(?:js|cjs|mjs|ts))$/,
    eslintData: /(?:^|\/)\.eslintrc(?:\.json)?$/,
    eslintUnread: /(?:^|\/)(?:\.eslintrc\.(?:ya?ml|js|cjs)|eslint\.config\.(?:js|cjs|mjs|ts|cts|mts))$/,
    packageJson: /(?:^|\/)package\.json$/,
    tsconfig: /(?:^|\/)tsconfig(?:\.[\w-]+)?\.json$/,
    pyproject: /(?:^|\/)pyproject\.toml$/,
    setupCfg: /(?:^|\/)setup\.cfg$/,
    rustfmt: /(?:^|\/)\.?rustfmt\.toml$/,
    checkstyle: /(?:^|\/)checkstyle[^/]*\.xml$/i
  }),
  ESLINT_STYLE_RULES: Object.freeze(['quotes', 'semi', 'indent', 'comma-dangle', 'max-len', 'camelcase', 'eol-last', 'linebreak-style']),
  PACKAGE_SCRIPTS: Object.freeze(['test', 'lint', 'format']),
  PACKAGE_TOOLS: Object.freeze([
    'jest', 'vitest', 'mocha', 'ava', 'tap', 'jasmine', '@playwright/test', 'cypress',
    'eslint', 'prettier', '@biomejs/biome', 'standard', 'xo', 'typescript', 'ts-node', 'tsx'
  ]),
  TSCONFIG_OPTIONS: Object.freeze(['strict', 'module', 'target']),
  PYPROJECT_TOOLS: Object.freeze(['black', 'ruff', 'isort', 'pytest', 'mypy', 'flake8']),
  SETUP_CFG_SECTIONS: Object.freeze(['flake8', 'pycodestyle', 'isort', 'tool:pytest']),
  NOT_READ: 'present, not read',
  NOT_READ_REASONS: Object.freeze({
    code: 'configuration is code; it is not executed',
    format: 'format is not parsed by this tool',
    invalid: 'could not be parsed'
  }),

  LIMITS: Object.freeze([
    'Conventions are measured from source text and syntax trees, or read from configuration files; nothing is executed.',
    'A value is stated only when its share reaches the threshold; otherwise it is "mixed". Counts and examples back every value.',
    'Design or architecture patterns (for example repository, factory, MVC) are not detected.',
    'Indentation is measured from line starts; text inside multi-line strings can add noise.',
    'Single-word names (for example "run" or "URL") fit several styles; they are counted as lowercase/UPPERCASE and left out of the share.',
    'Configuration written as code (JS/TS config files) and YAML files are reported as present but not read.'
  ])
});
