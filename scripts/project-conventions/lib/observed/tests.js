'use strict';
const { TEST_FILE_PATTERNS, TEST_FOLDERS, RUST_INLINE_TESTS, TEST_LOCATION } = require('../constants');

const testFolders = new Set(TEST_FOLDERS);

// Test files by naming pattern, and where they live relative to the source.
function measureTests(file, source, tests) {
  const pattern = TEST_FILE_PATTERNS.find(p => p.languages.includes(file.language) && p.test.test(file.path));
  const segments = file.path.split('/').slice(0, -1);
  const inTestFolder = segments.some(segment => testFolders.has(segment));
  // Only files that match a known test naming pattern count; helpers inside test folders do not.
  if (pattern) {
    tests.patterns.add(pattern.pattern, file.path);
    tests.locations.add(inTestFolder ? TEST_LOCATION.FOLDER : TEST_LOCATION.BESIDE, file.path);
  }
  if (file.language === 'rust' && RUST_INLINE_TESTS.test(source)) {
    const line = source.slice(0, source.search(RUST_INLINE_TESTS)).split('\n').length;
    tests.patterns.add('inline #[cfg(test)]', `${file.path}:${line}`);
    tests.locations.add(TEST_LOCATION.BESIDE, `${file.path}:${line}`);
  }
}

module.exports = { measureTests };
