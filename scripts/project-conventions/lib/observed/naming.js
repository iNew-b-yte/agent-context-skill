'use strict';
const path = require('node:path');
const { extract } = require('../../../project-graph/lib/languages/symbols');
const { NAME_STYLES, OTHER_NAME_STYLE, DUNDER_NAME, EDGE_UNDERSCORES } = require('../constants');

// The first matching style; leading/trailing underscores (private markers) are ignored.
function nameStyle(name) {
  const core = name.replace(EDGE_UNDERSCORES, '');
  if (!core) return null;
  const match = NAME_STYLES.find(([, pattern]) => pattern.test(core));
  return match ? match[0] : OTHER_NAME_STYLE;
}

// Declaration names by kind (class, function, method, ...), from project-graph's symbol extraction.
function measureDeclarations(file, root, naming, tallyFor) {
  const { declarations } = extract(root, file);
  for (const declaration of declarations) {
    if (DUNDER_NAME.test(declaration.name)) continue;
    const style = nameStyle(declaration.name);
    if (style) tallyFor(naming, declaration.kind).add(style, `${file.path}:${declaration.line}`);
  }
}

// File name style: the part of the base name before its first dot (hidden files keep their leading dot out).
function measureFileName(file, fileNames) {
  const base = path.posix.basename(file.path).replace(/^\.+/, '');
  const stem = base.split('.')[0];
  const style = nameStyle(stem);
  if (style) fileNames.add(style, file.path);
}

module.exports = { nameStyle, measureDeclarations, measureFileName };
