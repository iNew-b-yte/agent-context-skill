'use strict';
const { GLOB_CHARS } = require('./constants');

// Minimal glob → RegExp for owned paths: `**` (any folders), `*` (within one folder), `?` (one character).
function globToRegExp(pattern) {
  let source = '';
  const p = pattern.replace(/\\/g, '/').replace(/^\.\//, '');
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if (c === '*' && p[i + 1] === '*') {
      i++;
      if (p[i + 1] === '/') { i++; source += '(?:.*/)?'; } else source += '.*';
    } else if (c === '*') source += '[^/]*';
    else if (c === '?') source += '[^/]';
    else source += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  // A pattern naming a folder also owns everything under it.
  return new RegExp(`^${source}(?:/.*)?$`);
}

const matchesAny = (file, patterns) => patterns.some(pattern => globToRegExp(pattern).test(file.replace(/\\/g, '/')));

// The fixed folder part of a pattern ("src/api/**/*.js" → "src/api/").
function base(pattern) {
  const p = pattern.replace(/\\/g, '/').replace(/^\.\//, '');
  const index = p.search(GLOB_CHARS);
  return index < 0 ? p : p.slice(0, p.lastIndexOf('/', index) + 1);
}

// Two path sets overlap when an existing file matches both, or when one fixed base folder contains the other
// (which also covers files that do not exist yet). This is conservative: it may report an overlap that never happens.
function overlap(a, b, files) {
  const shared = files.filter(file => matchesAny(file, a) && matchesAny(file, b));
  const nested = [];
  for (const x of a) for (const y of b) {
    const bx = base(x), by = base(y);
    if (bx.startsWith(by) || by.startsWith(bx)) nested.push([x, y]);
  }
  return shared.length || nested.length ? { files: shared, patterns: nested } : null;
}

module.exports = { globToRegExp, matchesAny, overlap, base };
