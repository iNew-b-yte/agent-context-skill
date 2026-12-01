'use strict';

module.exports = Object.freeze({
  GRAPH_SCHEMA_VERSION: 1,
  SEMANTIC_TIMEOUT_MS: 30000,
  MODES: Object.freeze(['structure', 'imports', 'symbols']),
  // Names users set: the project configuration file and the tool-location environment variables.
  CONFIG_FILE: '.project-graph.json',
  ENV: Object.freeze({
    JAVA: 'PROJECT_GRAPH_JAVA',
    GO: 'PROJECT_GRAPH_GO',
    RUST_ANALYZER: 'PROJECT_GRAPH_RUST_ANALYZER',
    PYTHON: 'PROJECT_GRAPH_PYTHON',
    PYTHON_EXECUTABLE: 'PROJECT_GRAPH_PYTHON_EXECUTABLE'
  }),
  // Conventions shared across supported ecosystems. Configured paths augment these.
  EXCLUDED_DIRECTORIES: Object.freeze([
    'node_modules', 'bower_components', '.pnpm-store', '.yarn', '.npm', '.npm-cache',
    '__pycache__', '.venv', 'venv', 'site-packages', '.tox', '.nox', '__pypackages__',
    '.pytest_cache', '.mypy_cache', '.ruff_cache', '.eggs',
    '.gradle', '.m2',
    'vendor', '.next', '.nuxt', '.output', '.svelte-kit', 'coverage',
    '.dart_tool', '.pub-cache', 'Pods', 'Carthage', '.build', '.swiftpm',
    '.bundle', '.stack-work', '.cabal-sandbox', '.terraform', 'CMakeFiles', '_build'
  ]),
  GENERATED_EXTENSIONS: Object.freeze(['.pyc', '.pyo', '.class', '.jar', '.war', '.ear', '.o', '.obj', '.a', '.so', '.dll', '.exe', '.rlib', '.rmeta', '.wasm']),
  EXTENSIONS: Object.freeze({
    '.js': 'javascript', '.jsx': 'javascript', '.mjs': 'javascript', '.cjs': 'javascript',
    '.ts': 'typescript', '.tsx': 'tsx', '.mts': 'typescript', '.cts': 'typescript',
    '.py': 'python', '.pyi': 'python', '.java': 'java', '.go': 'go', '.rs': 'rust'
  })
});
